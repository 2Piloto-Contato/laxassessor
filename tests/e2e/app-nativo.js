/* Testes do LAX como app (Capacitor), sem celular: abre mobile/www no Chromium em https://localhost
   (o mesmo endereço do app) com um "Android de mentira" no lugar dos plugins do Capacitor.
   Confere: nada vem da internet, a voz, a assinatura da Play, os avisos agendados, salvar arquivo
   e os atalhos do ícone.
   Antes: node mobile/build-web.js   Rodar: node tests/e2e/app-nativo.js */
const fs = require("fs"), path = require("path"), assert = require("assert/strict");
const { playwright } = require("./lib.js");
const WWW = path.join(__dirname, "..", "..", "mobile", "www");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".css": "text/css", ".woff2": "font/woff2" };
const T = []; const test = (name, fn) => T.push({ name, fn });

/* o "Android de mentira": registra cada chamada em window.__calls */
function fakeAndroid(opt) {
  const calls = window.__calls = [], L = {}; window.__srN = 0; if (opt.fala) window.__fala = opt.fala;
  const log = (p, m, a) => calls.push({ p, m, a: JSON.parse(JSON.stringify(a ?? null)) });
  const on = (p, ev, f) => { (L[p + ev] = L[p + ev] || []).push(f); return Promise.resolve({ remove() {} }) };
  window.__emit = (p, ev, d) => (L[p + ev] || []).forEach(f => f(d));
  let owned = !!opt.owned;
  const plugin = (p, impl) => new Proxy(impl, { get: (o, m) => m == "addListener" ? (ev, f) => on(p, ev, f) : o[m] ? (...a) => { log(p, m, a[0]); return o[m](...a) } : (...a) => { log(p, m, a[0]); return Promise.resolve({}) } });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => opt.platform || "android", Plugins: {
    SpeechRecognition: plugin("SR", {
      checkPermissions: async () => ({ speechRecognition: "granted" }),
      start: async () => { if (opt.srOnce && window.__srN++) return; setTimeout(() => { window.__emit("SR", "listeningState", { status: "started" }); window.__emit("SR", "partialResults", { matches: ["almoço"] }); window.__emit("SR", "partialResults", { matches: [window.__fala || "almoço 35"] }); setTimeout(() => window.__emit("SR", "listeningState", { status: "stopped" }), 80); if (opt.tarde) setTimeout(() => window.__emit("SR", "partialResults", { matches: [opt.tarde] }), 500) }, 60) }
    }),
    TextToSpeech: plugin("TTS", { getSupportedVoices: async () => ({ voices: [{ name: "pt-br-x-afs", lang: "pt-BR", voiceURI: "pt-br-x-afs", localService: true, default: true }] }), speak: () => new Promise(r => setTimeout(r, 300)) }),
    LocalNotifications: plugin("LN", { checkPermissions: async () => ({ display: "granted" }), requestPermissions: async () => ({ display: "granted" }) }),
    Filesystem: plugin("FS", { writeFile: async o => ({ uri: "file:///cache/" + o.path }) }),
    Share: plugin("Share", {}),
    App: plugin("App", {}),
    Lax: plugin("Lax", {
      pending: async () => ({ url: opt.launch || undefined }),
      billingDetails: async () => ({ items: [{ itemId: "lax_anual", price: { value: "139.9", currency: "BRL" } }, { itemId: "lax_trimestral", price: { value: "44.9", currency: "BRL" } }, { itemId: "lax_mensal", price: { value: "17.9", currency: "BRL" } }] }),
      billingPurchases: async () => ({ items: owned ? [{ itemId: "lax_anual", purchaseToken: "t" }] : [] }),
      billingBuy: async () => { owned = true },
      billingRestore: async () => ({ items: (owned = !!opt.restorable) ? [{ itemId: "lax_mensal", purchaseToken: "1" }] : [] }),
      bioAvailable: async () => ({ ok: true }), bioAuth: async () => {}, setIcon: async () => {},
      ...(opt.platform == "ios" ? { playAudio: async o => { setTimeout(() => window.__emit("Lax", "audioEnd", { id: o.id }), 300); return { ok: true, duration: 0.3 } }, stopAudio: async () => ({ ok: true }),
        listenStart: async () => { const n = window.__sid = (window.__sid || 0) + 1; setTimeout(() => { window.__emit("Lax", "srState", { status: "started", session: n }); if (n > 1) window.__emit("Lax", "srState", { status: "stopped", session: n - 1 }); window.__emit("Lax", "srResult", { text: "almoço", session: n }); window.__emit("Lax", "srResult", { text: window.__fala || "almoço 35", session: n }); if (opt.stale) window.__emit("Lax", "srState", { status: "stopped", session: n + 50 }) }, 60); return { session: n } },
        listenStop: async () => { const n = window.__sid; setTimeout(() => window.__emit("Lax", "srState", { status: "stopped", session: n }), 100); return { ok: true } } } : {})
    })
  } };
}

