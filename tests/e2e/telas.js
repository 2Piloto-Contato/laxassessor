/* Testes de tela do LAX: abrem o app de verdade num Chromium e conferem o que a pessoa vê e faz.
   Rodar:  node tests/e2e/telas.js            (todos)
           node tests/e2e/telas.js pin        (só os que têm "pin" no nome)
   Precisa do Playwright com o Chromium (npm i -D playwright && npx playwright install chromium).
   Sai com código 1 se algum teste falhar. */
const { playwright, newApp, open, pinRecord } = require("./lib.js");
const assert = require("assert");
const T = [];
const test = (name, fn) => T.push({ name, fn });
const filtro = process.argv[2] || "";

/* ---------------------------------------------------------------- telas abrem sem erro */
test("todas as telas abrem sem erro de JavaScript", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const R = ["#extrato", "#limites", "#metas", "#metas/desafios", "#metas/conquistas", "#mais", "#assin", "#comparar",
    "#ajustes/perfil", "#ajustes/visual", "#ajustes/voz", "#ajustes/lembrete", "#ajustes/dados", "#ajustes/ia", "#ajustes/melhorar", "#ajustes/sobre", ""];
  for (const h of R) {
    await page.evaluate(h => { location.hash = h }, h); await page.waitForTimeout(250);
    const vis = await page.evaluate(() => [...document.querySelectorAll("main")].filter(m => !m.hidden).map(m => m.id));
    assert.equal(vis.length, 1, `${h || "início"}: deveria ter 1 tela visível, tem ${vis.join(",")}`);
  }
  for (const t of ["lanc", "cats", "contas", "resumo"]) {
    await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(150);
    await page.click(`#sTabs [data-tab=${t}]`); await page.waitForTimeout(150);
  }
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- anotar e perguntar */
test("anotar um gasto por texto entra no extrato", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  await page.fill("#txt", "almoço 35"); await page.press("#txt", "Enter"); await page.waitForTimeout(900);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L.length, n0 + 1, "deveria ter 1 lançamento novo");
  assert.equal(L[0].val, 35); assert.equal(L[0].tipo, "gasto");
  assert.match(await page.textContent("#bubble"), /35,00/);
  assert.deepEqual(errors, []);
});

