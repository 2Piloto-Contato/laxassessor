/* Laxassessor: funciona sem internet.
   - A página abre da rede quando dá (para pegar a versão nova) e do cache quando não dá.
   - Scripts: o mesmo (rede primeiro, cache sem internet), para nunca misturar versões.
   - Imagens (cenários, ícones): do cache, que é mais rápido.
   - Bibliotecas e fontes de CDN: ficam no cache depois da primeira vez.
   O servidor do Lax (IA e voz) e o modelo de voz nunca passam por aqui. */
const V = "lax-v57";
const CORE = ["./", "index.html", "manifest.json", "parser.js", "importer.js", "icons.js", "quotes.js", "laxai.js", "falas.js", "voice.js",
  "laxsvg.js", "scenes.js", "charts.js", "laxsync.js", "lax3d.js", "icon-192.png", "icon-512.png", "art/abertura.webp", "art/scenes/padrao.webp", "privacidade.html"];
const CDN = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(V).then(k => k.put(req, c)) } return res };

self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (r.mode === "navigate" || (u.origin === location.origin && !/\.(webp|png|mp3)$/.test(u.pathname))) {
    if (/\.(onnx|bin)$/.test(u.pathname)) return;
    e.respondWith((async () => {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
        const res = await fetch(r, { signal: ctl.signal }); clearTimeout(t);
        if (res.ok && u.origin === location.origin) { const c = res.clone(); caches.open(V).then(k => k.put(r.mode === "navigate" ? "./" : r, c)) }
        return res;
      } catch (err) {
        return (await caches.match(r, { ignoreSearch: true })) || (r.mode === "navigate" && await caches.match("./")) || fetch(r);
      }
    })());
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => put(r, res))));
    return;
  }
  if (CDN.includes(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => put(r, res))));
  }
});

/* Avisos de contas a vencer: a página guarda a lista no IndexedDB ("lax-avisos") e o celular
   acorda o service worker uma vez por dia (periodicsync). Nada sai do aparelho. */
const idb = (m, f) => new Promise((ok, no) => {
  const r = indexedDB.open("lax-avisos", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onerror = () => no(r.error);
  r.onsuccess = () => { const t = r.result.transaction("kv", m), q = f(t.objectStore("kv")); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error) };
});
const brl = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const quando = n => n == 0 ? "hoje" : n == 1 ? "amanhã" : "em " + n + " dias";
async function avisarContas() {
  if (self.Notification && Notification.permission != "granted") return;
  const d = await idb("readonly", s => s.get("due")).catch(() => null);
  if (!d || !d.list) return;
  const hoje = ymd(new Date()), t0 = new Date(hoje + "T12:00:00");
  const sent = (await idb("readonly", s => s.get("sent")).catch(() => null)) || {};
  const L = d.list.map(x => ({ ...x, n: Math.round((new Date(x.due + "T12:00:00") - t0) / 864e5) }))
    .filter(x => x.n >= 0 && x.n <= d.ahead && !sent[x.kind + x.id + "|" + x.due]);
  if (!L.length) return;
  for (const x of L) sent[x.kind + x.id + "|" + x.due] = hoje;
  for (const k in sent) if ((new Date(t0) - new Date(sent[k] + "T12:00:00")) / 864e5 > 70) delete sent[k];
  await idb("readwrite", s => s.put(sent, "sent")).catch(() => {});
  const one = L.length == 1, x = L[0];
  const title = one ? x.desc + " vence " + quando(x.n) : L.length + " contas vencem em breve";
  const body = one ? (d.hide ? "Abra o Lax para ver o valor." : brl(x.val) + ". Quando pagar, toque em Já paguei.")
    : L.slice(0, 4).map(y => y.desc + " " + quando(y.n) + (d.hide ? "" : " · " + brl(y.val))).join("\n");
  const url = one ? (x.kind == "casal" ? "./?a=casa&r=" + encodeURIComponent(x.id) : x.kind == "card" ? "./?a=cartoes&r=" + encodeURIComponent(x.id) : "./?a=contas") : "./?a=contas";
  await self.registration.showNotification(title, {
    body, icon: "icon-192.png", badge: "icon-192.png", tag: "lax-contas", renotify: true,
    data: { url, pay: one ? (x.kind == "casal" ? "./?a=casa&r=" : x.kind == "card" ? "./?a=fatura&r=" : "./?a=paguei&r=") + encodeURIComponent(x.id) : null },
    actions: one ? [{ action: "paguei", title: "Já paguei" }, { action: "ver", title: "Ver contas" }] : [{ action: "ver", title: "Ver contas" }]
  });
}
/* Resumo da semana: uma vez por semana (a partir de segunda), compara a semana passada com a anterior.
   Usa só os totais por dia que a página deixou no IndexedDB ("week"). */
const segunda = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x };
async function resumoSemana(agora) {
  if (self.Notification && Notification.permission != "granted") return;
  const w = await idb("readonly", s => s.get("week")).catch(() => null);
  if (!w) return;
  const now = agora || new Date(), seg = segunda(now), chave = ymd(seg);
  if (now.getHours() < 8) return;
  const last = await idb("readonly", s => s.get("weekSent")).catch(() => null);
  if (last == chave) return;
  const soma = (a, b) => { let t = 0; const c = {}; for (const k in w.days || {}) { const d = new Date(k + "T12:00:00"), n = Math.round((seg - d) / 864e5); if (n >= a && n <= b) { t += w.days[k].t; for (const q in w.days[k].c) c[q] = (c[q] || 0) + w.days[k].c[q] } } return { t: Math.round(t * 100) / 100, c } };
  const A = soma(1, 7), B = soma(8, 14);
  await idb("readwrite", s => s.put(chave, "weekSent")).catch(() => {});
  let body;
  if (!A.t) body = "Nenhum gasto anotado na semana passada. Que tal contar pro Lax o que saiu? Leva 5 segundos.";
  else {
    const pc = B.t ? Math.round(Math.abs(A.t - B.t) / B.t * 100) : 0, menos = A.t <= B.t;
    const top = Object.entries(A.c).sort((a, b) => b[1] - a[1])[0];
    if (w.hide) body = B.t ? "Sua semana fechou " + (pc ? pc + "% " + (menos ? "abaixo" : "acima") + " da anterior" : "igual à anterior") + ". Abra o Lax para ver os valores." : "Sua semana fechou. Abra o Lax para ver os valores.";
    else body = "Você gastou " + brl(A.t) + (B.t ? (pc ? ", " + pc + "% " + (menos ? "menos" : "mais") + " que na semana anterior" : ", igual à semana anterior") : "") + "." + (top ? " O que mais pesou: " + top[0].toLowerCase() + " (" + brl(top[1]) + ")." : "") + (B.t && menos && pc >= 5 ? " Boa!" : "");
  }
  await self.registration.showNotification("Sua semana no Lax", { body, icon: "icon-192.png", badge: "icon-192.png", tag: "lax-semana", data: { url: A.t ? "./?a=semana" : "./?a=falar" } });
}
const tudo = () => avisarContas().catch(() => {}).then(() => resumoSemana());
self.addEventListener("periodicsync", e => { if (e.tag == "lax-contas") e.waitUntil(tudo()) });
self.addEventListener("message", e => { if (e.data && e.data.t == "lax-contas") e.waitUntil(tudo()) });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {}, url = new URL((e.action == "paguei" && d.pay) || d.url || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    for (const c of L) if ("navigate" in c) return c.navigate(url).then(w => (w || c).focus());
    return self.clients.openWindow(url);
  }));
});
