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
  /* nitidez: até 2x (em tela 3x a diferença não aparece, mas o custo é mais que o dobro) */
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  /* sem sombra calculada a cada quadro: a do chão é uma imagem pronta (bem mais leve no celular) */
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.75, 7.3); cam.lookAt(0, 1.12, 0);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.6); key.position.set(-3, 5, 5); scene.add(key);
  key.target.position.set(0, 1.6, 0); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xc9fff0, 1.4); rim.position.set(2, 3, -4); scene.add(rim);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9ccf7, 0.6); scene.add(hemi);

  /* ---------- corpo: gota de goma que "senta" no chão ----------
     Embaixo: fundo quase reto com a borda arredondada (nada de saia).
     Em cima: o mesmo domo de sempre, então chapéus, terno e rosto continuam no lugar. */
  /* uma curva só, suave do chão ao topo (Catmull-Rom por pontos de controle) */
  const CP = [[0, 0], [0.55, 0], [0.92, 0.03], [1.14, 0.17], [1.21, 0.42], [1.18, 0.74], [1.07, 1.12], [0.88, 1.5], [0.6, 1.82], [0.3, 1.99], [0, 2.04]];
  const prof = [];
  for (let i = 0; i < CP.length - 1; i++) {
    const p0 = CP[Math.max(0, i - 1)], p1 = CP[i], p2 = CP[i + 1], p3 = CP[Math.min(CP.length - 1, i + 2)];
    for (let k = 0; k < 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t;
      prof.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))) }
  }
  prof.push([0, 2.04]); prof[0][0] = 0;
  prof[prof.length - 1][0] = 0;
  let geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 96, Math.PI, Math.PI * 2);
  geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); geo = mergeVertices(geo);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i, x + 0.05 * (y / 2) ** 2, y, z * 0.92);
  }
  const rest = pos.array.slice();
  geo.computeVertexNormals();
  /* normais refeitas a cada quadro direto nos arrays (bem mais leve que o computeVertexNormals do three,
     que cria vetores por triângulo): é isso que deixa a geleia mexendo sem pesar no celular */
  const fastNormals = g => {
    const I = g.index, N = g.attributes.normal; if (!I || !N) { g.computeVertexNormals(); return }
    const ix = I.array, p = g.attributes.position.array, n = N.array; n.fill(0);
    for (let f = 0; f < ix.length; f += 3) {
      const a = ix[f] * 3, b = ix[f + 1] * 3, c = ix[f + 2] * 3;
      const bx = p[b], by = p[b + 1], bz = p[b + 2];
      const cbx = p[c] - bx, cby = p[c + 1] - by, cbz = p[c + 2] - bz, abx = p[a] - bx, aby = p[a + 1] - by, abz = p[a + 2] - bz;
      const nx = cby * abz - cbz * aby, ny = cbz * abx - cbx * abz, nz = cbx * aby - cby * abx;
      n[a] += nx; n[a + 1] += ny; n[a + 2] += nz; n[b] += nx; n[b + 1] += ny; n[b + 2] += nz; n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
    }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l }
    N.needsUpdate = true;
  };
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.4);
  /* geleia de verdade: a luz atravessa (transmission), o fundo fica mais denso e a borda brilha */
  const gel = new THREE.MeshPhysicalMaterial({
    color: 0x3fd77a, roughness: 0.1, transmission: 0.82, thickness: 1.2, ior: 1.3,
    attenuationColor: new THREE.Color(0x13a24a), attenuationDistance: 2.6,
    clearcoat: 0.8, clearcoatRoughness: 0.08, specularIntensity: 0.9,
    sheen: 0.35, sheenColor: new THREE.Color(0xc9ffd9), sheenRoughness: 0.45,
    emissive: 0x0b7a32, emissiveIntensity: 0.22, envMapIntensity: 0.9 });
  /* os bracinhos usam a mesma geleia, mas sem a deformação do corpo */
  const gelArm = gel.clone(), gels = [gel, gelArm];
  /* A deformação da geleia (escorrer, respirar, esticar, apertar) é feita na placa de vídeo:
     é a mesma conta do D() logo abaixo, só que para os ~6 mil pontos de uma vez, sem ocupar o processador.
     As normais acompanham a deformação (esticar, inclinar e as covinhas do toque). */
  const GU = { uT: { value: 0 }, uSY: { value: 1 }, uLX: { value: 0 }, uGoo: { value: 0 }, uNP: { value: 0 },
    uPk: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uPn: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } };
  gel.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, GU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>
uniform float uT, uSY, uLX, uGoo; uniform int uNP; uniform vec4 uPk[4]; uniform vec3 uPn[4];`)
      .replace("#include <beginnormal_vertex>", `vec3 lxP = position, lxN = normal;