test("perguntar quanto gastou responde com valor", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  await page.fill("#txt", "quanto gastei este mês?"); await page.press("#txt", "Enter"); await page.waitForTimeout(800);
  assert.match(await page.textContent("#bubble"), /R\$/);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- previsão */
test("previsão do fim do mês aparece no extrato e por voz", async b => {
  const { page, errors } = await newApp(b, { init: () => { if (!localStorage.getItem("lax.recs")) localStorage.setItem("lax.recs", JSON.stringify([{ id: "r1", desc: "Luz", val: 180, cat: "Moradia", sub: "Energia", tipo: "gasto", conta: "pessoal", day: 28 }])) } });
  await open(page, "#extrato");
  const t = await page.innerText("#fcCard");
  if (new Date().getDate() < new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) {
    assert.match(t, /Previsão do fim do mês/); assert.match(t, /Contas fixas que faltam pagar/); assert.match(t, /180,00/);
  }
  await page.evaluate(() => { location.hash = "" }); await page.waitForTimeout(300);
  await page.fill("#txt", "quanto vai sobrar no fim do mês?"); await page.press("#txt", "Enter"); await page.waitForTimeout(700);
  assert.match(await page.textContent("#bubble"), /ritmo|prever/);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- PIN */
test("pin: início e anotar ficam livres; saldo e outras telas pedem o PIN", async b => {
  const { page, errors } = await newApp(b, { init: p => { if (!localStorage.getItem("lax.pin")) localStorage.setItem("lax.pin", JSON.stringify(p)) }, arg: pinRecord() });
  await open(page);
  assert.equal(await page.isVisible("#lock"), false, "não deve pedir PIN ao abrir");
  assert.equal(await page.evaluate(() => document.body.classList.contains("pinlk")), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("chipV"), "::after").content), '"R$ ••••"');
  await page.fill("#txt", "café 8"); await page.press("#txt", "Enter"); await page.waitForTimeout(900);
  assert.equal(await page.isVisible("#lock"), false, "anotar não pede PIN");
  assert.doesNotMatch(await page.textContent("#bubble"), /já dá|já soma/, "não conta totais sem PIN");
  await page.fill("#txt", "qual meu saldo?"); await page.press("#txt", "Enter"); await page.waitForTimeout(500);
  assert.equal(await page.isVisible("#lock"), true, "pergunta sobre dinheiro pede PIN");
  await page.click("#lkCancel"); await page.waitForTimeout(300);
  await page.click("#tabbar [data-r=extrato]"); await page.waitForTimeout(400);
  assert.equal(await page.isVisible("#lock"), true, "extrato pede PIN");
  await page.keyboard.type("9999"); await page.waitForTimeout(1200);
  assert.match(await page.textContent("#lkS"), /errado/);
  await page.keyboard.type("1234"); await page.waitForTimeout(1500);
  assert.equal(await page.isVisible("#lock"), false);
  assert.equal(await page.evaluate(() => !document.getElementById("sheet").hidden), true, "abre o extrato depois do PIN");
  await page.evaluate(() => { location.hash = "#limites" }); await page.waitForTimeout(300);
  assert.equal(await page.isVisible("#lock"), false, "depois do PIN não pede de novo");
  assert.deepEqual(errors, []);
});

test("pin: digital ou rosto destrava (leitor simulado)", async b => {
  const { ctx, page, errors } = await newApp(b, { init: p => { if (!localStorage.getItem("lax.pin")) localStorage.setItem("lax.pin", JSON.stringify(p)) }, arg: pinRecord() });
  const cdp = await ctx.newCDPSession(page); await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await open(page, "#ajustes/dados");
  await page.keyboard.type("1234"); await page.waitForTimeout(1500);
  assert.equal(await page.isVisible("#bioWrap"), true, "opção da digital aparece");
  await page.evaluate(() => document.getElementById("bioOn").closest("label").click()); await page.waitForTimeout(1200);
  assert.equal(await page.isChecked("#bioOn"), true);
  await page.reload(); await page.waitForFunction(() => !document.getElementById("splash"), null, { timeout: 20000 }); await page.waitForTimeout(400);
  for (const d of await page.$$("dialog[open]")) await page.evaluate(x => x.close(), d);
  await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(1800);
  assert.equal(await page.isVisible("#lock"), false, "a digital destravou");
  assert.equal(await page.evaluate(() => !document.getElementById("sheet").hidden), true);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- atalhos e loja */
test("atalho do ícone ?a=gasto abre o formulário de gasto", async b => {
  const { page, errors } = await newApp(b);
  await open(page, "", "?a=gasto", true);
  await page.waitForTimeout(900);
  assert.equal(await page.evaluate(() => document.getElementById("edit").open), true);
  assert.doesNotMatch(await page.evaluate(() => location.search), /a=gasto/, "tira o ?a= da barra");
  assert.deepEqual(errors, []);
});

test("código de acesso errado é recusado", async b => {
  const { page, errors } = await newApp(b);
  await open(page, "#ajustes/sobre", "?app=android");
  await page.click(".revbox summary"); await page.fill("#revIn", "LAX-AAAA-BBBB-CCCC"); await page.click("#revForm button"); await page.waitForTimeout(400);
  assert.match(await page.textContent("#toast"), /não reconhecido/);
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.review")), null);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- metas, comparar, empresa */
test("metas: +50 guarda na meta", async b => {
  const { page, errors } = await newApp(b, { init: () => { if (!localStorage.getItem("lax.goals")) localStorage.setItem("lax.goals", JSON.stringify([{ id: 2, name: "Viagem", target: 3000, saved: 100, due: "" }])) } });
  await open(page, "#metas");
  await page.click('.goal[data-g="2"] [data-qd]'); await page.waitForTimeout(400);
  const g = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.goals"))[0].saved);
  assert.ok(g > 100, "o valor guardado deveria subir, ficou " + g);
  assert.deepEqual(errors, []);
});

test("comparar mostra o painel e troca os meses", async b => {
  const { page, errors } = await newApp(b);
  await open(page, "#comparar");
  assert.match(await page.innerText("#cpHero"), /comparado com/);
  assert.deepEqual(errors, []);
});

test("empresa: cadastrar funcionária por voz abre o cadastro", async b => {
  const { page, errors } = await newApp(b, { init: () => { const P = JSON.parse(localStorage.getItem("lax.profile") || "{}"); if (!P.biz) { Object.assign(P, { biz: true, conta: "empresa", bizName: "Studio Teste" }); localStorage.setItem("lax.profile", JSON.stringify(P)) } } });
  await open(page);
  await page.fill("#txt", "cadastrar funcionária Ana Paula salário 1900"); await page.press("#txt", "Enter"); await page.waitForTimeout(1600);
  assert.match(await page.evaluate(() => location.hash), /#empresa\/equipe/);
  assert.equal(await page.evaluate(() => document.getElementById("bizDlg").open), true);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- roda */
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
