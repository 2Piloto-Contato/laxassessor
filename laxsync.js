/* Laxassessor: sincronização entre aparelhos, criptografada no próprio aparelho.
   - O código de sincronização (ex.: K7QM-2XPA-9RTD-H4WN) gera duas coisas diferentes:
     o "id" (hash, é o que o servidor vê) e a chave AES-GCM (só existe nos aparelhos).
   - O servidor guarda um pacote cifrado; sem o código não dá pra ler nada.
   - merge(): junta o que tem aqui com o que veio de lá. Lançamentos se somam pelo id,
     apagados ficam marcados para não voltarem; o resto vale a versão mais recente. */
(function (root) {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O, 1/I
  const KEYS = ["lax.items", "lax.goals", "lax.recs", "lax.limits", "lax.profile", "lax.learn", "lax.chal", "lax.achv", "lax.days", "lax.recNo", "lax.del", "lax.retroSeen", "lax.biz", "lax.cards", "lax.cardPaid"];
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ""; const b = new Uint8Array(u); for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s) };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = u => [...new Uint8Array(u)].map(b => b.toString(16).padStart(2, "0")).join("");

  function newCode() {
    const r = crypto.getRandomValues(new Uint8Array(16));
    const s = [...r].map(b => A[b % 32]).join("");
    return s.match(/.{4}/g).join("-");
  }
  const clean = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/I/g, "1");
  const valid = c => clean(c).length == 16 && [...clean(c)].every(ch => A.includes(ch));
  const pretty = c => clean(c).match(/.{1,4}/g).join("-");

  /* espaços separados: o pessoal (""), e o "casal" (Contas a dois), com outro id e outra chave,
     então o mesmo código nunca abre o pacote do outro espaço */
  const NS = { "": ["laxassessor-id:", "laxassessor-sync-v1"], casal: ["laxassessor-casal-id:", "laxassessor-casal-v1"] };
  const ns = n => NS[n || ""] || NS[""];
  async function idOf(code, n) { return hex(await crypto.subtle.digest("SHA-256", te.encode(ns(n)[0] + clean(code)))) }
  const kc = new Map();
  async function keyOf(code, n) {
    const ck = (n || "") + ":" + clean(code);
    if (kc.has(ck)) return kc.get(ck);
    const base = await crypto.subtle.importKey("raw", te.encode(clean(code)), "PBKDF2", false, ["deriveKey"]);
    const k = crypto.subtle.deriveKey({ name: "PBKDF2", salt: te.encode(ns(n)[1]), iterations: 150000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    kc.set(ck, k); return k;
  }
  async function pipe(bytes, Stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Stream("gzip"))).arrayBuffer()) }
  async function seal(code, obj, n) {
    let raw = te.encode(JSON.stringify(obj)), z = false;
    if (typeof CompressionStream == "function") { raw = await pipe(raw, CompressionStream); z = true }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyOf(code, n), raw);
    return { iv: b64(iv), ct: b64(ct), z };
  }
  async function open(code, box, n) {
    let raw = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, await keyOf(code, n), unb64(box.ct)));
    if (box.z) raw = await pipe(raw, DecompressionStream);
    return JSON.parse(td.decode(raw));
  }

  /* versão do pacote no servidor: o push manda a versão que o pull leu ("base"). Se outro aparelho
     gravou no meio do caminho, o servidor responde 409 e o push falha com e.conflict = true:
     quem chamou lê de novo, junta e grava. Servidor antigo não manda versão, e tudo segue como antes. */
  const vers = new Map();
  async function pull(srv, code, n) {
    const id = await idOf(code, n);
    const r = await fetch(srv + "/sync/" + id, { cache: "no-store" });
    if (r.status == 404) { vers.delete(id); return null }
    if (!r.ok) throw new Error("sync " + r.status);
    const box = await r.json();
    if (Number.isInteger(box.v)) vers.set(id, box.v); else vers.delete(id);
    return box.empty ? null : open(code, box, n);
  }
  /* opts.force: grava por cima, sem conferir a versão (quando a pessoa escolheu ficar com os dados deste aparelho) */
  async function push(srv, code, snap, n, opts) {
    opts = opts || {};
    const id = await idOf(code, n), box = await seal(code, snap, n);
    const base = opts.force ? null : opts.base !== undefined ? opts.base : vers.get(id);
    if (Number.isInteger(base)) box.base = base;
    const r = await fetch(srv + "/sync/" + id, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(box) });
    if (r.status == 409) { const e = new Error("sync 409"); e.conflict = true; throw e }
    if (!r.ok) throw new Error("sync " + r.status);
    let j = null; try { j = await r.json() } catch (e) {}
    if (j && Number.isInteger(j.v)) vers.set(id, j.v); else vers.delete(id);
  }
  async function lastVersion(code, n) { return vers.get(await idOf(code, n)) }

  async function remove(srv, code, n) {
    const r = await fetch(srv + "/sync/" + await idOf(code, n), { method: "DELETE" });
    if (!r.ok) throw new Error("sync " + r.status);
  }

  const parse = (s, d) => { try { return JSON.parse(s) ?? d } catch (e) { return d } };
  /* L e R: {mod:{chave:ms}, data:{chave:texto}} */
  function merge(L, R) {
    const out = { mod: {}, data: {} };
    const ml = L.mod || {}, mr = R.mod || {}, dl = L.data || {}, dr = R.data || {};
    const keys = new Set([...Object.keys(dl), ...Object.keys(dr)].filter(k => KEYS.includes(k)));
    const tomb = new Map();
    for (const [id, t] of [...parse(dl["lax.del"], []), ...parse(dr["lax.del"], [])]) tomb.set(String(id), Math.max(t || 0, tomb.get(String(id)) || 0));
    const del = [...tomb.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4000);
    for (const k of keys) {
      const tl = ml[k] || 0, tr = mr[k] || 0;
      if (k == "lax.del") continue;
      if (k == "lax.items") {
        const a = parse(dl[k], []), b = parse(dr[k], []), newer = tr > tl ? b : a, older = tr > tl ? a : b;
        /* cada lançamento vale pela versão mais nova (mt = quando foi mexido); sem mt, vale a lista mais nova */
        const m = new Map();
        for (const x of older) m.set(String(x.id), x);
        for (const x of newer) { const o = m.get(String(x.id)); if (!o || (x.mt || 0) >= (o.mt || 0)) m.set(String(x.id), x) }
        /* apagado só some se a marca for mais nova que a última mudança (Desfazer e restaurar trazem de volta) */
        const dead = new Map(del);
        const list = [...m.values()].filter(x => { const t = dead.get(String(x.id)); return t == null || (x.mt || 0) > t });
        list.sort((x, y) => (y.data || "").localeCompare(x.data || "") || y.id - x.id);
        out.data[k] = JSON.stringify(list);
      } else if (dr[k] != null && (dl[k] == null || tr > tl)) out.data[k] = dr[k];
      else out.data[k] = dl[k];
      out.mod[k] = Math.max(tl, tr);
    }
    out.data["lax.del"] = JSON.stringify(del);
    out.mod["lax.del"] = Math.max(ml["lax.del"] || 0, mr["lax.del"] || 0);
    return out;
  }

  /* Contas a dois: código com "CASAL-" na frente, pra nunca confundir com o código pessoal */
  const casalNew = () => "CASAL-" + newCode();
  const casalClean = c => clean(c).replace(/^CASAL/, "");
  const casalValid = c => /^\s*casal/i.test(String(c || "")) && valid(casalClean(c));
  const casalPretty = c => "CASAL-" + pretty(casalClean(c));
  /* espaço do casal: {members:{id:{name,aporte,t}}, items:[{id,t,...}], bills:[{id,t,...}], goals:[{id,t,...}], del:[[id,t]]}
     cada coisa vale pela versão mais nova (t); apagados ficam marcados para não voltarem */
  function casalMerge(L, R) {
    L = L || {}; R = R || {};
    const tomb = new Map();
    for (const [id, t] of [...(L.del || []), ...(R.del || [])]) tomb.set(String(id), Math.max(t || 0, tomb.get(String(id)) || 0));
    const del = [...tomb.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3000);
    const dead = new Set(del.map(d => d[0]));
    const members = {};
    for (const M of [L.members || {}, R.members || {}]) for (const [id, m] of Object.entries(M)) if (!members[id] || (m.t || 0) > (members[id].t || 0)) members[id] = m;
    const join = (a, b) => {
      const m = new Map();
      for (const x of [...(a || []), ...(b || [])]) { const k = String(x.id), o = m.get(k); if (!o || (x.t || 0) > (o.t || 0)) m.set(k, x) }
      return [...m.values()].filter(x => !dead.has(String(x.id)));
    };
    const items = join(L.items, R.items).sort((x, y) => (y.data || "").localeCompare(x.data || "") || (y.t || 0) - (x.t || 0));
    const bills = join(L.bills, R.bills).sort((x, y) => (x.day || 0) - (y.day || 0));
    const goals = join(L.goals, R.goals).sort((x, y) => (x.t0 || 0) - (y.t0 || 0));
    /* o espaço é escrito pelo outro aparelho: só passa o que tem o formato certo (número é número, data é data, id é id),
       assim nada de estranho vira código na tela nem trava as contas */
    const ID = /^[\w-]{1,64}$/, DT = /^\d{4}-\d{2}-\d{2}$/, num = v => { const n = +v; return isFinite(n) ? n : 0 }, str = (v, n) => String(v == null ? "" : v).slice(0, n);
    const idOk = v => v == null || v === "" || ID.test(String(v));
    const fix = (x, extra) => { if (!x || typeof x != "object" || !ID.test(String(x.id))) return null; const o = { ...x, id: String(x.id), t: num(x.t) };
      for (const k of ["by", "src", "bill", "goal", "k"]) if (k in o && !idOk(o[k])) return null;
      if ("val" in o) o.val = Math.abs(num(o.val)); if ("desc" in o) o.desc = str(o.desc, 120); if ("name" in o) o.name = str(o.name, 60); return extra(o) };
    const cItems = items.map(x => fix(x, o => { if (!DT.test(o.data)) o.data = ""; return o })).filter(Boolean);
    const cBills = bills.map(x => fix(x, o => { o.day = Math.min(31, Math.max(1, Math.round(num(o.day)) || 1)); return o })).filter(Boolean);
    const cGoals = goals.map(x => fix(x, o => { o.target = Math.abs(num(o.target)); if (o.ate != null && !DT.test(o.ate)) delete o.ate; return o.target > 0 ? o : null })).filter(Boolean);
    const cMembers = {};
    for (const [id, m] of Object.entries(members)) if (ID.test(id) && m && typeof m == "object") cMembers[id] = { ...m, name: str(m.name, 40) || "Alguém", aporte: num(m.aporte), t: num(m.t), t0: num(m.t0) };
    return { v: 1, members: cMembers, items: cItems, bills: cBills, goals: cGoals, del: del.filter(d => ID.test(d[0])) };
  }

  const api = { KEYS, newCode, valid, pretty, idOf, seal, open, pull, push, remove, lastVersion, merge, casalNew, casalValid, casalPretty, casalMerge };
  if (typeof module != "undefined") module.exports = api; else root.LaxSync = api;
})(this);
