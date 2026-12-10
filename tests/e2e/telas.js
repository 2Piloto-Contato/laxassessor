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

test("voz do Lax: anotar toca a fala gravada certa, o valor fica só escrito", async b => {
  const { page, errors } = await newApp(b, { init: () => { if (!localStorage.getItem("lax.voice")) localStorage.setItem("lax.voice", JSON.stringify({ mode: "lax", talk: "discreto", v2: 1 })) } });
  const got = [], G = {}; page.on("request", r => { const m = r.url().match(/\/voz\/([a-z_0-9]+\.mp3)$/); if (m) got.push(G[m[1]] || m[1].replace(/_\d+\.mp3$/, "")) });
  await open(page);
  Object.assign(G, await page.evaluate(() => { const m = {}; for (const [g, L] of Object.entries(LaxFalas)) for (const x of L) m[x[2]] = m[x[2]] || g; return m }));
  assert.equal(await page.evaluate(() => LaxVoice.mode), "lax");
  const until = async f => { for (let i = 0; i < 30 && !f(); i++) await page.waitForTimeout(100) };
  await page.fill("#txt", "almoço 35"); await page.press("#txt", "Enter"); await until(() => got.length);
  assert.match(await page.textContent("#bubble"), /35,00/);
  assert.ok(got.some(g => /^(gasto|gasto_peq|marca)$/.test(g)), "deveria tocar uma fala de gasto, tocou: " + got.join(","));
  got.length = 0;
  await page.fill("#txt", "recebi o salário 3000"); await page.press("#txt", "Enter"); await until(() => got.includes("salario"));
  assert.ok(got.includes("salario"), "deveria tocar a fala de salário, tocou: " + got.join(","));
  // todo arquivo do catálogo existe
  const falta = await page.evaluate(async () => { const out = []; for (const L of Object.values(LaxFalas)) for (const f of L) { const r = await fetch("voz/" + f[2], { method: "HEAD" }); if (!r.ok) out.push(f[2]) } return out });
  assert.deepEqual(falta, []);
  // no modo discreto, saudação não fala; no comunicativo, fala
  assert.equal(await page.evaluate(() => !!LaxVoice.clip("ola")), false);
  assert.equal(await page.evaluate(() => { LaxVoice.talk = "comunicativo"; return !!LaxVoice.clip("ola#1") }), true);
  assert.deepEqual(errors.filter(e => !/decode|EncodingError|Unable to decode/i.test(e)), []);
});

test("falas novas: todo grupo#n do app existe e as extras respeitam o modo e o assunto", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  // toda fala pedida no código aponta para frases que existem no catálogo
  const ruins = await page.evaluate(async () => {
    const src = await (await fetch("index.html")).text(), out = [];
    for (const m of src.matchAll(/"([a-z_0-9]+)#([\d,]+)"/g)) { const L = LaxFalas[m[1]]; if (!L) { out.push(m[0]); continue } for (const n of m[2].split(",")) if (!L[+n - 1]) out.push(m[0]) }
    for (const m of src.matchAll(/fala:"([a-z_0-9]+)"/g)) if (!LaxFalas[m[1]]) out.push(m[0]);
    return out });
  assert.deepEqual(ruins, []);
  const r = await page.evaluate(() => {
    const it = (o) => Object.assign({ tipo: "gasto", val: 40, cat: "Alimentação", sub: "Restaurantes", desc: "Almoço", data: today(), conta: "pessoal" }, o);
    const o = {};
    LaxVoice.talk = "discreto"; o.discreto = extraFala(it());
    LaxVoice.talk = "comunicativo"; o.saude = extraFala(it({ cat: "Saúde", sub: "Farmácia", desc: "Remédio" }));
    o.divida = extraFala(it({ desc: "Parcela do empréstimo", cat: "Financeiro", sub: "Empréstimos & Parcelas" }));
    localStorage.removeItem("lax.falaDica"); o.dica = extraFala(it()); o.dica2 = extraFala(it({ cat: "Compras", sub: "Roupas" }));
    localStorage.removeItem("lax.falaDica"); o.compra = extraFala(it({ cat: "Compras", sub: "Roupas" }));
    return o });
  assert.equal(r.discreto, null); assert.equal(r.saude, null); assert.equal(r.divida, null);
  assert.match(r.dica, /^(reflexao|curiosidade)$/); assert.notEqual(r.dica2, "compras"); assert.equal(r.compra, "compras");
  assert.deepEqual(errors, []);
});

test("valor sem dizer com o quê: o Lax pergunta e completa; frase repetida conta uma vez", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items") || "[]").length);
  await page.fill("#txt", "acabei de gastar 10"); await page.press("#txt", "Enter"); await page.waitForTimeout(300);
  assert.match(await page.textContent("#bubble"), /com o quê/i);
  await page.fill("#txt", "na padaria"); await page.press("#txt", "Enter"); await page.waitForTimeout(500);
  assert.match(await page.textContent("#bubble"), /10,00/);
  let L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  const nw = L.reduce((a, x) => +x.id > +a.id ? x : a); assert.equal(L.length, n0 + 1); assert.equal(nw.sub, "Padaria & Café"); assert.equal(nw.val, 10);
  // o reconhecimento entregou a mesma frase duas vezes: anota uma só
  await page.evaluate(() => { handle("uber 23", true); handle("uber 23", true) }); await page.waitForTimeout(500);
  L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L.filter(x => x.val == 23).length, 1);
  assert.deepEqual(errors, []);
});

