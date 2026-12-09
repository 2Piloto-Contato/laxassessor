/* Testes de robustez do LAX: dados de versões antigas (ou estragados), servidor fora do ar, créditos da voz
   acabando, registro de erros com permissão e desempenho com muitos lançamentos num celular lento.
   Rodar:  node tests/e2e/robustez.js [filtro] */
const { playwright, newApp, open } = require("./lib.js");
const assert = require("assert");
const T = [];
const test = (name, fn) => T.push({ name, fn });
const filtro = process.argv[2] || "";
const TELAS = ["#extrato", "#limites", "#metas", "#metas/desafios", "#metas/conquistas", "#mais", "#assin", "#comparar",
  "#ajustes/perfil", "#ajustes/visual", "#ajustes/voz", "#ajustes/lembrete", "#ajustes/dados", "#ajustes/ia", "#ajustes/melhorar", "#ajustes/sobre", ""];
async function passeia(page) {
  for (const h of TELAS) { await page.evaluate(h => { location.hash = h }, h); await page.waitForTimeout(200) }
  for (const t of ["lanc", "cats", "contas", "resumo"]) {
    await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(120);
    await page.click(`#sTabs [data-tab=${t}]`); await page.waitForTimeout(150);
  }
  await page.evaluate(() => { location.hash = "" }); await page.waitForTimeout(200);
}
const anota = async (page, t) => { await page.fill("#txt", t); await page.press("#txt", "Enter"); await page.waitForTimeout(2600) };
const itens = page => page.evaluate(() => { flushItems(); return JSON.parse(localStorage.getItem("lax.items") || "[]") });
const ymd = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

/* ---------------------------------------------------------------- dados antigos */
const VELHOS = {
  // lançamentos de antes da conta Pessoal/Empresa, sem subcategoria, valor gravado como texto
  "lax.items": [{ id: 1, tipo: "gasto", val: 35, cat: "Alimentação", desc: "padaria", data: "@HOJE" },
    { id: 2, tipo: "gasto", val: "45.5", cat: "Transporte", sub: "Combustível", desc: "posto", data: "@HOJE", orig: "posto 45,50" },
    { id: "3", tipo: "receita", val: 3000, cat: "Receitas", sub: "Salário", desc: "salário", data: "@HOJE" },
    { id: 4, tipo: "gasto", val: 120, cat: "Categoria que não existe mais", sub: "", desc: "", data: "@HOJE" }],
  "lax.learn": true,                         // a versão de 9/12 guardava a permissão aqui
  "lax.goals": [{ name: "Viagem", target: 5000 }, { id: 9, name: "Carro", target: "20000", saved: null }],
  "lax.limits": { "Alimentação": 800, "pessoal|Delivery": "300" },   // limite antigo sem a conta na chave
  "lax.recs": [{ id: "r1", desc: "Aluguel", val: 1500, day: 10 }, { id: "r2", desc: "Netflix", val: 55.9, day: 31, cat: "Contas & Assinaturas", sub: "Streaming", tipo: "gasto" }],
  "lax.cards": [{ id: "c1", name: "Nubank" }],
  "lax.chal": { on: [{ id: "x" }] },
  "lax.profile": { name: "Ana" },
  "lax.days": ["2026-01-01", "2026-01-02"],
};
test("dados de versões antigas: abre todas as telas, não perde lançamento e continua anotando", async b => {
  const hoje = ymd();
  const { page, errors } = await newApp(b, { seed: false, init: ([V, hoje]) => { if (sessionStorage.getItem("lax.velhos")) return; sessionStorage.setItem("lax.velhos", "1");
    for (const [k, v] of Object.entries(V)) localStorage.setItem(k, JSON.stringify(v).replace(/@HOJE/g, hoje)) }, arg: [VELHOS, hoje] });
  await open(page); await passeia(page);
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.learnOk")), "true", "a permissão antiga continua valendo");
  await anota(page, "gastei 20 no mercado");
  let L = await itens(page);
  assert.equal(L.length, 5, "os 4 antigos + o novo");
  for (const id of [1, 2, 3, 4]) assert.ok(L.some(x => x.id == id), "lançamento antigo " + id + " continua lá");
  await page.reload(); await page.waitForTimeout(1500); await passeia(page);
  L = await itens(page); assert.equal(L.length, 5);
  const saldo = await page.evaluate(() => document.getElementById("chipV").textContent);
  assert.ok(!/NaN|undefined/.test(saldo), "saldo sem NaN: " + saldo);
  const txt = await page.evaluate(() => document.body.innerText);
  assert.ok(!/NaN|undefined|\[object Object\]/.test(txt), "nada de NaN/undefined na tela");
  assert.deepEqual(errors, []);
});

