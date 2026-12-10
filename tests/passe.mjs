/* Passe da IA no app (index.html): pede o passe ao servidor, manda em cada pedido de IA
   e não atrasa nada com o servidor antigo (sem as rotas novas). Rodar: node tests/passe.mjs */
import fs from "fs"; import vm from "vm";
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const a = html.indexOf("const Passe=(()=>"), b = html.indexOf(" return r};", a) + " return r};".length;
if (a < 0 || b < a) { console.log("não achei o módulo Passe no index.html"); process.exit(1) }
const code = html.slice(a, b);
let ok = 0, bad = 0;
const eq = (x, y, m) => { if (JSON.stringify(x) === JSON.stringify(y)) ok++; else { bad++; console.log("FALHOU:", m, JSON.stringify(x), "≠", JSON.stringify(y)) } };
const tick = () => new Promise(r => setTimeout(r, 5));

function app(server, sub = {}) {
  const calls = [], ls = {};
  const ctx = { console: { warn() {} }, JSON, Date, Promise, window: {}, navigator: { onLine: true },
    setTimeout: (f, t) => t >= 3000 ? 0 : setTimeout(f, t),
    load: (k, d) => k in ls ? ls[k] : d, store: (k, v) => { ls[k] = v }, srvUrl: () => "https://srv", instId: () => "inst1", iaOk: () => true,
    Sub: { ok: false, token: null, item: null, apple: false, freeStart: () => Date.now() - 864e5, ...sub },
    fetch: async (u, o) => { const p = u.replace("https://srv", ""), body = JSON.parse(o.body); calls.push([p, body]); const [status, j] = server(p, body); return { status, json: async () => j } } };
  vm.createContext(ctx); vm.runInContext(code + ";this.aiFetch=aiFetch;this.Passe=Passe;", ctx);
  return { ctx, calls, ls, paths: () => calls.map(c => c[0]) };
}
const ate = () => Date.now() + 3 * 864e5;

{ // servidor antigo: /teste não existe (404). Pergunta uma vez e depois não atrasa mais
  const A = app(p => p == "/understand" ? [200, {}] : [404, { error: "não encontrado" }]);
  await A.ctx.aiFetch("/understand", { texto: "x" }); await A.ctx.aiFetch("/understand", { texto: "y" });
  eq(A.paths(), ["/teste", "/understand", "/understand"], "servidor antigo: pede o passe uma vez só");
  eq(A.calls[1][1].passe, "", "servidor antigo: passe vazio, o servidor ignora");
}
{ // teste grátis: pega o passe e manda junto
  const A = app(p => p == "/teste" ? [200, { ok: true, passe: "T1", passeAte: ate() }] : [200, {}]);
  await A.ctx.aiFetch("/understand", { texto: "x" }); await A.ctx.aiFetch("/intent", { texto: "y" });
  eq(A.paths(), ["/teste", "/understand", "/intent"], "teste: um pedido de passe");
  eq([A.calls[1][1].passe, A.calls[2][1].passe, A.calls[1][1].inst], ["T1", "T1", "inst1"], "teste: passe e id em cada pedido");
  eq(A.ls["lax.passe"].t, "teste", "teste: guardado como teste");
}
{ // assinante: manda o comprovante da loja para /assinatura
  const A = app(p => p == "/assinatura" ? [200, { ok: true, passe: "S1", passeAte: ate() }] : [200, {}], { ok: true, token: "tok-123456", item: "lax_anual" });
  await A.ctx.aiFetch("/understand", { texto: "x" });
  eq(A.paths(), ["/assinatura", "/understand"], "assinante: confere a assinatura");
  eq([A.calls[0][1].loja, A.calls[0][1].token, A.calls[0][1].produto], ["google", "tok-123456", "lax_anual"], "assinante: manda loja, comprovante e plano");
  eq(A.calls[1][1].passe, "S1", "assinante: manda o passe");
}
{ // assinatura inativa: cai no teste
  const A = app(p => p == "/assinatura" ? [200, { ok: false, motivo: "inativa" }] : p == "/teste" ? [200, { ok: true, passe: "T2", passeAte: ate() }] : [200, {}], { ok: true, token: "tok-123456", item: "lax_mensal", apple: true });
  await A.ctx.aiFetch("/understand", { texto: "x" });
  eq(A.paths(), ["/assinatura", "/teste", "/understand"], "inativa: tenta o teste");
  eq(A.calls[0][1].loja, "apple", "iPhone: loja apple");
}
{ // 402: pede outro passe (no máximo a cada 10 min)
  let n = 0;
  const A = app(p => p == "/teste" ? [200, { ok: true, passe: "T" + (++n), passeAte: ate() }] : [402, { code: "assinatura" }]);
  await A.ctx.aiFetch("/understand", { texto: "x" }); await tick();
  await A.ctx.aiFetch("/understand", { texto: "y" }); await tick();
  eq(A.paths(), ["/teste", "/understand", "/teste", "/understand"], "402: renova uma vez, não a cada pedido");
  eq(A.calls[3][1].passe, "T2", "402: o pedido seguinte leva o passe novo");
}
{ // IA não permitida: nada sai do aparelho para pedir passe
  const A = app(() => [200, {}]); A.ctx.iaOk = () => null;
  await A.ctx.Passe.renew(); eq(A.paths(), [], "sem permissão da IA: não pede passe");
}
console.log("passe:", ok, "certos,", bad, "errados"); process.exit(bad ? 1 : 0);