test("corrigir o último pela voz, conferência pendente e resumo da noite", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const say = async f => { await page.fill("#txt", f); await page.press("#txt", "Enter"); await page.waitForTimeout(600); return page.textContent("#bubble") };
  const last = () => page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).reduce((a, x) => +x.id > +a.id ? x : a));
  await say("almoço 35");
  assert.match(await say("não, foram 30"), /Corrigido/);
  assert.equal((await last()).val, 30);
  await say("na verdade foi na padaria");
  let L = await last(); assert.equal(L.sub, "Padaria & Café"); assert.equal(L.val, 30);
  await page.click("#bubble .bact button:has-text('Desfazer')"); await page.waitForTimeout(400); assert.notEqual((await last()).sub, "Padaria & Café");
  // conferência com dúvida aberta + fala nova: pergunta antes de juntar
  await say("xyzw 10");
  assert.match(await say("uber 23"), /ainda tem 1 lançamento pra conferir/);
  await page.click("#bubble .bact button:has-text('Salvar e seguir')"); await page.waitForTimeout(600);
  const I = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.ok(I.some(x => x.val == 10) && I.some(x => x.val == 23 && x.sub != "A classificar"), "salvou os dois");
  // resumo da noite
  const t = await page.evaluate(() => { eveningSum("pessoal", JSON.parse(localStorage.getItem("lax.items")).filter(x => x.data == today())); return document.querySelector("#bubble").textContent });
  assert.match(t, /Fechando o dia: saíram .* Faltou anotar alguma coisa\?/);
  assert.deepEqual(errors, []);
});

test("'zerei minha conta' é entendido e oferece lançar a diferença", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  await page.fill("#txt", "recebi 1000 de salário"); await page.press("#txt", "Enter"); await page.waitForTimeout(700);
  for (const f of ["zerei minha conta", "não tenho mais saldo", "gastei tudo que tinha"]) {
    await page.fill("#txt", f); await page.press("#txt", "Enter"); await page.waitForTimeout(700);
    assert.match(await page.textContent("#bubble"), /sua conta zerou/, f);
  }
  const b0 = await page.textContent("#bubble");
  if (/sobrariam/.test(b0)) {
    const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
    await page.click(".bact button >> text=/^Lançar/"); await page.waitForTimeout(800);
    const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
    assert.equal(L.length, n0 + 1); assert.equal(L[0].desc, "Gastos não anotados");
  }
  assert.deepEqual(errors, []);
});

test("saldo do banco: 'meu saldo é X' guarda, acompanha e oferece lançar a diferença", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const say = async f => { await page.fill("#txt", f); await page.press("#txt", "Enter"); await page.waitForTimeout(700); return page.textContent("#bubble") };
  assert.match(await say("meu saldo no banco é 1.000"), /Anotado: R\$\s?1\.000,00 na conta/);
  await say("almoço 40");
  assert.match(await say("quanto tenho na conta"), /devem ter uns R\$\s?960,00/);
  assert.match(await say("tenho 900 na conta"), /teria R\$\s?960,00.*Faltam R\$\s?60,00/);
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  await page.click(".bact button >> text=/^Lançar/"); await page.waitForTimeout(800);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L.length, n0 + 1); assert.equal(L[0].desc, "Gastos não anotados"); assert.equal(L[0].val, 60);
  assert.match(await say("tenho 900 na conta"), /Bate certinho/);
  assert.deepEqual(errors, []);
});

test("IA entende frase sem número (intenção) e o Lax responde", async b => {
  const { page, errors } = await newApp(b, { init: () => { localStorage.setItem("lax.server", JSON.stringify({ url: "https://srv.test", ai: true })); localStorage.setItem("lax.iaOk", "true") } });   // a pessoa já permitiu a IA
  const R = { "a grana acabou de vez": { acao: "conta_zerada" }, "e o mercado como tá nessa semana": { acao: "gastos", periodo: "semana", categoria: "mercado" }, "tira aquele último": { acao: "desfazer" }, "xyz qwe": { acao: "nenhuma" } };
  await page.context().route("https://srv.test/**", r => { const t = JSON.parse(r.request().postData()).text; r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ periodo: "mes", valor: null, categoria: null, ...(R[t] || { acao: "nenhuma" }) }) }) });
  await open(page);
  const say = async f => { await page.fill("#txt", f); await page.press("#txt", "Enter"); await page.waitForTimeout(1200); return page.textContent("#bubble") };
  assert.match(await say("a grana acabou de vez"), /sua conta zerou/);
  assert.match(await say("e o mercado como tá nessa semana"), /mercado|Nada/i);
  assert.match(await say("tira aquele último"), /O último foi .* Apago\?/);
  assert.match(await say("xyz qwe"), /Não entendi|não peguei/);
  assert.deepEqual(errors, []);
});

