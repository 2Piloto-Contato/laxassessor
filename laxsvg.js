/* Laxassessor: o Lax em SVG com reações animadas por GSAP.
   Usado no Lax pequeno da planilha e como reserva quando o 3D não está disponível.
   API: const lax = LaxSVG(svgElement); lax.react("happy"|"celebrate"|"worried"|"confused"); lax.press(); lax.release(); lax.look(x,y) */
(function () {
  const GOO2 = "M74 250 C42 250 26 234 29 209 C33 146 72 63 150 61 C228 63 267 146 271 209 C274 234 258 250 226 250 Z";
  const SMILE = "M136 186 Q150 200 164 186", BIG = "M130 182 Q150 214 170 182",
        FROWN = "M138 196 Q150 184 162 196", FLAT = "M138 191 Q150 191 162 191";

  window.laxSvgMarkup = function (suffix) {
    const g = "gel" + suffix, s = "shine" + suffix;
    return `<svg viewBox="0 0 300 280" aria-hidden="true" class="laxsvg">
 <defs>
  <radialGradient class="gelg" id="${g}" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#8fe0a6"/><stop offset=".55" stop-color="#22a457"/><stop offset="1" stop-color="#0b6b33"/></radialGradient>
  <radialGradient id="${s}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse class="shadow" cx="150" cy="258" rx="112" ry="14" fill="#271d3a" opacity=".13"/>
 <g class="body">
  <ellipse class="arm" cx="22" cy="212" rx="11" ry="22" fill="url(#${g})" transform="rotate(42 22 212)"/>
  <ellipse class="arm" cx="278" cy="212" rx="11" ry="22" fill="url(#${g})" transform="rotate(-42 278 212)"/>
  <g class="pencil" transform="translate(206 96) rotate(32)"><rect x="-6" y="-64" width="12" height="70" rx="1.5" fill="#f5c542" stroke="#c98d16" stroke-width="1.5"/><rect x="-2" y="-64" width="4" height="70" fill="#ffd966" opacity=".7"/><rect x="-6.5" y="-72" width="13" height="9" fill="#b9c0c9" stroke="#8a929c" stroke-width="1.2"/><rect x="-6" y="-82" width="12" height="11" rx="4" fill="#f28ba6" stroke="#d0607e" stroke-width="1.2"/></g>
  <path class="goo" fill="url(#${g})" d="M70 250 C40 250 28 236 30 212 C32 150 70 60 150 58 C230 60 268 150 270 212 C272 236 260 250 230 250 Z"/>
  <clipPath id="clip${suffix}"><path d="M70 250 C40 250 28 236 30 212 C32 150 70 60 150 58 C230 60 268 150 270 212 C272 236 260 250 230 250 Z"/></clipPath>
  <g class="pile" opacity=".7"><ellipse cx="118" cy="238" rx="11" ry="4.5" fill="#f5c542" stroke="#c98d16" stroke-width="1.5"/><ellipse cx="182" cy="240" rx="11" ry="4.5" fill="#f5c542" stroke="#c98d16" stroke-width="1.5"/><ellipse cx="170" cy="234" rx="10" ry="4" fill="#f5c542" stroke="#c98d16" stroke-width="1.5"/></g>
  <g class="coin" opacity=".75"><circle cx="150" cy="218" r="21" fill="#f5c542" stroke="#c98d16" stroke-width="3"/><text x="150" y="227" text-anchor="middle" font-size="26" font-weight="800" font-family="Manrope,sans-serif" fill="#a86f0c">$</text></g>
  <g class="suit" clip-path="url(#clip${suffix})">
   <rect x="0" y="206" width="300" height="60" fill="#1f2b47"/>
   <path d="M124 206 H176 L150 246 Z" fill="#f6f5f0"/>
   <path d="M146 207 H154 L156 214 L159 236 L150 244 L141 236 L144 214 Z" fill="#c62a36"/>
   <path d="M124 206 L112 206 L146 252 L150 246 Z M176 206 L188 206 L154 252 L150 246 Z" fill="#172038"/>
   <circle cx="151" cy="250" r="2.6" fill="#0d1322"/><path d="M200 222 h18 v4 h-18Z" fill="#152036"/><path d="M203 222 l5 -5 l5 5Z" fill="#f2c14e"/>
  </g>
  <ellipse cx="108" cy="104" rx="30" ry="16" opacity=".55" fill="url(#${s})" transform="rotate(-28 108 104)"/>
  <circle cx="210" cy="96" r="7" fill="#fff" opacity=".6"/>
  <g class="eyes">
   <ellipse cx="118" cy="150" rx="13" ry="18" fill="#1d1430"/><ellipse cx="182" cy="150" rx="13" ry="18" fill="#1d1430"/>
   <circle cx="123" cy="143" r="5" fill="#fff"/><circle cx="187" cy="143" r="5" fill="#fff"/>
  </g>
  <ellipse cx="96" cy="182" rx="14" ry="8" fill="#ff8fa3" opacity=".45"/><ellipse cx="204" cy="182" rx="14" ry="8" fill="#ff8fa3" opacity=".45"/>
  <path class="mouth" d="${SMILE}" stroke="#1d1430" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path class="sweat" d="M236 96 Q246 114 236 122 Q226 114 236 96Z" fill="#9fdcff" stroke="#5bb7e8" stroke-width="2" opacity="0"/>
 </g>
 <text class="ques" x="244" y="64" font-size="54" font-family="'Baloo 2',sans-serif" font-weight="800" fill="#8a5cf6" opacity="0">?</text>
</svg>`;
  };

  /* confete de estrelinhas em volta de um elemento (DOM, funciona com SVG e com 3D) */
  /* cor do Lax: clara, média e escura a partir de uma cor */
  const hsl = hex => { let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l] };
  const css = (h, s, l) => `hsl(${(h + 360) % 360} ${Math.round(s * 100)}% ${Math.round(Math.max(0, Math.min(1, l)) * 100)}%)`;
  window.laxShades = hex => { const [h, s, l] = hsl(hex); return [css(h, s * 0.8, l + 0.3), css(h, s, l + 0.07), css(h, s, l - 0.12)] };
  window.laxPaint = hex => { const sh = window.laxShades(hex); document.querySelectorAll("radialGradient.gelg").forEach(gr => gr.querySelectorAll("stop").forEach((st, i) => st.setAttribute("stop-color", sh[i]))) };
  /* confete: só transform/opacity pelo navegador (roda no compositor, não disputa com o 3D);
     uma camada só, montada de uma vez, e removida no fim */
  window.laxBurst = function (el) {
    if (!el || !el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.querySelector(".confwrap")) return;
    const cols = ["#ff6461", "#f2b705", "#38c7a3", "#8a5cf6", "#ff8fa3", "#3d7bff"], N = 12;
    const w = document.createElement("div"); w.className = "confwrap";
    let html = ""; for (let i = 0; i < N; i++) html += `<i class="confetti" style="background:${cols[i % cols.length]}"></i>`;
    w.innerHTML = html; el.appendChild(w);
    let left = N; const done = () => { if (--left <= 0) w.remove() };
    [...w.children].forEach((d, i) => {
      const a = Math.PI * 2 * i / N + Math.random() * .3, r = 110 + Math.random() * 70, rot = Math.round(360 * Math.random());
      const x = Math.round(Math.cos(a) * r), y = Math.round(Math.sin(a) * r - 40);
      const an = d.animate([{ transform: "translate(0,0) scale(.4) rotate(0deg)", opacity: 1 },
        { transform: `translate(${x}px,${y}px) scale(1) rotate(${rot}deg)`, opacity: 0 }],
        { duration: 1100 + Math.random() * 400, easing: "cubic-bezier(.22,.61,.36,1)", fill: "forwards" });
      an.onfinish = done; an.oncancel = done;
    });
    setTimeout(() => w.remove(), 2000);
  };

  window.LaxSVG = function (svg) {
    const g = window.gsap, q = s => svg.querySelector(s);
    const body = q(".body"), eyes = q(".eyes"), mouth = q(".mouth"), sweat = q(".sweat"), ques = q(".ques"), shadow = q(".shadow");
    const api = { react() {}, press() {}, release() {}, look() {}, listen() {} };
    if (!g) return api;                      // sem GSAP: fica só a animação em CSS
    svg.classList.add("gs");
    g.set(body, { transformOrigin: "150px 250px" });
    g.set(eyes, { svgOrigin: "150 150" });   // piscar no lugar (origem em coordenadas do desenho)
    g.set(ques, { transformOrigin: "256px 50px" });
    const idle = g.to(body, { scaleY: .96, scaleX: 1.04, skewX: 1.5, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    g.to(q(".goo"), { attr: { d: GOO2 }, duration: 2.3, yoyo: true, repeat: -1, ease: "sine.inOut" });   // escorre devagar
    (function blink() {
      g.to(eyes, { scaleY: .1, duration: .07, yoyo: true, repeat: 1, ease: "power1.in",
        onComplete: () => g.delayedCall(2 + Math.random() * 4, blink) });
    })();
    let timer = null;
    const mouthTo = (d, back) => {
      g.to(mouth, { attr: { d }, duration: .25, ease: "power2.out" });
      clearTimeout(timer); if (back) timer = setTimeout(() => g.to(mouth, { attr: { d: SMILE }, duration: .4 }), back);
    };
    const land = () => g.timeline()
      .to(body, { scaleY: .84, scaleX: 1.14, duration: .08, ease: "power2.out" })
      .to(body, { scaleY: 1, scaleX: 1, duration: .7, ease: "elastic.out(1,.35)" });

    api.react = kind => {
      idle.pause(); g.killTweensOf(body, "x,y,rotation");
      const done = () => { g.set(body, { x: 0, y: 0, rotation: 0 }); idle.restart() };
      if (kind === "happy") {
        mouthTo(BIG, 1600);
        g.timeline({ onComplete: done })
          .to(body, { y: -26, scaleY: 1.08, scaleX: .94, duration: .2, ease: "power2.out" })
          .to(body, { y: 0, scaleY: 1, scaleX: 1, duration: .2, ease: "power2.in" }).add(land());
        g.to(shadow, { attr: { rx: 90 }, duration: .2, yoyo: true, repeat: 1 });
      } else if (kind === "celebrate") {
        mouthTo(BIG, 2200); window.laxBurst(svg.parentElement);
        g.timeline({ onComplete: done })
          .to(body, { y: -64, scaleY: 1.1, scaleX: .92, duration: .3, ease: "power2.out" })
          .to(body, { rotation: 360, duration: .55, ease: "power2.inOut", transformOrigin: "150px 160px" }, 0)
          .to(body, { y: 0, scaleY: 1, scaleX: 1, duration: .25, ease: "power2.in" }).add(land())
          .to(body, { y: -20, duration: .15, ease: "power2.out" }, "-=.45").to(body, { y: 0, duration: .15, ease: "power2.in" });
        g.to(shadow, { attr: { rx: 70 }, duration: .3, yoyo: true, repeat: 1 });
      } else if (kind === "worried") {
        mouthTo(FROWN, 2600);
        g.fromTo(body, { x: -5 }, { x: 5, duration: .06, repeat: 9, yoyo: true, ease: "sine.inOut", onComplete: done });
        g.fromTo(sweat, { opacity: 0, y: -6 }, { opacity: 1, y: 6, duration: .5, ease: "power1.in" });
        g.to(sweat, { opacity: 0, duration: .4, delay: 2.2 });
        g.to(eyes, { scaleX: .85, duration: .2, yoyo: true, repeat: 1, repeatDelay: 2 });
      } else if (kind === "confused") {
        mouthTo(FLAT, 2000);
        g.timeline({ onComplete: done })
          .to(body, { rotation: -9, duration: .35, ease: "back.out(2)" })
          .to(body, { rotation: 0, duration: .6, delay: 1.4, ease: "elastic.out(1,.4)" });
        g.fromTo(ques, { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(3)" });
        g.to(ques, { opacity: 0, duration: .3, delay: 1.8 });
      }
    };
    api.press = () => { idle.pause(); g.to(body, { scaleY: .82, scaleX: 1.16, duration: .12, ease: "power2.out" }) };
    api.release = () => g.to(body, { scaleY: 1, scaleX: 1, duration: .8, ease: "elastic.out(1.1,.3)", onComplete: () => idle.restart() });
    api.look = (x, y) => g.to(eyes, { x: x * 8, y: y * 6, duration: .3, overwrite: "auto" });
    api.listen = on => idle.timeScale(on ? 3 : 1);
    return api;
  };
})();
