/* Testes do servidor (server/worker.js) sem internet e sem instalar nada: só Node 22 ou mais novo.
   A API da Anthropic é trocada por uma de mentira e o Durable Object da cota roda com o SQLite do próprio Node.
   Confere a cota diária da IA (por aparelho, por IP e no total), os códigos de acesso e que a voz na nuvem segue desligada.
   Rodar: node tests/servidor.mjs */
import { register } from "node:module";
import { DatabaseSync } from "node:sqlite";

const stub = `export default class Anthropic { constructor(){ this.beta = { messages: { create: async () => ({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify({ items: [], acao: "oi", periodo: "mes", valor: null, categoria: null }) }] }) } } } }
Anthropic.RateLimitError = class extends Error {}; Anthropic.APIError = class extends Error {};`;
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(s, c, next) { if (s == "@anthropic-ai/sdk") return { url: "data:text/javascript," + ${JSON.stringify(encodeURIComponent(stub))}, shortCircuit: true }; return next(s, c) }`));

const { default: worker, Cota } = await import("../server/worker.js");

let fails = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fails++; console.log("✗ " + msg) } else if (process.argv.includes("-v")) console.log("✓ " + msg) };

function fakeEnv(vars) {
  const db = new DatabaseSync(":memory:");
  const sql = { exec: (q, ...p) => { if (/^\s*(CREATE|DELETE|INSERT)/i.test(q) && !p.length) { db.exec(q); return { toArray: () => [] } }
    const st = db.prepare(q); if (/^\s*SELECT/i.test(q)) { const rows = st.all(...p); return { toArray: () => rows } } st.run(...p); return { toArray: () => [] } } };
  const obj = new Cota({ storage: { sql } });
  return { ALLOWED_ORIGINS: "https://localhost", COTA: { idFromName: n => n, get: () => ({ fetch: (u, i) => obj.fetch(new Request(u, i)) }) }, ...vars };
}
const ctx = { waitUntil() {} };
const call = (env, path, body, { inst, ip = "1.1.1.1", origin = "https://localhost" } = {}) =>
  worker.fetch(new Request("https://srv" + path, { method: "POST", body: JSON.stringify({ ...(body || {}), ...(inst && path != "/codigo" ? { inst } : {}) }),
    headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip } }), env, ctx);
const A = "a".repeat(32), B = "b".repeat(32), C = "c".repeat(32);

/* cota por aparelho */
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", COTA_IA_APARELHO: "3", COTA_IA_IP: "100", COTA_IA_DIA: "100" });
  const st = []; for (let i = 0; i < 4; i++) st.push((await call(env, "/intent", { text: "oi lax" }, { inst: A })).status);
  ok(st.join() == "200,200,200,429", "aparelho: 3 chamadas passam e a 4ª recebe 429 (" + st + ")");
  const r = await call(env, "/intent", { text: "oi" }, { inst: B });
  ok(r.status == 200, "outro aparelho no mesmo IP continua usando");
  const j = await (await call(env, "/intent", { text: "oi" }, { inst: A })).json();
  ok(j.code == "cota" && j.qual == "aparelho", "a resposta diz que foi a cota do aparelho");
}
/* cota por IP e total */
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", COTA_IA_APARELHO: "100", COTA_IA_IP: "2", COTA_IA_DIA: "3" });
  const s1 = [(await call(env, "/understand", { text: "gastei 10" }, { inst: A })).status, (await call(env, "/understand", { text: "gastei 10" }, { inst: B })).status, (await call(env, "/understand", { text: "x" }, { inst: C })).status];
  ok(s1.join() == "200,200,429", "IP: trocar o id do aparelho não fura o limite do IP (" + s1 + ")");
  const s2 = [(await call(env, "/understand", { text: "x" }, { inst: C, ip: "2.2.2.2" })).status, (await call(env, "/understand", { text: "x" }, { inst: C, ip: "3.3.3.3" })).status];
  ok(s2.join() == "200,429", "total: o teto do servidor para tudo no dia (" + s2 + ")");
  const sem = await call(env, "/understand", { text: "x" }, { ip: "4.4.4.4" });
  ok(sem.status == 429, "app antigo sem id também conta no total");
}
/* foto tem cota própria e conta no IP */
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", COTA_FOTO_APARELHO: "1", COTA_IA_IP: "100" });
  const img = { image: "QUJD", mime: "image/jpeg" };
  const s = [(await call(env, "/foto", img, { inst: A })).status, (await call(env, "/foto", img, { inst: A })).status, (await call(env, "/intent", { text: "oi" }, { inst: A })).status];
  ok(s.join() == "200,429,200", "foto: cota separada das frases (" + s + ")");
}
/* origem de fora continua barrada, e /tts continua desligado */
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x" });
  ok((await call(env, "/intent", { text: "oi" }, { inst: A, origin: "https://outro.site" })).status == 403, "origem desconhecida recebe 403");
  ok((await call(env, "/tts", { text: "oi" }, { inst: A })).status == 410, "voz na nuvem segue desligada (410)");
  ok((await call(env, "/sync/" + "0".repeat(64), {}, { inst: A })).status != 429, "sincronização não gasta a cota da IA");
}
/* códigos de acesso */
{
  const hash = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const CODIGOS = JSON.stringify({ [await hash("LAXTESTE1234ABCD")]: { tipo: "testador", ate: "2099-12-31", max: 2 }, [await hash("LAXVELHO1234ABCD")]: { tipo: "revisao", ate: "2020-01-01", max: 5 } });
  const env = fakeEnv({ CODIGOS, COTA_CODIGO_IP: "8" });
  const r = async (codigo, inst, ip) => (await call(env, "/codigo", { codigo, inst }, { ip })).json();
  const a = await r("lax-teste-1234-abcd", A);
  ok(a.ok && a.tipo == "testador" && a.ate == "2099-12-31", "código certo, com traços e minúsculas, libera");
  ok((await r("LAX-TESTE-1234-ABCD", A)).ok, "o mesmo aparelho pode digitar de novo");
  ok((await r("LAX-TESTE-1234-ABCD", B)).ok, "segundo aparelho entra");
  const c = await r("LAX-TESTE-1234-ABCD", C);
  ok(!c.ok && c.motivo == "esgotado", "terceiro aparelho passa do limite de usos");
  ok((await r("LAX-ERRADO-0000-0000", A)).motivo == "invalido", "código errado não libera");
  ok((await r("LAX-VELHO-1234-ABCD", A)).motivo == "invalido", "código vencido não libera");
  ok((await r("LAX-TESTE-1234-ABCD", "nao-e-id")).motivo == "invalido", "sem id do aparelho não libera");
  const env2 = fakeEnv({ CODIGOS, COTA_CODIGO_IP: "3" });
  const t = []; for (let i = 0; i < 4; i++) t.push((await (await call(env2, "/codigo", { codigo: "LAXCHUTE000" + i, inst: A }, { ip: "9.9.9.9" })).json()).motivo);
  ok(t[3] == "tentativas", "muitas tentativas no mesmo IP são barradas (" + t + ")");
}
console.log(fails ? `${fails} de ${n} falharam` : `servidor: ${n} de ${n} certos`);
process.exit(fails ? 1 : 0);