test("quanto posso gastar hoje: divide o que sobra pelos dias que faltam", async b => {
  const { page, errors } = await newApp(b, { seed: false, init: () => {
    const t = new Date(), ds = d => new Date(t.getFullYear(), t.getMonth(), d, 12).toISOString().slice(0, 10), nd = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    localStorage.setItem("lax.items", JSON.stringify([{ id: 1, tipo: "receita", val: 3000, cat: "Receitas", sub: "Salário", desc: "Salário", data: ds(1), orig: "" }, { id: 2, tipo: "gasto", val: 100, cat: "Alimentação", sub: "Restaurante", desc: "Almoço", data: ds(t.getDate()), orig: "" }]));
    localStorage.setItem("lax.recs", JSON.stringify([{ id: "r1", desc: "Aluguel", val: 600, cat: "Moradia", sub: "Aluguel", tipo: "gasto", conta: "pessoal", day: nd }])) } });
  await open(page);
  await page.fill("#txt", "quanto posso gastar hoje?"); await page.press("#txt", "Enter"); await page.waitForTimeout(700);
  const t = await page.textContent("#bubble");
  assert.match(t, /Dá pra gastar uns R\$\s?[\d.,]+ por dia/); assert.match(t, /Hoje você já gastou R\$\s?100,00/); assert.match(t, /separei R\$\s?600,00/);
  const { pd, nd, d } = await page.evaluate(() => { const t = new Date(); return { nd: new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(), d: t.getDate(), pd: spendToday("pessoal").pd } });
  assert.ok(Math.abs(pd - 2400 / (nd - d + 1)) < 0.01, "por dia: " + pd);
  assert.match(await page.textContent("#glance"), /cabem|acima do ritmo/);
  assert.deepEqual(errors, []);
});

test("esconder valores: o olho troca os valores por •••• e volta", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  await page.click("#hideBtn"); await page.waitForTimeout(300);
  const home = await page.innerText("#home");
  assert.doesNotMatch(home, /R\$\s?\d/, "não deveria aparecer valor na tela inicial"); assert.match(await page.textContent("#chipV"), /••••/);
  await page.fill("#txt", "almoço 35"); await page.press("#txt", "Enter"); await page.waitForTimeout(700);
  assert.doesNotMatch(await page.innerText("#bubble"), /R\$\s?\d/);
  await page.evaluate(() => location.hash = "#extrato"); await page.waitForTimeout(700);
  assert.doesNotMatch(await page.innerText("#sheet"), /R\$\s?\d/, "o extrato também esconde");
  await page.evaluate(() => location.hash = ""); await page.waitForTimeout(500);
  await page.fill("#txt", "mostrar valores"); await page.press("#txt", "Enter"); await page.waitForTimeout(500);
  assert.match(await page.textContent("#chipV"), /\d/);
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.hide")), "false");
  assert.deepEqual(errors, []);
});

test("contas que se repetem: sugere deixar fixas, fixa e esquece", async b => {
  const { page, errors } = await newApp(b, { seed: false, init: () => {
    const t = new Date(), ds = (m, d) => new Date(t.getFullYear(), t.getMonth() - m, d, 12).toISOString().slice(0, 10), I = []; let id = 1;
    for (const m of [1, 2, 3]) I.push({ id: id++, tipo: "gasto", val: 55.9, cat: "Contas & Assinaturas", sub: "Streaming", desc: "Netflix", data: ds(m, 5), orig: "" });
    for (const m of [1, 2]) I.push({ id: id++, tipo: "gasto", val: 120 + m, cat: "Saúde", sub: "Academia & Esporte", desc: "Academia", data: ds(m, 10), orig: "" });
    for (const m of [1, 2]) for (const d of [3, 17]) I.push({ id: id++, tipo: "gasto", val: 300, cat: "Alimentação", sub: "Mercado", desc: "Mercado", data: ds(m, d), orig: "" });
    I.push({ id: id++, tipo: "receita", val: 3000, cat: "Receitas", sub: "Salário", desc: "Salário", data: ds(0, 1), orig: "" });
    localStorage.setItem("lax.items", JSON.stringify(I)) } });
  await open(page, "#extrato");
  await page.click("[data-tab=contas]"); await page.waitForTimeout(400);
  const txt = await page.textContent("#recSugCard");
  assert.match(txt, /Netflix/); assert.match(txt, /Academia/); assert.doesNotMatch(txt, /Mercado/);
  await page.click("[data-rsfix*=netflix]"); await page.waitForTimeout(300);
  const R = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.recs")));
  assert.equal(R.length, 1); assert.equal(R[0].desc, "Netflix"); assert.equal(R[0].day, 5);
  await page.click("[data-rsno]"); await page.waitForTimeout(300);
  assert.equal(await page.isHidden("#recSugCard"), true);
  assert.deepEqual(errors, []);
});

test("foto: boleto vira conta com vencimento, nota vai pra conferência", async b => {
  const { page, errors } = await newApp(b, { init: () => localStorage.setItem("lax.server", JSON.stringify({ url: "https://srv.test", ai: true })) });
  let resp = { documento: "boleto", item: { tipo: "gasto", valor: 231.45, descricao: "Conta de luz Enel", categoria: "Moradia", subcategoria: "Energia", data: null, vencimento: "2099-01-15", conta: "pessoal" } };
  let sent = null;
  await page.context().route("https://srv.test/**", r => { sent = JSON.parse(r.request().postData()); r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(resp) }) });
  await open(page);
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.setInputFiles("#fotoIn", { name: "boleto.png", mimeType: "image/png", buffer: png }); await page.waitForTimeout(1200);
  assert.ok(sent && sent.image && sent.categorias, "mandou a imagem");
  assert.match(await page.textContent("#bubble"), /Boleto de R\$\s?231,45.*vence dia 15\/01/);
  await page.click(".bact button >> text=Lembrar no vencimento"); await page.waitForTimeout(400);
  const R = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.recs")));
  const r = R.find(x => x.once == "2099-01"); assert.ok(r, "conta só daquele mês"); assert.equal(r.day, 15); assert.equal(r.val, 231.45);
  resp = { documento: "nota", item: { tipo: "gasto", valor: 87.4, descricao: "Carrefour", categoria: "Alimentação", subcategoria: "Mercado", data: null, vencimento: null, conta: "pessoal" } };
  await page.setInputFiles("#fotoIn", { name: "nota.png", mimeType: "image/png", buffer: png }); await page.waitForTimeout(1200);
  assert.match(await page.textContent("#bubble"), /Entendi assim/);
  resp = { documento: "outro", item: null };
  await page.setInputFiles("#fotoIn", { name: "gato.png", mimeType: "image/png", buffer: png }); await page.waitForTimeout(1200);
  assert.match(await page.textContent("#bubble"), /Não achei um boleto/);
  assert.deepEqual(errors, []);
});

