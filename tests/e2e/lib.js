/* Apoio dos testes de tela: abre o app num Chromium (Playwright) servindo os arquivos deste repositório
   em https://lax.test, sem internet. O Lax 3D fica de fora (lax3d.js vazio) e as bibliotecas de fora
   (GSAP, fontes) são trocadas por arquivos vazios, então o teste não depende da rede. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".css": "text/css" };
const BASE = "https://lax.test/index.html";

function playwright() {
  try { return require("playwright") } catch (e) {
    console.error("Precisa do Playwright com o Chromium: npm i -D playwright && npx playwright install chromium"); process.exit(2) }
}

async function newApp(browser, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: opt.dark ? "dark" : "light", ...(opt.touch ? { hasTouch: true, isMobile: true } : {}), ...(opt.scale ? { deviceScaleFactor: opt.scale } : {}) });
  await ctx.route("https://lax.test/**", r => {
    const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || "application/octet-stream" });
  });
  // o Lax 3D (e o three.js que ele importa) fica de fora: o app usa o Lax desenhado
  await ctx.route("https://lax.test/lax3d.js", r => r.fulfill({ body: "", contentType: "text/javascript" }));
  await ctx.route("https://cdnjs.cloudflare.com/**", r => r.fulfill({ body: "", contentType: "text/javascript" }));
  await ctx.route("https://cdn.jsdelivr.net/**", r => r.fulfill({ body: "", contentType: "text/javascript" }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: "", contentType: "text/css" }));
  await ctx.addInitScript(() => {
    if (sessionStorage.getItem("lax.e2e")) return; sessionStorage.setItem("lax.e2e", "1");
    localStorage.setItem("lax.no3d", "1"); localStorage.setItem("lax.welcome", "true"); localStorage.setItem("lax.news", JSON.stringify("1.7")); localStorage.setItem("lax.retroSeen", JSON.stringify("2099-01")); localStorage.setItem("lax.bkAsk", String(Date.now())); localStorage.setItem("lax.syncAsk", String(Date.now())); const d = new Date(); localStorage.setItem("lax.nudged", JSON.stringify(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"))); if (!localStorage.getItem("lax.server")) localStorage.setItem("lax.server", JSON.stringify({ url: "", ai: false }));
  });
  if (opt.seed !== false) await ctx.addInitScript(require("./seed.js"));
  if (opt.init) await ctx.addInitScript(opt.init, opt.arg);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() == "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()) });
  return { ctx, page, errors };
}

async function open(page, hash = "", query = "", keepDialogs = false) {
  await page.goto(BASE + query + hash);
  await page.waitForFunction(() => !document.getElementById("splash"), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  if (!keepDialogs) for (const d of await page.$$("dialog[open]")) await page.evaluate(x => x.close(), d);
}

/* PIN "1234" já gravado, no mesmo formato do app (PBKDF2-SHA256, 120 mil voltas) */
function pinRecord(pin = "1234") {
  const salt = Buffer.from("lax-e2e-salt-16b");
  return { s: salt.toString("base64"), h: require("crypto").pbkdf2Sync(pin, salt, 120000, 32, "sha256").toString("base64"), n: pin.length };
}

module.exports = { playwright, newApp, open, pinRecord, BASE };
