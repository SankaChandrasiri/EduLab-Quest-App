'use strict';
/* three.js stage and the two big scenes (lagoon, gate sail). Every stage is disposed when its screen closes. */
let THREE_; const lib = async () => THREE_ || (THREE_ = await import(new URL('vendor/three.bundle.mjs', document.baseURI).href));
let stages = [];
/* quality tier: low-cost phones (<= 4 GB or <= 4 cores) get no antialiasing and 1x pixels; the slow-frame check below can still drop a tier */
const TIER = (() => { const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return m <= 3 || c <= 4 ? 0 : m <= 4 ? 1 : 2; })();
/* realism kit shared by every stage: a soft studio environment (made in code, no download), a noise bump map for living tissue */
let NOISE = null;
function studioEnv(T, r) {   // one per renderer: a PMREM texture belongs to the WebGL context that made it
  const s = new T.Scene(), box = new T.BoxGeometry(1, 1, 1), room = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0x7d8597, side: T.BackSide }));
  room.scale.set(14, 9, 14); room.position.y = 3; s.add(room);
  const lamp = (w, h, x, y, z, i, col = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m); };
  lamp(6, 3, -4, 6.5, 3, 5, 0xfff4e6); lamp(4, 4, 5.5, 3, -2, 2.4, 0xe3ecff); lamp(8, 2, 0, 2.5, -6.5, 1.6); lamp(3, 6, 6.5, 4, 4, 1.2, 0xffe9d6);
  const floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ color: 0x3a3f4a })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.4; s.add(floor);
  const pm = new T.PMREMGenerator(r), rt = pm.fromScene(s, 0, .1, 100, { size: TIER ? 64 : 32 });   /* small: rough surfaces only need soft light, and it is quick on weak phones */ pm.dispose(); s.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
  return rt;
}
/* one renderer is kept and reused from screen to screen: a new WebGL context has to build its lighting and
   shaders again, which costs up to a second on weak phones. A second renderer is made only while two 3D views are open. */