test("frases não entendidas: pede permissão uma vez e manda sem números", async b => {
  const { page, errors } = await newApp(b, { init: () => { localStorage.setItem("lax.server", JSON.stringify({ url: "https://srv.test", ai: true })); localStorage.setItem("lax.iaOk", "true") } });   // a pessoa já permitiu a IA
  const got = [];
  await page.context().route("https://srv.test/**", r => { const u = r.request().url(), bd = JSON.parse(r.request().postData() || "{}"); if (/aprender/.test(u)) got.push(bd.text);
    r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(/intent/.test(u) ? { acao: "nenhuma", periodo: "mes", valor: null, categoria: null } : { ok: true }) }) });
  await open(page);
  const say = async f => { await page.fill("#txt", f); await page.press("#txt", "Enter"); await page.waitForTimeout(1200); return page.textContent("#bubble") };
  assert.match(await say("xyz qwe"), /Quer me ajudar a aprender/);
  assert.equal(got.length, 0, "só manda depois do sim");
  await page.click(".bact button >> text=Pode mandar"); await page.waitForTimeout(400);
  assert.deepEqual(got, ["xyz qwe"]);
  assert.doesNotMatch(await say("qwe asd zxc"), /Quer me ajudar/);
  await page.waitForTimeout(300);
  assert.equal(got[1], "qwe asd zxc");
  assert.equal(await page.evaluate(() => learnClean("Paguei 12,50 pro fulano@x.com")), "paguei # pro @");
  assert.deepEqual(errors, []);
});

test("categoria: anotar à mão segue a descrição, e os antigos sem categoria são organizados", async b => {
  const { page, errors } = await newApp(b, { seed: false, init: () => {
    if (sessionStorage.getItem("rc")) return; sessionStorage.setItem("rc", "1");
    const t = new Date().toISOString().slice(0, 10), O = (id, desc) => ({ id, tipo: "gasto", val: 50, cat: "Outros", sub: "A classificar", desc, data: t, orig: "" });
    localStorage.setItem("lax.items", JSON.stringify([O(1, "Nubank Cartão"), O(2, "Água"), O(3, "Itaú Cartão"), O(4, "Pães"), O(5, "xyz")]));
    localStorage.setItem("lax.learn", "true") } });
  await open(page); await page.waitForTimeout(1800);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  const sub = d => L.find(x => x.desc == d).sub;
  assert.equal(sub("Nubank Cartão"), "Cartão & Taxas"); assert.equal(sub("Itaú Cartão"), "Cartão & Taxas"); assert.equal(sub("Água"), "Água"); assert.equal(sub("Pães"), "Padaria & Café"); assert.equal(sub("xyz"), "A classificar");
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.learnOk")), "true", "a permissão foi para o lugar certo");
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.learn")), "{}");
  await page.click("[data-a=gasto]"); await page.waitForTimeout(300);
  await page.fill("#eVal", "120"); await page.fill("#eDesc", "Conta da Vivo"); await page.waitForTimeout(500);
  assert.equal(await page.inputValue("#eCat"), "Contas & Assinaturas");
  await page.fill("#eDesc", "Seguro de vida"); await page.waitForTimeout(500);
  assert.equal(await page.inputValue("#eCat"), "Seguros");
  await page.click("#eOk"); await page.waitForTimeout(400);
  const N = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items"))[0]);
  assert.equal(N.desc, "Seguro de vida"); assert.equal(N.sub, "Seguros");
  assert.deepEqual(errors, []);
});

