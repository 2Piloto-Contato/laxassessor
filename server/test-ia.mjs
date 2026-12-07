/* Teste da IA do servidor com as frases de tests/frases.json.
   Manda cada frase para /understand (o mesmo código que roda na Cloudflare) e confere
   valor, subcategoria, tipo, conta e data. A descrição é livre (a IA escolhe as palavras),
   então só aparece como observação.

   Rodar (dentro de server/, com a chave no ambiente; nunca no código):
     ANTHROPIC_API_KEY=... node test-ia.mjs              (modelo do wrangler.toml / padrão: Haiku 5.5)
     ANTHROPIC_API_KEY=... CLAUDE_MODEL=claude-opus-5-5 node test-ia.mjs   (comparar com o Opus)
   Opções: -v mostra todas as frases; --n=10 roda só as 10 primeiras. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import worker from "./worker.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const verbose = process.argv.includes("-v");
const nArg = process.argv.find(a => a.startsWith("--n="));
if (!process.env.ANTHROPIC_API_KEY) {
  console.log("Sem ANTHROPIC_API_KEY no ambiente: nada a testar. Veja o comentário no topo do arquivo.");
  process.exit(0);
}
const model = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

/* as mesmas categorias que o app manda (catsPayload no index.html) */
const src = fs.readFileSync(path.join(here, "..", "parser.js"), "utf8") + "\n;globalThis.__C={CATS,INC,BIZ,BIZ_INC};";
const sandbox = { localStorage: { getItem: () => null }, module: { exports: {} }, console };
vm.createContext(sandbox); vm.runInContext(src, sandbox);
const { CATS, INC, BIZ, BIZ_INC } = sandbox.__C;
const subs = T => Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Object.keys(v.s)]));
const categorias = { pessoal: { gasto: subs(CATS), receita: subs(INC) }, empresa: { gasto: subs(BIZ), receita: subs(BIZ_INC) } };

const casos = JSON.parse(fs.readFileSync(path.join(here, "..", "tests", "frases.json"), "utf8")).slice(0, nArg ? +nArg.slice(4) : undefined);
const hoje = new Date().toISOString().slice(0, 10);
const env = { ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY, CLAUDE_MODEL: model, ALLOWED_ORIGINS: "https://teste.local" };

async function ask(text, conta) {
  const t0 = Date.now();
  const req = new Request("https://teste.local/understand", {
    method: "POST", headers: { origin: "https://teste.local", "content-type": "application/json" },
    body: JSON.stringify({ text, hoje, conta: conta || "pessoal", categorias: conta == "empresa" || conta === true ? categorias : { pessoal: categorias.pessoal } }),
  });
  const res = await worker.fetch(req, env, { waitUntil() { } });
  return { status: res.status, body: await res.json(), ms: Date.now() - t0 };
}

let ok = 0, fail = 0, erro = 0; const tempos = [];
const fila = [...casos.entries()];
async function trabalhador() {
  for (let x; (x = fila.shift());) {
    const [, c] = x;
    let r; try { r = await ask(c.f, c.conta) } catch (e) { r = { status: 0, body: { error: String(e) }, ms: 0 } }
    if (r.status != 200) { erro++; console.log(`! ${c.f}\n    erro ${r.status}: ${r.body.error}`); continue }
    tempos.push(r.ms);
    const got = (r.body.items || []).filter(i => i.valor != null);
    const errs = [], obs = [];
    if (got.length != c.e.length) errs.push(`esperava ${c.e.length} lançamento(s), veio ${got.length}`);
    c.e.forEach((e, i) => {
      const g = got[i]; if (!g) return;
      if (e.val != null && Math.abs(g.valor - e.val) > 0.001) errs.push(`#${i + 1} valor: esperava ${e.val}, veio ${g.valor}`);
      if (e.sub != null && g.subcategoria != e.sub) errs.push(`#${i + 1} subcategoria: esperava "${e.sub}", veio "${g.subcategoria}"`);
      if (e.cat != null && g.categoria != e.cat) errs.push(`#${i + 1} categoria: esperava "${e.cat}", veio "${g.categoria}"`);
      if (e.tipo != null && g.tipo != e.tipo) errs.push(`#${i + 1} tipo: esperava ${e.tipo}, veio ${g.tipo}`);
      if (e.conta != null && g.conta != e.conta) errs.push(`#${i + 1} conta: esperava ${e.conta}, veio ${g.conta}`);
      if (e.dias != null && g.dias_atras != e.dias) errs.push(`#${i + 1} dias atrás: esperava ${e.dias}, veio ${g.dias_atras}`);
      if (e.desc != null && g.descricao.toLowerCase() != e.desc.toLowerCase()) obs.push(`descrição "${g.descricao}" (esperava "${e.desc}")`);
    });
    const show = got.map(g => `${g.descricao} ${g.valor} (${g.subcategoria})`).join(" | ");
    if (errs.length) { fail++; console.log(`✗ ${c.f}\n    → ${show}\n    ${errs.join("\n    ")}`) }
    else { ok++; if (verbose) console.log(`✓ ${c.f}  →  ${show}${obs.length ? "   · " + obs.join("; ") : ""}`) }
  }
}
await Promise.all(Array.from({ length: 4 }, trabalhador));
tempos.sort((a, b) => a - b);
const med = tempos.length ? tempos[Math.floor(tempos.length / 2)] : 0;
console.log(`\n${model}: ${ok} ok, ${fail} com problema, ${erro} erro(s), de ${casos.length} frases · tempo mediano ${(med / 1000).toFixed(1)} s`);
process.exit(fail || erro ? 1 : 0);
