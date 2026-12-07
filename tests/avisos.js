/* Testa o aviso de contas a vencer do service worker (sw.js) sem navegador:
   roda o sw.js com um "self" de mentira, IndexedDB em memória e notificações capturadas.
   Rodar: node tests/avisos.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
let ok = 0, bad = 0;
const t = (nome, cond) => { if (cond) ok++; else { bad++; console.log("✗ " + nome) } };

function ambiente(kv) {
  const L = {}, shown = [];
  const store = { get: k => { const q = { result: kv[k] }; return q }, put: (v, k) => { kv[k] = JSON.parse(JSON.stringify(v)); return {} } };
  const indexedDB = { open: () => { const r = {}; setTimeout(() => { r.result = { transaction: () => { const tx = { objectStore: () => store }; setTimeout(() => tx.oncomplete && tx.oncomplete()); return tx } }; r.onsuccess && r.onsuccess() }); return r } };
  const self = { addEventListener: (n, f) => { L[n] = f }, registration: { scope: "https://x.test/app/", showNotification: async (title, o) => shown.push({ title, ...o }) }, clients: {} };
  const ctx = { self, indexedDB, caches: {}, fetch: () => {}, location: { origin: "https://x.test" }, Notification: { permission: "granted" }, Intl, URL, Date, Math, JSON, Promise, String, setTimeout, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), ctx);
  const fire = () => new Promise(res => L.message({ data: { t: "lax-contas" }, waitUntil: p => p.then(res, e => { console.log(e); res() }) }));
  return { fire, shown, resumo: d => ctx.resumoSemana(d) };
}
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const dia = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d) };

(async () => {
  const kv = { due: { ahead: 1, hide: false, list: [{ id: "r9", kind: "rec", desc: "Luz", val: 180, due: dia(1) }, { id: "r8", kind: "rec", desc: "Internet", val: 99.9, due: dia(9) }] } };
  let A = ambiente(kv); await A.fire();
  t("avisa a conta de amanhã", A.shown.length == 1 && A.shown[0].title == "Luz vence amanhã");
  t("mostra o valor e o botão Já paguei", /R\$\s?180,00/.test(A.shown[0].body) && A.shown[0].actions[0].title == "Já paguei");
  t("Já paguei abre o app marcando a conta certa", A.shown[0].data.pay == "./?a=paguei&r=r9");
  t("não avisa a conta que vence daqui a 9 dias", !A.shown.some(n => /Internet/.test(n.title + n.body)));
  A = ambiente(kv); await A.fire();
  t("não repete o mesmo aviso", A.shown.length == 0);

  const kv2 = { due: { ahead: 3, hide: true, list: [{ id: "b1", kind: "casal", desc: "Aluguel (casa)", val: 1800, due: dia(0) }, { id: "r7", kind: "rec", desc: "Academia", val: 99.9, due: dia(2) }, { id: "r6", kind: "rec", desc: "Velha", val: 5, due: dia(-1) }] } };
  A = ambiente(kv2); await A.fire();
  t("várias contas viram um aviso só", A.shown.length == 1 && A.shown[0].title == "2 contas vencem em breve");
  t("com PIN ligado, o aviso não mostra valores", !/R\$/.test(A.shown[0].body) && /Aluguel \(casa\) hoje/.test(A.shown[0].body));
  t("conta que já venceu não gera aviso", !/Velha/.test(A.shown[0].body));

  const kv3 = { due: { ahead: 1, hide: false, list: [{ id: "b2", kind: "casal", desc: "Luz (casa)", val: 200, due: dia(1) }] } };
  A = ambiente(kv3); await A.fire();
  t("conta da casa abre o espaço do casal", A.shown[0].data.url == "./?a=casa&r=b2");

  A = ambiente({ due: null }); await A.fire();
  t("avisos desligados: nada", A.shown.length == 0);
  // resumo da semana (o teste fixa "agora" numa terça às 10h)
  const ter = new Date(2026, 11, 8, 10), dd = n => { const d = new Date(2026, 11, 7, 12); d.setDate(d.getDate() - n); return ymd(d) };
  const wk = { week: { hide: false, days: { [dd(1)]: { t: 300, c: { "Alimentação": 210, "Transporte": 90 } }, [dd(5)]: { t: 340, c: { "Alimentação": 340 } }, [dd(9)]: { t: 727.27, c: { "Casa": 727.27 } } } } };
  A = ambiente(wk); await A.resumo(ter);
  t("resumo: compara com a semana anterior", A.shown.length == 1 && A.shown[0].title == "Sua semana no Lax" && /R\$\s?640,00, 12% menos/.test(A.shown[0].body));
  t("resumo: diz o que mais pesou", /alimentação \(R\$\s?550,00\)/.test(A.shown[0].body) && A.shown[0].data.url == "./?a=semana");
  A = ambiente(wk); await A.resumo(ter);
  t("resumo: só uma vez por semana", A.shown.length == 0);
  A = ambiente({ week: { hide: true, days: wk.week.days } }); await A.resumo(ter);
  t("resumo: com PIN não mostra valores", A.shown.length == 1 && !/R\$/.test(A.shown[0].body) && /12% abaixo/.test(A.shown[0].body));
  A = ambiente({ week: { hide: false, days: {} } }); await A.resumo(ter);
  t("resumo: semana vazia vira um convite", /Nenhum gasto/.test(A.shown[0].body) && A.shown[0].data.url == "./?a=falar");
  A = ambiente({ week: null }); await A.resumo(ter);
  t("resumo desligado: nada", A.shown.length == 0);
  console.log(ok + " ok, " + bad + " com problema");
  process.exit(bad ? 1 : 0);
})();