test("salário comemora: confete aparece e some, saldo sobe, pães vão para padaria", async b => {
  const { page, errors } = await newApp(b);
  await open(page);
  const v0 = await page.textContent("#chipV");
  await page.fill("#txt", "recebi 3000 de salário"); await page.press("#txt", "Enter");
  /* o confete é montado de uma vez e removido sozinho (no teste o Lax é o desenho, então chamamos direto) */
  await page.evaluate(() => window.laxBurst(document.getElementById("laxBox")));
  assert.equal(await page.locator("#laxBox .confwrap .confetti").count(), 12, "deveria ter 12 confetes");
  await page.waitForTimeout(2600);
  assert.equal(await page.locator("#laxBox .confwrap").count(), 0, "o confete deveria ter sumido");
  assert.notEqual(await page.textContent("#chipV"), v0, "o saldo deveria ter mudado");
  await page.fill("#txt", "Comprei 5 pães por 9 reais"); await page.press("#txt", "Enter"); await page.waitForTimeout(900);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L[0].val, 9); assert.equal(L[0].sub, "Padaria & Café"); assert.equal(L[0].desc, "Pães");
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

test("cartão de crédito: cadastra, anota no crédito, fatura na previsão e paga por voz", async b => {
  const { page, errors } = await newApp(b, { init: () => {
    if (localStorage.getItem("e2e.cc")) return; localStorage.setItem("e2e.cc", "1");
    const t = new Date(), k = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0");
    const I = JSON.parse(localStorage.getItem("lax.items") || "[]");
    /* compra do mês passado num cartão que vence no último dia deste mês */
    I.unshift({ id: 5, tipo: "gasto", val: 640, cat: "Compras", sub: "Roupas & Calçados", desc: "Casaco", data: k + "-01", orig: "", conta: "pessoal", card: "cI", fat: k });
    localStorage.setItem("lax.items", JSON.stringify(I));
    localStorage.setItem("lax.cards", JSON.stringify([{ id: "cI", name: "Inter", close: 22, due: 31, lim: 0, color: "#ff7a00" }]));
  } });
  await open(page, "#extrato");
  await page.click("#sTabs [data-tab=contas]"); await page.waitForTimeout(300);
  assert.match(await page.innerText("#ccCard"), /Inter/);
  await page.click("#ccNew"); await page.waitForTimeout(300);
  await page.click('#cdSug [data-bank="Nubank"]'); await page.selectOption("#cdClose", "3"); await page.selectOption("#cdDue", "10");
  await page.click("label:has(#cdMain)"); await page.click("#cardForm .ok"); await page.waitForTimeout(300);
  const C = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.cards")));
  assert.equal(C.length, 2); assert.equal(C.find(c => c.main).name, "Nubank", "o novo virou o principal");
  await page.evaluate(() => { location.hash = "" }); await page.waitForTimeout(300);
  await page.fill("#txt", "mercado 200 no crédito"); await page.press("#txt", "Enter"); await page.waitForTimeout(800);
  assert.match(await page.textContent("#bubble"), /No Nubank: vai na fatura de/);
  await page.fill("#txt", "farmácia 40 no cartão do inter"); await page.press("#txt", "Enter"); await page.waitForTimeout(800);
  const I = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).slice(0, 2));
  assert.equal(I[0].card, "cI"); assert.equal(I[0].desc, "Farmácia"); assert.equal(I[1].card, C.find(c => c.main).id); assert.equal(I[1].desc, "Mercado");
  /* a fatura do Inter que vence este mês entra na previsão */
  await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(400);
  await page.click("#sTabs [data-tab=resumo]"); await page.waitForTimeout(300);
  if (await page.isVisible("#fcCard")) assert.match(await page.innerText("#fcCard"), /Fatura do Inter\s+vence dia/);
  /* pagar a fatura falando: não lança gasto de novo */
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  await page.evaluate(() => { location.hash = "" }); await page.waitForTimeout(300);
  await page.fill("#txt", "paguei a fatura do inter"); await page.press("#txt", "Enter"); await page.waitForTimeout(800);
  assert.match(await page.textContent("#bubble"), /como paga/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length), n0, "não duplicou");
  assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("lax.cardPaid"))).length), 1);
  /* editar: trocar para débito tira da fatura */
  await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(300);
  await page.click("#sTabs [data-tab=lanc]"); await page.waitForTimeout(300);
  await page.click('#rows .tx:has-text("Mercado"):has-text("200,00") >> nth=0'); await page.waitForTimeout(300);
  assert.equal(await page.isVisible("#eCard"), true);
  await page.selectOption("#eCard", ""); await page.click("#eOk"); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).find(x => x.desc == "Mercado" && x.val == 200).card), undefined);
  assert.deepEqual(errors, []);
});

test("previsão: compra grande entra uma vez só, não vira ritmo diário", async b => {
  const { page, errors } = await newApp(b, { init: () => {
    const d = new Date(), t = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const g = (id, val, cat, sub, desc) => ({ id, tipo: "gasto", conta: "pessoal", data: t, orig: desc, val, cat, sub, desc });
    localStorage.setItem("lax.items", JSON.stringify([
      { id: 1, tipo: "receita", conta: "pessoal", data: t, orig: "salário", val: 8000, cat: "Receitas", sub: "Salário", desc: "Salário" },
      g(2, 30, "Alimentação", "Lanches & Doces", "Lanche"), g(3, 20, "Transporte", "App de corrida", "Uber"),
      g(4, 25, "Alimentação", "Padaria & Café", "Pães"), g(5, 40, "Alimentação", "Mercado", "Mercado"), g(6, 35, "Alimentação", "Restaurante", "Almoço"),
      g(7, 3500, "Compras", "Eletrônicos", "Notebook"), g(8, 900, "Moradia", "Aluguel", "Aluguel")]));
    localStorage.setItem("lax.recs", "[]");
  } });
  await open(page, "#extrato");
  const d = new Date(), left = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate();
  if (left < 1) return;
  const t = await page.innerText("#fcCard");
  const per = (150 / d.getDate()).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  assert.match(t, new RegExp("R\\$\\s?" + per.replace(".", "\\.") + " por dia"), "o ritmo deveria contar só os gastos comuns:\n" + t);
  assert.match(t, /Gastos grandes do mês/); assert.match(t, /Notebook/); assert.match(t, /Aluguel/);
  assert.deepEqual(errors, []);
});

