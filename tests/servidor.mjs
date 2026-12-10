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

const { default: worker, Cota, Pacote } = await import("../server/worker.js");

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

/* ---------- passe da IA: só assinante, teste grátis ou código ---------- */
const SEG = { PASSE_SEGREDO: "segredo-de-teste" };
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", ...SEG, ACEITAR_SEM_PASSE: "0", COTA_TESTE_IP: "2" });
  const r0 = await call(env, "/intent", { text: "oi" }, { inst: A });
  ok(r0.status == 402 && (await r0.json()).code == "assinatura", "sem passe, a IA responde 402");
  const t = await (await call(env, "/teste", {}, { inst: A })).json();
  ok(t.ok && t.passe && t.ate - Date.now() > 6.9 * 864e5, "teste grátis: aparelho novo ganha passe de 7 dias");
  ok((await call(env, "/intent", { text: "oi", passe: t.passe }, { inst: A })).status == 200, "com o passe do teste, a IA responde");
  ok((await call(env, "/intent", { text: "oi", passe: t.passe }, { inst: B })).status == 402, "passe de outro aparelho não vale");
  const [c, sg] = t.passe.split("."), falso = Buffer.from(JSON.stringify({ i: A, t: "assinante", a: Date.now() + 9e9 })).toString("base64url") + "." + sg;
  ok((await call(env, "/intent", { text: "oi", passe: falso }, { inst: A })).status == 402, "passe alterado não vale");
  const t2 = await (await call(env, "/teste", {}, { inst: A })).json();
  ok(t2.ate == t.ate, "pedir de novo não reinicia o teste");
  await call(env, "/teste", {}, { inst: B });
  const t3 = await call(env, "/teste", {}, { inst: C });
  ok(t3.status == 429, "trocar o id do aparelho no mesmo IP não dá teste infinito");
  const velho = await (await call(env, "/teste", { desde: Date.now() - 8 * 864e5 }, { inst: C, ip: "5.5.5.5" })).json();
  ok(!velho.ok && velho.motivo == "fim", "teste que começou há 8 dias já acabou");
}
{
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", ...SEG, ACEITAR_SEM_PASSE: "1" });
  ok((await call(env, "/intent", { text: "oi" }, { inst: A })).status == 200, "transição: app antigo (sem o campo passe) continua usando");
  ok((await call(env, "/intent", { text: "oi", passe: "" }, { inst: A })).status == 402, "app novo sem passe não usa");
  const env2 = fakeEnv({ ANTHROPIC_API_KEY: "x" });
  ok((await call(env2, "/intent", { text: "oi", passe: "" }, { inst: A })).status == 200, "sem PASSE_SEGREDO o servidor funciona como antes");
}
{
  const hash = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", ...SEG, ACEITAR_SEM_PASSE: "0", CODIGOS: JSON.stringify({ [await hash("LAXTESTE1234ABCD")]: { tipo: "testador", ate: "2099-12-31", max: 2 } }) });
  const j = await (await call(env, "/codigo", { codigo: "LAXTESTE1234ABCD", inst: A })).json();
  ok(j.ok && j.passe && (await call(env, "/intent", { text: "oi", passe: j.passe }, { inst: A })).status == 200, "código de testador também libera a IA");
}
/* assinatura na Google Play (API de mentira) */
const pemDe = (der, tipo) => "-----BEGIN " + tipo + "-----\n" + Buffer.from(der).toString("base64").match(/.{1,64}/g).join("\n") + "\n-----END " + tipo + "-----\n";
const realFetch = globalThis.fetch;
{
  const kp = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const sa = JSON.stringify({ client_email: "lax@teste.iam.gserviceaccount.com", private_key: pemDe(await crypto.subtle.exportKey("pkcs8", kp.privateKey), "PRIVATE KEY") });
  const subs = { TOKATIVO: { subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", lineItems: [{ productId: "lax_anual", expiryTime: new Date(Date.now() + 300 * 864e5).toISOString() }] },
    TOKCANCEL: { subscriptionState: "SUBSCRIPTION_STATE_CANCELED", lineItems: [{ productId: "lax_mensal", expiryTime: new Date(Date.now() + 5 * 864e5).toISOString() }] },
    TOKVENCIDO: { subscriptionState: "SUBSCRIPTION_STATE_EXPIRED", lineItems: [{ productId: "lax_mensal", expiryTime: new Date(Date.now() - 864e5).toISOString() }] } };
  let jwtOk = false;
  globalThis.fetch = async (u, i) => {
    u = String(u);
    if (u.startsWith("https://oauth2.googleapis.com/token")) {
      const a = new URLSearchParams(i.body).get("assertion").split(".");
      jwtOk = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", kp.publicKey, Buffer.from(a[2], "base64url"), new TextEncoder().encode(a[0] + "." + a[1]));
      return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
    }
    const m = u.match(/applications\/com\.laxassessor\.app\/purchases\/subscriptionsv2\/tokens\/(\w+)$/);
    if (m && i.headers.authorization == "Bearer tok") return subs[m[1]] ? new Response(JSON.stringify(subs[m[1]])) : new Response("{}", { status: 404 });
    return new Response("?", { status: 500 });
  };
  const env = fakeEnv({ ANTHROPIC_API_KEY: "x", ...SEG, ACEITAR_SEM_PASSE: "0", GOOGLE_PLAY_SA: sa, ASSINATURA_APARELHOS: "2" });
  const as = (token, inst, produto = "lax_anual") => call(env, "/assinatura", { loja: "google", token, produto }, { inst }).then(r => r.json());
  const a = await as("TOKATIVO", A);
  ok(jwtOk, "Google: o pedido de acesso vai assinado com a chave da conta de serviço");
  ok(a.ok && a.passe && a.passeAte <= Date.now() + 2 * 864e5 + 1000, "Google: assinatura ativa ganha passe curto (2 dias)");
  ok((await call(env, "/foto", { image: "QUJD", passe: a.passe }, { inst: A })).status == 200, "Google: assinante usa a IA");
  ok((await as("TOKCANCEL", B, "lax_mensal")).ok, "Google: cancelada ainda vale até o fim do período pago");
  ok((await as("TOKVENCIDO", B, "lax_mensal")).motivo == "inativa", "Google: vencida não libera");
  ok((await as("TOKNADA", B)).motivo == "inativa", "Google: comprovante que a Google não conhece não libera");
  await as("TOKATIVO", B);
  ok((await as("TOKATIVO", C)).motivo == "esgotado", "Google: o mesmo comprovante libera no máximo os aparelhos do limite");
  ok((await call(fakeEnv({ ...SEG }), "/assinatura", { loja: "google", token: "TOKATIVO", produto: "lax_anual" }, { inst: A })).status == 501, "Google: sem a conta de serviço configurada, responde 501 e o app segue");
}
/* assinatura na Apple (API de mentira) */
{
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const p8 = pemDe(await crypto.subtle.exportKey("pkcs8", kp.privateKey), "PRIVATE KEY");
  const jws = o => "e30." + Buffer.from(JSON.stringify(o)).toString("base64url") + ".x";
  const tx = (status, o) => ({ data: [{ lastTransactions: [{ status, signedTransactionInfo: jws({ bundleId: "com.laxassessor.app", productId: "lax_trimestral", expiresDate: Date.now() + 30 * 864e5, ...o }) }] }] });
  const lojas = { "2000000123456781": tx(1), "2000000123456782": tx(5, { revocationDate: Date.now() }), "2000000123456783": tx(1, { bundleId: "com.outro.app" }) };
  let jwtOk = false, hosts = [];
  globalThis.fetch = async (u, i) => {
    u = String(u); const m = u.match(/^(https:\/\/[^/]+)\/inApps\/v1\/subscriptions\/(\d+)$/);
    if (!m) return new Response("?", { status: 500 });
    hosts.push(m[1]);
    const a = i.headers.authorization.slice(7).split(".");
    jwtOk = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, kp.publicKey, Buffer.from(a[2], "base64url"), new TextEncoder().encode(a[0] + "." + a[1]));
    // tudo fica no ambiente de testes (TestFlight): a produção não acha
    if (m[1].includes("sandbox") && lojas[m[2]]) return new Response(JSON.stringify(lojas[m[2]]));
    return new Response("{}", { status: 404 });
  };
  const env = fakeEnv({ ...SEG, APPLE_IAP_KEY: p8, APPLE_KEY_ID: "ABC123", APPLE_ISSUER_ID: "iss" });
  const as = (token, inst) => call(env, "/assinatura", { loja: "apple", token, produto: "lax_trimestral" }, { inst }).then(r => r.json());
  const a = await as("2000000123456781", A);
  ok(a.ok && a.passe && jwtOk, "Apple: assinatura do TestFlight é achada no ambiente de testes, com o pedido assinado (ES256)");
  ok(hosts[0].includes("api.storekit.itunes") && hosts[1].includes("sandbox"), "Apple: procura primeiro na produção");
  ok((await as("2000000123456782", B)).motivo == "inativa", "Apple: reembolsada (revogada) não libera");
  ok((await as("2000000123456783", B)).motivo == "inativa", "Apple: comprovante de outro app não libera");
  ok((await as("abcdefgh", B)).motivo == "inativa", "Apple: id que não é número é recusado sem ir à Apple");
}
globalThis.fetch = realFetch;