async function app(b, opt = {}) {
  if (opt.owned == null) opt.owned = true;   // já assinante, para a tela de planos não atrapalhar
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), fora = [], voz = [];
  await ctx.route("**/*", r => {
    const u = new URL(r.request().url());
    if (u.origin != "https://localhost") { fora.push(u.href); return r.fulfill({ status: 404, body: "" }) }
    if (u.pathname.startsWith("/voz/")) voz.push(u.pathname.slice(5));
    const f = path.join(WWW, decodeURIComponent(u.pathname == "/" ? "/index.html" : u.pathname));
    if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || "application/octet-stream" });
  });
  await ctx.addInitScript(() => { if (sessionStorage.getItem("e2e")) return; sessionStorage.setItem("e2e", "1");
    localStorage.setItem("lax.no3d", "1"); localStorage.setItem("lax.welcome", "true"); localStorage.setItem("lax.news", JSON.stringify("1.7")); localStorage.setItem("lax.retroSeen", JSON.stringify("2099-01")); localStorage.setItem("lax.bkAsk", String(Date.now())); if (!localStorage.getItem("lax.server")) localStorage.setItem("lax.server", JSON.stringify({ url: "", ai: false })) });
  await ctx.addInitScript(fakeAndroid, opt);
  if (opt.seed !== false) await ctx.addInitScript(require("./seed.js"));
  if (opt.init) await ctx.addInitScript(opt.init);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() == "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()) });
  await page.goto("https://localhost/");
  await page.waitForFunction(() => !document.getElementById("splash"), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  const calls = (p, m) => page.evaluate(([p, m]) => window.__calls.filter(c => c.p == p && (!m || c.m == m)), [p, m]);
  return { page, errors, fora, voz, calls, closeDialogs: async () => { for (const d of await page.$$("dialog[open]")) await page.evaluate(x => x.close(), d) } };
}

test("abre sem buscar nada na internet e sem erro", async b => {
  const A = await app(b);
  await A.closeDialogs();
  for (const h of ["#extrato", "#metas", "#limites", "#mais", "#ajustes", "#casal"]) { await A.page.evaluate(h => { location.hash = h }, h); await A.page.waitForTimeout(350) }
  assert.deepEqual(A.fora, [], "pediu coisa da internet");
  assert.equal(await A.page.evaluate(() => document.fonts.check("700 16px Manrope")), true, "fonte Manrope veio de dentro do app");
  assert.equal(await A.page.evaluate(() => typeof gsap), "object", "GSAP veio de dentro do app");
  assert.equal(await A.page.evaluate(() => !!navigator.serviceWorker?.controller), false, "sem service worker no app");
  assert.deepEqual(A.errors, []);
});

test("voz: ouve pelo reconhecimento do celular e anota", async b => {
  const A = await app(b); await A.closeDialogs();
  const n0 = await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  await A.page.click("#micBtn"); await A.page.waitForTimeout(400);
  await A.page.click("#micBtn");   // toca de novo: terminou de falar
  await A.page.waitForTimeout(4500);
  const L = await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L.length, n0 + 1, "anotou o que ouviu"); assert.equal(L[0].val, 35);
  assert.ok((await A.calls("SR", "start")).length >= 1);
  assert.ok(A.voz.length >= 1, "o Lax respondeu com a fala gravada");
  assert.ok((await A.calls("Lax", "audioPlayback")).length >= 1, "depois de ouvir, o áudio volta para o alto-falante");
  assert.deepEqual(A.errors, []);
});