test("conta fixa: Paguei pergunta se veio diferente e guarda o valor do mês", async b => {
  const { page, errors } = await newApp(b, { init: () => {
    if (!localStorage.getItem("lax.recs")) localStorage.setItem("lax.recs", JSON.stringify([{ id: "luz1", desc: "Luz", val: 200, cat: "Moradia", sub: "Energia", tipo: "gasto", conta: "pessoal", day: new Date().getDate() }]));
  } });
  await open(page);
  await page.click('#dues [data-pay="luz1"]');
  await page.waitForSelector("#payDlg[open]");
  assert.match(await page.textContent("#payQ"), /200,00/);
  await page.click("#payDiff");
  await page.fill("#payVal", "254"); await page.waitForTimeout(100);
  assert.match(await page.textContent("#payDelta"), /54,00 a mais/);
  await page.click('#payForm button.ok[value="ok"]'); await page.waitForTimeout(900);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L[0].val, 254); assert.equal(L[0].rec, "luz1");
  const R = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.recs")));
  assert.equal(R[0].val, 200, "sem marcar, o valor de sempre continua 200");
  /* no Extrato, marcando "usar nos próximos meses", o valor da conta muda */
  await page.evaluate(() => { const L = JSON.parse(localStorage.getItem("lax.items")); L.shift(); localStorage.setItem("lax.items", JSON.stringify(L)) });
  await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate(() => { location.hash = "#extrato" }); await page.waitForTimeout(400);
  await page.click("#sTabs [data-tab=contas]"); await page.waitForTimeout(300);
  await page.click('#recList [data-pay="luz1"]');
  await page.waitForSelector("#payDlg[open]");
  await page.click("#payDiff"); await page.fill("#payVal", "230"); await page.check("#payKeep");
  await page.click('#payForm button.ok[value="ok"]'); await page.waitForTimeout(600);
  const L2 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L2[0].val, 230);
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem("lax.recs"))))[0].val, 230);
  assert.deepEqual(errors, []);
});

test("desempenho: travadas vão no Fale com a gente, modo leve em aparelho fraco e lançamento gravado ao sair", async b => {
  const { page, errors } = await newApp(b, { init: () => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 }) } });
  await open(page);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains("lite")), "aparelho de 2 núcleos deveria entrar no modo leve");
  /* uma travada registrada com o que o app fazia */
  await page.evaluate(() => { window.laxMark("conquista"); window.laxJank(420) }); await page.waitForTimeout(2300);
  const P = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.perflog") || "[]"));
  assert.equal(P.length, 1); assert.equal(P[0].ms, 420); assert.equal(P[0].c, "conquista");
  /* lançamento: gravado logo depois, e na hora se o app sai da tela */
  await page.fill("#txt", "padaria 12"); await page.press("#txt", "Enter");
  await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")) });
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")));
  assert.equal(L[0].val, 12, "o lançamento deveria estar gravado assim que o app saiu da tela");
  await page.evaluate(() => { delete document.visibilityState });
  await page.evaluate(() => { location.hash = "#ajustes/melhorar" }); await page.waitForTimeout(300);
  const t = await page.evaluate(() => { openFb("Problema"); return [document.getElementById("fbTechT").textContent, fbTech()] });
  assert.match(t[0], /travadas/); assert.match(t[1], /420 ms conquista/); assert.match(t[1], /2 núcleos/);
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
  /* o código é conferido no servidor do Lax; aqui o servidor responde que não vale */
  await page.route("**/codigo", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, motivo: "invalido" }) }));
  await open(page, "#ajustes/sobre", "?app=android");
  await page.click(".revbox summary"); await page.fill("#revIn", "LAX-AAAA-BBBB-CCCC-DDDD"); await page.click("#revForm button"); await page.waitForTimeout(400);
  assert.match(await page.textContent("#toast"), /não reconhecido/);
  assert.equal(await page.evaluate(() => localStorage.getItem("lax.review")), null);
  assert.deepEqual(errors, []);
});

test("assinatura: 7 dias grátis sem cartão, depois a tela de planos mostra o que a pessoa já descobriu", async b => {
  const play = () => { window.getDigitalGoodsService = async () => ({ listPurchases: async () => [], getDetails: async () => [] }) };
  // dentro dos 7 dias: anota à vontade, e Ajustes mostra quantos dias faltam
  let A = await newApp(b, { seed: false, init: play });
  await open(A.page, "", "?app=android");
  for (const t of ["almoço 35", "uber 20", "mercado 200", "farmácia 40", "padaria 12", "cinema 50", "pizza 60"]) {
    await A.page.fill("#txt", t); await A.page.press("#txt", "Enter"); await A.page.waitForTimeout(700);
    assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), false, "não pede assinatura nos 7 dias");
    for (const d of await A.page.$$("dialog[open]")) await A.page.evaluate(x => x.close(), d);
  }
  assert.equal(await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length), 7);
  await A.page.evaluate(() => { location.hash = "#ajustes" }); await A.page.waitForTimeout(500);
  assert.match(await A.page.textContent("#subInfo"), /Período grátis: faltam 7 dias/);
  await A.ctx.close();
  // 8º dia: a tela de planos aparece, sem prometer teste da loja
  A = await newApp(b, { seed: false, init: () => { window.getDigitalGoodsService = async () => ({ listPurchases: async () => [], getDetails: async () => [] });
    if (!localStorage.getItem("lax.free0")) localStorage.setItem("lax.free0", String(Date.now() - 8 * 864e5)) } });
  await open(A.page, "", "?app=android");
  await A.page.fill("#txt", "cinema 50"); await A.page.press("#txt", "Enter"); await A.page.waitForTimeout(800);
  assert.equal(await A.page.evaluate(() => document.getElementById("subDlg").open), true);
  assert.match(await A.page.textContent("#subMsg"), /7 dias grátis terminaram/);
  assert.equal(await A.page.textContent("#subBuy"), "Assinar");
  assert.match(await A.page.textContent("#subTrial"), /a partir de hoje/);
  assert.equal(await A.page.isVisible("#subCode"), true, "botão para quem tem código de testador");
  assert.deepEqual(A.errors, []);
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