/* ---------- sincronização com versão (Durable Object PACOTE) ---------- */
function fakePacotes() {
  const objs = new Map();
  const mk = () => { const m = new Map(); let alarm = null;
    const storage = { get: async k => Array.isArray(k) ? new Map(k.filter(x => m.has(x)).map(x => [x, structuredClone(m.get(x))])) : structuredClone(m.get(k)),
      put: async o => { for (const [k, v] of Object.entries(o)) m.set(k, structuredClone(v)) }, delete: async k => { for (const x of [].concat(k)) m.delete(x) },
      deleteAll: async () => m.clear(), setAlarm: async t => { alarm = t }, deleteAlarm: async () => { alarm = null } };
    return { obj: new Pacote({ storage }), m, get alarm() { return alarm } } };
  return { objs, idFromName: n => n, get: id => { if (!objs.has(id)) objs.set(id, mk()); const o = objs.get(id); return { fetch: (u, i) => o.obj.fetch(new Request(u, i)) } } };
}
function fakeKV() { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v) }, delete: async k => { m.delete(k) } } }
const syncCall = (env, id, method, body) => worker.fetch(new Request("https://srv/sync/" + id, { method, ...(body ? { body: JSON.stringify(body) } : {}), headers: { origin: "https://localhost", "cf-connecting-ip": "7.7.7.7" } }), env, ctx);
{
  const PAC = fakePacotes(), KV = fakeKV(), env = { ALLOWED_ORIGINS: "https://localhost", PACOTE: PAC, SYNC: KV };
  const id = "a".repeat(64), id2 = "b".repeat(64);
  const g0 = await (await syncCall(env, id, "GET")).json();
  ok(g0.empty && g0.v === 0, "pacote novo: vazio, versão 0");
  const p1 = await syncCall(env, id, "PUT", { iv: "i1", ct: "c1", base: 0 });
  ok(p1.status == 200 && (await p1.json()).v == 1, "grava com a versão certa e passa para a versão 1");
  const p2 = await syncCall(env, id, "PUT", { iv: "i2", ct: "c2", base: 0 });
  const j2 = await p2.json();
  ok(p2.status == 409 && j2.v == 1, "grava com versão velha: 409 (outro aparelho gravou antes)");
  ok((await (await syncCall(env, id, "GET")).json()).ct == "c1", "o 409 não estraga o que estava gravado");
  ok((await (await syncCall(env, id, "PUT", { iv: "i3", ct: "c3" })).json()).v == 2, "app antigo (sem base) continua gravando");
  const big = "x".repeat(2_500_000);
  await syncCall(env, id, "PUT", { iv: "i4", ct: big, z: true, base: 2 });
  const g4 = await (await syncCall(env, id, "GET")).json();
  ok(g4.ct == big && g4.z === true && g4.v == 3 && PAC.objs.get(id).m.get("meta").n == 3, "pacote grande vai em pedaços e volta inteiro");
  await syncCall(env, id, "PUT", { iv: "i5", ct: "pequeno", base: 3 });
  ok(!PAC.objs.get(id).m.has("c1") && (await (await syncCall(env, id, "GET")).json()).ct == "pequeno", "pacote que diminui não deixa pedaço velho");
  ok(PAC.objs.get(id).alarm > Date.now() + 364 * 864e5, "pacote sem uso some depois de 1 ano");
  await new Promise(r => setTimeout(r, 0));
  ok(JSON.parse(KV.m.get("s:" + id)).ct == "pequeno", "guarda cópia no KV para o servidor antigo");
  KV.m.set("s:" + id2, JSON.stringify({ iv: "v", ct: "antigo", z: false }));
  const gv = await (await syncCall(env, id2, "GET")).json();
  ok(gv.ct == "antigo" && gv.v === 0, "pacote de antes do Durable Object ainda é lido do KV");
  ok((await syncCall(env, id2, "PUT", { iv: "n", ct: "novo", base: 0 })).status == 200, "e a primeira gravação nova passa para o Durable Object");
  await syncCall(env, id, "DELETE");
  ok((await (await syncCall(env, id, "GET")).json()).empty && !KV.m.has("s:" + id), "apagar tira do Durable Object e do KV");
}
/* o app (laxsync.js) contra o servidor: dois aparelhos ao mesmo tempo não desfazem uma exclusão */
{
  const { createRequire } = await import("node:module");
  const S = createRequire(import.meta.url)("../laxsync.js");
  const env = { ALLOWED_ORIGINS: "https://localhost", PACOTE: fakePacotes(), SYNC: fakeKV() };
  globalThis.fetch = (u, i = {}) => worker.fetch(new Request(u, { ...i, headers: { ...(i.headers || {}), origin: "https://localhost" } }), env, ctx);
  const code = S.newCode(), srv = "https://srv";
  const snap = (ids, del = [], t = 1) => ({ v: 1, mod: { "lax.items": t, "lax.del": t }, data: { "lax.items": JSON.stringify(ids.map(id => ({ id, val: 1, data: "2026-12-01", mt: 1 }))), "lax.del": JSON.stringify(del) } });
  // os dois aparelhos leem a mesma versão
  await S.push(srv, code, snap([1, 2, 3]));
  const remA = await S.pull(srv, code), vA = await S.lastVersion(code);   // o segundo aparelho leu esta mesma versão
  // A apaga o 2 e grava
  const A2 = S.merge(snap([1, 3], [[2, 50]], 50), remA);
  await S.push(srv, code, A2);
  // B leu antes e tenta gravar sem saber da exclusão: tem que receber conflito
  let conflito = false;
  try { await S.push(srv, code, S.merge(snap([1, 2, 3, 4], [], 40), remA), "", { base: vA }) } catch (e) { conflito = !!e.conflict }
  ok(conflito, "app: quem gravou com versão velha recebe conflito");
  // B junta de novo e grava: a exclusão do 2 continua valendo e o 4 entra
  const rem2 = await S.pull(srv, code);
  await S.push(srv, code, S.merge(snap([1, 2, 3, 4], [], 40), rem2));
  const fim = JSON.parse((await S.pull(srv, code)).data["lax.items"]).map(x => x.id).sort();
  ok(fim.join() == "1,3,4", "app: depois de juntar de novo, a exclusão não volta (" + fim + ")");
  globalThis.fetch = realFetch;
}
console.log(fails ? `${fails} de ${n} falharam` : `servidor: ${n} de ${n} certos`);
process.exit(fails ? 1 : 0);
