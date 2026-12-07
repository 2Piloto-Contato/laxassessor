/* Laxassessor: cenários de fundo do Lax, renderizados no Blender (blender/scenes.py).
   A câmera do render é a mesma do Lax 3D com o campo de visão K vezes maior, então
   o centro da imagem é o centro da caixa do Lax e o chão da foto fica nos pés dele.
   align() escala e posiciona a imagem para isso acontecer em qualquer tela. */
(function () {
  const K = 3.2, IW = 1200, IH = 1800;
  const S = {
    padrao: { name: "Estúdio", bg: "#a9bfb0", dark: false },
    cofre: { name: "Cofre", bg: "#151c18", dark: true },
    praia: { name: "Praia", bg: "#d9c3a0", dark: false },
    jardim: { name: "Jardim", bg: "#3f6e32", dark: true },
    noite: { name: "Noite", bg: "#0d1120", dark: true }
  };
  const src = k => "art/scenes/" + k + ".webp", thumbSrc = k => "art/scenes/" + k + "-thumb.webp";

  const el = document.createElement("div"); el.className = "scene"; el.setAttribute("aria-hidden", "true");
  document.body.prepend(el);
  let current = "padrao";
  try { current = localStorage.getItem("lax.scene") || "padrao" } catch (e) {}
  if (!S[current]) current = "padrao";

  /* temp: só mostra (ex.: noite no modo escuro), sem trocar o cenário escolhido */
  function set(name, temp) {
    if (!S[name]) name = "padrao"; current = name;
    const s = S[name], img = new Image();
    document.documentElement.style.setProperty("--scene-bg", s.bg);
    document.body.classList.toggle("dark-scene", s.dark);
    /* decodifica a imagem fora da tela antes de trocar (evita o engasgo de decodificar 1200x1800 no meio da animação) */
    const show = () => { if (current === name) { el.style.backgroundImage = `url("${src(name)}")`; el.classList.add("on") } };
    img.decoding = "async"; img.src = src(name); el.classList.remove("on");
    (img.decode ? img.decode() : new Promise(r => { img.onload = r })).then(show, show);
    if (!temp) try { localStorage.setItem("lax.scene", name) } catch (e) {}
    window.lax3d && window.lax3d.setScene(name);
    align();
  }
  /* a imagem acompanha a caixa do Lax: mesma escala e mesmo centro; se não cobrir a tela, cresce */
  function align() {
    const box = document.getElementById("laxBox"); if (!box || !box.offsetParent) return;
    const r = box.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    let s = r.height / (IH / K);
    s = Math.max(s, vw / IW, vh / IH);
    const w = IW * s, h = IH * s, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const x = Math.min(0, Math.max(vw - w, cx - w / 2)), y = Math.min(0, Math.max(vh - h, cy - h / 2));
    el.style.backgroundSize = `${w}px ${h}px`; el.style.backgroundPosition = `${x}px ${y}px`;
  }
  addEventListener("resize", align); new ResizeObserver(align).observe(document.body);
  addEventListener("lax3d-ready", () => window.lax3d.setScene(current));
  window.LaxScenes = {
    list: () => Object.keys(S).map(k => ({ id: k, name: S[k].name })),
    thumb: k => thumbSrc(k),
    set, align, get current() { return current }
  };
  set(current); requestAnimationFrame(align);
})();
