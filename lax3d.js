/* Laxassessor: o Lax em 3D (Three.js), com física de geleia.
   Apertar afunda onde o dedo toca; soltar faz ele balançar; arrastar estica e inclina.
   Se der certo, define window.lax3d com a mesma API do LaxSVG e esconde o SVG. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

function init() {
  const box = document.getElementById("laxBox");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  if (!renderer.getContext()) throw new Error("sem WebGL");
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.65, 6.9); cam.lookAt(0, 1.05, 0);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.6); key.position.set(-3, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9fff0, 1.4); rim.position.set(2, 3, -4); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9ccf7, 0.6));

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
  const body = new THREE.Mesh(geo, gel); lax.add(body);

  /* sombra suave no chão */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sx = sc.getContext("2d"), grd = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(39,29,58,.45)"); grd.addColorStop(1, "rgba(39,29,58,0)");
  sx.fillStyle = grd; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

  /* ---------- rosto, colado na superfície ---------- */
  body.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const surf = (x, y) => {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));
    const h = ray.intersectObject(body)[0];
    return h ? { p: h.point.clone(), n: h.face.normal.clone().normalize() } : { p: new THREE.Vector3(x, y, 1), n: new THREE.Vector3(0, 0, 1) };
  };
  const parts = [], Z = new THREE.Vector3(0, 0, 1), sph = new THREE.SphereGeometry(1, 32, 16);
  const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x120c22, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.25 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekM = new THREE.MeshBasicMaterial({ color: 0xff7b98, transparent: true, opacity: 0.9 });
  const decal = (anchor, at, n, s, m, kind) => {
    const o = new THREE.Mesh(sph, m); o.scale.set(...s); o.position.copy(at);
    o.quaternion.setFromUnitVectors(Z, n); lax.add(o);
    parts.push({ o, a: anchor.clone(), b: at.clone(), s: s.slice(), kind }); return o;
  };
  for (const side of [-1, 1]) {
    const e = surf(0.40 * side + 0.03, 1.28);
    decal(e.p, e.p, e.n, [0.15, 0.21, 0.07], eyeM, "eye");
    decal(e.p, e.p.clone().addScaledVector(e.n, 0.06).add(new THREE.Vector3(0.05, 0.08, 0)), e.n, [0.065, 0.065, 0.02], whiteM, "eye");
    decal(e.p, e.p.clone().addScaledVector(e.n, 0.06).add(new THREE.Vector3(-0.05, -0.08, 0)), e.n, [0.03, 0.03, 0.01], whiteM, "eye");
    const c = surf(0.72 * side + 0.02, 0.98);
    decal(c.p, c.p.clone().addScaledVector(c.n, 0.006), c.n, [0.17, 0.10, 0.02], cheekM, "cheek");
  }
  const mouthM = new THREE.MeshBasicMaterial({ color: 0x1a1230 });
  const mouths = {}, mc = surf(0.02, 0.99);
  const mkMouth = (name, f, r) => {
    const pts = [];
    for (let k = 0; k <= 10; k++) { const x = -0.17 + 0.34 * k / 10, s = surf(x + 0.02, f(x)); pts.push(s.p.addScaledVector(s.n, 0.012)) }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false), mouthM);
    m.visible = name === "smile"; lax.add(m); mouths[name] = m;
    parts.push({ o: m, a: mc.p.clone(), b: new THREE.Vector3(), s: null, kind: "mouth" });
  };
  const bow = x => 1 - (x / 0.17) ** 2;
  mkMouth("smile", x => 1.03 - 0.08 * bow(x), 0.028);
  mkMouth("big", x => 1.05 - 0.13 * bow(x), 0.034);
  mkMouth("frown", x => 0.95 + 0.06 * bow(x), 0.028);
  mkMouth("flat", () => 0.99, 0.026);
  let mouthTimer = null;
  const setMouth = (name, back) => {
    for (const k in mouths) mouths[k].visible = k === name;
    clearTimeout(mouthTimer); if (back) mouthTimer = setTimeout(() => setMouth("smile"), back);
  };

  /* ---------- física de geleia ---------- */
  const st = { t: 0, goo: 0, sY: 1, vY: 0, lx: 0, vlx: 0, tlx: 0, tsY: 1, blink: 1, squint: 1, eyeX: 1, lookX: 0, lookY: 0, tLookX: 0, tLookY: 0, listening: false };
  const pokes = [];
  const D = (x, y, z, out) => {
    for (const k of pokes) {
      const dx = x - k.c.x, dy = y - k.c.y, dz = z - k.c.z, w = Math.exp(-(dx * dx + dy * dy + dz * dz) / 0.35);
      x -= k.n.x * k.a * w; y -= k.n.y * k.a * w; z -= k.n.z * k.a * w;
    }
    /* superfície que escorre devagar: ondas que sobem e lóbulos que giram na base */
    const th = Math.atan2(z, x), rr = Math.hypot(x, z) || 1, T = st.t, base = Math.max(0, 1 - y / 1.0) ** 1.4;
    const flow = 0.022 * Math.sin(1.7 * T + y * 2.2 + 2 * th) + 0.014 * Math.sin(2.6 * T - y * 4 + 3 * th)
               + base * 0.05 * Math.sin(5 * th - 0.7 * T) + st.goo * Math.sin(6 * T + y * 5 + th);
    x += x / rr * flow; z += z / rr * flow;
    const sXZ = 1 / Math.sqrt(st.sY), lean = (y / 2.1) ** 2;
    out.set(x * sXZ + st.lx * lean, y * st.sY, z * sXZ); return out;
  };

  let pressed = false, start = null;
  const ndc = new THREE.Vector2();
  const local = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r] };
  renderer.domElement.addEventListener("pointerdown", e => {
    const [px, py, r] = local(e); pressed = true; start = [px, py]; window.__laxDragged = false;
    ndc.set(px / r.width * 2 - 1, -(py / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    const h = ray.intersectObject(body)[0];
    if (h) { pokes.push({ c: lax.worldToLocal(h.point.clone()), n: h.face.normal.clone().normalize(), a: 0, v: 0, t: 0.32 }); if (pokes.length > 4) pokes.shift() }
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
    st.tsY = 1; st.tlx = 0; st.vY += 2.6; st.goo = 0.05; st.squint = 1;
  };
  renderer.domElement.addEventListener("pointerup", up);
  renderer.domElement.addEventListener("pointercancel", up);
  addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    st.tLookX = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 0.8)));
    st.tLookY = Math.max(-1, Math.min(1, -(e.clientY - r.top - r.height * 0.45) / (r.height * 0.8)));
  });

  /* piscar */
  const g = window.gsap;
  if (g) (function blink() { g.to(st, { blink: 0.08, duration: 0.07, yoyo: true, repeat: 1, onComplete: () => g.delayedCall(2 + Math.random() * 4, blink) }) })();

  /* ---------- reações ---------- */
  const land = () => { st.vY -= 4.5; st.goo = 0.04 };
  const api = {
    react(kind) {
      if (!g) { st.vY -= 3; return }
      g.killTweensOf(lax.position); g.killTweensOf(lax.rotation);
      if (kind === "happy") {
        setMouth("big", 1600);
        g.timeline().to(lax.position, { y: 0.35, duration: 0.22, ease: "power2.out" })
          .to(lax.position, { y: 0, duration: 0.22, ease: "power2.in", onComplete: land });
      } else if (kind === "celebrate") {
        setMouth("big", 2400); window.laxBurst && window.laxBurst(box);
        g.timeline({ onComplete: () => { lax.rotation.y = 0 } })
          .to(lax.position, { y: 0.85, duration: 0.3, ease: "power2.out" })
          .to(lax.rotation, { y: Math.PI * 2, duration: 0.6, ease: "power2.inOut" }, 0)
          .to(lax.position, { y: 0, duration: 0.28, ease: "power2.in", onComplete: land })
          .to(lax.position, { y: 0.25, duration: 0.16, ease: "power2.out" })
          .to(lax.position, { y: 0, duration: 0.16, ease: "power2.in", onComplete: land });
      } else if (kind === "worried") {
        setMouth("frown", 2600); g.to(st, { eyeX: 0.8, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 2 });
        g.fromTo(lax.position, { x: -0.05 }, { x: 0.05, duration: 0.06, repeat: 9, yoyo: true, onComplete: () => { lax.position.x = 0 } });
      } else if (kind === "confused") {
        setMouth("flat", 2000);
        g.timeline().to(lax.rotation, { z: 0.15, duration: 0.35, ease: "back.out(2)" })
          .to(lax.rotation, { z: 0, duration: 0.6, delay: 1.4, ease: "elastic.out(1,.4)" });
      }
    },
    listen(on) { st.listening = on },
    press() {}, release() {}, look() {}
  };

  /* ---------- laço de animação ---------- */
  const v = new THREE.Vector3(), clock = new THREE.Clock(), home = document.getElementById("home");
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() };
  new ResizeObserver(resize).observe(box); resize();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
    if (home.hidden) return;
    const breath = st.listening ? 0.035 * Math.sin(t * 7) : 0.018 * Math.sin(t * 2);
    const T = (pressed ? st.tsY : 1) + breath;
    st.t = t; st.goo *= 0.96;
    st.vY += (-95 * (st.sY - T) - 4 * st.vY) * dt; st.sY += st.vY * dt;
    const tl = pressed ? st.tlx : st.tlx + 0.07 * Math.sin(t * 0.8);
    st.vlx += (-80 * (st.lx - tl) - 4 * st.vlx) * dt; st.lx += st.vlx * dt;
    for (let i = pokes.length - 1; i >= 0; i--) {
      const k = pokes[i]; k.v += (-130 * (k.a - k.t) - 3.5 * k.v) * dt; k.a += k.v * dt;
      if (k.t === 0 && Math.abs(k.a) < 1e-3 && Math.abs(k.v) < 1e-2) pokes.splice(i, 1);
    }
    st.lookX += (st.tLookX - st.lookX) * 0.1; st.lookY += (st.tLookY - st.lookY) * 0.1;
    lax.rotation.z = st.listening && !g?.isTweening(lax.rotation) ? 0.05 * Math.sin(t * 3.5) : lax.rotation.z;

    for (let i = 0; i < pos.count; i++) {
      D(rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2], v); pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    for (const p of parts) {
      D(p.a.x, p.a.y, p.a.z, v); v.sub(p.a); p.o.position.copy(p.b).add(v);
      if (p.kind === "eye") {
        p.o.position.x += st.lookX * 0.05; p.o.position.y += st.lookY * 0.04;
        p.o.scale.set(p.s[0] * st.eyeX, p.s[1] * st.blink * st.squint, p.s[2]);
      }
    }
    const lift = lax.position.y;
    shadow.scale.setScalar(Math.max(0.55, 1 / (1 + lift * 0.9)) / Math.sqrt(st.sY));
    shadow.material.opacity = Math.max(0.35, 1 - lift * 0.6);
    renderer.render(scene, cam);
  });

  box.appendChild(renderer.domElement);
  box.classList.add("is3d");
  window.lax3d = api;
}

try { init() } catch (e) { console.warn("Lax 3D indisponível, usando o SVG:", e) }