test("iPhone: a voz do Lax toca pelo próprio iPhone (não pelo som da página)", async b => {
  const A = await app(b, { platform: "ios" }); await A.closeDialogs();
  await A.page.click("#micBtn"); await A.page.waitForTimeout(400);
  await A.page.click("#micBtn"); await A.page.waitForTimeout(4500);
  const P = await A.calls("Lax", "playAudio");
  assert.ok(P.length >= 1 && /^voz\/.+\.mp3$/.test(P[0].a.file), "tocou a fala gravada pelo iPhone: " + JSON.stringify(P));
  assert.equal(A.voz.length, 0, "não baixou a fala pela página");
  assert.equal(await A.page.evaluate(() => LaxVoice.speaking), false, "terminou de falar");
  assert.deepEqual(A.errors, []);
});

test("iPhone: ouve pela escuta do Lax e ignora o fim de outra escuta", async b => {
  const A = await app(b, { platform: "ios", stale: true }); await A.closeDialogs();
  await A.page.click("#micBtn"); await A.page.waitForTimeout(700);
  await A.page.click("#micBtn"); await A.page.waitForTimeout(4500);
  assert.ok((await A.calls("Lax", "listenStart")).length >= 1, "usou a escuta do Lax");
  assert.equal((await A.calls("SR", "start")).length, 0, "não usou o plugin genérico");
  assert.match(await A.page.textContent("#bubble"), /35,00/);
  assert.deepEqual(A.errors, []);
});

test("voz do Lax começa ligada para todo mundo (uma vez) e a escolha depois fica", async b => {
  const A = await app(b, { init: () => { if (!sessionStorage.getItem("v")) { sessionStorage.setItem("v", "1"); localStorage.setItem("lax.voice", JSON.stringify({ mode: "off", v2: 1 })) } } }); await A.closeDialogs();
  assert.equal(await A.page.evaluate(() => LaxVoice.mode), "lax", "quem estava sem voz passa para a voz do Lax: " + await A.page.evaluate(() => localStorage.getItem("lax.voice")));
  await A.page.evaluate(() => { LaxVoice.mode = "off" }); await A.page.reload(); await A.page.waitForTimeout(1500);
  assert.equal(await A.page.evaluate(() => LaxVoice.mode), "off", "depois de desligar, continua desligada");
  assert.deepEqual(A.errors, []);
});

test("voz: a última palavra chega depois do 'parou' e mesmo assim entra (paguei 30 reais de padaria)", async b => {
  const A = await app(b, { fala: "paguei 30 reais de", tarde: "paguei 30 reais de padaria", srOnce: true }); await A.closeDialogs();
  await A.page.click("#micBtn"); await A.page.waitForTimeout(400); await A.page.click("#micBtn"); await A.page.waitForTimeout(4000);
  const L = await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L[0].val, 30); assert.match(L[0].orig || "", /padaria/i, "pegou a frase inteira: " + L[0].orig); assert.match(L[0].sub, /Padaria/);
  assert.deepEqual(A.errors, []);
});

test("voz do aparelho: quem escolheu Natural ouve a voz do celular", async b => {
  const A = await app(b, { init: () => localStorage.setItem("lax.voice", JSON.stringify({ mode: "natural", v2: 1, v3: 1 })) }); await A.closeDialogs();
  await A.page.click("#micBtn"); await A.page.waitForTimeout(400); await A.page.click("#micBtn"); await A.page.waitForTimeout(4500);
  assert.ok((await A.calls("TTS", "speak")).length >= 1, "o Lax respondeu com a voz do celular");
  assert.deepEqual(A.errors, []);
});

test("assinatura: preço da Play, compra e libera", async b => {
  const A = await app(b, { seed: false, owned: false, init: () => localStorage.setItem("lax.free0", String(Date.now() - 8 * 864e5)) });
  for (let i = 0; i < 6; i++) { await A.page.fill("#txt", "almoço " + (20 + i)); await A.page.press("#txt", "Enter"); await A.page.waitForTimeout(600); if (i < 5) await A.closeDialogs() }
  assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), true, "tela de planos no 6º lançamento");
  assert.match(await A.page.textContent("#subPlans"), /139,90/, "preço que veio da Google Play");
  await A.page.click("#subBuy"); await A.page.waitForTimeout(800);
  assert.deepEqual((await A.calls("Lax", "billingBuy"))[0].a, { sku: "lax_anual" });
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.sub")).ok), true, "assinatura ativa");
  assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), false);
  assert.deepEqual(A.errors, []);
});