for (int i = 0; i < 4; i++) { if (i >= uNP) break;
  vec3 dd = position - uPk[i].xyz; float w = exp(-dot(dd, dd) / 0.35), a = uPk[i].w;
  lxP -= uPn[i] * a * w; vec3 gw = w * (-2.0 / 0.35) * dd;
  lxN += a * (gw - dot(gw, normal) * normal) * dot(uPn[i], normal); }
float lxTh = atan(lxP.z, lxP.x), lxR = length(lxP.xz); lxR = lxR > 0.0 ? lxR : 1.0;
float lxB = pow(max(0.0, 1.0 - lxP.y), 1.4);
float lxF = 0.009 * sin(1.4 * uT + lxP.y * 2.2 + 2.0 * lxTh) + 0.005 * sin(2.1 * uT - lxP.y * 4.0 + 3.0 * lxTh)
  + lxB * 0.006 * sin(3.0 * lxTh - 0.7 * uT) + uGoo * sin(6.0 * uT + lxP.y * 5.0 + lxTh);
lxP.xz += lxP.xz / lxR * lxF;
float lxS = 1.0 / sqrt(uSY), lxK = uLX * 2.0 * lxP.y / 4.41;
lxN = normalize(vec3(lxN.x / lxS, (lxN.y - lxK * lxN.x / lxS) / uSY, lxN.z / lxS));
lxP = vec3(lxP.x * lxS + uLX * (lxP.y / 2.1) * (lxP.y / 2.1), lxP.y * uSY, lxP.z * lxS);
vec3 objectNormal = lxN;
#ifdef USE_TANGENT
  vec3 objectTangent = vec3( tangent.xyz );
#endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = lxP;");
  };
  gel.customProgramCacheKey = () => "lax-gel-gpu";
  const lax = new THREE.Group(); scene.add(lax);
  const body = new THREE.Mesh(geo, gel); lax.add(body);

  /* sombra suave no chão */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sx = sc.getContext("2d"), grd = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(20,16,30,.5)"); grd.addColorStop(1, "rgba(20,16,30,0)");
  sx.fillStyle = grd; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

  const sphB = new THREE.SphereGeometry(1, 16, 12);
  /* ---------- a moeda que boia dentro do Lax ----------
     Dourada, com o cifrão em relevo. Gira devagar; brilha quando o mês vai bem e fica opaca quando aperta. */
  const coinTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g0 = x.createRadialGradient(100, 90, 10, 128, 128, 128); g0.addColorStop(0, "#fff3b8"); g0.addColorStop(.55, "#f5c542"); g0.addColorStop(1, "#c98d16");
    x.fillStyle = g0; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill();
    x.strokeStyle = "rgba(140,90,10,.55)"; x.lineWidth = 7; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke();
    x.font = "800 150px Manrope, 'Baloo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "rgba(255,250,220,.9)"; x.fillText("$", 132, 140); x.fillStyle = "#b07a10"; x.fillText("$", 128, 134);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const coinM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: coinTex, emissiveMap: coinTex, metalness: 0.6, roughness: 0.28, emissive: 0xffd27a, emissiveIntensity: 0.4, envMapIntensity: 1.2,
    transparent: true, opacity: 0.58, depthTest: false });
  const rimM = new THREE.MeshStandardMaterial({ color: 0xe0a92a, metalness: 0.95, roughness: 0.3, emissive: 0x7a5200, emissiveIntensity: 0.15, transparent: true, opacity: 0.58, depthTest: false });
  /* desenhada por cima da geleia (meio transparente): assim a moeda fica dourada de verdade, em qualquer cor do Lax */
  const makeCoin = (R, fm, rm) => {
    const c = new THREE.Group(), Hc = R * 0.25; c.renderOrder = 5;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Hc, 40, 1, true), rm); rim.rotation.x = Math.PI / 2; rim.renderOrder = 5; c.add(rim);
    for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(R, 40), fm); f.position.z = sd * Hc / 2; if (sd < 0) f.rotation.y = Math.PI; f.renderOrder = 6; c.add(f) }
    return c;
  };
  const coin = makeCoin(0.28, coinM, rimM); lax.add(coin);

  /* ---------- cofrinho: moedinhas no fundo = o que sobrou no mês (0 a 10) ----------
     Quando entra dinheiro, uma moeda cai pela cabeça e assenta no fundo; quando aperta, ela se desfaz. */
  const PILE = [[-0.45, 0.17, 0.35], [0.42, 0.17, 0.3], [-0.05, 0.15, 0.12], [0.62, 0.2, -0.05], [-0.64, 0.21, 0.0],
    [0.22, 0.3, 0.42], [-0.3, 0.33, 0.18], [0.46, 0.37, 0.12], [-0.12, 0.44, -0.12], [0.12, 0.25, -0.28]];
  const pile = PILE.map(([x, y, z], i) => {
    const fm = coinM.clone(), rm = rimM.clone(), g0 = makeCoin(0.15, fm, rm);
    g0.rotation.set(-Math.PI / 2 + 0.35 * Math.sin(i * 2.3), 0, i * 1.1); g0.visible = false; lax.add(g0);
    return { g: g0, fm, rm, rest: new THREE.Vector3(x, y, z), on: 0, tgt: 0, fall: 1, depth: 0.55 + 0.45 * (z + 0.3) / 0.75 };
  });
  let coinN = 0;
  const setCoins = (n, anim = true) => {
    n = Math.max(0, Math.min(PILE.length, n | 0)); let k = 0;
    pile.forEach((c, i) => { const want = i < n ? 1 : 0;
      if (want && !c.tgt) { c.fall = anim ? -0.18 * k++ : 1; c.on = anim ? 0 : 1 } c.tgt = want; if (!anim && !want) c.on = 0 });
    coinN = n;
  };
  const bounce = x => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375 };

  /* ---------- o lápis de assessor, espetado do lado da cabeça (a ponta fica dentro da geleia) ---------- */
  const pencil = new THREE.Group(); lax.add(pencil);
  { const pm = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const add = (geo, mat, y, flip) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; if (flip) o.rotation.x = Math.PI; pencil.add(o); return o };
    add(new THREE.ConeGeometry(0.02, 0.055, 12), pm(0x2b2b30, 0.4), -0.237, true);          // grafite
    add(new THREE.ConeGeometry(0.058, 0.15, 6), pm(0xe9c89a, 0.8), -0.135, true);            // madeira
    add(new THREE.CylinderGeometry(0.058, 0.058, 0.5, 6), pm(0xf5b301, 0.45), 0.19);          // corpo amarelo
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.075, 18), pm(0xc9ccd2, 0.25, 0.9), 0.475);   // ponteira de metal
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 18), pm(0xff8aa0, 0.85), 0.545);       // borracha
    add(new THREE.SphereGeometry(0.055, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), pm(0xff8aa0, 0.85), 0.58); }
  const PEN = { p: new THREE.Vector3(0.8, 1.42, 0.05), rz: -0.5, rx: -0.25 };
  const penSt = { wig: 0 };

  /* ---------- a moeda principal ---------- */
  const COIN0 = new THREE.Vector3(0.03, 0.5, 0.72);
  coin.position.copy(COIN0);
  const coinSt = { spin: 0, shine: 1, tShine: 1 };

  /* bolhinhas de ar presas na geleia (sobem devagar e voltam) */
  const bubM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1, envMapIntensity: 1.5 });
  const bubbles = [[-0.5, 0.45, 0.62, 0.05], [0.55, 0.85, 0.55, 0.035], [-0.32, 1.45, 0.5, 0.03], [0.62, 0.32, 0.6, 0.028], [-0.7, 0.9, 0.4, 0.024]].map(([x, y, z, r], i) => {
    const m = new THREE.Mesh(sphB, bubM); m.scale.setScalar(r); lax.add(m); return { m, p: new THREE.Vector3(x, y, z), ph: i * 1.7 } });

  /* ---------- bracinhos de geleia ----------
     Presos nas laterais; acenam, comemoram e se encolhem. Acompanham o corpo quando ele estica. */
  const arms = [];
  { const ag = new THREE.CapsuleGeometry(0.14, 0.26, 6, 14); ag.translate(0, -0.24, 0);
    for (const side of [-1, 1]) {
      const pv = new THREE.Object3D(); pv.position.set(side * 1.05 + 0.03, 0.72, 0.08); lax.add(pv);
      const m = new THREE.Mesh(ag, gelArm); pv.add(m);
      arms.push({ pv, m, side, a: 0.95, v: 0, t: 0.95, wave: 0, a0: pv.position.clone() });
    } }
  const armTo = (side, ang, ms) => { for (const A of arms) if (side === 0 || A.side === side) { A.t = ang; clearTimeout(A.tm); if (ms) A.tm = setTimeout(() => { A.t = 0.95; A.wave = 0 }, ms) } };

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
  /* boca e língua: malhas de tamanho fixo, só os vértices mudam (antes criava geometria nova a cada quadro
     enquanto o Lax falava, o que gerava lixo e engasgos no celular) */
  const NM = 20, TI0 = Math.round(NM * 0.22), TI1 = NM - TI0, NT = TI1 - TI0 + 1;
  const strip = cols => { const ix = []; for (let i = 0; i < cols - 1; i++) { const t = i, b = cols + i; ix.push(t, b, t + 1, t + 1, b, b + 1) } return ix };
  const fixedGeo = cols => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cols * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(strip(cols)); return g };
  const mouth = mesh(fixedGeo(NM + 1), mouthM, ma);
  const tongue = mesh(fixedGeo(NT), tongueM, ma, null, [0, 0, 0.003]);
  mouth.frustumCulled = tongue.frustumCulled = false;
  let lastKey = "";
  function buildMouth(w, curve, open, round, asym) {
    const key = [w * 400, curve * 100, open * 100, round * 100, asym * 200].map(Math.round).join();
    if (key === lastKey) return; lastKey = key;
    const N = NM, top = [], bot = [];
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
    { const P = mouth.geometry.attributes.position, a = P.array;
      for (let i = 0; i <= N; i++) { a[i * 3] = top[i][0]; a[i * 3 + 1] = top[i][1]; a[i * 3 + 2] = 0;
        const j = (N + 1 + i) * 3; a[j] = bot[i][0]; a[j + 1] = bot[i][1]; a[j + 2] = 0 }
      P.needsUpdate = true }
    tongue.visible = open > 0.3;
    if (tongue.visible) {
      const P = tongue.geometry.attributes.position, a = P.array, hump = 0.045 * open;
      for (let k = 0; k < NT; k++) { const i = TI0 + k, u = (i - N / 2) / (N / 2 - TI0), x = bot[i][0], y = bot[i][1] + 0.004;
        a[k * 3] = x; a[k * 3 + 1] = y + hump * (1 - u * u); a[k * 3 + 2] = 0;
        const j = (NT + k) * 3; a[j] = x; a[j + 1] = y; a[j + 2] = 0 }
      P.needsUpdate = true;
    }
  }

  /* ---------- acessórios dos cenários ----------
     Os chapéus são feitos a partir do formato real da cabeça: a copa começa exatamente
     onde a cabeça tem o raio da copa, e a aba desce menos que a cabeça, então nada atravessa.
     Cada vértice do chapéu passa pela mesma deformação do corpo (D), então ele acompanha
     o Lax quando ele respira, pula ou é apertado. */
  const domeY = r => { for (let i = prof.length - 1; i > 0; i--) { const [r1, y1] = prof[i], [r0, y0] = prof[i - 1]; if (y0 < 0.7) break; if (r0 >= r && r1 <= r) return y1 + (y0 - y1) * (r - r1) / ((r0 - r1) || 1) } return 0.8 };
  const apexX = 0.05 * (2.04 / 2) ** 2;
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
      g.userData = { rc, y0: y0 + 0.06 }; return g;
    },
    cofre() {   // cartola preta com fita dourada fina
      const rc = 0.6, y0 = domeY(rc) + 0.02, g = new THREE.Group(), blk = std(0x17171c, 0.42);
      g.add(new THREE.Mesh(lathe([[0, y0 + 0.62], [rc + 0.02, y0 + 0.62], [rc + 0.035, y0 + 0.6], [rc + 0.0, y0 + 0.25], [rc + 0.02, y0]]), blk));
      g.add(new THREE.Mesh(lathe([[rc + 0.02, y0 + 0.004], [rc + 0.18, y0 + 0.004], [rc + 0.27, y0 + 0.03], [rc + 0.3, y0 + 0.07], [rc + 0.31, y0 + 0.05],
        [rc + 0.27, y0 + 0.008], [rc + 0.18, y0 - 0.018], [rc + 0.02, y0 - 0.018]]), blk));
      g.add(new THREE.Mesh(lathe([[rc + 0.022, y0 + 0.02], [rc + 0.026, y0 + 0.06], [rc + 0.02, y0 + 0.1]]), std(0xd9a93c, 0.3, 0.85)));
      g.userData = { rc, y0: y0 + 0.06 }; return g;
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
    const pts = []; for (let i = 0; i <= 28; i++) { const y = 0.12 + (0.80 - 0.12) * i / 28; pts.push(new THREE.Vector2(bodyR(y) + 0.028, y)) }
    const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x + 0.05 * (y / 2) ** 2, y, z * 0.92) }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.78, side: THREE.DoubleSide }));
    return m;
  }
  let outfit = null, outGeo = [];
  function setOutfit(name) {
    if (outfit) { lax.remove(outfit); outfit.geometry.dispose(); outfit = null; outGeo = [] }
    coin.visible = name !== "suit";   // de terno, as moedas vão pro bolso
    for (const c of pile) c.g.userData.hide = name === "suit";
    if (name === "suit") { outfit = makeSuit(); lax.add(outfit); outGeo = [{ g: outfit.geometry, r: outfit.geometry.attributes.position.array.slice() }] }
  }
  let acc = null, accGeo = [];
  function setScene(name) {
    if (acc) { lax.remove(acc); acc.traverse(o => o.geometry && o.geometry.dispose()); acc = null; accGeo = [] }
    if (ACC[name]) {
      acc = ACC[name](); lax.add(acc);
      acc.traverse(o => { if (o.geometry) accGeo.push({ g: o.geometry, r: o.geometry.attributes.position.array.slice() }) });
    }
    /* com chapéu, o lápis vai preso na fita, do lado direito */
    const H = acc && acc.userData.rc;
    if (H) { const th = 0.55, r = H + 0.03; PEN.p.set(apexX + r * Math.cos(th), acc.userData.y0, r * Math.sin(th) * 0.92); PEN.rz = -0.32; PEN.rx = -0.15 }
    else { PEN.p.set(0.8, 1.42, 0.05); PEN.rz = -0.5; PEN.rx = -0.25 }
    const L = LIGHT[name] || LIGHT.padrao;
    hemi.color.setHex(L[0]); hemi.groundColor.setHex(L[1]); hemi.intensity = L[2]; key.color.setHex(L[3]); key.intensity = L[5];
    shadow.material.opacity = L[4];
  }

  /* ---------- estado ---------- */
  const st = { t: 0, goo: 0, sY: 1, vY: 0, lx: 0, vlx: 0, tlx: 0, tsY: 1, blink: 1, squint: 1,
    lookX: 0, lookY: 0, tLookX: 0, tLookY: 0, idleLookX: 0, idleLookY: 0, listening: false, pointerT: -99 };
  const cur = { ...EXPR.neutral, asym: 0, lookX: 0, lookY: 0 }; let target = EXPR.neutral, exprTimer = null, base = "neutral";
  let activeT = 0; const wake = () => { activeT = performance.now() };
  const express = (name, ms) => { wake();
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
               + base * 0.006 * Math.sin(3 * th - 0.7 * T) + st.goo * Math.sin(6 * T + y * 5 + th);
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
    const r = box.getBoundingClientRect(); st.pointerT = st.t; wake();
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
      if (kind === "happy") { express("happy", 1900); hop(0.3); armTo(0, 1.7, 700); penSt.wig = 0.8 }
      else if (kind === "celebrate") {
        express("joy", 1500); setTimeout(() => express("love", 1300), 1500); window.laxBurst && window.laxBurst(box);
        armTo(0, 2.6, 1700); coinSt.spin = Math.PI * 4;
        g.timeline({ onComplete: () => { lax.rotation.y = 0 } })
          .to(lax.position, { y: 0.8, duration: 0.3, ease: "power2.out" })
          .to(lax.rotation, { y: Math.PI * 2, duration: 0.6, ease: "power2.inOut" }, 0)
          .to(lax.position, { y: 0, duration: 0.28, ease: "power2.in", onComplete: land })
          .to(lax.position, { y: 0.2, duration: 0.15, ease: "power2.out" })
          .to(lax.position, { y: 0, duration: 0.15, ease: "power2.in", onComplete: land });
      } else if (kind === "worried") {
        express("worried", 2600); armTo(0, 0.35, 2400);
        g.fromTo(lax.position, { x: -0.04 }, { x: 0.04, duration: 0.07, repeat: 7, yoyo: true, onComplete: () => { lax.position.x = 0 } });
      } else if (kind === "confused") {
        express("confused", 2200);
        g.timeline().to(lax.rotation, { z: 0.13, duration: 0.35, ease: "back.out(2)" }).to(lax.rotation, { z: 0, duration: 0.6, delay: 1.4, ease: "elastic.out(1,.4)" });
      } else if (kind === "surprised") { express("surprised", 1500); hop(0.18, 0.15); armTo(0, 1.9, 900) }
      else if (kind === "love") { express("love", 2400); st.vY -= 2 }
      else if (kind === "sad") { express("sad", 2800); st.vY -= 1.5; armTo(0, 0.4, 2600) }
      else if (kind === "thinking") { express("thinking", 2500); armTo(1, 2.3, 2300) }
      else if (kind === "hello") {
        express("happy", 2000); armTo(1, 2.5, 1800); arms[1].wave = 1;
        g.timeline().to(lax.rotation, { z: 0.12, duration: 0.18 }).to(lax.rotation, { z: -0.12, duration: 0.25 }).to(lax.rotation, { z: 0.08, duration: 0.2 }).to(lax.rotation, { z: 0, duration: 0.4, ease: "elastic.out(1,.4)" });
      } else if (kind === "proud") { express("proud", 2000); hop(0.15); armTo(0, 1.5, 1500); coinSt.spin = Math.PI * 2; penSt.wig = 0.8 }
    },
    express,
    listen(on) { st.listening = on; target = EXPR[on ? "listening" : base]; armTo(-1, on ? 1.35 : 0.95) },
    /* humor do mês: a expressão de descanso do Lax */
    setMood(m) { base = EXPR[m] ? m : "neutral"; if (!st.listening && !exprTimer) target = EXPR[base];
      coinSt.tShine = /radiant|happy|proud|joy|love/.test(base) ? 1.6 : /tense|worried|sad/.test(base) ? 0.25 : 1 },
    setScene, setOutfit, press() {}, release() {}, look() {},
    /* pose fixa dos bracinhos (para gerar imagens): ângulo em radianos, 0.95 = descansando */
    setCoins, get coins() { return coinN }, write() { penSt.wig = 0.8 },
    pose(left, right) { for (const A of arms) { const v = A.side < 0 ? left : right; if (v != null) { A.a = A.t = v; A.v = 0; clearTimeout(A.tm) } } },
    setColor(hex) {   // cor escolhida: o brilho e o tom interno acompanham
      const c = new THREE.Color(hex), hsl = {}; c.getHSL(hsl);
      for (const m of gels) {
        m.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.05), Math.min(0.62, hsl.l * 1.15 + 0.06));
        m.emissive.setHSL(hsl.h, hsl.s, Math.max(0.05, hsl.l * 0.5));
        m.attenuationColor.setHSL(hsl.h, hsl.s, Math.max(0.15, hsl.l * 0.9));
        m.sheenColor.setHSL(hsl.h, hsl.s * 0.7, Math.min(0.9, hsl.l + 0.45));
      }
    }
  };

  /* ---------- laço de animação ---------- */
  const v = new THREE.Vector3(), clock = new THREE.Clock(), home = document.getElementById("home");
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() };
  new ResizeObserver(resize).observe(box); resize();
  /* celular fraco: mede a fluidez nos primeiros segundos e vai aliviando; se ainda travar, desliga o 3D
     e o Lax em desenho (SVG) assume. Alívios: menos pixels; depois geleia sem o efeito de vidro. O que este aparelho precisou fica guardado
     (por 14 dias), para o app já abrir leve e não ter de reconfigurar a placa de vídeo no meio do uso. */
  const lite1 = () => { renderer.setPixelRatio(1); window.dispatchEvent(new Event("lax3d-lite")) };
  const lite2 = () => { for (const m of gels) { m.transmission = 0; m.transparent = true; m.opacity = 0.9; m.needsUpdate = true } };
  const keepStage = n => { try { localStorage.setItem("lax.perfStage", JSON.stringify({ n, at: Date.now() })) } catch (e) {} };
  let stage0 = 0;
  try { const k = JSON.parse(localStorage.getItem("lax.perfStage") || "null"); if (k && Date.now() - k.at < 14 * 864e5) stage0 = k.n } catch (e) {}
  /* aparelho claramente fraco (poucos núcleos ou pouca memória): já começa com menos pixels, sem esperar travar */
  const nv = navigator, weak = (nv.hardwareConcurrency && nv.hardwareConcurrency <= 4) || (nv.deviceMemory && nv.deviceMemory <= 3);
  if (weak && stage0 < 1) stage0 = 1;
  if (localStorage.getItem("lax.keep3d")) stage0 = 0;
  if (stage0 >= 1) lite1(); if (stage0 >= 2) lite2();
  const perf = {
    n: 0, acc: 0, last: 0, bad: 0, stage: localStorage.getItem("lax.keep3d") ? 9 : stage0,
    /* Só desiste do 3D depois de aliviar tudo e ainda ver o Lax travando por uns 8 segundos seguidos.
       Um engasgo isolado (abrir a página, carregar a voz, trocar de app) não conta. */
    tick(t, quiet) {
      const now = performance.now(), d = now - this.last; this.last = now;
      if (this.stage > 2 || t < 4 || !d || d > 700 || document.hidden) { if (d > 700) this.n = this.acc = 0; return }
      this.n++; this.acc += quiet ? d / 2 : d; if (this.acc < 2000) return;   // parado a 30 quadros de propósito: conta como 60
      const fps = this.n * 1000 / this.acc; this.n = this.acc = 0;
      if (fps >= 30) { this.bad = 0; if (this.stage === 0 || fps >= 40) this.stage = 9; return }
      if (this.stage === 0) { lite1(); resize(); this.stage = 1; keepStage(1); return }
      if (this.stage === 1) { lite2(); this.stage = 2; keepStage(2); return }
      if (fps < 15) { if (++this.bad >= 4) giveUp() } else { this.bad = 0; if (fps >= 22) this.stage = 9 }
    }
  };
  const giveUp = () => {
    renderer.setAnimationLoop(null); renderer.domElement.remove(); renderer.dispose();
    box.classList.remove("is3d"); delete window.lax3d;
    try { localStorage.setItem("lax.lite2", String(Date.now())) } catch (e) {}
    console.info("Lax 3D lento neste aparelho; usando o desenho.");
    window.dispatchEvent(new Event("lax3d-off"));
  };
  /* Quieto (sem toque, fala, pulo nem animação), o Lax desenha 30 quadros por segundo em vez de 60:
     metade do trabalho, menos calor e bateria, e sobra fôlego para o resto do app. */
  let lastR = 0, lastF = 0, visT = 0, talking = 0;
  document.addEventListener("visibilitychange", () => { visT = performance.now() });
  const busy = now => pressed || pokes.length || st.listening || talking > 0.002 || now - activeT < 2500 ||
    Math.abs(st.vY) > 0.05 || coinSt.spin > 0.01 || penSt.wig > 0 || (g && (g.isTweening(lax.position) || g.isTweening(lax.rotation))) ||
    pile.some(c => (c.tgt && c.fall < 1) || (!c.tgt && c.on > 0.01)) || arms.some(A => Math.abs(A.a - A.t) > 0.02 || A.wave);
  const loop = () => {
    const now = performance.now(), gap = now - lastF; lastF = now;
    /* registro de travadas (diagnóstico): um quadro que demorou demais, com a tela à vista */
    if (gap > 150 && gap < 8000 && now - visT > 1500 && !home.hidden && window.laxJank) window.laxJank(gap);
    if (home.hidden) { perf.last = 0; return }
    const quiet = !busy(now);
    /* parado: 30 quadros por segundo; mexendo: no máximo 60 (telas de 90/120 Hz desenhariam o dobro à toa) */
    if (now - lastR < (quiet ? 30 : 14)) return;
    lastR = now;
    const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
    perf.tick(t, quiet);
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
    const talk = window.LaxVoice ? window.LaxVoice.mouth(t) : 0; talking = talk;
    buildMouth(cur.w + talk * 0.02, cur.curve * (1 - talk * 0.5), Math.min(1, cur.open + talk * 0.6), Math.min(1, cur.round + talk * 0.2), cur.asym * 0.3);
    const pointerActive = t - st.pointerT < 4;
    const lx = pointerActive ? st.tLookX : st.idleLookX, ly = pointerActive ? st.tLookY : st.idleLookY;
    st.lookX += (lx + cur.lookX - st.lookX) * 0.1; st.lookY += (ly + cur.lookY - st.lookY) * 0.1;
    if (st.listening && !g?.isTweening(lax.rotation)) lax.rotation.z = 0.02 * Math.sin(t * 3);

    /* corpo: só passa o estado para a placa de vídeo */
    GU.uT.value = st.t; GU.uSY.value = st.sY; GU.uLX.value = st.lx; GU.uGoo.value = st.goo > 1e-4 ? st.goo : 0;
    GU.uNP.value = Math.min(4, pokes.length);
    for (let i = 0; i < GU.uNP.value; i++) { const k = pokes[i]; GU.uPk.value[i].set(k.c.x, k.c.y, k.c.z, k.a); GU.uPn.value[i].copy(k.n) }
    for (const a of anchors) { D(a.a.x, a.a.y, a.a.z, v); v.sub(a.a); a.o.position.copy(a.b).add(v) }
    for (const h of accGeo.concat(outGeo)) {
      const P = h.g.attributes.position, r = h.r;
      const pa = P.array; for (let i = 0; i < pa.length; i += 3) { D(r[i], r[i + 1], r[i + 2], v); pa[i] = v.x; pa[i + 1] = v.y; pa[i + 2] = v.z }
      P.needsUpdate = true; fastNormals(h.g);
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

    /* moeda: boia, gira devagar e segue o corpo quando ele estica ou é apertado */
    coinSt.shine += (coinSt.tShine - coinSt.shine) * dt * 2;
    const sp = coinSt.spin > 0 ? Math.min(coinSt.spin, dt * 14) : 0; coinSt.spin -= sp;
    coinSt.ang = sp ? (coinSt.ang || 0) + sp : (coinSt.ang || 0) % (Math.PI * 2);
    coin.rotation.y = coinSt.ang + 0.45 * Math.sin(t * 0.7);
    coin.rotation.x = 0.12 * Math.sin(t * 0.9 + 1);
    D(COIN0.x, COIN0.y + 0.025 * Math.sin(t * 1.3), COIN0.z, v); coin.position.copy(v);
    coinM.emissiveIntensity = 0.12 + 0.42 * coinSt.shine; coinM.roughness = 0.5 - 0.15 * Math.min(1.4, coinSt.shine);
    coinM.color.setScalar(0.6 + 0.3 * Math.min(1.5, coinSt.shine)); rimM.emissiveIntensity = 0.1 + 0.3 * coinSt.shine;
    coinM.opacity = rimM.opacity = 0.42 + 0.16 * Math.min(1.5, coinSt.shine);   // mês apertado: a moeda some um pouco na geleia
    /* moedinhas do cofrinho */
    for (const c of pile) {
      if (c.tgt) { c.fall = Math.min(1, c.fall + dt / 0.9); c.on = Math.min(1, c.on + dt * 3) } else c.on = Math.max(0, c.on - dt * 2);
      const show = c.on > 0.01 && c.fall >= 0 && !c.g.userData.hide; c.g.visible = show; if (!show) continue;
      const f = c.tgt ? bounce(c.fall) : 1, y = c.tgt ? 1.75 + (c.rest.y - 1.75) * f : c.rest.y - (1 - c.on) * 0.15;
      D(c.rest.x, y, c.rest.z, v); c.g.position.copy(v);
      c.g.scale.setScalar(c.tgt ? 1 : 0.6 + 0.4 * c.on);
      const op = (0.3 + 0.28 * Math.min(1.4, coinSt.shine)) * c.depth * c.on; c.fm.opacity = c.rm.opacity = op;
      c.fm.emissiveIntensity = coinM.emissiveIntensity * 0.8;
    }
    /* lápis: acompanha a geleia; batuca quando o Lax anota */
    penSt.wig = Math.max(0, penSt.wig - dt);
    D(PEN.p.x, PEN.p.y, PEN.p.z, v); pencil.position.copy(v);
    pencil.rotation.set(PEN.rx + (penSt.wig ? 0.18 * Math.sin(t * 34) * penSt.wig : 0), 0, PEN.rz + 0.03 * Math.sin(t * 1.3));
    for (const B of bubbles) { D(B.p.x, B.p.y + 0.04 * Math.sin(t * 0.6 + B.ph), B.p.z, v); B.m.position.copy(v) }
    /* bracinhos: mola até o ângulo pedido + balanço leve + tchauzinho */
    for (const A of arms) {
      A.v += (-60 * (A.a - A.t) - 7 * A.v) * dt; A.a += A.v * dt;
      const sway = 0.06 * Math.sin(t * 1.8 + A.side) + (A.wave ? 0.35 * Math.sin(t * 12) : 0);
      A.pv.rotation.z = A.side * (A.a + sway); A.pv.rotation.y = -A.side * 0.25;
      D(A.a0.x, A.a0.y, A.a0.z, v); A.pv.position.copy(v);
      A.m.scale.set(1, 1 / Math.sqrt(st.sY), 1);
    }

    const lift = lax.position.y;
    shadow.scale.setScalar(Math.max(0.55, 1 / (1 + lift * 0.9)) / Math.sqrt(st.sY));
    renderer.render(scene, cam);
  };

  /* prepara os gráficos sem travar a tela (o celular faz isso aos poucos) e só então troca o desenho pelo 3D */
  const go3d = () => {
    renderer.setAnimationLoop(loop);
    box.appendChild(renderer.domElement);
    box.classList.add("is3d");
    window.lax3d = api;
    try { const c = JSON.parse(localStorage.getItem("lax.profile") || "{}").color; if (c) api.setColor(c) } catch (e) {}
    window.dispatchEvent(new Event("lax3d-ready"));
  };
  if (renderer.compileAsync) renderer.compileAsync(scene, cam).then(go3d, go3d); else go3d();
}

/* se o 3D já travou aqui, fica no desenho por 7 dias (ou sempre, se a pessoa escolheu) e depois tenta de novo (o app ou o celular podem ter melhorado) */
/* "lax.lite" antigo era sensível demais: quem caiu nele volta para o 3D */
try { localStorage.removeItem("lax.lite") } catch (e) {}
const lite = +localStorage.getItem("lax.lite2") || 0, off = localStorage.getItem("lax.no3d");
if (off || (Date.now() - lite < 7 * 864e5 && !localStorage.getItem("lax.keep3d"))) console.info("Lax em desenho neste aparelho (3D lento).");
else try { init() } catch (e) { console.warn("Lax 3D indisponível, usando o SVG:", e) }
