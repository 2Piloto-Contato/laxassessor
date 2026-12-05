/* Laxassessor: o Lax em 3D (Three.js), com física de geleia e rosto expressivo.
   Apertar afunda onde o dedo toca; soltar faz ele balançar; arrastar estica e inclina.
   Rosto: sobrancelhas, olhos (normal, ^^, coração, sonolento) e uma boca que abre e fala.
   Se der certo, define window.lax3d (react, express, listen, setScene) e esconde o SVG. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/* expressões: forma da boca, sobrancelhas e olhos */
const EXPR = {
  neutral:   { w: .15, curve: .7,  open: 0,   round: 0,  raise: 0,    tilt: -.05, eyeS: 1,    eyes: "normal", cheek: .8 },
  happy:     { w: .19, curve: 1,   open: .35, round: 0,  raise: .025, tilt: -.05, eyeS: 1,    eyes: "normal", cheek: 1 },
  joy:       { w: .21, curve: 1,   open: .75, round: 0,  raise: .045, tilt: -.1,  eyeS: 1,    eyes: "arc",    cheek: 1 },
  love:      { w: .17, curve: 1,   open: .25, round: 0,  raise: .03,  tilt: .1,   eyeS: 1,    eyes: "heart",  cheek: 1 },
  surprised: { w: .08, curve: 0,   open: .85, round: 1,  raise: .08,  tilt: 0,    eyeS: 1.22, eyes: "normal", cheek: .6 },
  worried:   { w: .13, curve: -.7, open: .12, round: 0,  raise: .03,  tilt: .38,  eyeS: .9,   eyes: "normal", cheek: .5 },
  sad:       { w: .13, curve: -1,  open: 0,   round: 0,  raise: .01,  tilt: .45,  eyeS: .85,  eyes: "normal", cheek: .4, lookY: -.6 },
  confused:  { w: .11, curve: -.15, open: .06, round: 0, raise: .02,  tilt: -.2,  eyeS: 1,    eyes: "normal", cheek: .6, asym: .07 },
  thinking:  { w: .07, curve: 0,   open: .18, round: .7, raise: .02,  tilt: 0,    eyeS: 1,    eyes: "normal", cheek: .6, asym: .06, lookX: .7, lookY: .7 },
  sleepy:    { w: .1,  curve: .3,  open: .05, round: 0,  raise: -.02, tilt: 0,    eyeS: 1,    eyes: "half",   cheek: .6 },
  proud:     { w: .2,  curve: 1,   open: 0,   round: 0,  raise: .03,  tilt: -.12, eyeS: 1,    eyes: "arc",    cheek: 1 },
  radiant:   { w: .18, curve: 1,   open: .12, round: 0,  raise: .03,  tilt: -.08, eyeS: 1.04, eyes: "normal", cheek: 1 },
  tense:     { w: .12, curve: -.25, open: .04, round: 0, raise: .02,  tilt: .28,  eyeS: .95,  eyes: "normal", cheek: .55, asym: .03 },
  listening: { w: .09, curve: .3,  open: .12, round: .5, raise: .045, tilt: .05,  eyeS: 1.08, eyes: "normal", cheek: .8 }
};