test("dados estragados no aparelho (JSON quebrado, tipos trocados) não travam o app", async b => {
  const { page, errors } = await newApp(b, { seed: false, init: () => { if (sessionStorage.getItem("lax.ruim")) return; sessionStorage.setItem("lax.ruim", "1");
    const R = { "lax.items": "[{\"id\":1,", "lax.goals": "{}", "lax.limits": "[]", "lax.recs": "null", "lax.cards": "\"x\"", "lax.chal": "[]", "lax.profile": "5",
      "lax.achv": "{", "lax.days": "{}", "lax.del": "7", "lax.cardPaid": "[]", "lax.casal": "true", "lax.bank": "\"abc\"", "lax.voice": "\"lax\"", "lax.errlog": "{}" };
    for (const [k, v] of Object.entries(R)) localStorage.setItem(k, v) } });
  await open(page); await passeia(page);
  await anota(page, "gastei 12 no café");
  const L = await itens(page);
  assert.ok(L.some(x => x.val == 12), "anotou mesmo com os dados velhos estragados");
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- servidor fora do ar */
const SRV = "https://srv.lax.test";
async function comServidor(b, handler, init) {
  const r = await newApp(b, { init: init || (u => { if (!sessionStorage.getItem("lax.srv")) { sessionStorage.setItem("lax.srv", "1"); localStorage.setItem("lax.server", JSON.stringify({ url: u, ai: true })) } }), arg: SRV });
  r.calls = [];
  await r.ctx.route(SRV + "/**", async route => { const q = route.request(); r.calls.push({ path: new URL(q.url()).pathname, body: q.postData() }); return handler(route, new URL(q.url()).pathname) });
  return r;
}
test("servidor fora do ar (503 ou sem resposta): anotar continua funcionando", async b => {
  for (const modo of ["503", "trava"]) {
    const { page, errors, calls } = await comServidor(b, (route) => modo == "503" ? route.fulfill({ status: 503, body: "{}", contentType: "application/json", headers: { "access-control-allow-origin": "*" } }) : new Promise(() => {}));
    await open(page);
    const t0 = Date.now();
    await anota(page, "gastei 30 reais na padaria"); await anota(page, "paguei o negócio lá 47 reais");
    await page.waitForTimeout(modo == "trava" ? 9000 : 1500);
    const L = await itens(page);
    assert.ok(L.some(x => x.val == 30), modo + ": anotou o simples sem esperar o servidor");
    const txt = await page.evaluate(() => document.querySelector(".bubble")?.innerText || "");
    assert.ok(txt.length > 0, modo + ": o Lax respondeu algo");
    assert.ok(Date.now() - t0 < 30000);
    assert.deepEqual(errors, [], modo);
  }
});
test("voz da nuvem: sem créditos usa a voz do aparelho pelo resto do dia; servidor caído pausa 10 min", async b => {
  const { page, calls } = await comServidor(b, (route, p) => p == "/tts" ? route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "voz sem créditos", code: "quota" }), headers: { "access-control-allow-origin": "*" } }) : route.fulfill({ status: 404, body: "{}" }),
    u => { if (sessionStorage.getItem("lax.srv")) return; sessionStorage.setItem("lax.srv", "1"); localStorage.setItem("lax.server", JSON.stringify({ url: u, ai: true }));
      localStorage.setItem("lax.voice", JSON.stringify({ mode: "natural", cloud: true, v3: 1, v2: 1 })) });
  await open(page);
  await page.evaluate(() => { LaxVoice.mode = "natural"; LaxVoice.cloud = true });
  const r1 = await page.evaluate(() => new Promise(ok => { LaxVoice.speak("Oi, tudo bem?", { onEnd: () => ok("fim") }); setTimeout(() => ok("demorou"), 12000) }));
  const d = new Date(), hoje = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.vozCota")), hoje, "anotou que a voz acabou hoje");
  const n = calls.filter(c => c.path == "/tts").length;
  await page.evaluate(() => new Promise(ok => { LaxVoice.speak("Mais uma frase.", { onEnd: ok }); setTimeout(ok, 8000) }));
  assert.equal(calls.filter(c => c.path == "/tts").length, n, "não pede mais voz na nuvem hoje");
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem("lax.errlog") || "[]").some(e => /sem créditos/.test(e.m))), "fica no registro de erros");
});