/* ---------------------------------------------------------------- contas a dois */
/* servidor de mentira, guardando o pacote cifrado como o de verdade */
function fakeServer(KV) {
  const H = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS", "access-control-allow-headers": "content-type" };
  return async r => {
    const q = r.request(), u = new URL(q.url()), id = u.pathname.slice(6);
    if (q.method() == "OPTIONS") return r.fulfill({ status: 204, headers: H });
    if (q.method() == "GET") return r.fulfill({ headers: H, contentType: "application/json", body: KV.get(id) || '{"empty":true}' });
    if (q.method() == "PUT") { KV.set(id, q.postData()); return r.fulfill({ headers: H, contentType: "application/json", body: '{"ok":true}' }) }
    r.fulfill({ status: 404, headers: H, body: "" });
  };
}
test("contas a dois: criar, entrar com o código e ver o mesmo espaço, sem o pessoal", async b => {
  const KV = new Map(), apps = [];
  for (const nome of ["Ana", "Pedro"]) {
    const a = await newApp(b, { init: n => { localStorage.setItem("lax.server", JSON.stringify({ url: "https://srv.test", ai: false })); localStorage.setItem("lax.profile", JSON.stringify({ name: n })) }, arg: nome });
    await a.ctx.route("https://srv.test/**", fakeServer(KV)); apps.push(a);
  }
  const [A, B] = apps;
  await open(A.page, "#casal");
  assert.equal(await A.page.isVisible("#tabbar [data-r=casal]"), false, "aba A dois só aparece depois de entrar");
  await A.page.click("[data-cs=new]"); await A.page.fill("#csAp", "1500"); await A.page.click("#csCreate .main"); await A.page.waitForTimeout(1600);
  assert.equal(await A.page.isVisible("#tabbar [data-r=casal]"), true);
  const code = await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.casal")).code);
  assert.match(code, /^CASAL-[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
  await A.page.click("#csBillNew"); await A.page.fill("#csBDesc", "Luz"); await A.page.fill("#csBVal", "180"); await A.page.fill("#csBDay", "28"); await A.page.click("#csBillForm .ok");
  await A.page.click("#csNew"); await A.page.click("[data-ck=ap]"); await A.page.fill("#csVal", "1500"); await A.page.click("#csForm .ok"); await A.page.waitForTimeout(1800);
  for (const v of KV.values()) assert.ok(!/Luz|Ana|Mercado|Aluguel/.test(v), "o servidor só vê o pacote cifrado");
  // Pedro entra: código pessoal é recusado, o do casal funciona
  await open(B.page, "#casal"); await B.page.click("[data-cs=join]");
  let alerta = ""; B.page.once("dialog", d => { alerta = d.message(); d.accept() });
  await B.page.fill("#csCode", "K7QM-2XPA-9RTD-H4WN"); await B.page.click("#csJoin .main"); await B.page.waitForTimeout(300);
  assert.match(alerta, /começa com CASAL/);
  await B.page.fill("#csCode", code.toLowerCase()); await B.page.click("#csJoin .main"); await B.page.waitForTimeout(2500);
  await B.page.click("#csWhoF .main"); await B.page.waitForTimeout(800);
  await B.page.evaluate(() => document.getElementById("csCfgDlg").close());
  await B.page.click("#csNew"); await B.page.fill("#csVal", "300"); await B.page.fill("#csDesc", "Mercado");
  await B.page.selectOption("#csSrc", { index: 1 }); await B.page.click("#csForm .ok"); await B.page.waitForTimeout(1800);
  assert.match(await B.page.textContent("#csBills"), /Luz/);
  // Ana sincroniza e vê o que o Pedro lançou
  await A.page.click("[data-cs=sync]"); await A.page.waitForTimeout(2500);
  assert.match(await A.page.textContent("#csMov"), /Mercado/);
  assert.match(await A.page.textContent("#csAcerto"), /Ana passa R\$\s?300,00 pra Pedro/);
  const casal = await A.page.evaluate(() => localStorage.getItem("lax.casal")), pessoal = await A.page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  assert.ok(pessoal > 0 && !/"cat":"Moradia"/.test(casal), "nada do pessoal vai para o espaço do casal");
  assert.deepEqual([...A.errors, ...B.errors], []);
});

test("contas a dois: voz lança na caixa, paga a conta da casa e metas do casal", async b => {
  const { page, errors } = await newApp(b, { init: () => { if (localStorage.getItem("lax.casal")) return; const n = Date.now();
    localStorage.setItem("lax.casal", JSON.stringify({ code: "CASAL-AAAA-BBBB-CCCC-DDDD", me: "m1", s: { v: 1, members: { m1: { name: "Ana", aporte: 1000, t: n, t0: n }, m2: { name: "Pedro", aporte: 1000, t: n, t0: n + 1 } }, items: [], bills: [{ id: "b1", desc: "Luz", val: 180, day: 28, t: n }], del: [] } })) } });
  await open(page);
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length);
  const fala = async t => { await page.fill("#txt", t); await page.press("#txt", "Enter"); await page.waitForTimeout(900) };
  await fala("coloquei 1000 na caixa do casal");
  assert.match(await page.textContent("#bubble"), /caixa do casal/);
  await fala("paguei 180 da luz da casa");
  assert.match(await page.textContent("#bubble"), /Marquei a conta Luz como paga/);
  await fala("gastei 120 no mercado da casa do meu bolso");
  await fala("quanto tem na caixa do casal?");
  assert.match(await page.textContent("#bubble"), /R\$\s?820,00/);
  const C = await page.evaluate(() => JSON.parse(localStorage.getItem("lax.casal")).s);
  assert.equal(C.items.length, 3); assert.ok(C.items.some(x => x.bill == "b1"));
  assert.equal(C.items.find(x => x.val == 120).src, "m1", "do meu bolso fica no bolso de quem falou");
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).length), n0, "nada vai para o pessoal");
  // metas do casal
  await open(page, "#casal");
  assert.match(await page.textContent("#csAcerto"), /Pedro passa R\$\s?60,00 pra Ana/);
  await page.click("#csGoalNew"); await page.fill("#csGName", "Viagem"); await page.fill("#csGVal", "2000"); await page.click("#csGoalForm .ok"); await page.waitForTimeout(300);
  await page.click("[data-gs]"); await page.fill("#csMVal", "500"); await page.click("#csMtForm .ok"); await page.waitForTimeout(300);
  assert.match(await page.textContent("#csGoals"), /R\$\s?500,00 de R\$\s?2\.000,00/);
  assert.match(await page.textContent("#csHero"), /R\$\s?320,00/, "o que foi pra meta sai da caixa");
  await page.click("[data-gw]"); await page.fill("#csMVal", "200"); await page.click("#csMtForm .ok"); await page.waitForTimeout(300);
  assert.match(await page.textContent("#csGoals"), /R\$\s?300,00 de/);
  assert.match(await page.textContent("#csMov"), /guardou na meta Viagem/);
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- fale com a gente, resumo da semana */
test("fale com a gente: abre, junta o relato e o registro de erros só se a pessoa deixar", async b => {
  const { page, errors } = await newApp(b);
  await open(page, "#mais");
  await page.evaluate(() => window.laxErr && window.laxErr("teste de erro"));
  await page.click(".tile[data-k=fb]"); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.getElementById("fbDlg").open), true);
  await page.fill("#fbTxt", "O botão de metas some no tablet");
  const sem = await page.evaluate(() => fbBody());
  assert.match(sem, /botão de metas/); assert.doesNotMatch(sem, /teste de erro/);
  await page.click("label:has(#fbTech)");
  assert.match(await page.evaluate(() => fbBody()), /teste de erro/);
  assert.deepEqual(errors, []);
});

