/* Laxassessor: importar o extrato do banco (CSV ou OFX).
   Lê o arquivo, acha data, descrição e valor de cada linha, decide se é gasto ou entrada
   e categoriza com as mesmas regras e marcas que o Lax usa para a fala.
   LaxImport.read(texto, {cardPositive}) -> {rows:[{data, desc, val, tipo, cat, sub, raw, key, skip}], kind, allPositive}
   Funciona no navegador (window.LaxImport) e no node (require), para os testes. */
(function (root) {
  // no navegador norm/fromBankText são globais do parser.js (const), não ficam em window
  const P = typeof module != "undefined" && typeof window == "undefined" ? require("./parser.js") : { norm: s => norm(s), fromBankText: (...a) => fromBankText(...a) }  /* eslint-disable-line */;
  const nrm = P.norm, bankText = P.fromBankText;

  /* "R$ -1.234,56", "1234.56", "(12,00)", "45,90 D" -> número com sinal */
  function money(s) {
    if (s == null) return null;
    let t = String(s).trim();
    if (!t) return null;
    let neg = /^\(.*\)$/.test(t) || /-/.test(t) || /\d\s*D$/i.test(t);
    if (/\d\s*C$/i.test(t)) neg = false;
    t = t.replace(/[^\d.,]/g, "");
    if (!/\d/.test(t)) return null;
    const lc = t.lastIndexOf(","), ld = t.lastIndexOf(".");
    if (lc > -1 && ld > -1) t = lc > ld ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
    else if (lc > -1) t = /,\d{1,2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
    else if (ld > -1 && !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, "");
    const v = parseFloat(t);
    return isNaN(v) ? null : neg ? -v : v;
  }

  const MES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12, feb: 2, apr: 4, may: 5, aug: 8, sep: 9, oct: 10, dec: 12 };
  const pad = n => String(n).padStart(2, "0");
  /* 05/12/2026, 05/12/26, 2026-12-05, 20261205, 05 dez 2026, 05 DEZ */
  function date(s) {
    const t = nrm(String(s || "")).trim();
    let m;
    if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
    if ((m = t.match(/^(\d{4})(\d{2})(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
    if ((m = t.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) { const y = m[3].length == 2 ? "20" + m[3] : m[3]; return `${y}-${pad(m[2])}-${pad(m[1])}` }
    if ((m = t.match(/^(\d{1,2})\s*(?:de\s+)?([a-z]{3})[a-z]*\.?\s*(?:de\s+)?(\d{4})?/)) && MES[m[2]]) {
      const now = new Date(); let y = m[3] ? +m[3] : now.getFullYear();
      if (!m[3] && new Date(y, MES[m[2]] - 1, +m[1]) > now) y--;
      return `${y}-${pad(MES[m[2]])}-${pad(m[1])}`;
    }
    return null;
  }

  /* CSV com aspas, separador ; , ou tab */
  function csvRows(txt) {
    const lines = txt.split(/\r?\n/).filter(l => l.trim()).slice(0, 15);
    /* separador: o que aparece o mesmo número de vezes em mais linhas (fora das aspas; vírgula de "12,50" não conta) */
    const count = (l, c) => { let n = 0, q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (ch == '"') q = !q; else if (!q && ch == c && !(c == "," && /\d/.test(l[i - 1] || "") && /\d/.test(l[i + 1] || ""))) n++ } return n };
    const score = c => { const f = {}; for (const l of lines) { const n = count(l, c); if (n) f[n] = (f[n] || 0) + 1 } let best = [0, 0]; for (const [n, k] of Object.entries(f)) if (k > best[1] || (k == best[1] && +n > best[0])) best = [+n, k]; return best[1] * 100 + best[0] };
    const sep = [";", "\t", ","].map(c => [c, score(c)]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) { if (ch == '"') { if (txt[i + 1] == '"') { cell += '"'; i++ } else q = false } else cell += ch; continue }
      if (ch == '"') q = true;
      else if (ch == sep) { row.push(cell); cell = "" }
      else if (ch == "\n" || ch == "\r") { if (ch == "\r" && txt[i + 1] == "\n") i++; row.push(cell); cell = ""; if (row.some(c => c.trim())) rows.push(row); row = [] }
      else cell += ch;
    }
    row.push(cell); if (row.some(c => c.trim())) rows.push(row);
    return rows.map(r => r.map(c => c.trim()));
  }

  function fromCSV(txt) {
    const rows = csvRows(txt);
    if (!rows.length) return { list: [], kind: "csv" };
    // a linha de cabeçalho é a primeira que não tem data nem valor
    let h = rows.findIndex(r => r.some(c => /[a-zA-Z]/.test(c)) && !r.some(c => date(c)) && r.length >= 2);
    if (h > 5) h = -1;
    const head = h >= 0 ? rows[h].map(c => nrm(c)) : [];
    const body = rows.slice(h + 1).filter(r => r.length >= 2);
    const find = (...res) => { for (const re of res) { const i = head.findIndex((c, j) => re.test(c) && !used.includes(j)); if (i >= 0) return i } return -1 };
    const used = [];
    let cD = find(/^(data|date|dt)\b|data (da )?(compra|lancamento|transacao|movimento)/); used.push(cD);
    let cT = find(/descri/, /estabelecimento|title|titulo|favorecido|nome/, /historico/, /lancamento|memo|detalhe/); used.push(cT);
    const cH = cT >= 0 && /descri/.test(head[cT]) ? find(/historico/) : -1;   // Inter: "Pix recebido" + "Fulano"
    let cV = find(/^valor|amount|quantia|montante|^r\$|valor \(r\$\)/);
    const cIn = find(/^(entrada|credito|creditos)/), cOut = find(/^(saida|debito|debitos)/);
    const cDC = find(/^(tipo|d\/c|natureza|c\/d)$/);
    // sem cabeçalho (ou nomes estranhos): adivinha pela cara das colunas
    const n = Math.max(...body.map(r => r.length));
    const share = (j, f) => body.filter(r => f(r[j] || "")).length / Math.max(1, body.length);
    if (cD < 0) for (let j = 0; j < n; j++) if (share(j, date) > 0.6) { cD = j; break }
    if (cV < 0 && cIn < 0) for (let j = n - 1; j >= 0; j--) if (j != cD && share(j, c => /\d/.test(c) && money(c) != null && !date(c) && c.replace(/\D/g, "").length < 13) > 0.6) { cV = j; break }
    if (cT < 0) { let best = -1, len = 0; for (let j = 0; j < n; j++) { if (j == cD || j == cV) continue; const L = body.reduce((a, r) => a + (r[j] || "").replace(/[\d\W]/g, "").length, 0); if (L > len) { len = L; best = j } } cT = best }
    const cardLike = head.some(c => c == "title") && head.some(c => c == "amount");   // fatura do Nubank
    const list = [];
    for (const r of body) {
      const d = date(r[cD]); if (!d) continue;
      let v = cIn >= 0 || cOut >= 0 ? (money(r[cIn]) || 0) - Math.abs(money(r[cOut]) || 0) : money(r[cV]);
      if (v == null || v === 0) continue;
      if (cDC >= 0 && /^d/i.test(r[cDC])) v = -Math.abs(v);
      if (cDC >= 0 && /^c/i.test(r[cDC])) v = Math.abs(v);
      list.push({ data: d, raw: [cH >= 0 ? r[cH] : "", r[cT] || ""].filter(Boolean).join(" - ").replace(/\s+/g, " "), v, id: "" });
    }
    return { list, kind: cardLike ? "card" : "csv" };
  }

  function fromOFX(txt) {
    const list = [], card = /<CREDITCARDMSGSRSV1>/i.test(txt);
    const tag = (b, t) => { const m = b.match(new RegExp("<" + t + ">([^<\\r\\n]*)", "i")); return m ? m[1].trim() : "" };
    for (const b of txt.split(/<STMTTRN>/i).slice(1)) {
      const d = date(tag(b, "DTPOSTED")), v = money(tag(b, "TRNAMT").replace(/^\+/, ""));
      if (!d || v == null || v === 0) continue;
      const raw = [tag(b, "NAME"), tag(b, "MEMO")].filter((x, i, a) => x && a.indexOf(x) == i).join(" - ");
      list.push({ data: d, raw, v, id: tag(b, "FITID") });
    }
    return { list, kind: card ? "ofx-card" : "ofx" };
  }

  const SKIP = /(^|\s)(saldo|saldo do dia|saldo anterior|saldo final|s a l d o)(\s|$)/;
  const PAYBILL = /(pagamento (de |da )?fatura|pagamento recebido|pgto fatura|pag fatura|pagamento cartao|fatura paga)/;

  /* texto do arquivo -> linhas prontas para conferir */
  function read(txt, { cardPositive, conta = "pessoal" } = {}) {
    const isOFX = /<OFX>|<STMTTRN>/i.test(txt);
    const { list, kind } = isOFX ? fromOFX(txt) : fromCSV(txt);
    const allPositive = list.length > 0 && list.every(x => x.v > 0);
    // fatura de cartão: compras vêm positivas; extrato de conta: saída vem negativa
    const flip = cardPositive != null ? cardPositive : kind == "card" || (allPositive && list.length > 2);
    const rows = [];
    for (const x of list) {
      const nr = nrm(x.raw);
      if (SKIP.test(nr)) continue;
      const out = flip ? x.v > 0 : x.v < 0;
      const tipo = out ? "gasto" : "receita", val = Math.round(Math.abs(x.v) * 100) / 100;
      const b = bankText(x.raw || (tipo == "gasto" ? "Gasto" : "Entrada"), tipo, conta, x.raw);
      const skip = PAYBILL.test(nr) ? "pagamento de fatura: já conta nas compras" : "";
      rows.push({ data: x.data, desc: b.desc, val, tipo, cat: b.cat, sub: b.sub, raw: x.raw, key: x.id || x.data + "|" + x.v + "|" + nr.slice(0, 40), skip });
    }
    rows.sort((a, b) => b.data.localeCompare(a.data));
    return { rows, kind, allPositive, flipped: flip };
  }

  const api = { read, money, date, csvRows };
  if (typeof module != "undefined" && typeof window == "undefined") module.exports = api; else root.LaxImport = api;
})(typeof window != "undefined" ? window : globalThis);
