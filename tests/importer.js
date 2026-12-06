/* node tests/importer.js — confere a leitura dos extratos de exemplo em tests/extratos */
const I = require("../importer.js"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "extratos");
const want = {
  "nubank-conta.csv": [["2026-12-01", "gasto", 45.9, "iFood", "Delivery"], ["2026-12-02", "receita", 3000, "Pix · Empresa Acme"], ["2026-12-04", "gasto", 89.9, "Vivo", "Celular"], ["2026-12-05", "gasto", 1250, null, null, true]],
  "nubank-fatura.csv": [["2026-11-28", "gasto", 23.5, "Uber", "App de corrida"], ["2026-11-29", "gasto", 312.4, "Carrefour", "Mercado"], ["2026-12-02", "receita", 1500, null, null, true]],
  "itau.csv": [["2026-12-04", "receita", 5000, "Salario", "Salário"], ["2026-12-03", "gasto", 200, "Shell", "Combustível"], ["2026-12-04", "gasto", 98.76, "Sabesp", "Água"]],
  "inter.csv": [["2026-12-05", "gasto", 18.5, "Padaria Bom Pao", "Padaria & Café"], ["2026-12-04", "receita", 100, "Pix · Fulano"]],
  "extrato.ofx": [["2026-12-01", "gasto", 32.9, "McDonald's"], ["2026-12-03", "gasto", 150, "Enel", "Energia"], ["2026-12-02", "receita", 250]],
};
let ok = 0, bad = 0;
for (const [f, exp] of Object.entries(want)) {
  const { rows } = I.read(fs.readFileSync(path.join(dir, f), "utf8"));
  for (const [data, tipo, val, desc, sub, skip] of exp) {
    const r = rows.find(x => x.data == data && x.val == val);
    const err = !r ? "não achou" : r.tipo != tipo ? "tipo " + r.tipo : desc && r.desc != desc ? "desc " + r.desc : sub && r.sub != sub ? "sub " + r.sub : !!skip != !!r.skip ? "skip " + r.skip : "";
    if (err) { bad++; console.log("✗", f, data, val, err) } else ok++;
  }
  if (rows.some(x => /saldo/i.test(x.raw))) { bad++; console.log("✗", f, "linha de saldo entrou") }
}
console.log(`\n${ok} ok, ${bad} com problema`);
process.exit(bad ? 1 : 0);