test("resumo da semana: liga e guarda só os totais por dia no aparelho", async b => {
  const { page, errors } = await newApp(b, { init: () => { window.Notification = { permission: "granted", requestPermission: async () => "granted" } } });
  await open(page, "#ajustes/lembrete");
  await page.click("label:has(#wkOn)"); await page.waitForTimeout(900);
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("lax.weekly"))).on, true);
  assert.equal(await page.isVisible("#wkPrev"), true);
  const w = await page.evaluate(() => new Promise(ok => { const r = indexedDB.open("lax-avisos", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("week"); q.onsuccess = () => ok(q.result) } }));
  assert.ok(w && Object.keys(w.days).length > 0, "totais da semana guardados");
  assert.doesNotMatch(JSON.stringify(w), /desc|orig/, "sem descrição dos gastos");
  assert.deepEqual(errors, []);
});

/* ---------------------------------------------------------------- novidades e avisos */
test("novidades: aparece uma vez para quem já usava e leva aos avisos de contas", async b => {
  const { page, errors } = await newApp(b, { init: () => {
    if (!sessionStorage.getItem("nw")) { sessionStorage.setItem("nw", "1"); localStorage.setItem("lax.news", JSON.stringify("1.3")) }
    window.Notification = { permission: "granted", requestPermission: async () => "granted" };
    const t = new Date(); t.setDate(t.getDate() + 1);
    localStorage.setItem("lax.recs", JSON.stringify([{ id: "r9", desc: "Luz", val: 180, cat: "Moradia", sub: "Luz", tipo: "gasto", conta: "pessoal", day: t.getDate() }]));
  } });
  await open(page, "", "", true); await page.waitForTimeout(2500);
  assert.equal(await page.evaluate(() => document.getElementById("newsDlg").open), true, "novidades deveria abrir");
  await page.click("[data-nw='5']"); await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => location.hash), "#ajustes/lembrete");
  await page.click("#avisos label.sw"); await page.waitForTimeout(900);
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("lax.dueAlert"))).on, true);
  const due = await page.evaluate(() => new Promise(ok => { const r = indexedDB.open("lax-avisos", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("due"); q.onsuccess = () => ok(q.result) } }));
  assert.ok(due && due.list.some(x => x.desc == "Luz"), "a lista de contas fica guardada no aparelho para o aviso");
  await page.reload(); await page.waitForTimeout(3500);
  assert.equal(await page.evaluate(() => document.getElementById("newsDlg").open), false, "não abre de novo");
  // "Já paguei" da notificação
  await open(page, "", "?a=paguei&r=r9", true); await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("lax.items")).filter(x => x.rec == "r9").length), 1);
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
