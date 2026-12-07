/* Laxassessor: funciona sem internet.
   - A página abre da rede quando dá (para pegar a versão nova) e do cache quando não dá.
   - Scripts: o mesmo (rede primeiro, cache sem internet), para nunca misturar versões.
   - Imagens (cenários, ícones): do cache, que é mais rápido.
   - Bibliotecas e fontes de CDN: ficam no cache depois da primeira vez.
   O servidor do Lax (IA e voz) e o modelo de voz nunca passam por aqui. */
const V = "lax-v33";
const CORE = ["./", "index.html", "manifest.json", "parser.js", "importer.js", "icons.js", "quotes.js", "laxai.js", "voice.js",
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
  if (r.mode === "navigate" || (u.origin === location.origin && !/\.(webp|png)$/.test(u.pathname))) {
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