test("iPhone: assinatura pela App Store, Restaurar compras e sem botão de código", async b => {
  const A = await app(b, { seed: false, owned: false, init: () => localStorage.setItem("lax.free0", String(Date.now() - 8 * 864e5)), platform: "ios", restorable: true });
  for (let i = 0; i < 6; i++) { await A.page.fill("#txt", "almoço " + (20 + i)); await A.page.press("#txt", "Enter"); await A.page.waitForTimeout(600); if (i < 5) await A.closeDialogs() }
  assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), true);
  assert.equal(await A.page.textContent("#subRestore"), "Restaurar compras");
  assert.equal(await A.page.isVisible("#subCode"), false, "sem 'Tenho um código' no iPhone");
  assert.match(await A.page.textContent("#subNote"), /conta Apple/);
  assert.match(await A.page.textContent("#subDlg .sublinks"), /Termos de uso.*Política de privacidade/);
  await A.page.click("#subRestore"); await A.page.waitForTimeout(800);
  assert.equal((await A.calls("Lax", "billingRestore")).length, 1, "pediu à App Store");
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.sub")).ok), true, "assinatura restaurada");
  assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), false);
  await A.page.evaluate(() => { location.hash = "#ajustes" }); await A.page.waitForTimeout(500);
  assert.match(await A.page.textContent("#subInfo"), /apps\.apple\.com|Gerenciar/);
  assert.equal(await A.page.evaluate(() => document.getElementById("subInfo").querySelector("a").href), "https://apps.apple.com/account/subscriptions");
  assert.deepEqual(await A.page.evaluate(() => [...document.querySelectorAll(".bioName")].map(e => e.textContent)), ["Usar Face ID", "Usar Face ID"], "no iPhone o nome é Face ID");
  assert.deepEqual(A.errors, []);
});

test("avisos: contas e resumo da semana viram notificações agendadas no celular", async b => {
  const A = await app(b, { init: () => { const t = new Date(); t.setDate(t.getDate() + 3);
    localStorage.setItem("lax.recs", JSON.stringify([{ id: "r9", desc: "Luz", val: 180, cat: "Moradia", sub: "Luz", tipo: "gasto", conta: "pessoal", day: t.getDate() }])) } });
  await A.closeDialogs();
  await A.page.evaluate(() => { location.hash = "#ajustes/lembrete" }); await A.page.waitForTimeout(500);
  await A.page.click("label:has(#dueOn)"); await A.page.waitForTimeout(400);
  await A.page.click("label:has(#wkOn)"); await A.page.waitForTimeout(1500);
  assert.match(await A.page.textContent("#dueInfo"), /celular confere/);
  const S = (await A.calls("LN", "schedule")).map(c => c.a.notifications).flat();
  const luz = S.find(n => /Luz vence/.test(n.title)), sem = S.find(n => n.id == 9001);
  assert.ok(luz, "agendou o aviso da Luz"); assert.equal(luz.actionTypeId, "lax-conta"); assert.equal(luz.extra.pay, "./?a=paguei&r=r9");
  assert.ok(sem && new Date(sem.schedule.at).getDay() == 1 && new Date(sem.schedule.at).getHours() == 9, "resumo na segunda às 9h");
  // tocar em "Já paguei" na notificação
  await A.page.evaluate(n => window.__emit("LN", "localNotificationActionPerformed", { actionId: "paguei", notification: n }), luz);
  await A.page.waitForTimeout(1500);
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).filter(x => x.rec == "r9").length), 1);
  assert.deepEqual(A.errors, []);
});

