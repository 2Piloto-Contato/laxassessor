/* Banco de testes do entendimento de fala do Lax.
   Rodar:  node tests/run.js        (mostra só o que falhou)
           node tests/run.js -v     (mostra tudo)
   Cada caso em frases.json: {"f": frase, "e": [esperado por lançamento]}.
   Campos do esperado (todos opcionais): val, sub, cat, desc, tipo, conta, dias (0 = hoje, 1 = ontem...), rec (dia da conta fixa).
   "e": [] quer dizer: não deve virar lançamento com valor. */
global.localStorage = { getItem: () => null };
const path = require("path"), fs = require("fs");
const { understand } = require(path.join(__dirname, "..", "parser.js"));
const casos = JSON.parse(fs.readFileSync(path.join(__dirname, "frases.json"), "utf8"));
const verbose = process.argv.includes("-v");
const dia = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
let ok = 0, fail = 0;
for (const c of casos) {
  const got = understand(c.f, c.conta || false).filter(p => p.val != null);
  const errs = [];
  if (got.length != c.e.length) errs.push(`esperava ${c.e.length} lançamento(s), veio ${got.length}`);
  c.e.forEach((e, i) => {
    const g = got[i]; if (!g) return;
    for (const k of ["val", "sub", "cat", "desc", "tipo", "conta", "onde"]) if (e[k] != null && g[k] != e[k]) errs.push(`#${i + 1} ${k}: esperava "${e[k]}", veio "${g[k]}"`);
    if (e.dias != null && g.data != dia(e.dias)) errs.push(`#${i + 1} data: esperava ${dia(e.dias)}, veio ${g.data}`);
    if (e.rec != null && g.recDay != e.rec) errs.push(`#${i + 1} conta fixa: esperava dia ${e.rec}, veio ${g.recDay}`);
  });
  const show = got.map(g => `${g.desc} ${g.val} (${g.sub})`).join(" | ");
  if (errs.length) { fail++; console.log("✗ " + c.f + "\n    → " + show + "\n    " + errs.join("\n    ")) }
  else { ok++; if (verbose) console.log("✓ " + c.f + "  →  " + show) }
}
console.log(`\n${ok} ok, ${fail} com problema, de ${casos.length} frases`);
process.exit(fail ? 1 : 0);