let SPARE = null;
function grabRenderer(T) {
  if (SPARE) { const x = SPARE; SPARE = null; return x; }
  const r = new T.WebGLRenderer({ antialias: TIER > 0, alpha: true, powerPreference: 'low-power' });
  return { r, env: studioEnv(T, r) };
}
function releaseRenderer(x) {
  x.r.setAnimationLoop(null); x.r.domElement.remove();
  if (!SPARE && !x.r.getContext().isContextLost()) SPARE = x; else { x.env.dispose(); x.r.dispose(); x.r.forceContextLoss(); }
}
function noiseTex(T) {
  if (NOISE) return NOISE;
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n);
  const v = (i, j, f) => Math.sin(i * f * 0.131 + Math.sin(j * f * 0.097) * 2.1) * Math.cos(j * f * 0.113 + Math.sin(i * f * 0.071) * 1.7);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = 128 + 52 * v(i, j, 1) + 30 * v(i + 7, j + 3, 2.3) + 16 * v(i, j, 5.1) + (Math.random() - .5) * 18, p = (j * n + i) * 4; d.data[p] = d.data[p + 1] = d.data[p + 2] = k; d.data[p + 3] = 255; }
  x.putImageData(d, 0, 0); NOISE = new T.CanvasTexture(c); NOISE.wrapS = NOISE.wrapT = T.RepeatWrapping; NOISE.repeat.set(3, 3); return NOISE;
}
const closeStages = () => { stages.forEach(s => s.dispose()); stages = []; };
async function Stage(host, { cam = [0, 3, 8], look = [0, 0, 0], fov = 40, spin = false } = {}) {
  const T = await lib(); if (!host.isConnected) throw new Error('closed');
  const RR = grabRenderer(T), r = RR.r, envRT = RR.env;
  let pr = Math.min(devicePixelRatio || 1, TIER ? 2 : 1.25); r.setPixelRatio(pr); host.prepend(r.domElement);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;   // Neutral keeps reds and oranges true (ACES shifts them)
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, 1, .1, 120); camera.position.set(...cam); camera.lookAt(...look);
  scene.environment = envRT.texture; scene.environmentIntensity = .85;
  const sun = new T.DirectionalLight(0xfff2dd, 1.6); sun.position.set(-4, 8, 5); scene.add(new T.HemisphereLight(0xffffff, 0xB9C9EE, .7), sun);
  const root = new T.Group(); scene.add(root);
  const S = { T, scene, camera, root, ticks: [], rx: 0, ry: 0, dead: false, renderer: r };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); camera.aspect = w / h; S.onsize && S.onsize(w / h); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  let last = 0, n = 0, t0 = 0;
  r.setAnimationLoop(ms => { if (document.hidden || document.documentElement.classList.contains('swiping')) return;   /* paused while a screen is dragged */ const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    S.ticks.forEach(f => f(dt, calm() ? 0 : ms / 1000)); r.render(scene, camera);
    if (n++ === 10) t0 = ms; if (n === 70 && (ms - t0) / 60 > 28) { r.setPixelRatio(pr = 1); size(); } });     // slow phone: fewer pixels
  if (spin) { let p = null; const c = host;
    c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; });
    c.addEventListener('pointermove', e => { if (!p) return; S.ry += (e.clientX - p[0]) * .01; S.rx = Math.max(-.9, Math.min(.9, S.rx + (e.clientY - p[1]) * .006)); p = [e.clientX, e.clientY]; S.touched = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => c.addEventListener(k, () => { p = null; }));
    S.ticks.push((dt, s) => { if (!S.touched && s) S.ry += dt * .3; root.rotation.set(S.rx, S.ry, 0); }); }
  S.mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .62, metalness: 0, flatShading: true }, o));
  /* living tissue: soft sheen, a thin wet clear coat and a fine bumpy surface */
  S.tissue = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .42, metalness: 0, clearcoat: TIER ? .55 : .3, clearcoatRoughness: .32, sheen: .35, sheenRoughness: .6, sheenColor: new T.Color(c).lerp(new T.Color(0xffffff), .5), bumpMap: noiseTex(T), bumpScale: .9 }, o));
  S.glass = (c = 0xdff3ff, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .06, metalness: 0, transparent: true, opacity: .32, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, side: T.DoubleSide }, o));
  S.metal = (c = 0xb8bec8, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .28, metalness: .9 }, o));
  S.mesh = (g, c, x = 0, y = 0, z = 0, parent = root, o) => { const m = new T.Mesh(g, c.isMaterial ? c : o && o.tissue ? S.tissue(c, o.tissue === true ? {} : o.tissue) : S.mat(c, o)); m.position.set(x, y, z); parent.add(m); return m; };
  /* organic shape: smooth sphere-like geometry gently pushed in and out, so organs are not perfect balls */
  S.organic = (geo, amp = .06, seed = 1) => { const p = geo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + amp * (Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed) + .5 * Math.sin(v.z * 4.3 + v.y * 1.9 + seed * 2)); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
  /* soft contact shadow on the floor under a model (cheaper than real-time shadows) */
  S.shadow = (y = -2.2, rad = 2.4, a = .35) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(10,20,50,${a})`); gr.addColorStop(1, 'rgba(10,20,50,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const m = new T.Mesh(new T.PlaneGeometry(rad * 2, rad * 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; scene.add(m); return m; };
  S.xy = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * host.clientWidth, (1 - p.y) / 2 * host.clientHeight]; };
  S.free = o => { o.traverse(m => { m.geometry && m.geometry.dispose(); [].concat(m.material || []).forEach(k => { k.map && k.map.dispose(); k.dispose(); }); }); o.parent && o.parent.remove(o); };
  S.ease = (obj, to, ms, done) => { const a = {}; Object.keys(to).forEach(k => a[k] = obj[k]); let e = 0; const f = dt => { e += dt * 1000; const k = calm() ? 1 : Math.min(1, e / ms), q = 1 - (1 - k) ** 3; Object.keys(to).forEach(p => obj[p] = a[p] + (to[p] - a[p]) * q); if (k === 1) { S.ticks = S.ticks.filter(q => q !== f); done && done(); } }; S.ticks = [...S.ticks, f]; };
  S.burst = (x, y, z, cols = [0xF7B955, 0xEE7D66, 0xffffff]) => { if (calm()) return; for (let i = 0; i < 10; i++) { const m = S.mesh(new T.IcosahedronGeometry(.09), cols[i % cols.length], x, y, z), vx = (Math.random() - .5) * 3, vz = (Math.random() - .5) * 2; let vy = 2 + Math.random() * 2, life = .9; const f = dt => { life -= dt; vy -= 6 * dt; m.position.x += vx * dt; m.position.y += vy * dt; m.position.z += vz * dt; if (life < 0) { S.free(m); S.ticks = S.ticks.filter(q => q !== f); } }; S.ticks = [...S.ticks, f]; } };
  S.water = (w, d, col = 0x4F86E8) => { const g = new T.PlaneGeometry(w, d, 22, 22); g.rotateX(-Math.PI / 2); const m = S.mesh(g, S.mat(col), 0, 0, 0, scene), p = g.attributes.position;
    let f = 0; S.ticks.push((dt, s) => { if (f++ % 2) return; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.1 + s * .9) * .07 + Math.cos(p.getZ(i) * 1.3 + s * .7) * .07); p.needsUpdate = true; }); return m; };
  S.dispose = () => { if (S.dead) return; S.dead = true; r.setAnimationLoop(null); ro.disconnect(); S.free(scene); releaseRenderer(RR); };
  stages.push(S); return S;
}
/* the student's boat: an outrigger with a sail like an open book */
function boat(S, parent) {
  const { T } = S, g = new T.Group(); (parent || S.root).add(g);
  const hull = S.mesh(new T.SphereGeometry(.5, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x8A5A3C, 0, .3, 0, g); hull.scale.set(.55, .7, 1.9); const deck = S.mesh(new T.CircleGeometry(.48, 18), 0xB98B63, 0, .29, 0, g); deck.rotation.x = -Math.PI / 2; deck.scale.set(.55, 1.9, 1);
  S.mesh(new T.CylinderGeometry(.04, .04, 2.1), 0x5d3d29, 0, 1.2, 0, g);
  const log = S.mesh(new T.CylinderGeometry(.08, .08, 1.5), 0x8A5A3C, .9, .1, 0, g); log.rotation.x = Math.PI / 2;
  [-.4, .4].forEach(z => { const b = S.mesh(new T.CylinderGeometry(.03, .03, .95), 0x5d3d29, .45, .25, z, g); b.rotation.z = Math.PI / 2; });
  [[-1, 0xffffff], [1, 0xF28C76]].forEach(([k, c]) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(k * .85, .12); s.lineTo(k * .62, 1.4); s.lineTo(0, 1.6); S.mesh(new T.ShapeGeometry(s), S.mat(c, { side: T.DoubleSide }), 0, .55, 0, g).rotation.y = k * .22; });
  return g;
}
const ISLE = { m: { num: [-2.3, -4], alg: [2.2, -4.4], geo: [0, -1.1], mea: [-2.3, 2.1], sta: [2.4, 1.9] }, s: { bio: [-2, -3.4], phy: [2, -2.8], chem: [-.4, 1.5] } };
async function lagoon(host, sj, info, open) {
  const flat = () => { host.classList.add('flat'); host.style.height = 'auto'; host.innerHTML = Object.keys(ISLE[sj]).map(lab).join(''); bind(); };
  const lab = k => `<button class="isle" data-k="${k}">${tt(AREA[k].t)}<small>${info(k).label}</small></button>`;
  const bind = () => $$('.isle', host).forEach(b => b.onclick = () => open(b.dataset.k));
  host.innerHTML = Object.keys(ISLE[sj]).map(lab).join(''); bind();
  $$('.isle', host).forEach(b => b.style.visibility = 'hidden');
  let S; try { S = await Stage(host, { cam: [0, 11, 11.5], look: [0, 0, -.9], fov: 36 }); } catch (e) { if (host.isConnected) flat(); return; }
  const { T } = S; S.onsize = a => { S.camera.position.set(0, 11, 11.5).multiplyScalar(a < .95 ? .95 / Math.max(.7, a) : 1); S.camera.lookAt(0, 0, -.9); };
  S.onsize(S.camera.aspect); S.camera.updateProjectionMatrix(); S.water(90, 60); S.scene.fog = new T.Fog(0xDCE6FA, 18, 42);
  const anchors = [];
  Object.entries(ISLE[sj]).forEach(([k, [x, z]], n) => {
    const g = new T.Group(); g.position.set(x, 0, z); S.root.add(g); const i = info(k), col = AREA[k].c;
    S.mesh(new T.CylinderGeometry(1.15, 1.45, .4, 11), 0xFBE3B8, 0, .05, 0, g); S.mesh(new T.CylinderGeometry(.85, 1.08, .35, 9), 0xF5C9A8, 0, .38, 0, g);
    mark(S, k, g, col);
    for (let p = 0; p < Math.ceil(i.pct / 25); p++) { const a = 2.2 + p * .8, px = Math.cos(a) * .85, pz = Math.sin(a) * .85; S.mesh(new T.CylinderGeometry(.04, .07, .7), 0x9b7250, px, .75, pz, g); S.mesh(new T.ConeGeometry(.3, .5, 6), 0xE36F9A, px, 1.2, pz, g); }   // trees grow with marks
    if (i.pct >= 70) S.mesh(new T.SphereGeometry(.14), new T.MeshBasicMaterial({ color: 0xFFD36B }), .9, .75, .2, g);                   // a lamp at 70%
    g.scale.setScalar(.01); setTimeout(() => S.dead || (S.ease(g.scale, { x: 1, y: 1, z: 1 }, 600)), n * 90);
    anchors.push([$(`[data-k=${k}]`, host), new T.Vector3(x, 0, z + 1.35)]);
  });
  const b = boat(S), bp = sj === 'm' ? [0, 3.3] : [2.6, 1.6]; b.position.set(bp[0], 0, bp[1]); b.rotation.y = 1.9; b.scale.setScalar(.85); const av = Avatar(S, b); av.g.scale.setScalar(.5); av.g.position.set(0, .3, .5); av.g.rotation.y = -1.9; av.act('wave');
  S.ticks.push((dt, s) => { b.position.y = Math.sin(s * 1.4) * .05; b.rotation.z = Math.sin(s * 1.1) * .05;
    anchors.forEach(([el, v]) => { const [x, y] = S.xy(v), w = el.offsetWidth / 2 + 6; el.style.transform = `translate(${Math.max(w, Math.min(host.clientWidth - w, x)) - el.offsetWidth / 2}px,${y}px)`; el.style.visibility = ''; }); });
  host.addEventListener('click', e => { if (e.target.tagName !== 'CANVAS') return; const r = host.getBoundingClientRect(); let best = null, bd = 60; anchors.forEach(([el, v]) => { const [x, y] = S.xy(v.clone().setZ(v.z - 1.35).setY(.8)), d = Math.hypot(x - e.clientX + r.left, y - e.clientY + r.top); if (d < bd) { bd = d; best = el; } }); best && best.click(); });
}
/* a small landmark for each topic area */
function mark(S, k, g, c) {
  const { T } = S, m = (geo, x, y, z, col = c) => S.mesh(geo, col, x, y, z, g), box = (a, b, d) => new T.BoxGeometry(a, b, d);
  if (k === 'num') { m(box(.5, .5, .5), -.28, .8, 0); m(box(.5, .5, .5), .28, .8, 0, 0xffffff); m(box(.5, .5, .5), 0, 1.3, 0); }
  if (k === 'alg') { m(new T.CylinderGeometry(.05, .08, 1.2), 0, 1.1, 0, 0x5d3d29); const b = m(box(1.3, .07, .1), 0, 1.65, 0, 0x5d3d29); b.rotation.z = .12; m(new T.SphereGeometry(.24, 8, 6), -.6, 1.35, 0); m(box(.36, .36, .36), .6, 1.5, 0, 0xffffff); }
  if (k === 'mea') { m(new T.CylinderGeometry(.3, .3, .8, 14), -.35, .95, 0); m(new T.ConeGeometry(.36, .9, 14), .4, 1, 0, 0xffffff); }
  if (k === 'geo') { const o = m(new T.IcosahedronGeometry(.62), 0, 1.35, 0); S.ticks.push((dt, s) => { o.rotation.y = s * .4; }); }
  if (k === 'sta') [.5, .9, 1.3].forEach((h, i) => m(box(.32, h, .32), -.4 + i * .4, .55 + h / 2, 0, [c, 0xffffff, c][i]));
  if (k === 'bio') { for (let i = 0; i < 8; i++) { const a = i * .7; m(new T.SphereGeometry(.12, 8, 6), Math.cos(a) * .32, .65 + i * .16, Math.sin(a) * .32); m(new T.SphereGeometry(.12, 8, 6), -Math.cos(a) * .32, .65 + i * .16, -Math.sin(a) * .32, 0xffffff); } }
  if (k === 'phy') { [-.5, .5].forEach(x => m(new T.CylinderGeometry(.05, .05, 1.3), x, 1.2, 0, 0x5d3d29)); m(box(1.1, .08, .1), 0, 1.85, 0, 0x5d3d29); const p = new T.Group(); p.position.set(0, 1.82, 0); g.add(p); S.mesh(new T.CylinderGeometry(.015, .015, .8), 0x12324A, 0, -.4, 0, p); S.mesh(new T.SphereGeometry(.2, 10, 8), c, 0, -.85, 0, p); S.ticks.push((dt, s) => { p.rotation.z = Math.sin(s * 2) * .4; }); }
  if (k === 'chem') { m(new T.ConeGeometry(.55, .95, 14), 0, 1, 0, c); m(new T.CylinderGeometry(.13, .13, .5, 10), 0, 1.5, 0, 0xffffff); }
}
/* Gate Sail: choose a numbered gate and sail through it */
async function gateScene(host) {
  let S; try { S = await Stage(host, { cam: [0, 4.4, 7.6], look: [0, .5, -3.6], fov: 44 }); } catch (e) { return null; }
  const { T } = S; S.water(60, 70); S.scene.fog = new T.Fog(0xDCE6FA, 12, 34);
  for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * (9 + i), h = S.mesh(new T.ConeGeometry(3 + i % 3, 2.5 + i % 2, 8), [0xF5C9A8, 0xF2D7AE][i % 2], x, .4, -12 - i * 2); h.scale.z = .8; }
  const b = boat(S); const av = Avatar(S, b); av.g.scale.setScalar(.42); av.g.position.set(0, .3, .6); av.g.rotation.y = Math.PI; b.position.set(0, 0, 1); let gates = [], bob = 0;
  S.ticks.push((dt, s) => { bob = s; b.position.y = Math.sin(s * 1.6) * .05; b.rotation.z = Math.sin(s * 1.2) * .04; });
  const num = n => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#13203F'; x.font = '800 76px Gab,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 69); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false })); s.scale.setScalar(.95); return s; };
  return { S, start(n) {
      gates.forEach(g => S.free(g)); gates = [];
      for (let i = 0; i < n; i++) { const g = new T.Group(), x = (i - (n - 1) / 2) * 2.5; g.position.set(x, 0, -16); S.root.add(g);
        [-.85, .85].forEach(p => S.mesh(new T.CylinderGeometry(.11, .13, 2, 7), 0xB98B63, p, .9, 0, g)); g.beam = S.mesh(new T.BoxGeometry(2.1, .18, .2), 0xEE7D66, 0, 1.9, 0, g); const s = num(i + 1); s.position.set(0, 2.6, 0); g.add(s);
        gates.push(g); S.ease(g.position, { z: -6 }, 800 + i * 80); }
      S.ease(b.position, { x: 0, z: 1 }, 500); },
    pick(i) { S.ease(b.position, { x: gates[i].position.x * .6, z: .2 }, 400); },
    right(i) { av.act('jump'); const g = gates[i]; g.beam.material.color.set(0x1F4FBF); S.ease(b.position, { x: g.position.x, z: -6.4 }, 900, () => S.dead || S.burst(g.position.x, 1, -6)); },
    wrong(i) { const g = gates[i]; S.ease(g.beam.position, { y: .7 }, 350); g.beam.material.color.set(0x7d8b95); S.ease(b.position, { x: g.position.x * .4, z: 1 }, 700); } };
}

/* Sky Stairs: the avatar jumps to a numbered cloud */
async function stairScene(host) {
  let S; try { S = await Stage(host, { cam: [0, 3.6, 8.4], look: [0, 1, -1.5], fov: 44 }); } catch (e) { return null; }
  const { T } = S, av = Avatar(S); av.g.rotation.y = Math.PI; let pads = [];
  const cloud = (x, y, z, c = 0xffffff) => { const g = new T.Group(); g.position.set(x, y, z); S.root.add(g); [[0, 0, .6], [-.55, -.04, .42], [.55, -.04, .42], [.2, -.05, .5]].forEach(([a, b, r]) => { const m = S.mesh(new T.SphereGeometry(r, 16, 12), c, a, b - .3, 0, g, { flatShading: false }); m.scale.y = .55; }); return g; };
  cloud(0, 0, 1.6); av.g.scale.setScalar(.8); av.g.position.set(0, 0, 1.6); for (let i = 0; i < 5; i++) cloud(-7 + i * 3.5, 2 + i % 2 * 1.4, -9, 0xFFF1E2);
  const num = n => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#F7B955'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#13203F'; x.font = '800 76px Gab,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 69); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c) })); s.scale.setScalar(.8); return s; };
  return { S, start(n) { pads.forEach(p => S.free(p)); pads = []; for (let i = 0; i < n; i++) { const p = cloud((i - (n - 1) / 2) * 1.9, .8 + i % 2 * .35, -1.8), s = num(i + 1); s.position.set(0, -.25, .75); p.add(s); pads.push(p); } S.ease(av.g.position, { x: 0, y: 0, z: 1.6 }, 400); av.g.rotation.y = Math.PI; },
    pick(i) { S.ease(av.g.rotation, { y: Math.PI - pads[i].position.x * .25 }, 250); },
    right(i) { const p = pads[i].position; S.ease(av.g.position, { x: p.x, z: p.z }, 700); S.ease(av.g.position, { y: p.y + 1.4 }, 350, () => S.dead || S.ease(av.g.position, { y: p.y }, 350, () => { if (S.dead) return; av.g.rotation.y = 0; av.act('jump'); S.burst(p.x, p.y + 1, p.z); })); },
    wrong(i) { S.ease(pads[i].position, { y: -1.5 }, 700); av.act('think'); } };
}
