/* Laxassessor: gráficos do extrato, em SVG simples, sem biblioteca.
   Regras: marcas finas, uma escala só, cor segue a categoria (nunca o texto), legenda sempre que há 2+ séries,
   e tudo que aparece no tooltip também está na lista de lançamentos (o tooltip ajuda, não esconde). */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e };
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const compact = v => v >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi" : v >= 1e4 ? Math.round(v / 1e3) + " mil" : v >= 1e3 ? (v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil" : Math.round(v).toLocaleString("pt-BR");
  /* teto "redondo" para o eixo */
  const nice = v => { if (v < 10) return 10; const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p };

  /* um tooltip para a página inteira; conteúdo montado com textContent */
  let tip = null;
  function tooltip() {
    if (!tip) { tip = document.createElement("div"); tip.className = "ctip"; tip.setAttribute("role", "status"); tip.hidden = true; document.body.appendChild(tip) }
    return tip;
  }
  function showTip(x, y, title, rows) {
    const t = tooltip(); t.textContent = "";
    const h = document.createElement("div"); h.className = "ctip-h"; h.textContent = title; t.appendChild(h);
    for (const r of rows) {
      const d = document.createElement("div"); d.className = "ctip-r";
      if (r.color) { const k = document.createElement("i"); k.style.background = r.color; d.appendChild(k) }
      const b = document.createElement("b"); b.textContent = r.value; d.appendChild(b);
      const s = document.createElement("span"); s.textContent = r.label; d.appendChild(s);
      t.appendChild(d);
    }
    t.hidden = false;
    const w = t.offsetWidth, hh = t.offsetHeight;
    let left = x + 14, top = y - hh - 12;
    if (left + w > innerWidth - 8) left = x - w - 14;
    if (top < 8) top = y + 16;
    t.style.left = Math.max(8, left) + "px"; t.style.top = top + "px";
  }
  const hideTip = () => { if (tip) tip.hidden = true };
  addEventListener("scroll", hideTip, { passive: true });

  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  function prep(box, h) {
    box.textContent = "";
    const W = Math.max(260, box.clientWidth || 320);
    const svg = el("svg", { viewBox: `0 0 ${W} ${h}`, width: W, height: h, role: "img" }, box);
    return { svg, W };
  }
  /* barra com ponta arredondada só no topo (base reta, apoiada no eixo) */
  const colPath = (x, y, w, h, r = 4) => { r = Math.min(r, h, w / 2); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z` };

  /* ---------- ritmo do mês: gasto acumulado dia a dia, este mês x mês anterior ---------- */
  function pace(box, o) {
    // o = {cur:[acumulado por dia até hoje], prev:[acumulado do mês anterior], days, curName, prevName, color, label}
    const H = 190, L = 46, R = 14, T = 16, B = 24;
    const { svg, W } = prep(box, H);
    svg.setAttribute("aria-label", o.label);
    const max = nice(Math.max(1, ...o.cur, ...o.prev, o.budget || 0));
    const n = Math.max(o.days, o.prev.length);
    const X = d => L + (W - L - R) * (d - 1) / Math.max(1, n - 1), Y = v => T + (H - T - B) * (1 - v / max);
    for (let i = 0; i <= 2; i++) {   // grade discreta: 0, meio, topo
      const v = max * i / 2, y = Y(v);
      el("line", { x1: L, x2: W - R, y1: y, y2: y, class: i ? "c-grid" : "c-base" }, svg);
      el("text", { x: L - 8, y: y + 4, "text-anchor": "end", class: "c-tick" }, svg).textContent = i ? compact(v) : "0";
    }
    for (const d of [1, 10, 20, n]) if (d <= n) el("text", { x: X(d), y: H - 6, "text-anchor": d == 1 ? "start" : d == n ? "end" : "middle", class: "c-tick" }, svg).textContent = "dia " + d;
    const line = (arr, cls, color) => {
      if (!arr.length) return;
      const pts = arr.map((v, i) => [X(i + 1), Y(v)]);
      if (cls == "c-cur") el("path", { d: "M" + pts.map(p => p.join(",")).join("L") + `L${pts[pts.length - 1][0]},${Y(0)}L${pts[0][0]},${Y(0)}Z`, fill: color, opacity: 0.1 }, svg);
      el("path", { d: "M" + pts.map(p => p.join(",")).join("L"), class: cls, stroke: color }, svg);
      return pts;
    };
    if (o.budget > 0) {   // ritmo ideal: o que entrou, gasto por igual até o fim do mês
      el("path", { d: `M${X(1)},${Y(o.budget / n)}L${X(n)},${Y(o.budget)}`, class: "c-ideal" }, svg);
      el("text", { x: X(n) - 2, y: Y(o.budget) - 6, "text-anchor": "end", class: "c-tick" }, svg).textContent = "ritmo ideal";
    }
    line(o.prev, "c-prev", css("--c-muted") || "#9aa09c");
    const pc = line(o.cur, "c-cur", o.color);
    if (pc && pc.length) {   // ponto de hoje com o valor
      const [x, y] = pc[pc.length - 1];
      el("circle", { cx: x, cy: y, r: 5, fill: o.color, class: "c-dot" }, svg);
      const t = el("text", { x: x > W - 90 ? x - 10 : x + 10, y: y - 10, "text-anchor": x > W - 90 ? "end" : "start", class: "c-val" }, svg);
      t.textContent = compact(o.cur[o.cur.length - 1]);
    }
    // camada de hover: linha vertical + leitura das duas séries
    const cross = el("line", { y1: T, y2: H - B, class: "c-cross", visibility: "hidden" }, svg);
    const hit = el("rect", { x: L, y: 0, width: W - L - R, height: H, fill: "transparent" }, svg);
    const move = e => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
      const d = Math.max(1, Math.min(n, Math.round(1 + (px - L) / (W - L - R) * (n - 1))));
      cross.setAttribute("x1", X(d)); cross.setAttribute("x2", X(d)); cross.setAttribute("visibility", "visible");
      const rows = [];
      if (d <= o.cur.length) rows.push({ color: o.color, value: brl(o.cur[d - 1]), label: o.curName });
      if (d <= o.prev.length) rows.push({ color: css("--c-muted") || "#9aa09c", value: brl(o.prev[d - 1]), label: o.prevName });
      if (o.budget > 0) rows.push({ value: brl(o.budget * d / n), label: "ritmo ideal" });
      showTip(e.clientX, e.clientY, "Até o dia " + d, rows);
    };
    hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move);
    hit.addEventListener("pointerleave", () => { cross.setAttribute("visibility", "hidden"); hideTip() });
  }

  /* ---------- últimos meses: entradas x saídas (colunas agrupadas) ---------- */
  function months(box, o) {
    // o = {data:[{k,label,inc,out}], current, onPick(k), cIn, cOut}
    const H = 200, L = 46, R = 8, T = 14, B = 26;
    const { svg, W } = prep(box, H);
    svg.setAttribute("aria-label", "Entradas e saídas dos últimos meses");
    const max = nice(Math.max(1, ...o.data.flatMap(m => [m.inc, m.out])));
    const Y = v => T + (H - T - B) * (1 - v / max), slot = (W - L - R) / o.data.length;
    const bw = Math.min(22, (slot - 14) / 2);
    for (let i = 0; i <= 2; i++) {
      const v = max * i / 2, y = Y(v);
      el("line", { x1: L, x2: W - R, y1: y, y2: y, class: i ? "c-grid" : "c-base" }, svg);
      el("text", { x: L - 8, y: y + 4, "text-anchor": "end", class: "c-tick" }, svg).textContent = i ? compact(v) : "0";
    }
    o.data.forEach((m, i) => {
      const cx = L + slot * i + slot / 2, sel = m.k == o.current;
      const g = el("g", { class: "c-col" + (sel ? " sel" : ""), tabindex: 0, role: "button", "aria-label": `${m.label}: entrou ${brl(m.inc)}, saiu ${brl(m.out)}` }, svg);
      if (sel) el("rect", { x: cx - slot / 2 + 3, y: 2, width: slot - 6, height: H - B + 2, rx: 8, class: "c-selbg" }, g);
      el("rect", { x: cx - slot / 2, y: 0, width: slot, height: H, fill: "transparent" }, g);
      if (m.inc > 0) el("path", { d: colPath(cx - bw - 1, Y(m.inc), bw, Y(0) - Y(m.inc)), fill: o.cIn }, g);
      if (m.out > 0) el("path", { d: colPath(cx + 1, Y(m.out), bw, Y(0) - Y(m.out)), fill: o.cOut }, g);
      el("text", { x: cx, y: H - 8, "text-anchor": "middle", class: "c-tick" + (sel ? " c-tick-sel" : "") }, g).textContent = m.label;
      const rows = () => [{ color: o.cIn, value: brl(m.inc), label: "entrou" }, { color: o.cOut, value: brl(m.out), label: "saiu" }, { value: (m.inc - m.out < 0 ? "−" : "") + brl(Math.abs(m.inc - m.out)), label: m.inc - m.out < 0 ? "faltou" : "sobrou" }];
      g.addEventListener("pointermove", e => showTip(e.clientX, e.clientY, m.full, rows()));
      g.addEventListener("pointerleave", hideTip);
      g.addEventListener("focus", () => { const r = g.getBoundingClientRect(); showTip(r.left + r.width / 2, r.top, m.full, rows()) });
      g.addEventListener("blur", hideTip);
      g.addEventListener("click", () => { hideTip(); o.onPick && o.onPick(m.k) });
      g.addEventListener("keydown", e => { if (e.key == "Enter" || e.key == " ") { e.preventDefault(); o.onPick && o.onPick(m.k) } });
    });
  }

  /* ---------- uma barra dividida em partes (para onde foi o dinheiro) ---------- */
  function split(box, parts, total) {
    // parts = [{name, val, color, ink}]
    box.textContent = "";
    const bar = document.createElement("div"); bar.className = "segbar"; bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", parts.map(p => `${p.name} ${Math.round(p.val / total * 100)}%`).join(", "));
    for (const p of parts) {
      const pc = p.val / total * 100; if (pc <= 0) continue;
      const s = document.createElement("span"); s.style.flexGrow = pc; s.style.background = p.color; s.style.color = p.ink || "#fff";
      if (pc >= 9) s.textContent = Math.round(pc) + "%";
      const rows = [{ color: p.color, value: brl(p.val), label: Math.round(pc) + "% das saídas" }];
      s.addEventListener("pointermove", e => showTip(e.clientX, e.clientY, p.name, rows));
      s.addEventListener("pointerleave", hideTip);
      bar.appendChild(s);
    }
    box.appendChild(bar);
  }

  /* ---------- rosca: para onde foi, com o total no meio ---------- */
  function donut(box, parts, total, word) {
    box.textContent = "";
    const S = 210, r = 78, sw = 24, C = 2 * Math.PI * r, gap = parts.length > 1 ? 3 : 0;
    const svg = el("svg", { viewBox: `0 0 ${S} ${S}`, width: S, height: S, class: "donut", role: "img" }, box);
    svg.setAttribute("aria-label", parts.map(p => `${p.name} ${Math.round(p.val / total * 100)}%`).join(", "));
    el("circle", { cx: S / 2, cy: S / 2, r, fill: "none", stroke: "var(--lil)", "stroke-width": sw }, svg);
    const g = el("g", { transform: `rotate(-90 ${S / 2} ${S / 2})` }, svg);
    const tv = el("text", { x: S / 2, y: S / 2 + 2, "text-anchor": "middle", class: "dv" }, svg);
    const tl = el("text", { x: S / 2, y: S / 2 + 22, "text-anchor": "middle", class: "dl" }, svg);
    const tt = el("text", { x: S / 2, y: S / 2 - 22, "text-anchor": "middle", class: "dl" }, svg);
    const reset = () => { tv.textContent = compact(total); tl.textContent = word; tt.textContent = "Total"; for (const c of g.children) c.classList.remove("on") };
    let off = 0;
    for (const p of parts) {
      const len = p.val / total * C; if (len <= 0) continue;
      const c = el("circle", { cx: S / 2, cy: S / 2, r, fill: "none", stroke: p.color, "stroke-width": sw, class: "seg",
        "stroke-dasharray": `${Math.max(0.5, len - gap)} ${C}`, "stroke-dashoffset": -off }, g);
      const show = () => { reset(); c.classList.add("on"); tt.textContent = p.name.length > 18 ? p.name.slice(0, 17) + "…" : p.name; tv.textContent = compact(p.val); tl.textContent = Math.round(p.val / total * 100) + "% das " + word };
      c.addEventListener("pointerenter", show); c.addEventListener("pointerdown", show); c.addEventListener("pointerleave", reset);
      // animação de entrada
      c.animate && c.animate([{ strokeDasharray: `0 ${C}` }, { strokeDasharray: `${Math.max(0.5, len - gap)} ${C}` }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
      off += len;
    }
    reset();
  }

  window.LaxCharts = { pace, months, split, donut, hideTip, compact, nice };
})();