test("lembrete do dia, fatura do cartão e alerta de limite viram notificações", async b => {
  const A = await app(b, { init: () => { const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 2);
    localStorage.setItem("lax.cards", JSON.stringify([{ id: "cN", name: "Nubank", close: d.getDate() <= 7 ? 28 : d.getDate() - 7, due: d.getDate(), lim: 0, color: "#820ad1", main: true }]));
    const ym = t.toISOString().slice(0, 7), fy = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), I = JSON.parse(localStorage.getItem("lax.items") || "[]").filter(x => x.data != t.toISOString().slice(0, 10));
    localStorage.setItem("e2e.fat", fy);
    I.unshift({ id: 77, tipo: "gasto", val: 430, cat: "Compras", sub: "Roupas & Calçados", desc: "Tênis", data: ym + "-01", orig: "", conta: "pessoal", card: "cN", fat: fy });
    localStorage.setItem("lax.items", JSON.stringify(I));
    localStorage.setItem("lax.limits", JSON.stringify({ "pessoal|Mercado": 50 }));
    localStorage.setItem("lax.dueAlert", JSON.stringify({ on: true, ahead: 1 })) } });
  await A.closeDialogs();
  await A.page.evaluate(() => { location.hash = "#ajustes/lembrete" }); await A.page.waitForTimeout(500);
  assert.equal(await A.page.isVisible("#rIcs"), false, "no app não usa a agenda");
  await A.page.fill("#rTime", "23:59"); await A.page.click("label:has(#rNat)"); await A.page.waitForTimeout(1500);
  let S = (await A.calls("LN", "schedule")).map(c => c.a.notifications).flat();
  const dia = S.filter(n => n.id >= 9100 && n.id < 9110), fat = S.find(n => /Fatura Nubank/.test(n.title)), lim = S.find(n => /Mercado/.test(n.title));
  assert.ok(dia.length >= 5, "lembretes dos próximos dias"); assert.equal(dia[0].actionTypeId, "lax-dia"); assert.equal(dia[0].extra.url, "./?a=falar");
  assert.ok(dia.every(n => new Date(n.schedule.at).getHours() == 23), "no horário escolhido");
  const fy = await A.page.evaluate(() => localStorage.getItem("e2e.fat"));
  assert.ok(fat && fat.extra.pay == "./?a=fatura&r=" + encodeURIComponent("cN|" + fy), "aviso da fatura com Já paguei");
  assert.ok(lim && new Date(lim.schedule.at).getHours() == 9, "alerta do limite na manhã seguinte");
  // anotou hoje: o lembrete de hoje some
  const n0 = dia.filter(n => new Date(n.schedule.at).toDateString() == new Date().toDateString()).length;
  await A.page.evaluate(() => { location.hash = "" }); await A.page.waitForTimeout(400);
  await A.page.fill("#txt", "café 6"); await A.page.press("#txt", "Enter"); await A.page.waitForTimeout(2200);
  S = (await A.calls("LN", "schedule")).slice(-1).map(c => c.a.notifications).flat();
  assert.equal(S.filter(n => n.id >= 9100 && n.id < 9110 && new Date(n.schedule.at).toDateString() == new Date().toDateString()).length, 0, "hoje já anotado: sem lembrete hoje");
  assert.ok(n0 <= 1);
  // "Já paguei" na notificação da fatura abre a confirmação do valor
  await A.page.evaluate(n => window.__emit("LN", "localNotificationActionPerformed", { actionId: "paguei", notification: n }), fat);
  await A.page.waitForTimeout(1800);
  assert.equal(await A.page.evaluate(() => document.getElementById("payDlg").open), true, "perguntou o valor da fatura");
  await A.page.click("#paySame"); await A.page.waitForTimeout(500);
  assert.ok(await A.page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("lax.cardPaid"))).length == 1), "fatura paga");
  assert.deepEqual(A.errors, []);
});

test("widget: recebe o resumo do dia e o microfone dele anota e volta pra tela inicial", async b => {
  const A = await app(b, { launch: "./?a=falar&r=w", srOnce: true, fala: "padaria 12" });
  await A.page.waitForTimeout(12000);
  const W = await A.calls("Lax", "widget");
  assert.ok(W.length, "mandou dados pro widget");
  const d = W[W.length - 1].a.data;
  assert.match(d.d, /^\d{4}-\d{2}-\d{2}$/); assert.match(d.today, /^R\$/); assert.ok(["feliz", "orgulho", "preocupado", "festa"].includes(d.mood));
  assert.equal(typeof d.cabe, "string", "manda quanto cabe gastar hoje");
  assert.equal(d.wk.length, 7, "gráfico dos 7 dias"); assert.equal(d.wk[6], +d.today.replace(/[^\d,]/g, "").replace(",", "."), "hoje no fim do gráfico");
  assert.ok((await A.calls("App", "minimizeApp")).length >= 1, "voltou pra tela inicial depois de anotar: " + await A.page.textContent("#bubble"));
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).some(x => x.desc == "Padaria" && x.val == 12)), true);
  assert.deepEqual(A.errors, []);
});

