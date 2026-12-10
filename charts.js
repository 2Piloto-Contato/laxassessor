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
    let idealY = null;
    if (o.budget > 0) {   // ritmo ideal: o que entrou, gasto por igual até o fim do mês
      el("path", { d: `M${X(1)},${Y(o.budget / n)}L${X(n)},${Y(o.budget)}`, class: "c-ideal" }, svg);
      idealY = Y(o.budget) - 6;
      el("text", { x: X(n) - 2, y: idealY, "text-anchor": "end", class: "c-tick" }, svg).textContent = "ritmo ideal";
    }
    line(o.prev, "c-prev", css("--c-muted") || "#9aa09c");
    const pc = line(o.cur, "c-cur", o.color);
    if (pc && pc.length) {   // ponto de hoje com o valor
      const [x, y] = pc[pc.length - 1];
      el("circle", { cx: x, cy: y, r: 5, fill: o.color, class: "c-dot" }, svg);
      const clash = idealY != null && x > W - 150 && Math.abs(y - 10 - idealY) < 16;   // não escreve em cima do "ritmo ideal"
      const t = el("text", { x: x > W - 90 ? x - 10 : x + 10, y: clash ? y + 20 : y - 10, "text-anchor": x > W - 90 ? "end" : "start", class: "c-val" }, svg);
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
      svg.setAttribute("role", "group"); const g = el("g", { class: "c-col" + (sel ? " sel" : ""), tabindex: 0, role: "button", "aria-label": `${m.label}: entrou ${brl(m.inc)}, saiu ${brl(m.out)}` }, svg);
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

  /* ---------- rosca: para onde foi, com o total no meio ----------
     opt = {size, onPick(name|null)}: tocar numa fatia seleciona (as outras apagam); tocar de novo tira a seleção.
     Devolve select(name) para a lista ao lado comandar a mesma seleção. */
  function donut(box, parts, total, word, opt = {}) {
    box.textContent = "";
    const S = opt.size || 210, r = S * .37, sw = S * .115, C = 2 * Math.PI * r, gap = parts.length > 1 ? 3 : 0;
    const svg = el("svg", { viewBox: `0 0 ${S} ${S}`, width: S, height: S, class: "donut", role: "group" }, box);
    svg.setAttribute("aria-label", parts.map(p => `${p.name} ${Math.round(p.val / total * 100)}%`).join(", "));
    el("circle", { cx: S / 2, cy: S / 2, r, fill: "none", stroke: "var(--lil)", "stroke-width": sw }, svg);
    const g = el("g", { transform: `rotate(-90 ${S / 2} ${S / 2})` }, svg);
    const k = S / 210;
    const tv = el("text", { x: S / 2, y: S / 2 + 2 * k + 4, "text-anchor": "middle", class: "dv" }, svg);
    const tl = el("text", { x: S / 2, y: S / 2 + 24 * k, "text-anchor": "middle", class: "dl" }, svg);
    const tt = el("text", { x: S / 2, y: S / 2 - 20 * k, "text-anchor": "middle", class: "dl" }, svg);
    let picked = null; const segs = {};
    const label = (p) => { tt.textContent = p.name.length > 16 ? p.name.slice(0, 15) + "…" : p.name; tv.textContent = compact(p.val); tl.textContent = Math.round(p.val / total * 100) + "%" };
    const paint = (hover) => {
      const on = hover || picked;
      for (const n in segs) { segs[n].c.classList.toggle("on", n == on); segs[n].c.classList.toggle("dim", !!on && n != on) }
      if (on && segs[on]) label(segs[on].p); else { tv.textContent = compact(total); tl.textContent = word; tt.textContent = "Total" }
    };
    const select = (name, silent) => { picked = name && name != picked ? name : null; paint(); if (!silent && opt.onPick) opt.onPick(picked) };
    let off = 0;
    for (const p of parts) {
      const len = p.val / total * C; if (len <= 0) continue;
      const c = el("circle", { cx: S / 2, cy: S / 2, r, fill: "none", stroke: p.color, "stroke-width": sw, class: "seg", tabindex: 0, role: "button",
        "aria-label": `${p.name}: ${brl(p.val)}, ${Math.round(p.val / total * 100)}%`,
        "stroke-dasharray": `${Math.max(0.5, len - gap)} ${C}`, "stroke-dashoffset": -off }, g);
      segs[p.name] = { c, p };
      c.addEventListener("pointerenter", e => { if (e.pointerType == "mouse") paint(p.name) });
      c.addEventListener("pointerleave", e => { if (e.pointerType == "mouse") paint() });
      c.addEventListener("click", () => select(p.name));
      c.addEventListener("keydown", e => { if (e.key == "Enter" || e.key == " ") { e.preventDefault(); select(p.name) } });
      c.animate && c.animate([{ strokeDasharray: `0 ${C}` }, { strokeDasharray: `${Math.max(0.5, len - gap)} ${C}` }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
      off += len;
    }
    paint();
    return select;
  }

  /* ---------- saldo dia a dia (o "caminho" do saldo no mês), arrastável ----------
     o = {net:[saldo acumulado em cada dia até hoje], days, color, bad, onScrub(dia|null, valor)} */
  function flow(box, o) {
    const H = 96, L = 4, R = 4, T = 10, B = 18;
    const { svg, W } = prep(box, H);
    svg.setAttribute("aria-label", "Saldo acumulado dia a dia");
    svg.classList.add("flow");
    const n = o.days, v = o.net, lo = Math.min(0, ...v), hi = Math.max(1, ...v), pad = (hi - lo) * .12 || 1;
    const X = d => L + (W - L - R) * (d - 1) / Math.max(1, n - 1), Y = x => T + (H - T - B) * (1 - (x - lo + pad * (lo < 0 ? 1 : 0)) / (hi - lo + pad * (lo < 0 ? 2 : 1)));
    const id = "fg" + Math.random().toString(36).slice(2, 7);
    const defs = el("defs", {}, svg), gr = el("linearGradient", { id, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": o.color, "stop-opacity": ".28" }, gr); el("stop", { offset: "1", "stop-color": o.color, "stop-opacity": "0" }, gr);
    if (lo < 0) el("line", { x1: L, x2: W - R, y1: Y(0), y2: Y(0), class: "c-zero" }, svg);
    if (v.length) {
      const pts = v.map((x, i) => [X(i + 1), Y(x)]);
      const line = "M" + pts.map(p => p.map(q => q.toFixed(1)).join(",")).join("L");
      el("path", { d: line + `L${pts[pts.length - 1][0].toFixed(1)},${Y(lo < 0 ? lo : 0)}L${pts[0][0].toFixed(1)},${Y(lo < 0 ? lo : 0)}Z`, fill: `url(#${id})` }, svg);
      const pl = el("path", { d: line, class: "c-line", stroke: o.color }, svg);
      if (pl.getTotalLength && pl.animate) { const len = pl.getTotalLength(); pl.animate([{ strokeDasharray: `0 ${len}` }, { strokeDasharray: `${len} ${len}` }], { duration: 900, easing: "cubic-bezier(.3,.7,.2,1)" }) }
      const last = pts[pts.length - 1];
      el("circle", { cx: last[0], cy: last[1], r: 4.5, fill: o.color, class: "c-dot" }, svg);
    }
    for (const d of [1, Math.round(n / 2), n]) el("text", { x: X(d), y: H - 4, "text-anchor": d == 1 ? "start" : d == n ? "end" : "middle", class: "c-tick" }, svg).textContent = "dia " + d;
    if (!v.length) return;
    const cross = el("g", { visibility: "hidden" }, svg);
    const cl = el("line", { y1: T - 4, y2: H - B, class: "c-cross" }, cross), cd = el("circle", { r: 5.5, fill: o.color, class: "c-dot" }, cross);
    const hit = el("rect", { x: 0, y: 0, width: W, height: H, fill: "transparent", style: "touch-action:pan-y;cursor:ew-resize" }, svg);
    const at = e => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width; return Math.max(1, Math.min(v.length, Math.round(1 + (x - L) / (W - L - R) * (n - 1)))) };
    let last = 0;
    const move = e => { const d = at(e); if (d == last) return; last = d; const x = X(d), y = Y(v[d - 1]);
      cross.setAttribute("visibility", "visible"); cl.setAttribute("x1", x); cl.setAttribute("x2", x); cd.setAttribute("cx", x); cd.setAttribute("cy", y);
      o.onScrub && o.onScrub(d, v[d - 1]) };
    const leave = () => { last = 0; cross.setAttribute("visibility", "hidden"); o.onScrub && o.onScrub(null) };
    hit.addEventListener("pointerdown", e => { try { hit.setPointerCapture(e.pointerId) } catch (er) {} move(e) });
    hit.addEventListener("pointermove", e => { if (e.pointerType == "mouse" || e.buttons) move(e) });
    hit.addEventListener("pointerup", e => { if (e.pointerType != "mouse") setTimeout(leave, 1600) });
    hit.addEventListener("pointerleave", e => { if (e.pointerType == "mouse") leave() });
    hit.addEventListener("pointercancel", leave);
  }

  /* ---------- calendário de gastos: cada dia pintado pela intensidade (um tom só, claro → escuro) ----------
     o = {k:"AAAA-MM", vals:[gasto por dia], cnt:[nº de lançamentos], today:dia|0, sel:dia|0, onPick(dia)} */
  function calendar(box, o) {
    box.textContent = "";
    const y = +o.k.slice(0, 4), m = +o.k.slice(5) - 1, nd = new Date(y, m + 1, 0).getDate(), first = new Date(y, m, 1).getDay();
    const max = Math.max(1, ...o.vals), step = v => v <= 0 ? 0 : Math.min(4, 1 + Math.floor(v / max * 3.999));
    const grid = document.createElement("div"); grid.className = "cal"; grid.setAttribute("role", "group");
    for (const w of ["D", "S", "T", "Q", "Q", "S", "S"]) { const h = document.createElement("span"); h.className = "cal-h"; h.textContent = w; grid.appendChild(h) }
    for (let i = 0; i < first; i++) grid.appendChild(document.createElement("i"));
    for (let d = 1; d <= nd; d++) {
      const b = document.createElement("button"); b.type = "button"; const v = o.vals[d - 1] || 0, fut = o.today && d > o.today;
      b.className = "cal-d s" + step(v) + (d == o.today ? " today" : "") + (d == o.sel ? " sel" : "") + (fut ? " fut" : "");
      b.dataset.d = d; b.disabled = fut;
      b.setAttribute("aria-label", `Dia ${d}: ${v ? brl(v) + " em " + o.cnt[d - 1] + " gasto" + (o.cnt[d - 1] > 1 ? "s" : "") : "sem gastos"}`);
      b.innerHTML = `<b>${d}</b>${v ? `<small>${compact(v)}</small>` : ""}`;
      b.style.animationDelay = (d * 12) + "ms";
      grid.appendChild(b);
    }
    grid.addEventListener("click", e => { const b = e.target.closest(".cal-d"); if (b && o.onPick) o.onPick(+b.dataset.d) });
    box.appendChild(grid);
  }

  window.LaxCharts = { pace, months, split, donut, flow, calendar, hideTip, compact, nice };
})();
