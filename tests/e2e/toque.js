/* Celular com toque: o teclado não abre sozinho ao abrir uma janela, e as janelas de baixo fecham arrastando.
   Rodar: node tests/e2e/toque.js */
const assert = require("assert/strict"), L = require("./lib.js");

async function drag(page, cdp, x, y0, y1, ms = 260) {
  const steps = 10;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 + (y1 - y0) * i / steps }] });
    await page.waitForTimeout(ms / steps);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(400);
}

(async () => {
  const b = await L.playwright().chromium.launch();
  const { page, errors } = await L.newApp(b, { touch: true });
  await L.open(page);
  const cdp = await page.context().newCDPSession(page);
  let ok = 0;
  const check = (n, c) => { assert.ok(c, n); ok++; console.log("✓ " + n) };

  // 1. novo gasto: a janela abre sem foco em campo (sem teclado)
  await page.click("#hActs [data-a=gasto]"); await page.waitForTimeout(900);
  check("novo gasto abre sem teclado", await page.evaluate(() => document.getElementById("edit").open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)));
  // tocar no campo abre o teclado normalmente
  await page.tap("#eVal"); await page.waitForTimeout(200);
  check("tocar no campo coloca o cursor nele", await page.evaluate(() => document.activeElement.id == "eVal"));
  await page.evaluate(() => document.activeElement.blur());
  // 2. arrastar pela barrinha fecha
  const g = await page.evaluate(() => { const r = document.querySelector("#edit .grab").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 2 } });
  await drag(page, cdp, g.x, g.y, g.y + 320);
  check("arrastar pra baixo fecha a janela", await page.evaluate(() => !document.getElementById("edit").open));
  // 3. arrasto curto volta pro lugar
  await page.click("#hActs [data-a=gasto]"); await page.waitForTimeout(900);
  const g2 = await page.evaluate(() => { const r = document.querySelector("#edit .grab").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 2 } });
  await drag(page, cdp, g2.x, g2.y, g2.y + 30, 600);
  check("arrasto curto não fecha", await page.evaluate(() => document.getElementById("edit").open && getComputedStyle(document.getElementById("edit")).transform == "none"));
  // 4. Fale com a gente também abre sem teclado
  await page.evaluate(() => document.getElementById("edit").close());
  await page.evaluate(() => { location.hash = "#mais" }); await page.waitForTimeout(600);
  await page.tap(".tile[data-k=fb]"); await page.waitForTimeout(500);
  check("Fale com a gente abre sem teclado", await page.evaluate(() => document.getElementById("fbDlg").open && document.activeElement.id != "fbTxt"));
  await page.evaluate(() => document.getElementById("fbDlg").close());
  // 5. arrastar pelo título (não só pela barrinha) também fecha
  await page.evaluate(() => { location.hash = "#home" }); await page.waitForTimeout(500);
  await page.click("#hActs [data-a=gasto]"); await page.waitForTimeout(900);
  const t = await page.evaluate(() => { const r = document.querySelector("#edit h2,#edit h3").getBoundingClientRect(); return { x: r.x + 20, y: r.y + r.height / 2 } });
  await drag(page, cdp, t.x, t.y, t.y + 320);
  check("arrastar pelo título fecha", await page.evaluate(() => !document.getElementById("edit").open));
  assert.deepEqual(errors, []);
  // 6. valor da conta fixa legível no modo escuro
  const D = await L.newApp(b, { touch: true, dark: true }); await L.open(D.page, "#metas");
  await D.page.evaluate(() => document.getElementById("recAdd").click()); await D.page.waitForTimeout(600);
  check("valor da conta fixa aparece no modo escuro", await D.page.evaluate(() => {
    const m = c => c.match(/\d+/g).slice(0, 3).reduce((a, b) => a + +b, 0);
    return Math.abs(m(getComputedStyle(document.getElementById("rVal")).color) - m(getComputedStyle(document.querySelector(".rmoney")).backgroundColor)) > 400 }));
  console.log(`\n${ok} ok, 0 com problema`);
  await b.close();
})().catch(e => { console.log("✗ " + e.message); process.exit(1) });