test("ouvindo: barrinha do tempo e botão Terminei encerram a escuta", async b => {
  const A = await app(b, { platform: "ios", fala: "uber 19" }); await A.closeDialogs();
  await A.page.click("#micBtn"); await A.page.waitForTimeout(250);
  assert.equal(await A.page.locator("#bubble .lsbar").count(), 1, "mostra a barrinha enquanto ouve");
  await A.page.click("#bubble .lsend"); await A.page.waitForTimeout(4500);
  assert.match(await A.page.textContent("#bubble"), /19,00/);
  assert.deepEqual(A.errors, []);
});

test("widget: Falar com o app aberto em outra tela volta pro Lax e já ouve", async b => {
  const A = await app(b, { srOnce: true, fala: "farmácia 18" }); await A.closeDialogs();
  await A.page.evaluate(() => { location.hash = "#mais" }); await A.page.waitForTimeout(500);
  assert.equal(await A.page.evaluate(() => document.getElementById("home").hidden), true);
  await A.page.evaluate(() => window.__emit("Lax", "intent", { url: "./?a=falar&r=w" })); await A.page.waitForTimeout(10000);
  assert.equal(await A.page.evaluate(() => document.getElementById("home").hidden), false, "voltou pra tela do Lax");
  assert.ok((await A.calls("SR", "start")).length >= 1, "ligou o microfone");
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).some(x => x.val == 18)), true, "anotou: " + await A.page.textContent("#bubble"));
  assert.deepEqual(A.errors, []);
});

test("salvar backup abre o salvar/enviar do celular", async b => {
  const A = await app(b); await A.closeDialogs();
  await A.page.evaluate(() => { location.hash = "#ajustes/dados" }); await A.page.waitForTimeout(500);
  await A.page.click("#bkSave"); await A.page.waitForTimeout(1200);
  const w = await A.calls("FS", "writeFile"), s = await A.calls("Share", "share");
  const bk = w.find(x => /lax\/.*\.json$/.test(x.a.path));   // antes vem a cópia automática (lax-dados.json)
  assert.ok(bk, "gravou o arquivo do backup");
  assert.ok(s.length && s[0].a.files && /\.json$/.test(s[0].a.files[0]));
  assert.deepEqual(A.errors, []);
});

test("atalho do ícone e texto compartilhado chegam no app", async b => {
  const A = await app(b, { launch: "./?a=gasto" });
  await A.page.waitForTimeout(1200);
  assert.equal(await A.page.evaluate(() => document.getElementById("edit").open), true, "abriu o formulário de gasto");
  await A.closeDialogs();
  await A.page.evaluate(() => window.__emit("Lax", "intent", { url: "./?h=extrato" })); await A.page.waitForTimeout(500);
  assert.equal(await A.page.evaluate(() => location.hash), "#extrato");
  assert.deepEqual(A.errors, []);
});

(async () => {
  if (!fs.existsSync(path.join(WWW, "index.html"))) { console.error("Rode antes: node mobile/build-web.js"); process.exit(2) }
  const b = await playwright().chromium.launch(), filtro = process.argv[2] || "";
  let ok = 0, fail = 0;
  for (const t of T.filter(t => t.name.includes(filtro))) {
    const t0 = Date.now();
    try { await t.fn(b); ok++; console.log(`✓ ${t.name} (${((Date.now() - t0) / 1000).toFixed(1)}s)`) }
    catch (e) { fail++; console.log(`✗ ${t.name}\n    ${String(e.message || e).split("\n").join("\n    ")}`) }
  }
  await b.close(); console.log(`\n${ok} ok, ${fail} com problema`); process.exit(fail ? 1 : 0);
})();
