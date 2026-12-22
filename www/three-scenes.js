'use strict';
/* three.js stage and the two big scenes (lagoon, gate sail). Every stage is disposed when its screen closes. */
let THREE_; const lib = async () => THREE_ || (THREE_ = await import(new URL('vendor/three.bundle.mjs', document.baseURI).href));
let stages = [];
/* quality tier: low-cost phones (<= 4 GB or <= 4 cores) get no antialiasing and 1x pixels; the slow-frame check below can still drop a tier */
const TIER = (() => { const f = /[?&]tier=(\d)/.exec(location.search); if (f) return +f[1]; const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return m <= 3 || c <= 4 ? 0 : m <= 4 ? 1 : 2; })();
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
/* a box with rounded edges and smooth corners: light catches the edge, so it reads as a solid toy block, not a grey slab */
function roundBox(T, w, h, d, r) {
  const n = TIER ? 3 : 2, q = 2 * n + 1, g = new T.BoxGeometry(1, 1, 1, q, q, q), p = g.attributes.position, N = g.attributes.normal; r = Math.min(r, w / 2, h / 2, d / 2);
  const f = (c, half) => { const i = Math.round((c + .5) * q), k = i <= n ? -1 : 1, t = (i <= n ? i : q - i) / n; return [k * (half - r), k * (1 - t)]; };
  for (let i = 0; i < p.count; i++) { const a = f(p.getX(i), w / 2), b = f(p.getY(i), h / 2), c = f(p.getZ(i), d / 2), l = Math.hypot(a[1], b[1], c[1]) || 1; N.setXYZ(i, a[1] / l, b[1] / l, c[1] / l); p.setXYZ(i, a[0] + r * a[1] / l, b[0] + r * b[1] / l, c[0] + r * c[1] / l); }
  return g;
}
const CURVE = { out: k => 1 - (1 - k) ** 3, inout: k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, back: k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, line: k => k, fall: k => k * k };
const closeStages = () => { stages.forEach(s => s.dispose()); stages = []; };
async function Stage(host, { cam = [0, 3, 8], look = [0, 0, 0], fov = 40, spin = false, plain = false } = {}) {
  const T = await lib(); if (!host.isConnected) throw new Error('closed');
  const RR = grabRenderer(T), r = RR.r, envRT = RR.env, el = r.domElement;
  let pr = Math.min(devicePixelRatio || 1, TIER ? 2 : 1.25); r.setPixelRatio(pr); host.prepend(r.domElement);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;   // Neutral keeps reds and oranges true (ACES shifts them)
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, 1, .1, 120); camera.position.set(...cam); camera.lookAt(...look);
  scene.environment = envRT.texture; scene.environmentIntensity = .85;
  const sun = new T.DirectionalLight(0xfff2dd, 1.75), rim = new T.DirectionalLight(0xbfd8ff, .7); sun.position.set(-4, 8, 5); rim.position.set(5, 4, -6); scene.add(new T.HemisphereLight(0xffffff, 0xC9BFD8, .62), sun, rim);
  /* real soft shadows on phones that can afford them; weak phones get a painted blob under the character instead */
  if (TIER && !r.shadowMap.enabled) { r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; }
  if (TIER) { const d = Math.hypot(cam[0] - look[0], cam[1] - look[1], cam[2] - look[2]), e = Math.min(16, d * .72), o = sun.shadow.camera; sun.position.set(look[0] - e * .62, look[1] + e * 1.5, look[2] + e * .8); sun.target.position.set(...look); scene.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 3; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; o.left = o.bottom = -e; o.right = o.top = e; o.near = .1; o.far = e * 4; }
  const root = new T.Group(); scene.add(root);
  const S = { T, scene, camera, root, ticks: [], rx: 0, ry: 0, dead: false, renderer: r };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); camera.aspect = w / h; S.onsize && S.onsize(w / h); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  /* the view eases in from slightly further away, so a quest opens like a scene, not a picture */
  const zoom = { z: calm() ? 1 : .86 }; camera.zoom = zoom.z; camera.updateProjectionMatrix();
  let last = 0, n = 0, sum = 0, slow = 0;
  r.setAnimationLoop(ms => { if (document.hidden || document.documentElement.classList.contains('swiping')) return;   /* paused while a screen is dragged */ const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    if (zoom.z < 1) { zoom.z = calm() ? 1 : Math.min(1, zoom.z + (1.004 - zoom.z) * (1 - Math.exp(-5.5 * dt))); camera.zoom = zoom.z; camera.updateProjectionMatrix(); }
    S.ticks.forEach(f => f(dt, calm() ? 0 : ms / 1000)); r.render(scene, camera);
    /* watch the frame time all the time (phones slow down when they get warm): first drop the shadows, then pixels */
    n++; if (n > 12) sum += dt; if (n === 72) { const a = sum / 60 * 1000; n = 12; sum = 0; if (a > 27 && slow < 4) { slow++; if (sun.castShadow) { sun.castShadow = false; } else if (pr > .8) { r.setPixelRatio(pr = Math.max(.75, pr * .8)); size(); } } } });
  const lost = e => e.preventDefault(), back = () => { RR.env = studioEnv(T, r); scene.environment = RR.env.texture; }; el.addEventListener('webglcontextlost', lost); el.addEventListener('webglcontextrestored', back);
  if (spin) { let p = null, vy = 0, vx = 0; const c = host;   // turning by hand carries on a little and slows down
    c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; vy = vx = 0; });
    c.addEventListener('pointermove', e => { if (!p) return; const a = (e.clientX - p[0]) * .01, b = (e.clientY - p[1]) * .006; S.ry += a; S.rx = Math.max(-.9, Math.min(.9, S.rx + b)); vy = vy * .5 + a * 30; vx = vx * .5 + b * 30; p = [e.clientX, e.clientY]; S.touched = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => c.addEventListener(k, () => { p = null; }));
    let rx = S.rx, ry = S.ry; S.ticks.push((dt, s) => { if (!p && s && (Math.abs(vy) > .01 || Math.abs(vx) > .01)) { const k = Math.exp(-4.2 * dt); vy *= k; vx *= k; S.ry += vy * dt; S.rx = Math.max(-.9, Math.min(.9, S.rx + vx * dt)); } if (!S.touched && s) S.ry += dt * .3; const f = s ? 1 - Math.exp(-22 * dt) : 1; rx += (S.rx - rx) * f; ry += (S.ry - ry) * f; root.rotation.set(rx, ry, 0); }); }
  S.shadows = () => sun.castShadow;
  S.mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .62, metalness: 0, flatShading: true }, o));
  /* living tissue: soft sheen, a thin wet clear coat and a fine bumpy surface */
  S.tissue = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .42, metalness: 0, clearcoat: TIER ? .55 : .3, clearcoatRoughness: .32, sheen: .35, sheenRoughness: .6, sheenColor: new T.Color(c).lerp(new T.Color(0xffffff), .5), bumpMap: noiseTex(T), bumpScale: .9 }, o));
  S.glass = (c = 0xdff3ff, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .06, metalness: 0, transparent: true, opacity: .32, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, side: T.DoubleSide }, o));
  S.metal = (c = 0xb8bec8, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .28, metalness: .9 }, o));
  /* round things are shaded smoothly, few-sided ones keep their facets, solid boxes get soft edges */
  S.mesh = (g, c, x = 0, y = 0, z = 0, parent = root, o) => { const P = g.parameters || {}; let fl = !(g.type === 'SphereGeometry' || g.type === 'TorusGeometry' || g.type === 'CapsuleGeometry' || g.type === 'LatheGeometry' || ((g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && (P.radialSegments || 32) > 9));
    if (g.type === 'BoxGeometry' && !c.isMaterial && !(o && (o.transparent || o.hard))) { const lo = Math.min(P.width, P.height, P.depth), hi = Math.max(P.width, P.height, P.depth); if (lo >= .09 && hi <= 7) { g.dispose(); g = roundBox(T, P.width, P.height, P.depth, Math.min(.1, lo * .22)); fl = false; } }
    const q = o && { ...o }; if (q) delete q.hard; const m = new T.Mesh(g, c.isMaterial ? c : q && q.tissue ? S.tissue(c, q.tissue === true ? {} : q.tissue) : S.mat(c, { flatShading: fl, ...q })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !m.material.transparent && !m.material.isMeshBasicMaterial; parent.add(m); return m; };
  /* organic shape: smooth sphere-like geometry gently pushed in and out, so organs are not perfect balls */
  S.organic = (geo, amp = .06, seed = 1) => { const p = geo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + amp * (Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed) + .5 * Math.sin(v.z * 4.3 + v.y * 1.9 + seed * 2)); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
  /* soft contact shadow on the floor under a model (cheaper than real-time shadows) */
  S.shadow = (y = -2.2, rad = 2.4, a = .35) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(10,20,50,${a})`); gr.addColorStop(1, 'rgba(10,20,50,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const m = new T.Mesh(new T.PlaneGeometry(rad * 2, rad * 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; scene.add(m); return m; };
  S.blob = (rad, a) => { const m = S.shadow(0, rad, a); scene.remove(m); return m; };
  S.xy = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * host.clientWidth, (1 - p.y) / 2 * host.clientHeight]; };
  S.free = o => { o.traverse(m => { m.geometry && m.geometry.dispose(); [].concat(m.material || []).forEach(k => { k.map && k.map.dispose(); k.dispose(); }); }); o.parent && o.parent.remove(o); };
  /* move values smoothly. A newer move of the same value takes over from the older one, so two moves never fight */
  const live = new Map();
  S.ease = (obj, to, ms, done, curve = 'out') => { const a = {}, keys = Object.keys(to), Q = CURVE[curve]; keys.forEach(k => a[k] = obj[k]); let own = live.get(obj); if (!own) live.set(obj, own = {}); const id = {}; keys.forEach(k => own[k] = id); let e = 0;
    const f = dt => { e += dt * 1000; const k = calm() ? 1 : Math.min(1, e / ms), q = Q(k); keys.forEach(p => { if (own[p] === id) obj[p] = a[p] + (to[p] - a[p]) * q; }); if (k === 1) { keys.forEach(p => { if (own[p] === id) delete own[p]; }); S.ticks = S.ticks.filter(q => q !== f); done && done(); } }; S.ticks = [...S.ticks, f]; };
  /* jump in an arc from here to there */
  S.hop = (pos, to, ms, h, done) => { const y0 = pos.y, y1 = to.y === undefined ? y0 : to.y, o = { k: 0 }; const { y, ...flat } = to; if (Object.keys(flat).length) S.ease(pos, flat, ms, null, 'inout'); let v = 0; S.ease({ get k() { return v; }, set k(k) { v = k; pos.y = y0 + (y1 - y0) * k + h * 4 * k * (1 - k); } }, { k: 1 }, ms, done, 'line'); };
  /* grow into place with a small overshoot */
  S.pop = (o, k = 1, ms = 380, wait = 0) => { if (calm()) { o.scale.setScalar(k); return; } o.scale.setScalar(.001); let w = wait / 1000; const f = dt => { if ((w -= dt) > 0) return; S.ticks = S.ticks.filter(q => q !== f); S.ease(o.scale, { x: k, y: k, z: k }, ms, null, 'back'); }; S.ticks = [...S.ticks, f]; };
  /* one pool of confetti for the whole scene, drawn in a single call, plus a soft ring */
  let POOL = null; const NP = TIER ? 72 : 40;
  const pool = () => { const m = new T.InstancedMesh(roundBox(T, .13, .13, .045, .02), new T.MeshStandardMaterial({ roughness: .5 }), NP), P = [...Array(NP)].map(() => ({ life: 0 })), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3(); m.frustumCulled = false; m.count = NP; scene.add(m); let i = 0, on = false;
    const ring = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: 0xFFD98A, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); scene.add(ring); let rl = 0;
    M.makeScale(0, 0, 0); for (let j = 0; j < NP; j++) { m.setMatrixAt(j, M); m.setColorAt(j, new T.Color(0xffffff)); }
    S.ticks.push(dt => { if (!on) return; on = false; P.forEach((b, j) => { if (b.life <= 0) return; b.life -= dt; on = true; const dr = Math.exp(-1.9 * dt); b.vx *= dr; b.vz *= dr; b.vy = b.vy * dr - 7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += b.w * dt; const k = b.life <= 0 ? 0 : Math.min(1, b.life * 3) * b.s; M.compose(p.set(b.x, b.y, b.z), q.setFromEuler(E.set(b.a, b.a * .7, b.a * .4)), sc.setScalar(k)); m.setMatrixAt(j, M); }); m.instanceMatrix.needsUpdate = true;
      if (rl > 0) { rl -= dt; on = true; const k = 1 - Math.max(0, rl) / .5; ring.scale.setScalar(.2 + 1.5 * (1 - (1 - k) ** 3)); ring.material.opacity = .75 * (1 - k); } });
    return (x, y, z, cols, n) => { root.updateWorldMatrix(true, false); p.set(x, y, z).applyMatrix4(root.matrixWorld); const [X, Y, Z] = [p.x, p.y, p.z], c = new T.Color(); ring.position.copy(p); ring.quaternion.copy(camera.quaternion); rl = .5;
      for (let j = 0; j < n; j++) { const b = P[i % NP], a = j / n * 6.28 + Math.random() * .5, u = 1.6 + Math.random() * 2.4; Object.assign(b, { x: X, y: Y, z: Z, vx: Math.cos(a) * u, vz: Math.sin(a) * u * .6, vy: 2.6 + Math.random() * 2.6, a: Math.random() * 6, w: (Math.random() - .5) * 16, s: .7 + Math.random() * .7, life: .9 + Math.random() * .5 }); m.setColorAt(i % NP, c.set(cols[j % cols.length])); i++; } m.instanceColor.needsUpdate = true; on = true; }; };
  S.burst = (x, y, z, cols = [0xF7B955, 0xEE7D66, 0xffffff, 0x5B8DEF, 0x8C86C9], n = TIER ? 26 : 16) => { if (calm()) return; (POOL = POOL || pool())(x, y, z, cols, n); };
  S.water = (w, d, col = 0x4F86E8) => { const g = new T.PlaneGeometry(w, d, 22, 22); g.rotateX(-Math.PI / 2); const m = S.mesh(g, S.mat(col), 0, 0, 0, scene), p = g.attributes.position;
    let f = 0; S.ticks.push((dt, s) => { if (f++ % 2) return; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.1 + s * .9) * .07 + Math.cos(p.getZ(i) * 1.3 + s * .7) * .07); p.needsUpdate = true; }); return m; };
  S.dispose = () => { if (S.dead) return; S.dead = true; r.setAnimationLoop(null); ro.disconnect(); el.removeEventListener('webglcontextlost', lost); el.removeEventListener('webglcontextrestored', back); live.clear(); S.free(scene); sun.dispose(); rim.dispose(); releaseRenderer(RR); };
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
    g.scale.setScalar(.01); S.pop(g, 1, 620, n * 80);
    anchors.push([$(`[data-k=${k}]`, host), new T.Vector3(x, 0, z + 1.35)]);
  });
  const b = boat(S), bp = sj === 'm' ? [0, 3.3] : [2.6, 1.6]; b.position.set(bp[0], 0, bp[1]); b.rotation.y = 1.9; b.scale.setScalar(.85); const av = Avatar(S, b); av.g.scale.setScalar(.5); av.g.position.set(0, .3, .5); av.g.rotation.y = -1.9; av.mode('ride'); av.act('wave');
  S.ticks.push((dt, s) => { b.position.y = Math.sin(s * 2.4) * .05; b.rotation.z = Math.sin(s * 1.9) * .045; b.rotation.x = Math.sin(s * 1.5) * .02;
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
  const { T } = S; S.water(60, 70); S.scene.fog = new T.Fog(0xDCE6FA, 12, 34); scenery(S, { y: 0, cy: 1.5 });
  for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * (9 + i), h = S.mesh(new T.ConeGeometry(3 + i % 3, 2.5 + i % 2, 8), [0xF5C9A8, 0xF2D7AE][i % 2], x, .4, -12 - i * 2); h.scale.z = .8; }
  const b = boat(S); const av = Avatar(S, b); av.g.scale.setScalar(.42); av.g.position.set(0, .3, .6); av.g.rotation.y = Math.PI; av.mode('ride'); b.position.set(0, 0, 1); let gates = [], bob = 0;
  S.ticks.push((dt, s) => { bob = s; b.position.y = Math.sin(s * 2.4) * .05; const vx = dt ? (b.position.x - (b.lx || 0)) / dt : 0; b.lx = b.position.x; b.tilt = (b.tilt || 0) + (Math.max(-.22, Math.min(.22, -vx * .07)) - (b.tilt || 0)) * Math.min(1, dt * 8); b.rotation.z = Math.sin(s * 1.9) * .035 + b.tilt; b.rotation.y = b.tilt * .9; });
  const num = n => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#13203F'; x.font = '800 76px Gab,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 69); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false })); s.scale.setScalar(.95); return s; };
  return { S, start(n) {
      gates.forEach(g => S.free(g)); gates = [];
      for (let i = 0; i < n; i++) { const g = new T.Group(), x = (i - (n - 1) / 2) * 2.5; g.position.set(x, 0, -16); S.root.add(g);
        [-.85, .85].forEach(p => S.mesh(new T.CylinderGeometry(.11, .13, 2, 7), 0xB98B63, p, .9, 0, g)); g.beam = S.mesh(new T.BoxGeometry(2.1, .18, .2), 0xEE7D66, 0, 1.9, 0, g); const s = num(i + 1); s.position.set(0, 2.6, 0); g.add(s);
        gates.push(g); S.ease(g.position, { z: -6 }, 800 + i * 80); }
      S.ease(b.position, { x: 0, z: 1 }, 500); },
    pick(i) { S.ease(b.position, { x: gates[i].position.x * .6, z: .2 }, 400); },
    right(i) { av.act('jump'); const g = gates[i]; g.beam.material.color.set(0x1F4FBF); S.ease(b.position, { x: g.position.x, z: -6.4 }, 1200, () => S.dead || S.burst(g.position.x, 1.4, -5), 'inout'); },
    wrong(i) { const g = gates[i]; av.act('think'); S.ease(g.beam.position, { y: .7 }, 350); g.beam.material.color.set(0x7d8b95); S.ease(b.position, { x: g.position.x * .4, z: 1 }, 700); } };
}

/* Sky Stairs: the avatar jumps to a numbered cloud */
async function stairScene(host) {
  let S; try { S = await Stage(host, { cam: [0, 3.6, 8.4], look: [0, 1, -1.5], fov: 44 }); } catch (e) { return null; }
  const { T } = S, av = Avatar(S); av.g.rotation.y = Math.PI; let pads = [];
  const cloud = (x, y, z, c = 0xffffff) => { const g = new T.Group(); g.position.set(x, y, z); S.root.add(g); [[0, 0, .6], [-.55, -.04, .42], [.55, -.04, .42], [.2, -.05, .5]].forEach(([a, b, r]) => { const m = S.mesh(new T.SphereGeometry(r, 16, 12), c, a, b - .3, 0, g, { flatShading: false }); m.scale.y = .55; }); return g; };
  cloud(0, 0, 1.6); av.g.scale.setScalar(.8); av.g.position.set(0, 0, 1.6); for (let i = 0; i < 5; i++) cloud(-7 + i * 3.5, 2 + i % 2 * 1.4, -9, 0xFFF1E2);
  const num = n => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#F7B955'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#13203F'; x.font = '800 76px Gab,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 69); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c) })); s.scale.setScalar(.8); return s; };
  return { S, start(n) { pads.forEach(p => S.free(p)); pads = []; for (let i = 0; i < n; i++) { const p = cloud((i - (n - 1) / 2) * 1.9, .8 + i % 2 * .35, -1.8), s = num(i + 1); s.position.set(0, -.25, .75); p.add(s); S.pop(p, 1, 460, i * 60); pads.push(p); } S.ease(av.g.position, { x: 0, y: 0, z: 1.6 }, 400); av.g.rotation.y = Math.PI; },
    pick(i) { S.ease(av.g.rotation, { y: Math.PI - pads[i].position.x * .25 }, 250); },
    right(i) { const p = pads[i].position; S.hop(av.g.position, { x: p.x, y: p.y, z: p.z }, 720, 1.1, () => { if (S.dead) return; const y = p.y; S.ease(p, { y: y - .16 }, 110, () => S.ease(p, { y }, 420, null, 'back')); S.ease(av.g.rotation, { y: 0 }, 300); av.act('jump'); S.burst(p.x, p.y + 1, p.z); }); },
    wrong(i) { S.ease(pads[i].position, { y: -1.5 }, 700); av.act('think'); } };
}
