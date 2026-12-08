/* Monta mobile/www: os arquivos do app que vão DENTRO do app Android/iOS.
   Tudo o que vinha da internet (fontes, GSAP, three.js) passa a vir de mobile/vendor,
   e entra o native.js, a ponte com o celular (voz, assinatura, avisos, digital, compartilhar).
   Rodar: node mobile/build-web.js */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), WWW = path.join(__dirname, "www");

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });

const files = fs.readdirSync(ROOT).filter(f => /\.(js|html|png|json)$/.test(f) && !["sw.js", "testar.html"].includes(f));
for (const f of files) copy(path.join(ROOT, f), path.join(WWW, f));
copy(path.join(ROOT, "art"), path.join(WWW, "art"));
copy(path.join(ROOT, "voz"), path.join(WWW, "voz"));   // falas gravadas do Lax
copy(path.join(__dirname, "vendor"), path.join(WWW, "vendor"));
copy(path.join(__dirname, "native.js"), path.join(WWW, "native.js"));

let html = fs.readFileSync(path.join(WWW, "index.html"), "utf8");
const swap = (a, b) => { if (!html.includes(a)) throw new Error("não achei no index.html: " + a.slice(0, 80)); html = html.replace(a, b) };
swap("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js", "./vendor/three/three.module.min.js");
swap("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/", "./vendor/three/addons/");
swap('<link rel="preconnect" href="https://fonts.googleapis.com">\n', "");
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet">/, '<link href="vendor/fonts.css" rel="stylesheet">');
swap('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>', '<script src="vendor/gsap.min.js"></script>');
swap('<link rel="manifest" href="manifest.json">\n', "");
swap('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="native.js"></script>');
if (/https:\/\/(fonts\.googleapis|cdnjs|cdn\.jsdelivr)/.test(html.replace(/onnxruntime|piper/g, ""))) console.warn("aviso: ainda há endereço externo no index.html");
fs.writeFileSync(path.join(WWW, "index.html"), html);
console.log("www pronto:", fs.readdirSync(WWW).length, "itens");
