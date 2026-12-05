/* Laxassessor: cenários de fundo do Lax.
   Cada cenário tem um "céu" (acima do chão) e um "chão"; a linha entre eles fica nos pés do Lax (--hz). */
(function () {
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const svg = (vb, body, align) => `<svg viewBox="${vb}" preserveAspectRatio="${align}" aria-hidden="true">${body}</svg>`;
  const coins = (x, y, n, r = 22) => Array.from({ length: n }, (_, i) =>
    `<ellipse cx="${x}" cy="${y - i * 7}" rx="${r}" ry="${r * .36}" fill="#f2c14e" stroke="#b07d12" stroke-width="2"/>`).join("") +
    `<ellipse cx="${x}" cy="${y - (n - 1) * 7}" rx="${r * .62}" ry="${r * .2}" fill="none" stroke="#d99a1e" stroke-width="2"/>`;
  const bar = (x, y) => `<path d="M${x} ${y} l10 -14 h44 l10 14 z" fill="#f2c14e" stroke="#b07d12" stroke-width="2"/><path d="M${x + 10} ${y - 14} h44 l-6 -6 h-32 z" fill="#ffe08a" stroke="#b07d12" stroke-width="2"/>`;

  const S = {
    padrao: {
      name: "Clássico", bg: "#f2eefb", dark: false,
      sky: svg("0 0 400 420", `<defs><radialGradient id="pg" cx="50%" cy="75%" r="65%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece5fb"/></radialGradient></defs>
        <rect width="400" height="420" fill="url(#pg)"/><circle cx="70" cy="120" r="46" fill="#e4dafa"/><circle cx="345" cy="70" r="28" fill="#e4dafa"/><circle cx="330" cy="300" r="18" fill="#e9e1fb"/>`, "xMidYMax slice"),
      ground: svg("0 0 400 380", `<rect width="400" height="380" fill="#e6defa"/><ellipse cx="200" cy="6" rx="260" ry="34" fill="#efe9fc"/>`, "xMidYMin slice")
    },
    cofre: {
      name: "Cofre", bg: "#0b261c", dark: true,
      sky: svg("0 0 400 420", `<defs>
        <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3125"/><stop offset="1" stop-color="#123f30"/></linearGradient>
        <radialGradient id="cd" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#eef1f4"/><stop offset=".6" stop-color="#a9b1ba"/><stop offset="1" stop-color="#6b737d"/></radialGradient>
        <radialGradient id="cl" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
        <rect width="400" height="420" fill="url(#cw)"/>
        ${[70, 150, 230, 310, 390].map(y => `<line x1="0" x2="400" y1="${y}" y2="${y}" stroke="#0a281e" stroke-width="3"/>`).join("")}
        ${Array.from({ length: 10 }, (_, i) => `<circle cx="${20 + i * 40}" cy="70" r="2.5" fill="#1d5a45"/><circle cx="${20 + i * 40}" cy="230" r="2.5" fill="#1d5a45"/>`).join("")}
        <rect width="400" height="420" fill="url(#cl)"/>
        <circle cx="200" cy="250" r="168" fill="#4a525b"/><circle cx="200" cy="250" r="158" fill="url(#cd)"/>
        <circle cx="200" cy="250" r="122" fill="none" stroke="#7c858f" stroke-width="10"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${200 + Math.cos(a) * 140}" cy="${250 + Math.sin(a) * 140}" r="7" fill="#d6dbe0" stroke="#59616a" stroke-width="2"/>` }).join("")}
        <g stroke="#59616a" stroke-width="12" stroke-linecap="round">${[0, 1, 2].map(i => { const a = i / 3 * Math.PI; return `<line x1="${200 + Math.cos(a) * 70}" y1="${250 + Math.sin(a) * 70}" x2="${200 - Math.cos(a) * 70}" y2="${250 - Math.sin(a) * 70}"/>` }).join("")}</g>
        <circle cx="200" cy="250" r="26" fill="#c5ccd3" stroke="#59616a" stroke-width="5"/>
        <rect x="18" y="300" width="70" height="120" rx="4" fill="#0e3528" stroke="#1d5a45" stroke-width="3"/>${bar(24, 352)}${bar(24, 400)}
        <rect x="312" y="300" width="70" height="120" rx="4" fill="#0e3528" stroke="#1d5a45" stroke-width="3"/>${coins(347, 350, 4, 18)}${coins(347, 405, 3, 18)}`, "xMidYMax slice"),
      ground: svg("0 0 400 380", `<defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173d30"/><stop offset="1" stop-color="#0a2219"/></linearGradient></defs>
        <rect width="400" height="380" fill="url(#cf)"/>${[-300, -150, 0, 150, 300, 450, 600].map(x => `<line x1="200" y1="-40" x2="${x}" y2="380" stroke="#0b2a1f" stroke-width="2"/>`).join("")}
        ${[30, 80, 150, 240].map(y => `<line x1="0" x2="400" y1="${y}" y2="${y}" stroke="#0b2a1f" stroke-width="2"/>`).join("")}
        ${coins(50, 60, 6)}${coins(92, 72, 3)}${coins(350, 66, 7)}${coins(310, 80, 2)}${bar(150, 120)}${bar(205, 120)}${bar(178, 104)}`, "xMidYMin slice")
    },
    praia: {
      name: "Praia", bg: "#bfeaff", dark: false,
      sky: svg("0 0 400 420", `<defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc3f3"/><stop offset="1" stop-color="#c8efff"/></linearGradient>
        <radialGradient id="pu" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="#ffd84d"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient></defs>
        <rect width="400" height="420" fill="url(#ps)"/><circle cx="330" cy="95" r="80" fill="url(#pu)"/><circle cx="330" cy="95" r="34" fill="#ffe46b"/>
        <g fill="#fff" opacity=".9"><ellipse cx="90" cy="90" rx="44" ry="15"/><ellipse cx="118" cy="80" rx="28" ry="16"/><ellipse cx="230" cy="150" rx="36" ry="11"/><ellipse cx="250" cy="142" rx="20" ry="11"/></g>
        <rect y="348" width="400" height="72" fill="#1aa6c8"/><rect y="348" width="400" height="10" fill="#0e8db0"/>
        <g stroke="#bff0ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"><path d="M20 375 q15 -8 30 0 t30 0"/><path d="M180 390 q15 -8 30 0 t30 0"/><path d="M300 368 q15 -8 30 0 t30 0"/></g>
        <path d="M0 410 q50 -10 100 0 t100 0 t100 0 t100 0 v10 h-400z" fill="#fff" opacity=".85"/>
        <line x1="62" y1="235" x2="74" y2="420" stroke="#8a5a2b" stroke-width="6"/>
        <path d="M-10 250 Q60 150 140 228 Z" fill="#ff6461"/><path d="M14 236 Q60 160 62 233 Z M62 233 Q80 165 112 222 Z" fill="#fff"/>`, "xMidYMax slice"),
      ground: svg("0 0 400 380", `<defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d79c"/><stop offset="1" stop-color="#e9c27a"/></linearGradient></defs>
        <rect width="400" height="380" fill="url(#pa)"/><path d="M0 0 h400 v8 q-50 10 -100 0 t-100 0 t-100 0 t-100 0z" fill="#e0b56e" opacity=".6"/>
        <g transform="translate(292 58) rotate(-12)"><rect width="100" height="44" rx="6" fill="#3d7bff"/><rect y="12" width="100" height="8" fill="#fff"/><rect y="28" width="100" height="8" fill="#fff"/></g>
        <path d="M64 120 l7 -16 l7 16 l17 1 l-13 11 l5 17 l-16 -10 l-15 10 l5 -17 l-13 -11z" fill="#ff8a5b"/>
        <path d="M150 210 q12 -18 24 0 q-12 8 -24 0z" fill="#ffd1dc" stroke="#e79aae" stroke-width="2"/><circle cx="330" cy="200" r="7" fill="#fff4e0"/><circle cx="40" cy="260" r="5" fill="#fff4e0"/>
        <path d="M24 56 l30 0 l-4 30 h-22z" fill="#ffd84d" stroke="#c99a12" stroke-width="2"/><path d="M28 56 q11 -16 22 0" fill="none" stroke="#c99a12" stroke-width="3"/>`, "xMidYMin slice")
    },
    jardim: {
      name: "Jardim", bg: "#e6f8ea", dark: false,
      sky: svg("0 0 400 420", `<defs><linearGradient id="js" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe7ff"/><stop offset="1" stop-color="#ecfbf0"/></linearGradient></defs>
        <rect width="400" height="420" fill="url(#js)"/><circle cx="70" cy="80" r="30" fill="#fff3a8"/>
        <g fill="#fff" opacity=".85"><ellipse cx="280" cy="80" rx="40" ry="13"/><ellipse cx="300" cy="72" rx="24" ry="13"/></g>
        <path d="M0 330 Q90 270 200 320 T400 300 V420 H0z" fill="#a9dfa0"/><path d="M0 370 Q120 320 250 365 T400 350 V420 H0z" fill="#86cf7f"/>
        <g transform="translate(330 418)"><path d="M-6 0 q-2 -60 6 -110 q8 50 6 110z" fill="#8a5a2b"/>
        ${Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + (i - 5) * 0.32, r = 40 + (i % 3) * 14; return `<circle cx="${Math.cos(a) * r}" cy="${-110 + Math.sin(a) * r * .8}" r="11" fill="#f2c14e" stroke="#b07d12" stroke-width="2"/><circle cx="${Math.cos(a) * r}" cy="${-110 + Math.sin(a) * r * .8}" r="4" fill="none" stroke="#b07d12" stroke-width="1.5"/>` }).join("")}
        <ellipse cx="0" cy="-116" rx="46" ry="34" fill="#4fbf5f" opacity=".55"/></g>
        <g fill="#4fbf5f"><ellipse cx="40" cy="405" rx="30" ry="18"/><ellipse cx="70" cy="410" rx="22" ry="14"/></g>`, "xMidYMax slice"),
      ground: svg("0 0 400 380", `<defs><linearGradient id="jg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc66a"/><stop offset="1" stop-color="#4fa64f"/></linearGradient></defs>
        <rect width="400" height="380" fill="url(#jg)"/>
        ${(seed = 3, Array.from({ length: 60 }, () => { const x = rnd() * 400, y = rnd() * 360 + 10; return `<path d="M${x} ${y} l3 -10 l3 10" fill="none" stroke="#3f9444" stroke-width="2"/>` }).join(""))}
        ${(seed = 11, Array.from({ length: 14 }, () => { const x = rnd() * 400, y = rnd() * 320 + 30, c = ["#ff8fa3", "#fff", "#ffd84d", "#c7a6ff"][Math.floor(rnd() * 4)]; return `<g transform="translate(${x} ${y})"><circle r="4" cx="-4" fill="${c}"/><circle r="4" cx="4" fill="${c}"/><circle r="4" cy="-4" fill="${c}"/><circle r="4" cy="4" fill="${c}"/><circle r="3" fill="#ffc83d"/></g>` }).join(""))}`, "xMidYMin slice")
    },
    noite: {
      name: "Noite", bg: "#0d1238", dark: true,
      sky: svg("0 0 400 420", `<defs><linearGradient id="ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b2a"/><stop offset="1" stop-color="#2b2f7a"/></linearGradient>
        <mask id="nm"><circle cx="315" cy="85" r="34" fill="#fff"/><circle cx="330" cy="74" r="30" fill="#000"/></mask></defs>
        <rect width="400" height="420" fill="url(#ns)"/>
        ${(seed = 5, Array.from({ length: 70 }, () => `<circle cx="${rnd() * 400}" cy="${rnd() * 300}" r="${rnd() * 1.6 + .4}" fill="#fff" opacity="${rnd() * .6 + .3}"/>`).join(""))}
        <circle cx="315" cy="85" r="60" fill="#fff6c9" opacity=".08"/><rect width="400" height="200" fill="#fff6c9" mask="url(#nm)"/>
        <g fill="#141a4a">${(seed = 9, Array.from({ length: 12 }, (_, i) => { const w = 26 + rnd() * 18, h = 40 + rnd() * 90, x = i * 34 - 4; return `<rect x="${x}" y="${420 - h}" width="${w}" height="${h}"/>` }).join(""))}</g>
        <g fill="#ffd98a">${(seed = 21, Array.from({ length: 40 }, () => `<rect x="${rnd() * 400}" y="${330 + rnd() * 80}" width="4" height="5" opacity="${rnd() * .7 + .3}"/>`).join(""))}</g>`, "xMidYMax slice"),
      ground: svg("0 0 400 380", `<defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232766"/><stop offset="1" stop-color="#11143d"/></linearGradient></defs>
        <rect width="400" height="380" fill="url(#ng)"/><ellipse cx="200" cy="40" rx="190" ry="40" fill="#3a3f8f" opacity=".5"/>
        ${(seed = 13, Array.from({ length: 9 }, () => `<circle cx="${rnd() * 400}" cy="${rnd() * 300 + 20}" r="3" fill="#fff59a" opacity=".85"/>`).join(""))}`, "xMidYMin slice")
    }
  };

  const el = document.createElement("div"); el.className = "scene"; el.setAttribute("aria-hidden", "true");
  document.body.prepend(el);
  let current = "padrao";
  try { current = localStorage.getItem("lax.scene") || "padrao" } catch (e) {}
  function set(name) {
    if (!S[name]) name = "padrao"; current = name;
    const s = S[name];
    el.innerHTML = `<div class="sky">${s.sky}</div><div class="ground">${s.ground}</div>`;
    document.documentElement.style.setProperty("--scene-bg", s.bg);
    document.body.classList.toggle("dark-scene", s.dark);
    try { localStorage.setItem("lax.scene", name) } catch (e) {}
    window.lax3d && window.lax3d.setScene(name);
  }
  /* linha do chão nos pés do Lax */
  function align() {
    const box = document.getElementById("laxBox"); if (!box || !box.offsetParent) return;
    const r = box.getBoundingClientRect();
    document.documentElement.style.setProperty("--hz", (r.top + r.height * 0.79) + "px");
  }
  addEventListener("resize", align); new ResizeObserver(align).observe(document.body);
  addEventListener("lax3d-ready", () => window.lax3d.setScene(current));
  window.LaxScenes = {
    list: () => Object.keys(S).map(k => ({ id: k, name: S[k].name })),
    thumb: k => `<div class="sky">${S[k].sky}</div><div class="ground">${S[k].ground}</div>`,
    set, align, get current() { return current }
  };
  set(current); requestAnimationFrame(align);
})();