function init() {
  const box = document.getElementById("laxBox");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  if (!renderer.getContext()) throw new Error("sem WebGL");
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.75, 7.3); cam.lookAt(0, 1.12, 0);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.6); key.position.set(-3, 5, 5); scene.add(key);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.002; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 14 }); key.target.position.set(0, 1.6, 0); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xc9fff0, 1.4); rim.position.set(2, 3, -4); scene.add(rim);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9ccf7, 0.6); scene.add(hemi);

  /* ---------- corpo: mesmo perfil usado no Blender ---------- */
  const prof = [[0, 0.03]];
  for (let i = 1; i <= 6; i++) { const a = Math.PI / 2 * i / 6; prof.push([1.22 + 0.18 * Math.sin(a), 0.14 - 0.12 * Math.cos(a)]) }
  for (let i = 1; i <= 8; i++) { const t = i / 8; prof.push([1.40 - 0.30 * t ** 0.7, 0.14 + 0.56 * t]) }
  for (let i = 1; i <= 24; i++) { const a = Math.PI / 2 * i / 24; prof.push([1.10 * Math.max(0, Math.cos(a)) ** 0.8, 0.70 + 1.32 * Math.sin(a)]) }
  prof[prof.length - 1][0] = 0;
  let geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 96, Math.PI, Math.PI * 2);
  geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); geo = mergeVertices(geo);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), th = Math.atan2(z, x);
    const w = Math.max(0, 1 - y / 1.0) ** 1.4;
    const f = 1 + w * (0.09 * Math.sin(5 * th + 0.4) + 0.05 * Math.sin(9 * th + 1.3) + 0.035 * Math.sin(3 * th + 2.1));
    pos.setXYZ(i, x * f + 0.05 * (y / 2) ** 2, y, z * f * 0.92);
  }
  const rest = pos.array.slice();
  geo.computeVertexNormals();
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.4);
  const gel = new THREE.MeshPhysicalMaterial({
    color: 0x0c9e44, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.3,
    sheen: 0.2, sheenColor: new THREE.Color(0xb8ffcb), sheenRoughness: 0.6,
    emissive: 0x08752c, emissiveIntensity: 0.35, envMapIntensity: 0.45 });
  const lax = new THREE.Group(); scene.add(lax);
  const body = new THREE.Mesh(geo, gel); body.receiveShadow = true; lax.add(body);

  /* sombra suave no chão */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sx = sc.getContext("2d"), grd = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(20,16,30,.5)"); grd.addColorStop(1, "rgba(20,16,30,0)");
  sx.fillStyle = grd; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

  /* ---------- rosto: cada peça é um "adesivo" preso a um ponto da superfície ---------- */
  body.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const surf = (x, y) => {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));
    const h = ray.intersectObject(body)[0];
    return h ? { p: h.point.clone(), n: h.face.normal.clone().normalize() } : { p: new THREE.Vector3(x, y, 1), n: new THREE.Vector3(0, 0, 1) };
  };
  const Z = new THREE.Vector3(0, 0, 1), sph = new THREE.SphereGeometry(1, 32, 16);
  const anchors = [];                                    // {o, a(ponto na superfície), b(posição base)}
  const anchorAt = (x, y, off) => {
    const s = surf(x, y), o = new THREE.Object3D();
    o.position.copy(s.p).addScaledVector(s.n, off); o.quaternion.setFromUnitVectors(Z, s.n); lax.add(o);
    anchors.push({ o, a: s.p.clone(), b: o.position.clone() }); return o;
  };
  const dark = 0x150d24;
  const eyeM = new THREE.MeshPhysicalMaterial({ color: dark, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.25 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const darkM = new THREE.MeshBasicMaterial({ color: dark });
  const heartM = new THREE.MeshBasicMaterial({ color: 0xff3d6e, side: THREE.DoubleSide });
  const cheekM = new THREE.MeshBasicMaterial({ color: 0xff7b98, transparent: true, opacity: 0.8 });
  const mesh = (g, m, parent, s, p) => { const o = new THREE.Mesh(g, m); if (s) o.scale.set(...s); if (p) o.position.set(...p); parent.add(o); return o };

  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.11);
  heartShape.bezierCurveTo(-0.02, -0.07, -0.15, -0.02, -0.15, 0.05);
  heartShape.bezierCurveTo(-0.15, 0.12, -0.06, 0.14, 0, 0.07);
  heartShape.bezierCurveTo(0.06, 0.14, 0.15, 0.12, 0.15, 0.05);
  heartShape.bezierCurveTo(0.15, -0.02, 0.02, -0.07, 0, -0.11);
  const heartGeo = new THREE.ShapeGeometry(heartShape, 12);
  const arcGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    Array.from({ length: 9 }, (_, i) => { const x = -0.12 + 0.24 * i / 8; return new THREE.Vector3(x, 0.07 * (1 - (x / 0.12) ** 2) - 0.03, 0.02) })), 24, 0.028, 8, false);
  const halfGeo = new THREE.CapsuleGeometry(0.03, 0.18, 4, 8); halfGeo.rotateZ(Math.PI / 2);

  const eyes = [], brows = [], cheeks = [];
  for (const side of [-1, 1]) {
    const ea = anchorAt(0.40 * side + 0.03, 1.28, 0);
    const inner = new THREE.Group(); ea.add(inner);
    const ball = new THREE.Group(); inner.add(ball);
    mesh(sph, eyeM, ball, [0.15, 0.21, 0.07]);
    mesh(sph, whiteM, ball, [0.065, 0.065, 0.02], [0.05, 0.08, 0.06]);
    mesh(sph, whiteM, ball, [0.03, 0.03, 0.01], [-0.05, -0.08, 0.06]);
    const arc = mesh(arcGeo, darkM, inner); arc.visible = false;
    const heart = mesh(heartGeo, heartM, inner, [1.25, 1.25, 1], [0, 0, 0.05]); heart.visible = false;
    const half = mesh(halfGeo, darkM, inner, null, [0, -0.02, 0.03]); half.visible = false;
    eyes.push({ inner, ball, arc, heart, half, side });
    const ba = anchorAt(0.40 * side + 0.03, 1.57, 0.01);
    const brow = mesh(new THREE.CapsuleGeometry(0.024, 0.15, 4, 8).rotateZ(Math.PI / 2), darkM, ba);
    brows.push({ o: brow, side });
    const ca = anchorAt(0.72 * side + 0.02, 0.98, 0.006);
    cheeks.push(mesh(sph, cheekM, ca, [0.17, 0.10, 0.02]));
  }

  /* boca: forma 2D reconstruída a cada mudança (sorriso, tristeza, aberta, "O") */
  const ma = anchorAt(0.02, 0.98, 0.018);
  const mouthM = new THREE.MeshBasicMaterial({ color: 0x2b0b1c, side: THREE.DoubleSide });
  const tongueM = new THREE.MeshBasicMaterial({ color: 0xff6f8e, side: THREE.DoubleSide });
  const mouth = mesh(new THREE.BufferGeometry(), mouthM, ma);
  const tongue = mesh(new THREE.BufferGeometry(), tongueM, ma, null, [0, 0, 0.003]);
  let lastKey = "";
  function buildMouth(w, curve, open, round, asym) {
    const key = [w, curve, open, round, asym].map(v => v.toFixed(3)).join();
    if (key === lastKey) return; lastKey = key;
    const N = 20, top = [], bot = [];
    const rx = 0.055 + open * 0.025, ry = 0.025 + open * 0.07, cy = -0.035 * open;
    for (let i = 0; i <= N; i++) {
      const u = -1 + 2 * i / N, b = 1 - u * u, a = Math.PI * (1 - i / N);
      const tilt = asym * u;
      let xt = u * w, yt = -curve * 0.055 * b + tilt;
      let yb = yt - (0.02 + open * 0.15) * Math.pow(b, 0.7);
      const ex = Math.cos(a) * rx, eyt = Math.sin(a) * ry + cy, eyb = -Math.sin(a) * ry + cy;
      top.push([xt + (ex - xt) * round, yt + (eyt - yt) * round]);
      bot.push([xt + (ex - xt) * round, yb + (eyb - yb) * round]);
    }
    const sh = new THREE.Shape();
    sh.moveTo(...top[0]); for (const p of top.slice(1)) sh.lineTo(...p);
    for (const p of bot.slice().reverse()) sh.lineTo(...p);
    mouth.geometry.dispose(); mouth.geometry = new THREE.ShapeGeometry(sh);
    tongue.visible = open > 0.3;
    if (tongue.visible) {
      const ts = new THREE.Shape(), i0 = Math.round(N * 0.22), i1 = N - i0, hump = 0.045 * open;
      ts.moveTo(bot[i0][0], bot[i0][1] + 0.004);
      for (let i = i0 + 1; i <= i1; i++) ts.lineTo(bot[i][0], bot[i][1] + 0.004);
      for (let i = i1; i >= i0; i--) { const u = (i - N / 2) / (N / 2 - i0); ts.lineTo(bot[i][0], bot[i][1] + 0.004 + hump * (1 - u * u)) }
      tongue.geometry.dispose(); tongue.geometry = new THREE.ShapeGeometry(ts);
    }
  }

  /* ---------- acessórios dos cenários ----------
     Os chapéus são feitos a partir do formato real da cabeça: a copa começa exatamente
     onde a cabeça tem o raio da copa, e a aba desce menos que a cabeça, então nada atravessa.
     Cada vértice do chapéu passa pela mesma deformação do corpo (D), então ele acompanha
     o Lax quando ele respira, pula ou é apertado. */
  const domeY = r => { const c = Math.min(1, r / 1.10) ** 1.25; return 0.70 + 1.32 * Math.sqrt(1 - c * c) };
  const apexX = 0.05 * (2.02 / 2) ** 2;
  const lathe = (pts, seg = 72) => {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + apexX, P.getY(i), P.getZ(i) * 0.92);  // cabeça é levemente oval
    g.computeVertexNormals(); return g;
  };
  const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide });
  const straw = (() => {   // trama de palha desenhada num canvas
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    x.fillStyle = "#e6d3a6"; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 8) for (let j = 0; j < 128; j += 8) {
      x.fillStyle = (i + j) % 16 ? "rgba(150,110,50,.16)" : "rgba(255,250,230,.22)"; x.fillRect(i, j, 8, 4);
      x.fillStyle = "rgba(120,85,40,.12)"; x.fillRect(i + ((j / 8) % 2) * 4, j + 4, 4, 4);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const ACC = {
    praia() {   // chapéu de palha estilo panamá, fita escura
      const rc = 0.76, y0 = domeY(rc) + 0.025, g = new THREE.Group();
      const M = new THREE.MeshStandardMaterial({ map: straw, roughness: 0.92, side: THREE.DoubleSide });
      g.add(new THREE.Mesh(lathe([[0, y0 + 0.5], [rc - 0.3, y0 + 0.52], [rc - 0.1, y0 + 0.47], [rc - 0.02, y0 + 0.28], [rc + 0.02, y0]]), M));
      g.add(new THREE.Mesh(lathe([[rc + 0.02, y0 + 0.005], [rc + 0.3, y0 - 0.045], [rc + 0.52, y0 - 0.1], [rc + 0.63, y0 - 0.085], [rc + 0.645, y0 - 0.1],
        [rc + 0.52, y0 - 0.122], [rc + 0.3, y0 - 0.07], [rc + 0.02, y0 - 0.022]]), M));
      g.add(new THREE.Mesh(lathe([[rc + 0.024, y0 + 0.01], [rc + 0.03, y0 + 0.06], [rc + 0.02, y0 + 0.115]]), std(0x23262e, 0.55)));
      return g;
    },
    cofre() {   // cartola preta com fita dourada fina
      const rc = 0.6, y0 = domeY(rc) + 0.02, g = new THREE.Group(), blk = std(0x17171c, 0.42);
      g.add(new THREE.Mesh(lathe([[0, y0 + 0.62], [rc + 0.02, y0 + 0.62], [rc + 0.035, y0 + 0.6], [rc + 0.0, y0 + 0.25], [rc + 0.02, y0]]), blk));
      g.add(new THREE.Mesh(lathe([[rc + 0.02, y0 + 0.004], [rc + 0.18, y0 + 0.004], [rc + 0.27, y0 + 0.03], [rc + 0.3, y0 + 0.07], [rc + 0.31, y0 + 0.05],
        [rc + 0.27, y0 + 0.008], [rc + 0.18, y0 - 0.018], [rc + 0.02, y0 - 0.018]]), blk));
      g.add(new THREE.Mesh(lathe([[rc + 0.022, y0 + 0.02], [rc + 0.026, y0 + 0.06], [rc + 0.02, y0 + 0.1]]), std(0xd9a93c, 0.3, 0.85)));
      return g;
    }
  };
  const LIGHT = {   // [céu, chão, força, luz principal, sombra]
    padrao: [0xffffff, 0xa9bfb0, 0.6, 0xfff4ea, 0.8, 1.6],
    cofre: [0xffe2b0, 0x1b2621, 0.45, 0xffd49a, 0.9, 1.3],
    praia: [0xd9e6f2, 0xd9bf8f, 0.7, 0xffd6a6, 0.75, 1.6],
    jardim: [0xeaf4ff, 0x3f7a2e, 0.55, 0xfff3dc, 0.85, 1.5],
    noite: [0x8fa6ff, 0x3b2a20, 0.4, 0xffd2a0, 0.95, 1.05]
  };
  /* ---------- terno do modo empresário ----------
     Uma "capa" que segue o mesmo perfil e as mesmas ondinhas do corpo, um tiquinho por fora,
     da barra até abaixo da boca. Paletó, camisa, gravata, lapelas e botões são pintados num canvas. */
  const bodyR = y => { for (let i = 2; i < prof.length; i++) if (prof[i][1] >= y) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0) } return 0 };
  const suitTex = (() => {
    const W = 2048, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const Y0 = 0.09, Y1 = 0.80, X = u => W / 2 + u * 250, Y = y => (Y1 - y) / (Y1 - Y0) * H;   // u: distância do meio da frente
    x.fillStyle = "#1f2b47"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < W; i += 9) { x.fillStyle = "rgba(255,255,255,.035)"; x.fillRect(i, 0, 2, H) }           // risca de giz bem leve
    const poly = (pts, fill) => { x.beginPath(); pts.forEach(([u, y], i) => i ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y))); x.closePath(); x.fillStyle = fill; x.fill() };
    poly([[-0.34, 0.81], [0.34, 0.81], [0, 0.4]], "#f6f5f0");                                                 // camisa
    poly([[-0.34, 0.81], [-0.2, 0.81], [-0.07, 0.62], [0, 0.4], [-0.13, 0.52]], "#e2e1da");                     // gola
    poly([[0.34, 0.81], [0.2, 0.81], [0.07, 0.62], [0, 0.4], [0.13, 0.52]], "#e2e1da");
    poly([[-0.045, 0.79], [0.045, 0.79], [0.035, 0.73], [-0.035, 0.73]], "#a8202c");                           // nó da gravata
    poly([[-0.035, 0.73], [0.035, 0.73], [0.075, 0.5], [0, 0.43], [-0.075, 0.5]], "#c62a36");                  // gravata
    x.save(); x.beginPath(); [[-0.035, 0.73], [0.035, 0.73], [0.075, 0.5], [0, 0.43], [-0.075, 0.5]].forEach(([u, y], i) => i ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y))); x.clip();
    x.strokeStyle = "rgba(255,210,120,.45)"; x.lineWidth = 6; for (let k = -12; k < 12; k++) { x.beginPath(); x.moveTo(X(-0.1), Y(0.75 - k * 0.04)); x.lineTo(X(0.1), Y(0.71 - k * 0.04 - 0.06)); x.stroke() } x.restore();
    for (const s of [-1, 1]) {                                                                                  // lapelas
      poly([[0.34 * s, 0.81], [0.47 * s, 0.81], [0.44 * s, 0.7], [0.5 * s, 0.66], [0.08 * s, 0.33], [0, 0.4]], "#172038");
      x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(0.47 * s), Y(0.81)); x.lineTo(X(0.44 * s), Y(0.7)); x.lineTo(X(0.5 * s), Y(0.66)); x.lineTo(X(0.08 * s), Y(0.33)); x.stroke();
      x.fillStyle = "#152036"; x.fillRect(X(0.62 * s) - (s > 0 ? 0 : 150), Y(0.3), 150, 26);                    // bolsos
      x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(X(0.62 * s) - (s > 0 ? 0 : 150), Y(0.3), 150, 3);
    }
    x.fillStyle = "#152036"; x.fillRect(X(0.58), Y(0.6), 120, 18);                                              // bolso do peito + lencinho
    poly([[0.6, 0.6], [0.66, 0.66], [0.72, 0.6]], "#f2c14e");
    x.strokeStyle = "#111a2c"; x.lineWidth = 4; x.beginPath(); x.moveTo(X(0.0), Y(0.4)); x.lineTo(X(0.02), Y(Y0)); x.stroke();   // abertura
    for (const y of [0.29, 0.19]) { x.beginPath(); x.arc(X(0.05), Y(y), 11, 0, 7); x.fillStyle = "#0d1322"; x.fill(); x.beginPath(); x.arc(X(0.05) - 3, Y(y) - 3, 4, 0, 7); x.fillStyle = "rgba(255,255,255,.25)"; x.fill() }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  function makeSuit() {
    const pts = []; for (let i = 0; i <= 28; i++) { const y = 0.09 + (0.80 - 0.09) * i / 28; pts.push(new THREE.Vector2(bodyR(y) + 0.028, y)) }
    const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {   // mesmas ondinhas da base do corpo
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), th = Math.atan2(z, x), w = Math.max(0, 1 - y / 1.0) ** 1.4;
      const f = 1 + w * (0.09 * Math.sin(5 * th + 0.4) + 0.05 * Math.sin(9 * th + 1.3) + 0.035 * Math.sin(3 * th + 2.1));
      P.setXYZ(i, x * f + 0.05 * (y / 2) ** 2, y, z * f * 0.92);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.78, side: THREE.DoubleSide }));
    m.castShadow = true; return m;
  }
  let outfit = null, outGeo = [];
  function setOutfit(name) {
    if (outfit) { lax.remove(outfit); outfit.geometry.dispose(); outfit = null; outGeo = [] }
    if (name === "suit") { outfit = makeSuit(); lax.add(outfit); outGeo = [{ g: outfit.geometry, r: outfit.geometry.attributes.position.array.slice() }] }
  }
  let acc = null, accGeo = [];
  function setScene(name) {
    if (acc) { lax.remove(acc); acc.traverse(o => o.geometry && o.geometry.dispose()); acc = null; accGeo = [] }
    if (ACC[name]) {
      acc = ACC[name](); lax.add(acc); acc.traverse(o => { o.castShadow = true });
      acc.traverse(o => { if (o.geometry) accGeo.push({ g: o.geometry, r: o.geometry.attributes.position.array.slice() }) });
    }
    const L = LIGHT[name] || LIGHT.padrao;
    hemi.color.setHex(L[0]); hemi.groundColor.setHex(L[1]); hemi.intensity = L[2]; key.color.setHex(L[3]); key.intensity = L[5];
    shadow.material.opacity = L[4];
  }

  /* ---------- estado ---------- */
  const st = { t: 0, goo: 0, sY: 1, vY: 0, lx: 0, vlx: 0, tlx: 0, tsY: 1, blink: 1, squint: 1,
    lookX: 0, lookY: 0, tLookX: 0, tLookY: 0, idleLookX: 0, idleLookY: 0, listening: false, pointerT: -99 };
  const cur = { ...EXPR.neutral, asym: 0, lookX: 0, lookY: 0 }; let target = EXPR.neutral, exprTimer = null, base = "neutral";
  const express = (name, ms) => {
    target = EXPR[name] || EXPR.neutral; clearTimeout(exprTimer);
    if (ms) exprTimer = setTimeout(() => { exprTimer = null; target = EXPR[st.listening ? "listening" : base] }, ms); else exprTimer = null;
  };

  const pokes = [];
  const D = (x, y, z, out) => {
    for (const k of pokes) {
      const dx = x - k.c.x, dy = y - k.c.y, dz = z - k.c.z, w = Math.exp(-(dx * dx + dy * dy + dz * dz) / 0.35);
      x -= k.n.x * k.a * w; y -= k.n.y * k.a * w; z -= k.n.z * k.a * w;
    }
    /* superfície que escorre devagar (sutil quando parado) */
    const th = Math.atan2(z, x), rr = Math.hypot(x, z) || 1, T = st.t, base = Math.max(0, 1 - y / 1.0) ** 1.4;
    const flow = 0.009 * Math.sin(1.4 * T + y * 2.2 + 2 * th) + 0.005 * Math.sin(2.1 * T - y * 4 + 3 * th)
               + base * 0.02 * Math.sin(5 * th - 0.5 * T) + st.goo * Math.sin(6 * T + y * 5 + th);
    x += x / rr * flow; z += z / rr * flow;
    const sXZ = 1 / Math.sqrt(st.sY), lean = (y / 2.1) ** 2;
    out.set(x * sXZ + st.lx * lean, y * st.sY, z * sXZ); return out;
  };

  /* ---------- toque ---------- */
  let pressed = false, start = null;
  const ndc = new THREE.Vector2();
  const local = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r] };
  renderer.domElement.addEventListener("pointerdown", e => {
    const [px, py, r] = local(e); pressed = true; start = [px, py]; window.__laxDragged = false;
    ndc.set(px / r.width * 2 - 1, -(py / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    const h = ray.intersectObject(body)[0];
    if (h) { pokes.push({ c: lax.worldToLocal(h.point.clone()), n: h.face.normal.clone().normalize(), a: 0, v: 0, t: 0.3 }); if (pokes.length > 4) pokes.shift() }
    st.tsY = 0.9; st.squint = 0.3;
    renderer.domElement.setPointerCapture(e.pointerId);
  });
  renderer.domElement.addEventListener("pointermove", e => {
    if (!pressed) return; const [px, py, r] = local(e);
    const dx = (px - start[0]) / r.width, dy = (py - start[1]) / r.height;
    if (Math.hypot(dx * r.width, dy * r.height) > 12) window.__laxDragged = true;
    st.tlx = Math.max(-0.6, Math.min(0.6, dx * 1.6));
    st.tsY = Math.max(0.72, Math.min(1.3, 0.9 - dy * 0.9));
  });
  const up = () => {
    if (!pressed) return; pressed = false;
    for (const k of pokes) k.t = 0;
    st.tsY = 1; st.tlx = 0; st.vY += 2.4; st.goo = 0.035; st.squint = 1;
    if (window.__laxDragged) express("joy", 900);
  };
  renderer.domElement.addEventListener("pointerup", up);
  renderer.domElement.addEventListener("pointercancel", up);
  addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect(); st.pointerT = st.t;
    st.tLookX = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 0.8)));
    st.tLookY = Math.max(-1, Math.min(1, -(e.clientY - r.top - r.height * 0.45) / (r.height * 0.8)));
  });

  /* ---------- vida própria, sem exagero: piscar e pequenos gestos ---------- */
  const g = window.gsap;
  if (g) {
    (function blink() { g.to(st, { blink: 0.08, duration: 0.07, yoyo: true, repeat: Math.random() < 0.2 ? 3 : 1, onComplete: () => g.delayedCall(2.5 + Math.random() * 4, blink) }) })();
    (function idle() {
      g.delayedCall(7 + Math.random() * 7, () => {
        if (!st.listening && target === EXPR[base] && st.t - st.pointerT > 4) {
          const r = Math.random();
          if (r < 0.5) { st.idleLookX = (Math.random() - 0.5) * 1.4; st.idleLookY = (Math.random() - 0.3) * 0.8; g.delayedCall(1.6, () => { st.idleLookX = st.idleLookY = 0 }) }
          else if (r < 0.7) express("happy", 1400);
          else if (r < 0.85) express("thinking", 1600);
          else { st.vY -= 1.2 }
        }
        idle();
      });
    })();
  }

  /* ---------- reações ---------- */
  const land = () => { st.vY -= 4; st.goo = 0.03 };
  const hop = (h, d = 0.22) => g.timeline().to(lax.position, { y: h, duration: d, ease: "power2.out" }).to(lax.position, { y: 0, duration: d, ease: "power2.in", onComplete: land });
  const api = {
    react(kind) {
      if (!g) { st.vY -= 3; return }
      g.killTweensOf(lax.position); g.killTweensOf(lax.rotation); lax.rotation.set(0, 0, 0); lax.position.set(0, 0, 0);
      if (kind === "happy") { express("happy", 1900); hop(0.3) }
      else if (kind === "celebrate") {
        express("joy", 1500); setTimeout(() => express("love", 1300), 1500); window.laxBurst && window.laxBurst(box);
        g.timeline({ onComplete: () => { lax.rotation.y = 0 } })
          .to(lax.position, { y: 0.8, duration: 0.3, ease: "power2.out" })
          .to(lax.rotation, { y: Math.PI * 2, duration: 0.6, ease: "power2.inOut" }, 0)
          .to(lax.position, { y: 0, duration: 0.28, ease: "power2.in", onComplete: land })
          .to(lax.position, { y: 0.2, duration: 0.15, ease: "power2.out" })
          .to(lax.position, { y: 0, duration: 0.15, ease: "power2.in", onComplete: land });
      } else if (kind === "worried") {
        express("worried", 2600);
        g.fromTo(lax.position, { x: -0.04 }, { x: 0.04, duration: 0.07, repeat: 7, yoyo: true, onComplete: () => { lax.position.x = 0 } });
      } else if (kind === "confused") {
        express("confused", 2200);
        g.timeline().to(lax.rotation, { z: 0.13, duration: 0.35, ease: "back.out(2)" }).to(lax.rotation, { z: 0, duration: 0.6, delay: 1.4, ease: "elastic.out(1,.4)" });
      } else if (kind === "surprised") { express("surprised", 1500); hop(0.18, 0.15) }
      else if (kind === "love") { express("love", 2400); st.vY -= 2 }
      else if (kind === "sad") { express("sad", 2800); st.vY -= 1.5 }
      else if (kind === "thinking") express("thinking", 2500);
      else if (kind === "hello") {
        express("happy", 2000);
        g.timeline().to(lax.rotation, { z: 0.12, duration: 0.18 }).to(lax.rotation, { z: -0.12, duration: 0.25 }).to(lax.rotation, { z: 0.08, duration: 0.2 }).to(lax.rotation, { z: 0, duration: 0.4, ease: "elastic.out(1,.4)" });
      } else if (kind === "proud") { express("proud", 2000); hop(0.15) }
    },
    express,
    listen(on) { st.listening = on; target = EXPR[on ? "listening" : base] },
    /* humor do mês: a expressão de descanso do Lax */
    setMood(m) { base = EXPR[m] ? m : "neutral"; if (!st.listening && !exprTimer) target = EXPR[base]; },
    setScene, setOutfit, press() {}, release() {}, look() {},
    setColor(hex) {   // cor escolhida: o brilho e o tom interno acompanham
      const c = new THREE.Color(hex), hsl = {}; c.getHSL(hsl);
      gel.color.copy(c); gel.emissive.setHSL(hsl.h, hsl.s, Math.max(0.05, hsl.l * 0.62));
      gel.sheenColor.setHSL(hsl.h, hsl.s * 0.7, Math.min(0.9, hsl.l + 0.45));
    }
  };

  /* ---------- laço de animação ---------- */
  const v = new THREE.Vector3(), clock = new THREE.Clock(), home = document.getElementById("home");
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() };
  new ResizeObserver(resize).observe(box); resize();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
    if (home.hidden) return;
    const breath = st.listening ? 0.014 * Math.sin(t * 5) : 0.008 * Math.sin(t * 1.8);
    const T = (pressed ? st.tsY : 1) + breath;
    st.t = t; st.goo *= 0.96;
    st.vY += (-95 * (st.sY - T) - 4.5 * st.vY) * dt; st.sY += st.vY * dt;
    const tl = pressed ? st.tlx : st.tlx + 0.025 * Math.sin(t * 0.7);
    st.vlx += (-80 * (st.lx - tl) - 4.5 * st.vlx) * dt; st.lx += st.vlx * dt;
    for (let i = pokes.length - 1; i >= 0; i--) {
      const k = pokes[i]; k.v += (-130 * (k.a - k.t) - 3.5 * k.v) * dt; k.a += k.v * dt;
      if (k.t === 0 && Math.abs(k.a) < 1e-3 && Math.abs(k.v) < 1e-2) pokes.splice(i, 1);
    }

    /* expressão: aproxima suavemente do alvo; a fala abre a boca */
    const k = Math.min(1, dt * 9);
    for (const p of ["w", "curve", "open", "round", "raise", "tilt", "eyeS", "cheek"]) cur[p] += (target[p] - cur[p]) * k;
    cur.asym += ((target.asym || 0) - cur.asym) * k;
    cur.lookX += ((target.lookX || 0) - cur.lookX) * k; cur.lookY += ((target.lookY || 0) - cur.lookY) * k;
    const talk = window.LaxVoice ? window.LaxVoice.mouth(t) : 0;
    buildMouth(cur.w + talk * 0.02, cur.curve * (1 - talk * 0.5), Math.min(1, cur.open + talk * 0.6), Math.min(1, cur.round + talk * 0.2), cur.asym * 0.3);
    const pointerActive = t - st.pointerT < 4;
    const lx = pointerActive ? st.tLookX : st.idleLookX, ly = pointerActive ? st.tLookY : st.idleLookY;
    st.lookX += (lx + cur.lookX - st.lookX) * 0.1; st.lookY += (ly + cur.lookY - st.lookY) * 0.1;
    if (st.listening && !g?.isTweening(lax.rotation)) lax.rotation.z = 0.02 * Math.sin(t * 3);

    for (let i = 0; i < pos.count; i++) { D(rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2], v); pos.setXYZ(i, v.x, v.y, v.z) }
    pos.needsUpdate = true; geo.computeVertexNormals();
    for (const a of anchors) { D(a.a.x, a.a.y, a.a.z, v); v.sub(a.a); a.o.position.copy(a.b).add(v) }
    for (const h of accGeo.concat(outGeo)) {
      const P = h.g.attributes.position, r = h.r;
      for (let i = 0; i < P.count; i++) { D(r[i * 3], r[i * 3 + 1], r[i * 3 + 2], v); P.setXYZ(i, v.x, v.y, v.z) }
      P.needsUpdate = true; h.g.computeVertexNormals();
    }

    const mode = st.squint < 0.5 ? "arc" : target.eyes;
    for (const e of eyes) {
      e.inner.position.set(st.lookX * 0.05, st.lookY * 0.04, 0);
      e.ball.visible = mode === "normal"; e.arc.visible = mode === "arc"; e.heart.visible = mode === "heart"; e.half.visible = mode === "half";
      e.ball.scale.set(cur.eyeS, cur.eyeS * st.blink, 1);
      if (mode === "heart") e.heart.scale.setScalar(1.2 + 0.12 * Math.sin(t * 10));
    }
    for (const b of brows) {
      b.o.position.y = cur.raise + (cur.asym * (b.side > 0 ? 1 : -0.3)) + st.lookY * 0.015;
      b.o.position.x = st.lookX * 0.03;
      b.o.rotation.z = cur.tilt * -b.side;
    }
    cheekM.opacity = 0.45 + 0.4 * cur.cheek;

    const lift = lax.position.y;
    shadow.scale.setScalar(Math.max(0.55, 1 / (1 + lift * 0.9)) / Math.sqrt(st.sY));
    renderer.render(scene, cam);
  });

  box.appendChild(renderer.domElement);
  box.classList.add("is3d");
  window.lax3d = api;
  try { const c = JSON.parse(localStorage.getItem("lax.profile") || "{}").color; if (c) api.setColor(c) } catch (e) {}
  window.dispatchEvent(new Event("lax3d-ready"));
}

try { init() } catch (e) { console.warn("Lax 3D indisponível, usando o SVG:", e) }