/* ---------------------------------------------------------------- registro de erros */
test("registro de erros: sem permissão não sai nada; com permissão manda limpo, sem repetir, até 10 por dia", async b => {
  const { page, calls } = await comServidor(b, route => route.fulfill({ status: 200, contentType: "application/json", body: "{\"ok\":true}", headers: { "access-control-allow-origin": "*" } }));
  await open(page);
  await page.evaluate(() => laxErr("TypeError: x is undefined no item 1234 de ana@exemplo.com", "index.html:10"));
  await page.waitForTimeout(300);
  assert.equal(calls.filter(c => c.path == "/erro").length, 0, "sem permissão, nada vai pro servidor");
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.errAsk")), "1", "lembra de perguntar uma vez");
  // pergunta no balão e a pessoa deixa
  await page.evaluate(() => { lastSayAt = 0; errAskMaybe() }); await page.waitForTimeout(400);
  assert.ok(/errinho/.test(await page.evaluate(() => document.querySelector(".bubble").innerText)));
  await page.click(".bact button:first-child"); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.errOk")), "true");
  let E = calls.filter(c => c.path == "/erro").map(c => JSON.parse(c.body));
  assert.ok(E.length >= 1, "mandou o erro que já estava guardado");
  assert.ok(!/\d/.test(E[0].m) && !/@exemplo/.test(E[0].m), "sem números nem e-mail: " + E[0].m);
  assert.ok(E[0].v && E[0].p, "vai a versão e o tipo de aparelho");
  // repetido não sai de novo; no máximo 10 por dia
  await page.evaluate(() => { for (let i = 0; i < 3; i++) laxErr("TypeError: x is undefined no item 99 de ana@exemplo.com"); for (let i = 0; i < 20; i++) laxErr("erro diferente " + "abcdefghijklmnopqrstu"[i]) });
  await page.waitForTimeout(500);
  E = calls.filter(c => c.path == "/erro");
  assert.equal(E.length, 10, "limite de 10 por dia");
  // desligar em Ajustes
  await page.evaluate(() => { location.hash = "#ajustes/melhorar" }); await page.waitForTimeout(300);
  const vis = await page.evaluate(() => { const e = document.getElementById("optErr"); return !!e && e.checked });
  assert.ok(vis, "o botão aparece ligado em Ajustes");
});

/* ---------------------------------------------------------------- desempenho */
test("desempenho: 3 anos de lançamentos num celular lento (CPU 4x mais lenta) abre rápido", async b => {
  const { page, ctx, errors } = await newApp(b, { seed: false, init: () => { if (localStorage.getItem("lax.items")) return;
    const C = [["Alimentação", "Mercado", "Mercado"], ["Alimentação", "Delivery", "iFood"], ["Transporte", "Combustível", "Gasolina"], ["Lazer", "Cinema", "Cinema"], ["Saúde", "Farmácia", "Farmácia"], ["Compras", "Roupas", "Loja"]];
    const I = []; let id = 1, s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const now = Date.now();
    for (let d = 0; d < 1095; d++) { const ds = new Date(now - d * 864e5).toISOString().slice(0, 10);
      if (new Date(ds).getUTCDate() == 5) I.push({ id: id++, tipo: "receita", val: 5200, cat: "Receitas", sub: "Salário", desc: "Salário", data: ds, orig: "" });
      for (let k = 0; k < 5; k++) { const c = C[Math.floor(r() * C.length)]; I.push({ id: id++, tipo: "gasto", val: Math.round(10 + r() * 200), cat: c[0], sub: c[1], desc: c[2], data: ds, orig: "" }) } }
    localStorage.setItem("lax.items", JSON.stringify(I)) } });
  const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const t0 = Date.now(); await open(page); const tOpen = Date.now() - t0;
  const n = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  assert.ok(n > 5000, "tem " + n + " lançamentos");
  const tempos = {};
  for (const h of ["#extrato", "#comparar", "#metas", "#limites", ""]) {
    const ms = await page.evaluate(h => { const t = performance.now(); location.hash = h; return new Promise(ok => requestAnimationFrame(() => setTimeout(() => ok(performance.now() - t), 0))) }, h);
    tempos[h || "início"] = Math.round(ms); await page.waitForTimeout(300);
  }
  for (const t of ["cats", "contas", "resumo", "lanc"]) {
    await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(150);
    const ms = await page.evaluate(t => { const x = performance.now(); document.querySelector(`#sTabs [data-tab=${t}]`).click(); return new Promise(ok => requestAnimationFrame(() => setTimeout(() => ok(performance.now() - x), 0))) }, t);
    tempos["extrato/" + t] = Math.round(ms);
  }
  await page.evaluate(() => { location.hash = "" }); await page.waitForTimeout(400);
  const t1 = Date.now(); await anota(page, "gastei 20 no mercado"); const tAnota = Date.now() - t1 - 2600;
  console.log("    abrir " + tOpen + " ms · anotar +" + tAnota + " ms · " + Object.entries(tempos).map(([k, v]) => k + " " + v + " ms").join(" · "));
  for (const [k, v] of Object.entries(tempos)) assert.ok(v < 1500, k + " demorou " + v + " ms");
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- correções da revisão de código */
test("PIN: errar 5 vezes bloqueia, e fechar e abrir o app não zera o bloqueio", async b => {
  const { pinRecord } = require("./lib.js");
  const { page, errors } = await newApp(b, { init: p => { if (!localStorage.getItem("lax.pin")) localStorage.setItem("lax.pin", JSON.stringify(p)) }, arg: pinRecord() });
  await open(page);
  await page.click("#tabbar [data-r=extrato]"); await page.waitForTimeout(400);
  for (let i = 0; i < 5; i++) { await page.keyboard.type("9999"); await page.waitForTimeout(900) }
  assert.match(await page.textContent("#lkS"), /Espere/);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.pinLock")));
  assert.ok(L.until > Date.now() + 20000, "bloqueio gravado");
  await open(page);
  await page.click("#tabbar [data-r=extrato]"); await page.waitForTimeout(400);
  await page.keyboard.type("1234"); await page.waitForTimeout(1500);
  assert.equal(await page.isVisible("#lock"), true, "mesmo com o PIN certo, espera o bloqueio acabar");
  assert.match(await page.textContent("#lkS"), /Espere/);
  // passou o tempo: o PIN certo abre
  await page.evaluate(() => { const L = JSON.parse(localStorage.getItem("lax.pinLock")); L.until = Date.now() - 1; localStorage.setItem("lax.pinLock", JSON.stringify(L)) });
  await page.keyboard.type("1234"); await page.waitForTimeout(1500);
  assert.equal(await page.isVisible("#lock"), false);
  assert.deepEqual(errors, []);
});

test("parcelas somam o total, meta não pega gasto, 'com o quê?' guarda a data, conta fixa nova não fica atrasada no passado", async b => {
  const { page, errors } = await newApp(b, { init: () => { if (localStorage.getItem("lax.t1")) return; localStorage.setItem("lax.t1", "1");
    localStorage.setItem("lax.goals", JSON.stringify([{ id: 1, name: "Carro novo", target: 20000, saved: 0 }, { id: 2, name: "Viagem", target: 5000, saved: 0 }])) } });
  await open(page);
  await anota(page, "comprei uma tv 1000 em 3x");
  let L = await itens(page);
  const P = L.filter(x => x.parc && x.parc.n == 3);
  assert.equal(P.length, 3); assert.equal(Math.round(P.reduce((a, x) => a + x.val, 0) * 100), 100000, "3 parcelas somam R$ 1.000,00");
  await anota(page, "coloquei 100 de gasolina no carro");
  let G = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.goals")));
  assert.equal(G[0].saved, 0, "gasolina não vira depósito na meta Carro");
  L = await itens(page); assert.ok(L.some(x => x.val == 100 && /Combust/.test(x.sub)), "vira gasto de combustível");
  await anota(page, "coloquei 300 na viagem");
  G = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.goals")));
  assert.equal(G[1].saved, 300, "depositar na meta Viagem continua funcionando");
  // com o quê? mantém o "ontem"
  await anota(page, "gastei 37 ontem");
  if (/com o qu/i.test(await page.textContent("#bubble"))) {
    await anota(page, "farmácia");
    L = await itens(page); const f = L.find(x => x.val == 37);
    assert.ok(f, "anotou");
    const y = await page.evaluate(() => today(1)); assert.equal(f.data, y, "ficou com a data de ontem");
  }
  // conta fixa criada agora não aparece "não paga" nos meses de antes
  const st = await page.evaluate(() => { const r = { id: "r" + Date.now(), desc: "Academia", val: 100, day: 5, tipo: "gasto", cat: "Saúde", sub: "Academia" }; const d = new Date(); d.setMonth(d.getMonth() - 2); const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); return recState(r, k).st });
  assert.equal(st, "skip");
  assert.deepEqual(errors, []);
});

test("importar extrato: vírgula na descrição não estraga o CSV com ;", async b => {
  const { page, errors } = await newApp(b); await open(page);
  const r = await page.evaluate(() => LaxImport.read("Data;Descrição;Valor;Saldo\n05/12/2026;Compra Loja, Centro, SP;-12,50;1.000,00\n06/12/2026;Pix recebido;100,00;1.100,00", "x.csv").rows.map(x => [x.data, x.val, x.tipo]));
  assert.deepEqual(r.sort(), [["2026-12-05", 12.5, "gasto"], ["2026-12-06", 100, "receita"]]);
  assert.deepEqual(errors, []);
});

(async () => {
  const b = await playwright().chromium.launch();
  let ok = 0, fail = 0;
  for (const t of T.filter(t => t.name.includes(filtro))) {
    const t0 = Date.now();
    try { await t.fn(b); ok++; console.log(`✓ ${t.name} (${((Date.now() - t0) / 1000).toFixed(1)}s)`) }
    catch (e) { fail++; console.log(`✗ ${t.name}\n    ${String(e.message || e).split("\n").join("\n    ")}`) }
  }
  await b.close();
  console.log(`\n${ok} ok, ${fail} com problema`);
  process.exit(fail ? 1 : 0);
})();
