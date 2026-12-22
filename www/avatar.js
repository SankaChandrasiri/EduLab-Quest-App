'use strict';
/* 3D characters built in code (no downloads, no account). Options live in st.av.
   Each character is a small rig (hips, torso, head, two-part arms, legs, tail) moved by springs, so motion speeds up,
   overshoots a little and settles instead of snapping. Parts that never move against each other are merged into one
   mesh with coloured vertices, which keeps a character at about a dozen draw calls on weak phones.
   Animals are recognisable Sri Lankan wildlife; symbols of parties or communities (lion, tiger, elephant, peacock) are left out on purpose. */
const AV = {
  kind: [['person', 'Person', 'පුද්ගලයා', 'மனிதர்'], ['robot', 'Robot', 'රොබෝ', 'ரோபோ'], ['rover', 'Space rover', 'අභ්‍යවකාශ රෝවරය', 'விண்வெளி ஊர்தி'], ['owl', 'Owl', 'බකමූණා', 'ஆந்தை'], ['magpie', 'Blue magpie', 'කැහිබෙල්ලා', 'நீலப் பறவை'], ['leopard', 'Leopard', 'දිවියා', 'சிறுத்தை'], ['turtle', 'Sea turtle', 'කැස්බෑවා', 'கடலாமை'], ['langur', 'Langur', 'වඳුරා', 'மந்தி'], ['squirrel', 'Palm squirrel', 'ලේනා', 'அணில்']],
  skin: ['#F3D0B0', '#E0AC84', '#C68A5E', '#A0683F', '#7A4A2B', '#56331F'],
  hair: [['short', 'Short', 'කෙටි', 'குட்டை'], ['buzz', 'Very short', 'ඉතා කෙටි', 'மிகக் குட்டை'], ['bob', 'Bob', 'බොබ්', 'பாப்'], ['long', 'Long', 'දිගු', 'நீளம்'], ['pony', 'Ponytail', 'පෝනිටේල්', 'குதிரைவால்'], ['plaits', 'Plaits', 'කරල් දෙක', 'இரட்டைப் பின்னல்'], ['bun', 'Bun', 'කොණ්ඩය', 'கொண்டை'], ['curly', 'Curly', 'බොකුටු', 'சுருள்'], ['scarf', 'Headscarf', 'හිස් වැස්ම', 'முக்காடு'], ['none', 'None', 'නැත', 'இல்லை']],
  hcol: ['#1B1512', '#4A2C1A', '#8A5A3C', '#C9933F', '#0F5F73', '#8C86C9', '#EE7D66'],
  top: [['tee', 'T-shirt', 'ටී ෂර්ට්', 'டீ சட்டை'], ['uniform', 'Uniform', 'නිල ඇඳුම', 'சீருடை'], ['lab', 'Lab coat', 'රසායනාගාර කබාය', 'ஆய்வக அங்கி'], ['hoodie', 'Hoodie', 'හුඩී', 'ஹூடி'], ['sport', 'Sports kit', 'ක්‍රීඩා ඇඳුම', 'விளையாட்டு உடை'], ['vest', 'Safety vest', 'ආරක්ෂක කබාය', 'பாதுகாப்பு மேலாடை'], ['space', 'Space suit', 'අභ්‍යවකාශ ඇඳුම', 'விண்வெளி உடை']],
  tcol: ['#EE7D66', '#F2A93B', '#5FAF82', '#4FA3D1', '#2F67CF', '#8C86C9', '#D98CA6', '#12324A', '#FFFFFF'],
  extra: [['none', 'None', 'නැත', 'இல்லை'], ['glasses', 'Glasses', 'ඇස් කණ්ණාඩි', 'கண்ணாடி'], ['goggles', 'Goggles', 'ආරක්ෂක කණ්ණාඩි', 'பாதுகாப்புக் கண்ணாடி'], ['cap', 'Cap', 'තොප්පිය', 'தொப்பி'], ['hardhat', 'Hard hat', 'ආරක්ෂක හිස්වැසුම', 'பாதுகாப்புத் தலைக்கவசம்'], ['grad', 'Graduation cap', 'උපාධි තොප්පිය', 'பட்டமளிப்புத் தொப்பி'], ['phones', 'Headphones', 'හෙඩ්ෆෝන්', 'காதணிபேசி'], ['flower', 'Flower', 'මල', 'பூ']],
  aid: [['none', 'None', 'නැත', 'இல்லை'], ['hearing', 'Hearing aids', 'ශ්‍රවණාධාරක', 'செவிப்புலன் கருவி'], ['cane', 'White cane', 'සුදු සැරයටිය', 'வெள்ளைப் பிரம்பு'], ['blade', 'Running blade', 'කෘත්‍රිම පාදය', 'ஓட்டச் செயற்கைக் கால்']],
  move: [['walk', 'On foot', 'පයින්', 'நடை'], ['wheels', 'Wheelchair', 'රෝද පුටුව', 'சக்கர நாற்காலி']] };
const AVT = { kind: ['Character', 'චරිතය', 'பாத்திரம்'], skin: ['Skin', 'සමේ පැහැය', 'தோல் நிறம்'], hair: ['Hair', 'හිසකෙස්', 'முடி'], hcol: ['Hair colour', 'හිසකෙස් පැහැය', 'முடி நிறம்'], top: ['Outfit', 'ඇඳුම', 'உடை'], tcol: ['Main colour', 'ප්‍රධාන පැහැය', 'முக்கிய நிறம்'], extra: ['Extra', 'අමතර', 'கூடுதல்'], aid: ['Aids', 'උපකාරක', 'உதவிக் கருவிகள்'], move: ['Moves', 'ගමන', 'நகர்வு'] };
const AV0 = { kind: 'person', skin: '#C68A5E', hair: 'short', hcol: '#1B1512', top: 'tee', tcol: '#EE7D66', extra: 'none', aid: 'none', move: 'walk' };
const AV_SEATS = ['person', 'robot', 'leopard', 'langur', 'squirrel'];   // who can use the wheelchair
/* ready-made characters: one tap, then change anything */
const AVP = [
  [['Student', 'ශිෂ්‍යයා', 'மாணவர்'], { top: 'uniform', tcol: '#2F67CF', hair: 'plaits' }], [['Scientist', 'විද්‍යාඥයා', 'விஞ்ஞானி'], { skin: '#7A4A2B', top: 'lab', tcol: '#4FA3D1', hair: 'bun', extra: 'goggles' }],
  [['Blue magpie', 'කැහිබෙල්ලා', 'நீலப் பறவை'], { kind: 'magpie', tcol: '#F2A93B' }], [['Leopard', 'දිවියා', 'சிறுத்தை'], { kind: 'leopard', tcol: '#2F67CF' }],
  [['Astronaut', 'ගගනගාමියා', 'விண்வெளி வீரர்'], { skin: '#A0683F', top: 'space', tcol: '#EE7D66', hair: 'short' }], [['Sea turtle', 'කැස්බෑවා', 'கடலாமை'], { kind: 'turtle', tcol: '#EE7D66' }],
  [['Engineer', 'ඉංජිනේරුවා', 'பொறியியலாளர்'], { skin: '#E0AC84', top: 'vest', tcol: '#F2A93B', hair: 'pony', extra: 'hardhat' }], [['Langur', 'වඳුරා', 'மந்தி'], { kind: 'langur', tcol: '#D98CA6' }],
  [['Cricketer', 'ක්‍රිකට් ක්‍රීඩකයා', 'கிரிக்கெட் வீரர்'], { skin: '#7A4A2B', top: 'sport', tcol: '#2F67CF', hair: 'buzz', extra: 'cap' }], [['Palm squirrel', 'ලේනා', 'அணில்'], { kind: 'squirrel', tcol: '#4FA3D1' }],
  [['Coder', 'කේතකරු', 'நிரலாளர்'], { skin: '#C68A5E', top: 'hoodie', tcol: '#8C86C9', hair: 'scarf', extra: 'glasses' }], [['Space rover', 'අභ්‍යවකාශ රෝවරය', 'விண்வெளி ஊர்தி'], { kind: 'rover', tcol: '#EE7D66' }],
  [['Racer', 'ධාවකයා', 'ஓட்ட வீரர்'], { skin: '#56331F', top: 'sport', tcol: '#EE7D66', hair: 'curly', move: 'wheels' }], [['Robot', 'රොබෝ', 'ரோபோ'], { kind: 'robot', tcol: '#4FA3D1' }],
  [['Graduate', 'උපාධිධාරියා', 'பட்டதாரி'], { skin: '#E0AC84', top: 'tee', tcol: '#12324A', hair: 'long', extra: 'grad' }], [['Owl', 'බකමූණා', 'ஆந்தை'], { kind: 'owl', tcol: '#8C86C9' }]
].map(([n, c]) => ({ n, c: { ...AV0, ...c } }));
const avFix = c => { const o = { ...AV0, ...(c || {}) }; Object.keys(AV).forEach(k => { if (!AV[k].some(v => (Array.isArray(v) ? v[0] : v) === o[k])) o[k] = AV0[k]; }); if (!AV_SEATS.includes(o.kind)) o.move = 'walk'; return o; };
const avCfg = () => avFix(st.av);

/* exact spring step (does not blow up at low frame rates): k stiffness, z damping ratio */
const spr = (k = 170, z = .7, x = 0) => ({ x, v: 0, t: x, w: Math.sqrt(k), z });
function sprStep(s, dt) {
  const { w, z, t } = s, y = s.x - t, v = s.v, d = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = Math.cos(d * dt), n = Math.sin(d * dt);
  s.x = t + e * (y * c + (v + z * w * y) / d * n); s.v = e * (v * c - (z * v + w * y) * w / d * n); return s.x;
}
/* coloured parts of one rigid group become a single mesh */
function mergeParts(T, parts, mat) {
  let nv = 0, ni = 0; parts.forEach(p => { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; });
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0, q = 0;
  parts.forEach(({ g, m, c }) => { const a = g.attributes.position, b = g.attributes.normal, ix = g.index; nm.getNormalMatrix(m);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P.set([v.x, v.y, v.z], (o + i) * 3); v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], (o + i) * 3); C.set([c.r, c.g, c.b], (o + i) * 3); }
    const n = ix ? ix.count : a.count; for (let i = 0; i < n; i++) I[q++] = o + (ix ? ix.getX(i) : i); o += a.count; g.dispose(); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
  return new T.Mesh(g, mat);
}
/* builds one character; returns its rig. All positions below are in the character's own space: feet at y = 0, facing +z, about 2.1 tall */
function buildAvatar(S, c) {
  const { T } = S, q = TIER ? 1 : .7, seg = n => Math.max(6, Math.round(n * q)), main = c.tcol, INK = '#16294A', M4 = new T.Matrix4(), E3 = new T.Euler(), Q4 = new T.Quaternion();
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: 0 }), glow = [], groups = [];
  const G = (par, x, y, z) => { const g = new T.Group(), o = { g, x, y, z, parts: [] }; g.position.set(x - (par ? par.x : 0), y - (par ? par.y : 0), z - (par ? par.z : 0)); par && par.g.add(g); groups.push(o); return o; };
  const add = (o, geo, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { o.parts.push({ g: geo, c: new T.Color(col), m: new T.Matrix4().compose(new T.Vector3(x - o.x, y - o.y, z - o.z), Q4.clone().setFromEuler(E3.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)) }); };
  const sph = (o, col, r, x, y, z, sx, sy, sz, rx, ry, rz) => add(o, new T.SphereGeometry(r, seg(r > .2 ? 26 : r > .06 ? 14 : 8), seg(r > .2 ? 20 : r > .06 ? 10 : 6)), col, x, y, z, rx, ry, rz, sx, sy, sz);
  const cps = (o, col, r, l, x, y, z, rx, ry, rz, sx, sy, sz) => add(o, new T.CapsuleGeometry(r, l, seg(6), seg(14)), col, x, y, z, rx, ry, rz, sx, sy, sz);
  const cyl = (o, col, a, b, h, x, y, z, rx, ry, rz, sx, sy, sz) => add(o, new T.CylinderGeometry(a, b, h, seg(22)), col, x, y, z, rx, ry, rz, sx, sy, sz);
  const con = (o, col, r, h, x, y, z, rx, ry, rz, sx, sy, sz) => add(o, new T.ConeGeometry(r, h, seg(16)), col, x, y, z, rx, ry, rz, sx, sy, sz);
  const tor = (o, col, r, w, x, y, z, rx, ry, rz, arc, sx, sy, sz) => add(o, new T.TorusGeometry(r, w, seg(8), seg(26), arc || Math.PI * 2), col, x, y, z, rx, ry, rz, sx, sy, sz);
  const bx = (o, col, w, h, d, x, y, z, rx, ry, rz, r) => add(o, Math.min(w, h, d) < .06 ? new T.BoxGeometry(w, h, d) : roundBox(T, w, h, d, r === undefined ? Math.min(w, h, d) * .24 : r), col, x, y, z, rx, ry, rz);
  const dome = (o, col, r, cut, x, y, z, rx, sx, sy, sz) => add(o, new T.SphereGeometry(r, seg(26), seg(14), 0, 6.2832, 0, cut), col, x, y, z, rx, 0, 0, sx, sy, sz);
  const lathe = (o, col, pts, x, y, z, sz = 1) => add(o, new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg(26)), col, x, y, z, 0, 0, 0, 1, 1, sz);
  const free = (o, geo, col, x, y, z, opt) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, roughness: .3, ...opt })); m.position.set(x - o.x, y - o.y, z - o.z); o.g.add(m); return m; };
  const R = { hips: null, tail: [], ears: [], wheels: [], eyes: [], sit: c.move === 'wheels', bob: 1 };
  const base = R.base = G(null, 0, 0, 0);
  /* eyes with a catch light, brows and three mouths (smile, open, small "o"); positions are measured from the front of the face */
  const face = (hd, f) => {
    [-1, 1].forEach(k => { const e = new T.Group(); e.position.set(k * f.gap - hd.x, f.y - hd.y, f.z - hd.z); e.rotation.y = k * (f.turn || .22); hd.g.add(e); const add1 = (r, col, x, y, z, sx, sy, sz, o) => { const m = new T.Mesh(new T.SphereGeometry(r, seg(16), seg(12)), new T.MeshStandardMaterial({ color: col, roughness: .18, ...o })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); e.add(m); return m; };
      const pup = new T.Group(); if (f.white) add1(f.white, f.wcol || 0xffffff, 0, 0, -.01, 1, 1.05, .45); e.add(pup); const d = add1(f.r, f.col || INK, 0, 0, f.white ? .03 : 0, 1, 1.25, .5, f.led ? { emissive: f.col, emissiveIntensity: .9 } : {}); pup.add(d); if (!f.led) { const h = add1(f.r * .32, 0xffffff, f.r * .34, f.r * .5, (f.white ? .03 : 0) + f.r * .46, 1, 1, .6, { emissive: 0xffffff, emissiveIntensity: .5 }); pup.add(h); } R.eyes.push({ e, pup }); });
    if (f.brow) R.brows = [-1, 1].map(k => { const m = free(hd, new T.CapsuleGeometry(.017, f.bw || .1, 3, 8), f.brow, k * f.gap, f.y + (f.by || .13), f.z + .005, { roughness: .8 }); m.rotation.set(0, k * .2, Math.PI / 2); m.userData = { y: m.position.y, k }; return m; });
    if (f.my) { const z = f.mz, y = f.my, c1 = f.mc || 0x7A2E2A, em = f.led ? { emissive: c1, emissiveIntensity: .9 } : {}; const sm = free(hd, new T.TorusGeometry(f.mw || .1, .016, seg(6), seg(18), Math.PI * .8), c1, 0, y + (f.mw || .1) * .5, z, em); sm.rotation.set(f.led ? 0 : .34, 0, Math.PI * 1.1);
      const op = new T.Group(); op.position.set(-hd.x, y - hd.y + .012, z - hd.z + (f.led ? 0 : .012)); op.rotation.x = f.led ? 0 : .3; hd.g.add(op); const a = new T.Mesh(new T.SphereGeometry(f.mw || .1, seg(16), seg(10), 0, 6.2832, Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({ color: f.led ? c1 : 0x5A1F22, roughness: .5, ...em })); a.scale.set(1.12, .95, .42); a.position.y = .035; op.add(a); if (!f.led) { const tg = new T.Mesh(new T.SphereGeometry((f.mw || .1) * .55, 10, 8), new T.MeshStandardMaterial({ color: 0xE8837A, roughness: .5 })); tg.scale.set(1, .42, .3); tg.position.set(0, -.03, .026); op.add(tg); }
      const o = free(hd, new T.SphereGeometry(.036, 12, 10), f.led ? c1 : 0x5A1F22, 0, y, z, em); o.scale.set(1, 1.15, .4); R.mouth = { smile: sm, open: op, oh: o }; } };
  const scarf = (o, y, r, z = 0) => { tor(o, main, r, .07, 0, y, z, 1.5, 0, 0, 0, 1, .9, 1.1); con(o, main, .14, .3, .06, y - .17, z + r * .92, Math.PI - .28, .1, .1, 1.1, 1, .45); sph(o, main, .065, .05, y - .03, z + r * .97); };
  const arms = (tr, x, y, l, r, up, lo, hand, hr = r * 1.1, flat) => ['L', 'R'].forEach((n, i) => { const k = i ? 1 : -1, a = G(tr, k * x, y, 0); cps(a, up, r, l * .5, k * x, y - l * .3, 0); const e = G(a, k * x, y - l * .62, 0); cps(e, lo, r * .92, l * .42, k * x, y - l * .9, 0); sph(e, hand, hr, k * x, y - l * 1.28, .01, 1, 1.05, flat || .85); if (!flat) cps(e, hand, r * .42, .05, k * (x - r * .8), y - l * 1.22, .05, 0, 0, k * .6); R['a' + n] = a; R['e' + n] = e; });
  const legs = (hp, x, y, r, col, shoe, sr = .13, L2) => ['L', 'R'].forEach((n, i) => { const k = i ? 1 : -1, g = G(hp, k * x, y, 0), len = y - .14; if (L2 && i) L2(g, k * x, y); else { cps(g, col, r, Math.max(.02, len - r), k * x, y - len / 2, 0); sph(g, shoe, sr, k * x, sr * .62, .06, .92, .62, 1.45); } R['l' + n] = g; });
  const chain = (o, pts, r, col, tip) => { let p = o; const up = new T.Vector3(0, 1, 0); for (let i = 0; i < pts.length - 1; i++) { const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]), d = b.clone().sub(a), l = d.length(), m = a.clone().add(b).multiplyScalar(.5), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up, d.normalize())), end = i === pts.length - 2; p = G(p, ...pts[i]); cps(p, end && tip ? tip : col, r * (end ? 1.12 : 1), l, m.x, m.y, m.z, e.x, e.y, e.z); if (i % 2 && !end && o.ring) tor(p, o.ring, r, .012, m.x, m.y, m.z, e.x + Math.PI / 2, e.y, e.z); R.tail.push(p); } };
  let H;   // head sizes used by hats and glasses
  const K = c.kind;
  if (K === 'person') {
    const sk = c.skin, white = '#F5F8F9', sleeve = c.top === 'vest' ? '#5B7FA6' : c.top === 'lab' || c.top === 'space' ? white : c.top === 'uniform' ? '#FFFFFF' : main, leg = c.top === 'space' ? white : c.top === 'uniform' ? main : c.top === 'sport' ? main : c.top === 'vest' ? '#34506E' : '#2F4A60', bare = c.top === 'tee' || c.top === 'uniform' || c.top === 'sport';
    const hp = R.hips = G(base, 0, .74, 0), tr = R.torso = G(hp, 0, .74, 0), hd = R.head = G(tr, 0, 1.33, 0);
    lathe(tr, sleeve, [[0, .64], [.22, .65], [.265, .72], [.27, .86], [.285, 1.04], [.27, 1.17], [.19, 1.27], [.11, 1.31], [0, 1.32]], 0, 0, 0, .78); cyl(tr, sk, .1, .11, .12, 0, 1.33, 0);
    if (!R.sit || 1) lathe(hp, leg, [[0, .56], [.17, .57], [.26, .64], [.272, .74], [.2, .78]], 0, 0, 0, .8);
    const HY = 1.68; H = { r: .37, y: HY, ey: HY + .01, ez: .345, gap: .145, top: .37 };
    sph(hd, sk, .37, 0, HY, 0, 1, 1.06, .97); sph(hd, sk, .2, 0, HY - .2, .08, 1.15, .8, 1); [-1, 1].forEach(k => { sph(hd, sk, .08, k * .39, HY - .05, .01, .6, 1, .8); }); sph(hd, new T.Color(sk).multiplyScalar(.93), .042, 0, HY - .075, .37, 1, .85, .9);
    [-1, 1].forEach(k => sph(hd, new T.Color(sk).lerp(new T.Color('#E8695A'), .28), .06, k * .2, HY - .1, .285, 1, .7, .4, 0, k * .6, 0));
    face(hd, { gap: .145, y: HY + .015, z: .335, r: .052, brow: c.hair === 'none' || c.hair === 'scarf' ? '#2A1D17' : new T.Color(c.hcol).multiplyScalar(.8), my: HY - .175, mz: .312, mw: .088 });
    arms(tr, .325, 1.18, .4, .085, sleeve, bare ? sk : sleeve, sk, .085); if (bare) ['L', 'R'].forEach((n, i) => cyl(R['a' + n], sleeve, .098, .108, .2, (i ? 1 : -1) * .325, 1.09, 0));
    legs(hp, .135, .7, .108, leg, c.top === 'space' ? '#C9D6DA' : INK, .13, c.aid === 'blade' && !R.sit ? (g, x) => { cps(g, leg, .108, .14, x, .58, 0); cyl(g, '#B8C4CC', .06, .08, .1, x, .43, 0); tor(g, '#2B3646', .17, .03, x, .25, -.1, 0, Math.PI / 2, -1.1, 2.3); bx(g, '#2B3646', .09, .035, .24, x, .05, .06); } : null);
    if (c.top === 'sport' && !R.sit) ['L', 'R'].forEach((n, i) => cps(R['l' + n], sk, .1, .14, (i ? 1 : -1) * .135, .3, 0));
    if (c.top === 'sport') { [.92, .99].forEach((y, i) => tor(tr, i ? '#F2A93B' : '#FFFFFF', .272 + i * .006, .02, 0, y, 0, Math.PI / 2, 0, 0, 0, 1, .8, 1)); tor(tr, '#FFFFFF', .13, .025, 0, 1.29, .01, 1.35); }
    if (c.top === 'lab') { lathe(tr, white, [[.25, .46], [.29, .47], [.285, .7], [.285, .9]], 0, 0, 0, .84); bx(tr, main, .13, .34, .03, 0, 1.08, .2, -.1); [-1, 1].forEach(k => bx(tr, '#E3EAEE', .1, .3, .03, k * .095, 1.1, .205, -.12, 0, k * .28)); bx(tr, '#DCE5EA', .13, .1, .02, .14, .74, .225); }
    if (c.top === 'uniform') { con(tr, main, .06, .36, 0, 1.03, .225, Math.PI - .04, 0, 0, 1, 1, .4); sph(tr, main, .045, 0, 1.22, .19); [-1, 1].forEach(k => con(tr, '#FFFFFF', .08, .12, k * .075, 1.27, .13, .4, 0, k * 2.1)); }
    if (c.top === 'hoodie') { tor(tr, main, .2, .085, 0, 1.28, -.05, 1.25, 0, 0, 0, 1.05, 1, 1); bx(tr, new T.Color(main).multiplyScalar(.86), .3, .16, .04, 0, .84, .215, 0, 0, 0, .02); [-1, 1].forEach(k => cps(tr, '#FFFFFF', .012, .14, k * .06, 1.13, .235)); }
    if (c.top === 'vest') { lathe(tr, main, [[.275, .7], [.285, .86], [.3, 1.04], [.285, 1.17], [.2, 1.28]], 0, 0, 0, .82); [.84, 1].forEach(y => tor(tr, '#F4F7F2', .283 + (y - .84) * .06, .022, 0, y, 0, Math.PI / 2, 0, 0, 0, 1, .82, 1)); bx(tr, '#5B7FA6', .05, .5, .02, 0, .98, .236, 0, 0, 0, .008); }
    if (c.top === 'space') { bx(tr, main, .28, .18, .07, 0, 1.02, .22); [-.07, 0, .07].forEach((x, i) => sph(tr, ['#F2A93B', '#FFFFFF', '#4FA3D1'][i], .022, x, 1.03, .26)); bx(tr, '#C9D6DA', .42, .5, .2, 0, 1.02, -.3); tor(tr, '#C9D6DA', .2, .05, 0, 1.33, 0, Math.PI / 2); const h = new T.Mesh(new T.SphereGeometry(.52, seg(26), seg(20)), new T.MeshStandardMaterial({ color: 0xCDEBF5, transparent: true, opacity: .2, roughness: .05, depthWrite: false })); h.position.set(0, HY - hd.y, 0); h.renderOrder = 2; hd.g.add(h); }
    const h = c.hcol, hr = c.hair, sc = main;
    if (!['none', 'scarf'].includes(hr)) { const t = hr === 'buzz' ? .383 : .415; dome(hd, h, t, 1.66, 0, HY + .035, -.02, -.5, 1, 1.03, 1); if (hr !== 'buzz') [[-.17, .27, .25, .5], [0, .3, .28, .1], [.16, .28, .25, -.4]].forEach(([x, y, z, r]) => sph(hd, h, .13, x, HY + y, z, 1.25, .55, .8, .5, 0, r)); }
    if (hr === 'bob' || hr === 'long') { const l = hr === 'long' ? .5 : .16, y = hr === 'long' ? -.33 : -.13; cps(hd, h, .27, l, 0, HY + y, -.17, 0, 0, 0, 1.32, 1, .62); [-1, 1].forEach(k => cps(hd, h, .1, l * .8 + .08, k * .335, HY + y * .75, -.02, 0, 0, k * .05)); }
    if (hr === 'pony') { tor(hd, main, .085, .03, 0, HY + .2, -.4, .5, 0, 0); const p = G(hd, 0, HY + .2, -.4); cps(p, h, .12, .32, 0, HY - .06, -.5, .22); sph(p, h, .07, 0, HY - .32, -.56); R.tail.push(p); }
    if (hr === 'plaits') [-1, 1].forEach(k => { const p = G(hd, k * .34, HY - .1, -.08); [0, 1, 2].forEach(i => sph(p, h, .095 - i * .008, k * .36, HY - .2 - i * .14, -.06, 1, .95, 1)); sph(p, main, .062, k * .36, HY - .61, -.06); R.tail.push(p); });
    if (hr === 'bun') { sph(hd, h, .17, 0, HY + .4, -.14); tor(hd, main, .11, .025, 0, HY + .31, -.11, 1.2, 0, 0); }
    if (hr === 'curly') for (let i = 0; i < 17; i++) { const a = i * 2.4, r = i < 10 ? .345 : .2; sph(hd, h, .135, Math.cos(a) * r, HY + .17 + (i >= 10 ? .19 : i % 3 * .05), Math.sin(a) * r * .9 - .08); }
    if (hr === 'scarf') { dome(hd, sc, .425, 1.75, 0, HY + .02, -.03, -.36, 1, 1.03, 1); tor(hd, sc, .29, .1, 0, HY - .33, -.02, 1.45); sph(hd, sc, .34, 0, HY - .16, -.17, 1.05, 1.15, .72); sph(tr, sc, .25, 0, 1.24, .06, 1.15, .5, .95); }
    if (c.aid === 'hearing') [-1, 1].forEach(k => { tor(hd, main === '#FFFFFF' ? '#4FA3D1' : main, .058, .018, k * .395, HY + .01, -.04, 0, Math.PI / 2, 0, 4); sph(hd, '#E9EEF2', .03, k * .4, HY - .03, .01); });
    if (c.aid === 'cane') { cyl(R.eR, '#FFFFFF', .018, .018, .95, .325, .3, .34, -.62, 0, 0); cyl(R.eR, '#E5484D', .02, .02, .2, .325, .02, .54, -.62, 0, 0); cyl(R.eR, INK, .026, .026, .16, .325, .67, .07, -.62, 0, 0); }
  } else if (K === 'robot') {
    const hp = R.hips = G(base, 0, .62, 0), tr = R.torso = G(hp, 0, .62, 0), hd = R.head = G(tr, 0, 1.28, 0), HY = 1.62; H = { r: .4, y: HY, ey: HY, ez: .36, gap: .15, top: .3 };
    bx(hd, '#E8EEF4', .8, .62, .58, 0, HY, 0, 0, 0, 0, .17); bx(hd, '#1B2B4B', .62, .4, .08, 0, HY, .27, 0, 0, 0, .035); [-1, 1].forEach(k => { cyl(hd, main, .1, .1, .08, k * .43, HY, 0, 0, 0, Math.PI / 2); });
    face(hd, { gap: .15, y: HY + .045, z: .325, r: .062, col: '#7FE3FF', led: 1, turn: 0, my: HY - .1, mz: .322, mw: .075, mc: 0x7FE3FF });
    const an = G(hd, 0, HY + .3, 0); cyl(an, '#8FA3B8', .02, .025, .2, 0, HY + .4, 0); sph(an, main, .07, 0, HY + .53, 0); R.tail.push(an); cyl(tr, '#8FA3B8', .1, .12, .12, 0, 1.28, 0);
    bx(tr, main, .72, .6, .48, 0, .93, 0, 0, 0, 0, .14); bx(tr, '#FFFFFF', .34, .22, .05, 0, .98, .23, 0, 0, 0, .02); [['#F2A93B', -.09], ['#5FAF82', 0], ['#4FA3D1', .09]].forEach(([k, x]) => sph(tr, k, .032, x, .98, .262)); arms(tr, .46, 1.12, .4, .08, '#8FA3B8', '#C5D0DC', '#5C7088', .1);
    if (R.sit) legs(hp, .16, .62, .1, '#8FA3B8', '#5C7088'); else { cyl(hp, '#8FA3B8', .2, .14, .14, 0, .58, 0); const w = G(hp, 0, .28, 0); sph(w, '#3A4C66', .28, 0, .28, 0); [-1, 1].forEach(k => cyl(w, main, .15, .15, .04, k * .255, .28, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 6; i++) sph(w, '#8FA3B8', .035, 0, .28 + Math.cos(i * 1.047) * .27, Math.sin(i * 1.047) * .27); R.roll = w.g; R.bob = .5; }
  } else if (K === 'rover') {
    const hp = R.hips = G(base, 0, .5, 0), tr = R.torso = G(hp, 0, .5, 0), hd = R.head = G(tr, 0, 1.18, .1), HY = 1.52; H = { r: .36, y: HY, ey: HY, ez: .32, gap: .19, top: .24 };
    bx(tr, main, 1, .36, .86, 0, .66, 0, 0, 0, 0, .12); bx(tr, '#1F3F7A', 1.16, .04, .66, 0, .87, -.16, .06, 0, 0, .015); [-.28, 0, .28].forEach(x => bx(tr, '#6FA4F0', .02, .046, .64, x, .872, -.16, .06, 0, 0, .004)); bx(tr, '#FFFFFF', .34, .14, .05, 0, .68, .43, 0, 0, 0, .02); cyl(tr, '#C5D0DC', .055, .07, .38, 0, 1.02, .1);
    [-1, 1].forEach(k => { cyl(hd, '#E8EEF4', .22, .22, .26, k * .2, HY, .1, Math.PI / 2); tor(hd, main, .2, .035, k * .2, HY, .24); cyl(hd, '#16294A', .175, .175, .02, k * .2, HY, .235, Math.PI / 2); }); bx(hd, '#8FA3B8', .2, .12, .2, 0, HY - .03, 0); cyl(hd, '#8FA3B8', .05, .05, .2, 0, HY - .22, .04); const di = G(hd, .1, HY + .2, -.05); cyl(di, '#8FA3B8', .015, .02, .2, .1, HY + .3, -.05); dome(di, '#FFFFFF', .14, 1, .1, HY + .5, -.05, Math.PI - .5); R.tail.push(di);
    face(hd, { gap: .2, y: HY, z: .255, r: .085, col: '#7FE3FF', led: 1, turn: 0 }); arms(tr, .34, .78, .34, .055, '#C5D0DC', '#8FA3B8', main, .085); ['L', 'R'].forEach(n => { R['a' + n].g.position.z += .46; }); [-1, 1].forEach(k => { bx(hp, '#8FA3B8', .07, .07, .74, k * .46, .4, 0); [-.32, 0, .32].forEach(z => cyl(hp, '#8FA3B8', .03, .03, .24, k * .46, .3, z)); cyl(hp, '#8FA3B8', .05, .05, .14, k * .46, .46, 0); });
    [-1, 1].forEach(k => [-.32, 0, .32].forEach(z => { const w = G(hp, k * .56, .2, z); cyl(w, '#2B3A55', .2, .2, .16, k * .56, .2, z, 0, 0, Math.PI / 2); cyl(w, '#C5D0DC', .1, .1, .18, k * .56, .2, z, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) bx(w, '#46587A', .17, .05, .05, k * .56, .2 + Math.cos(i * .785) * .2, z + Math.sin(i * .785) * .2, i * .785); R.wheels.push(w.g); })); R.bob = .35; R.rov = 1;
  } else if (K === 'owl' || K === 'magpie') {
    const ow = K === 'owl', body = ow ? main : '#2C6FD6', cap = ow ? main : '#8E3B24', wing = ow ? new T.Color(main).multiplyScalar(.82) : '#7E3420', bel = ow ? '#FBE9CF' : '#5E9BEF', beak = ow ? '#F2A93B' : '#E2402F';
    const hp = R.hips = G(base, 0, .3, 0), tr = R.torso = G(hp, 0, .3, 0), hd = R.head = G(tr, 0, 1.18, 0), HY = ow ? 1.52 : 1.56; H = { r: ow ? .44 : .36, y: HY, ey: HY + .03, ez: ow ? .42 : .345, gap: ow ? .17 : .165, top: ow ? .42 : .36 };
    if (ow) { sph(tr, body, .5, 0, .8, 0, .98, 1.16, .88); sph(tr, bel, .38, 0, .74, .17, .98, 1.12, .8); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r % 2; i++) sph(tr, '#E8C79A', .035, (i - (3 - r % 2) / 2) * .13, .94 - r * .16, .47 - Math.abs(i - (3 - r % 2) / 2) * .035 - r * .004, 1, .7, .4); sph(hd, body, .44, 0, HY, 0, 1.08, .95, .94); [-1, 1].forEach(k => { sph(hd, '#FFF4E2', .2, k * .18, HY + .02, .3, 1, 1.05, .5); const e = G(hd, k * .28, HY + .33, 0); con(e, body, .1, .28, k * .31, HY + .42, 0, 0, 0, -k * .42); R.ears.push(e); }); }
    else { sph(tr, body, .4, 0, .82, 0, .96, 1.2, .9); sph(tr, bel, .3, 0, .78, .14, 1, 1.18, .82); sph(hd, cap, .36, 0, HY, 0, 1, 1.02, .98); sph(hd, cap, .3, 0, 1.24, .02, 1.02, .7, .95); [-.06, .05, 0].forEach((x, i) => con(hd, cap, .05, .2, x, HY + .38, -.08 - i * .05, -.5 - i * .15, 0, -x * 4)); const tl = G(tr, 0, .55, -.28); [[-.12, .62, .1], [.12, .62, .1], [0, .86, 0]].forEach(([x, l, z]) => { cps(tl, '#3F82E6', .075, l, x, .5 - l * .38, -.42 - l * .32 + z, .72, 0, 0, 1, 1, .4); sph(tl, '#FFFFFF', .078, x, .5 - l * .76, -.42 - l * .65 + z, 1, 1.1, .5, .72); }); R.tail.push(tl); }
    face(hd, ow ? { gap: .17, y: HY + .03, z: .4, r: .078, turn: .15, white: .12, brow: new T.Color(main).multiplyScalar(.6), by: .19, bw: .1 } : { gap: .165, y: HY + .03, z: .325, r: .056, turn: .3, white: .088, wcol: 0xE2402F, brow: '#5E2414', by: .12, bw: .08 });
    const jw = R.jaw = G(hd, 0, HY - .1, .36); con(hd, beak, ow ? .075 : .085, ow ? .2 : .3, 0, HY - .09, ow ? .47 : .47, ow ? 2.3 : Math.PI / 2 + .12, 0, 0, 1, 1, .8); con(jw, new T.Color(beak).multiplyScalar(.82), ow ? .05 : .062, ow ? .13 : .22, 0, HY - .135, ow ? .44 : .44, ow ? 2.2 : Math.PI / 2 + .1, 0, 0, 1, 1, .6);
    ['L', 'R'].forEach((n, i) => { const k = i ? 1 : -1, x = ow ? .44 : .36, a = G(tr, k * x, 1.1, 0); sph(a, wing, .24, k * (x + .05), .84, -.02, .42, 1.45, .95); sph(a, ow ? wing : '#2C6FD6', .15, k * (x + .04), .58, -.05, .42, 1.3, .85); if (!ow) sph(a, '#FFFFFF', .05, k * (x + .06), .42, -.06, .5, 1, .8); R['a' + n] = a; }); R.wing = 1;
    ['L', 'R'].forEach((n, i) => { const k = i ? 1 : -1, g = G(hp, k * .17, .34, .04); cyl(g, beak, .038, .038, .4, k * .17, .24, .04); [-.4, 0, .4].forEach(r => cps(g, beak, .035, .11, k * .17 + Math.sin(r) * .08, .04, .12, Math.PI / 2, 0, -r)); R['l' + n] = g; }); if (!ow) scarf(tr, 1.16, .27);
  } else {
    /* furry and shelled friends share one body plan */
    const Z = { leopard: { b: '#EBB45C', l: '#FFF3DC', f: '#EBB45C', paw: '#FFF3DC' }, langur: { b: '#5B514E', l: '#8B7F7A', f: '#4A3E4E', paw: '#3A3036' }, squirrel: { b: '#A9845E', l: '#F6E7CE', f: '#A9845E', paw: '#D9B88F' }, turtle: { b: '#6FA88F', l: '#F3E3B0', f: '#6FA88F', paw: '#5B937B' } }[K];
    const hy = .4, hp = R.hips = G(base, 0, hy, 0), tr = R.torso = G(hp, 0, hy, 0), hd = R.head = G(tr, 0, 1.2, 0), HY = 1.55, hr = K === 'turtle' ? .37 : .4; H = { r: hr, y: HY, ey: HY + .03, ez: hr * .93, gap: .165, top: hr };
    if (K !== 'turtle') { sph(tr, Z.b, .37, 0, .78, 0, .95, 1.22, .86); sph(tr, Z.l, .27, 0, .76, .13, .95, 1.25, .8); }
    sph(hd, Z.b, hr, 0, HY, 0, 1.06, .98, .95); legs(hp, .18, hy, .12, Z.b, Z.paw, .135); if (K !== 'turtle') arms(tr, .36, 1.1, .36, .088, Z.b, Z.b, Z.paw, .098);
    const fc = { gap: .165, y: HY + .035, z: hr * .915, r: .06, brow: '#5a3b1c', my: HY - .19, mz: hr * .98, mw: .075 };
    if (K === 'leopard') {
      [-1, 1].forEach(k => { const e = G(hd, k * .27, HY + .3, -.02); sph(e, Z.b, .13, k * .29, HY + .36, -.03, 1, 1, .5); sph(e, '#5a3b1c', .075, k * .29, HY + .365, .02, 1, 1, .4); R.ears.push(e); sph(hd, '#FFF3DC', .125, k * .085, HY - .13, .315, 1, .82, .75); [0, 1].forEach(i => sph(hd, '#5a3b1c', .012, k * (.1 + i * .05), HY - .115 - i * .035, .405 - i * .012)); }); sph(hd, '#FFF3DC', .1, 0, HY - .22, .27, 1.2, .8, .8); sph(hd, '#4A2A20', .052, 0, HY - .055, .405, 1.25, .8, .7);
      const ro = (o, cx, cy, cz, rx, ry, rz, a, b, r) => { const x = Math.cos(b) * Math.sin(a), y = Math.sin(b), z = Math.cos(b) * Math.cos(a), p = f => [cx + x * rx * f, cy + y * ry * f, cz + z * rz * f]; sph(o, '#4A2F1B', r, ...p(.99), 1, 1, 1); sph(o, '#D7973F', r * .62, ...p(1.035), 1, 1, 1); };
      for (let i = 0; i < 15; i++) { const a = 1.05 + (i % 5) * 1.05, b = -.55 + Math.floor(i / 5) * .55 + (i % 2) * .16; ro(tr, 0, .78, 0, .352, .452, .318, a, b, .052); } for (let i = 0; i < 9; i++) ro(hd, 0, HY, 0, .424, .392, .38, 1.5 + (i % 5) * .8, .15 + (i % 3) * .38, .045); [-.13, 0, .13].forEach(x => sph(hd, '#4A2F1B', .026, x, HY + .32 - Math.abs(x) * .3, .245, 1, 1.5, .6)); ['L', 'R'].forEach((n, i) => [1.02, .92].forEach(y => sph(R['a' + n], '#4A2F1B', .034, (i ? 1 : -1) * .43, y, .02)));
tr.ring = '#4A2F1B'; chain(tr, [[0, .5, -.26], [0, .38, -.46], [0, .4, -.68], [0, .56, -.84], [0, .78, -.9], [0, .98, -.84]], .058, Z.b, '#4A2F1B'); face(hd, { ...fc, my: HY - .19, mz: .385, mw: .05 }); scarf(tr, 1.17, .27);
    }
    if (K === 'langur') {
      for (let i = 0; i < 11; i++) { const a = (i - 5) * .42; sph(hd, '#F2EBDF', .12, Math.sin(a) * .4, HY - .12 + (1 - Math.cos(a)) * .13 - (Math.abs(a) < .9 ? .1 : 0), Math.cos(a) * .13 + .03, .9, 1.15, .7); } sph(hd, Z.f, .3, 0, HY - .01, .17, 1.02, 1, .78); sph(hd, '#6B5A70', .15, 0, HY - .13, .33, 1.1, .75, .55); [-1, 1].forEach(k => { sph(hd, '#3A3036', .014, k * .03, HY - .085, .415); const e = G(hd, k * .4, HY + .05, -.02); sph(e, Z.f, .09, k * .43, HY + .06, -.02, .5, 1, .9); R.ears.push(e); }); for (let i = 0; i < 5; i++) con(hd, Z.b, .09, .24, (i - 2) * .11, HY + .4 - Math.abs(i - 2) * .035, -.03, -.25, 0, -(i - 2) * .22);
chain(tr, [[0, .5, -.26], [0, .3, -.46], [0, .3, -.72], [0, .52, -.9], [0, .82, -.94], [0, 1.1, -.86], [0, 1.3, -.7]], .046, Z.b, '#E5DDD0'); face(hd, { ...fc, z: .375, r: .055, white: .078, wcol: 0xF3D9A2, brow: '#2A2028', my: HY - .165, mz: .41, mw: .07, mc: 0xE8B7B0 }); scarf(tr, 1.15, .27);
    }
    if (K === 'squirrel') {
      [-1, 1].forEach(k => { const e = G(hd, k * .24, HY + .32, 0); sph(e, Z.b, .1, k * .25, HY + .41, 0, .85, 1.35, .5); sph(e, '#E8B7A0', .055, k * .25, HY + .41, .035, .8, 1.3, .4); R.ears.push(e); sph(hd, '#F6E7CE', .14, k * .14, HY - .12, .27, 1, .85, .7); }); sph(hd, '#F6E7CE', .1, 0, HY - .11, .33, 1, .8, .7); sph(hd, '#5a3b1c', .04, 0, HY - .055, .395, 1.2, .8, .7); [-.03, .03].forEach(x => bx(hd, '#FFFFFF', .045, .06, .02, x * .8, HY - .235, .355, .1, 0, 0, .008));
      [-.12, 0, .12].forEach(x => { tor(tr, '#FFF3DC', .51, .03, x, .8, x ? .19 : .172, 0, Math.PI / 2, -.75, 1.5); tor(hd, '#FFF3DC', x ? .37 : .388, .024, x, HY, 0, 0, Math.PI / 2, -.35, 1.75); }); let p = G(tr, 0, .48, -.26); [[.5, -.42, .17], [.74, -.55, .23], [1.02, -.56, .25], [1.28, -.48, .21], [1.42, -.36, .14]].forEach(([y, z, r], i) => { sph(p, i % 2 ? '#C49B6C' : '#A9845E', r, 0, y, z, .85, 1.05, .9); sph(p, '#F6E7CE', r * .72, 0, y + .02, z - r * .42, .7, 1, .8); }); R.tail.push(p); R.puff = 1; face(hd, { ...fc, r: .068, z: .37, my: HY - .175, mz: .375, mw: .055 }); scarf(tr, 1.15, .27);
    }
    if (K === 'turtle') {
      sph(tr, '#7B5A3A', .5, 0, .8, -.1, .98, 1.12, .62); tor(tr, '#C99A5B', .45, .06, 0, .8, .04, 0, 0, 0, 0, .98, 1.14, 1); sph(tr, '#F3E3B0', .43, 0, .8, .05, .94, 1.12, .6); [.62, .82, 1.02].forEach(y => bx(tr, '#DDC98C', .5 - Math.abs(y - .82) * .5, .018, .02, 0, y, .312 - Math.abs(y - .82) * .14, 0, 0, 0, .006)); bx(tr, '#DDC98C', .018, .62, .02, 0, .82, .308, 0, 0, 0, .006); [[0, .82, -.42, .17], [0, 1.12, -.34, .13], [0, .5, -.34, .13], [-.25, .97, -.31, .13], [.25, .97, -.31, .13], [-.25, .67, -.31, .13], [.25, .67, -.31, .13]].forEach(([x, y, z, r]) => add(tr, new T.SphereGeometry(r, 6, 5), '#A87B4C', x, y, z, 0, 0, 0, 1, 1, .32));
      for (let i = 0; i < 9; i++) { const a = 1.4 + (i % 5) * .85; const v = .2 + (i % 3) * .3; sph(hd, '#558A72', .065, Math.sin(a) * Math.cos(v) * .365, HY + Math.sin(v) * .335, Math.cos(a) * Math.cos(v) * .325, 1, 1, 1); } con(hd, '#E9C46A', .07, .12, 0, HY - .075, .39, 2, 0, 0, 1.2, 1, .8); [-1, 1].forEach(k => sph(hd, '#F0A68C', .055, k * .22, HY - .09, .28, 1, .7, .4, 0, k * .5)); sph(hp, Z.b, .06, 0, .36, -.36, .8, .8, 1.8);
      ['L', 'R'].forEach((n, i) => { const k = i ? 1 : -1, a = G(tr, k * .4, 1.06, .02); sph(a, Z.b, .13, k * .43, 1.0, .02, .9, 1.1, .7); const e = G(a, k * .46, .92, .02); sph(e, Z.paw, .17, k * .5, .76, .02, .72, 1.6, .3, 0, 0, k * .15); [[.02, .82], [.06, .7], [.0, .62]].forEach(([x, y]) => sph(e, '#46785F', .034, k * (.49 + x), y, .065, 1, 1, .5)); R['a' + n] = a; R['e' + n] = e; }); face(hd, { ...fc, z: .335, r: .066, brow: '#3F6E58', my: HY - .19, mz: .325, mw: .08 });
    }
  }
  /* hats and glasses fit whatever head is under them */
  const hd = R.head, t = K === 'person' && c.hair !== 'none' && c.hair !== 'buzz' ? .05 : .01, x = c.extra;
  if (x === 'glasses') { [-1, 1].forEach(k => { tor(hd, INK, .1, .016, k * H.gap, H.ey, H.ez + .035, 0, k * .16, 0); cyl(hd, INK, .012, .012, H.r, k * (H.r * .96), H.ey + .02, H.ez * .5, Math.PI / 2, 0, 0); }); cyl(hd, INK, .012, .012, H.gap * .8, 0, H.ey + .01, H.ez + .05, 0, 0, Math.PI / 2); }
  if (x === 'goggles') { tor(hd, INK, H.r * 1.05, .03, 0, H.ey, 0, Math.PI / 2, 0, 0, 0, 1.02, .98, 1.4); const m = new T.Mesh(roundBox(T, H.gap * 3.7, .24, .12, .05), new T.MeshStandardMaterial({ color: 0x7FD3E0, transparent: true, opacity: .42, roughness: .08, depthWrite: false })); m.position.set(-hd.x, H.ey - hd.y, H.ez + .06 - hd.z); m.renderOrder = 3; hd.g.add(m); }
  if (x === 'cap') { dome(hd, main, H.r * 1.1 + t, 1.42, 0, H.y + .07, -.01, -.12, 1, H.top / H.r, 1); cyl(hd, new T.Color(main).multiplyScalar(.84), H.r * .84, H.r * .84, .04, 0, H.y + H.top * .52, H.r * .86, .12, 0, 0, 1, 1, .85); sph(hd, new T.Color(main).multiplyScalar(.84), .04, 0, H.y + H.top * 1.12 + .07 + t, -.05); }
  if (x === 'hardhat') { const y = '#F5B82E'; dome(hd, y, H.r * 1.14 + t, 1.4, 0, H.y + .09, -.01, -.05, 1, H.top / H.r, 1.04); tor(hd, y, H.r * 1.12 + t, .035, 0, H.y + .14, 0, Math.PI / 2, 0, 0, 0, 1, 1.06, 1); [-.1, 0, .1].forEach(k => tor(hd, '#FFD257', H.r * 1.14 + t, .022, k, H.y + .09, 0, 0, Math.PI / 2, .5, 2.1, 1.02, H.top / H.r, 1)); bx(hd, y, H.r * 1.3, .035, .22, 0, H.y + .15, H.r * 1.12, .15, 0, 0, .015); }
  if (x === 'grad') { const y = H.y + H.top + t; cyl(hd, INK, H.r * .72, H.r * .84, .2, 0, y - .02, -.02); bx(hd, INK, .92, .04, .92, 0, y + .1, -.02, 0, .785, 0, .012); sph(hd, '#F2A93B', .035, 0, y + .135, -.02); const ts = G(hd, .42, y + .12, .1); cyl(ts, '#F2A93B', .01, .01, .26, .42, y - .02, .1); cps(ts, '#F2A93B', .028, .08, .42, y - .18, .1); R.tail.push(ts); }
  if (x === 'phones') { tor(hd, INK, H.r * 1.14 + t, .032, 0, H.y, 0, 0, 0, 0, Math.PI, 1, H.top / H.r, 1); [-1, 1].forEach(k => { cyl(hd, main, .13, .13, .09, k * (H.r * 1.1), H.y - .01, 0, 0, 0, Math.PI / 2); cyl(hd, INK, .1, .1, .12, k * (H.r * 1.07), H.y - .01, 0, 0, 0, Math.PI / 2); }); }
  if (x === 'flower') { const fx = H.r * .82, fy = H.y + H.top * .52, fz = H.r * .55; for (let i = 0; i < 5; i++) { const a = i * 1.2566; sph(hd, '#FFFFFF', .07, fx + Math.cos(a) * .065, fy + Math.sin(a) * .075, fz + .02, 1, 1, .4, 0, .6); } sph(hd, '#F7C948', .045, fx + .02, fy, fz + .05); }
  /* wheelchair: sit, feet on the rest, hands near the rims */
  if (R.sit) { const seat = .56, up = seat + .08 - (K === 'person' ? .6 : K === 'robot' ? .55 : .34); R.hips.g.position.y += up; const ch = G(base, 0, 0, 0); bx(ch, '#2F4A60', .66, .09, .56, 0, seat, .04); bx(ch, main === '#12324A' ? '#4FA3D1' : main, .64, .52, .07, 0, seat + .32, -.27, -.08); [-1, 1].forEach(k => { bx(ch, '#5C7088', .05, .04, .44, k * .37, seat + .22, -.02); cyl(ch, '#8FA3B8', .02, .02, .5, k * .26, .33, .36, -.35); bx(ch, '#2F4A60', .2, .03, .2, k * .14, .13, .5, .1); cyl(ch, '#5C7088', .022, .022, .2, k * .33, seat + .56, -.38, Math.PI / 2); const fw = G(base, k * .26, .09, .36); tor(fw, '#2B3A55', .065, .026, k * .26, .09, .36, 0, Math.PI / 2); R.wheels.push(fw.g); const w = G(base, k * .44, .4, -.06); tor(w, '#2B3A55', .38, .038, k * .44, .4, -.06, 0, Math.PI / 2); tor(w, '#C5D0DC', .33, .012, k * .475, .4, -.06, 0, Math.PI / 2); cyl(w, '#C5D0DC', .045, .045, .08, k * .44, .4, -.06, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) cyl(w, '#C5D0DC', .008, .008, .74, k * .44, .4, -.06, i * .628); R.wheels.push(w.g); }); }
  groups.forEach(o => { if (o.parts.length) { const m = mergeParts(T, o.parts, mat); m.castShadow = m.receiveShadow = true; o.g.add(m); } });
  return R;
}
/* returns { g, act(name), mode(name), set(cfg) }; feet at y = 0.
   act: 'jump' (a happy move, a different one each time), 'think' (curious, never sad), 'wave', 'cheer' (big finish).
   mode: 'run' | 'push' | 'pull' | 'swim' | 'ride' | null. Moving g.position makes the character walk by itself. */
function Avatar(S, parent, cfg) {
  const { T } = S, g = new T.Group(); (parent || S.root).add(g);
  let R, B, st8 = 'idle', e = 0, last = -1, md = null, ph = Math.random() * 6, bl = 1.5 + Math.random() * 3, bt = 0, gz = 0, gt = 3, gy = 0, wk = 0, sp = 0, lx = null, lz = 0, tm = 0, sh = null;
  const J = {}; ['ax', 'az', 'ae', 'bx', 'bz', 'be', 'hx', 'hy', 'hz', 'tx', 'ty', 'tz', 'll', 'lr', 'br'].forEach(k => J[k] = spr(k[0] === 'h' ? 150 : k[0] === 't' ? 190 : 210, k[0] === 'h' ? .62 : .68)); J.sq = spr(420, .42); J.tl = spr(60, .35); J.ly = spr(140, .8);
  { sh = S.blob ? S.blob(.62, .3) : null; if (sh) { sh.position.y = .015; g.add(sh); } }
  function set(c) { if (B) S.free(B); R = buildAvatar(S, avFix(c)); B = new T.Group(); B.add(R.base.g); g.add(B); pose(0, 0); }
  const HAPPY = ['hop', 'spin', 'pump', 'clap'];
  /* target pose for this moment: a = left arm, b = right arm (x forward, z out to the side, e elbow), h head, t torso, l legs, sq squash */
  function pose(dt, s) {
    const p = { ax: .02, az: .1, ae: -.18, bx: .02, bz: .1, be: -.18, hx: 0, hy: 0, hz: 0, tx: 0, ty: 0, tz: 0, ll: 0, lr: 0, sq: 0, br: 0 }; let y = 0, turn = 0, m = 'smile', jaw = 0;
    const both = (x, z, el) => { p.ax = p.bx = x; p.az = p.bz = z; p.ae = p.be = el; };
    if (R.wing) { p.az = p.bz = .05; }
    if (R.sit) both(-.32, .2, -.55);
    /* breathing, slow weight shift, a glance now and then */
    const b = Math.sin(s * 1.75 + ph); if (s) { p.tz = Math.sin(s * .8 + ph) * .022; p.hz = Math.sin(s * .8 + ph - .5) * .03; p.az += b * .02; p.bz += b * .02; p.hy = gz; }
    /* walking comes from how fast the character is really moving */
    const run = md === 'run', go = run ? 1 : Math.min(1, sp / 1.6); if (go > .05 && !R.sit && st8 === 'idle') { const k = Math.sin(wk), a = go * (run ? .95 : .62); p.ll = k * a; p.lr = -k * a; p.ax = -k * a * .9; p.bx = k * a * .9; p.ae = p.be = run ? -1.35 : -.35; p.tx = run ? .16 : .06; p.ty = k * .1 * go; y += Math.abs(Math.cos(wk)) * (run ? .13 : .05) * go * R.bob; p.hz = 0; }
    if (md === 'push') { both(-1.35, .12, -.12); p.tx = .2; if (go <= .05) { p.ll = -.3; p.lr = .28; } } if (md === 'pull') { both(-1.02, .06, -.12); p.tx = -.2 + Math.sin(s * 2.4) * .03; p.ll = -.38; p.lr = .22; }
    if (md === 'swim') { const k = Math.sin(s * 2.6); both(-.5 + k * .5, 1.15 + k * .4, -.2); p.ll = k * .4; p.lr = -k * .4; p.hx = -.12; } if (md === 'ride') { p.az = p.bz = .42; p.ll = -.12; p.lr = .12; }
    if (st8 !== 'idle') { let end = 1.1; e += dt;
      if (st8 === 'hop' || st8 === 'spin' || st8 === 'cheer') { const c0 = .15, air = st8 === 'spin' ? .5 : .42, n = st8 === 'cheer' ? 3 : 1, u = e % (c0 + air + .12), i = Math.floor(e / (c0 + air + .12)); end = n * (c0 + air + .12) + .38; m = 'open'; jaw = 1; p.br = .03;
        if (i < n) { if (u < c0) { p.sq = -.13; both(.5, .3, -.3); } else if (u < c0 + air) { const k = (u - c0) / air; y += (st8 === 'spin' ? .5 : .46) * 4 * k * (1 - k) * (R.sit ? .35 : 1); p.sq = .09; both(-.3, R.wing ? 1.7 : 2.55, -.25); p.ll = -.35; p.lr = .3; if (st8 === 'spin' || (st8 === 'cheer' && i === 1)) turn = Math.PI * 2 * (k * k * (3 - 2 * k)); } else { p.sq = -.12; both(-.4, 1.9, -.4); } } else both(-.3, 1.1, -.5); }
      if (st8 === 'pump') { end = 1.15; m = 'open'; jaw = 1; const k = Math.sin(Math.min(1, e / .95) * Math.PI * 4 - 1.2); p.bx = -2.5 + k * .45; p.bz = .25; p.be = -1.1 - k * .5; p.ax = .15; p.ae = -.9; p.tz = -.07; p.ty = .16; p.sq = k * .05; y += Math.max(0, k) * .06; p.hx = -.12; p.br = .03; if (R.wing) p.bz = 1.9; }
      if (st8 === 'clap') { end = 1.25; m = 'open'; jaw = 1; const k = Math.sin(e * 17); both(-1.45, -.12 + Math.max(0, k) * .4, -.5); if (R.wing) both(-.6, .5 + k * .5, 0); p.sq = k * .025; p.hz = Math.sin(e * 8.5) * .1; p.br = .02; y += Math.abs(Math.sin(e * 8.5)) * .05; }
      if (st8 === 'think') { end = 1.9; m = e < 1.3 ? 'oh' : 'smile'; const k = Math.min(1, e / .3); p.hz = .17 * k; p.hy = -.18 * k; p.hx = -.05; p.br = .045; p.bx = -1.05; p.bz = -.1; p.be = -1.75; p.ax = -.55; p.az = -.16; p.ae = -1.15; p.tz = -.04; if (R.wing) { p.bx = -.9; p.bz = .3; p.ax = 0; p.az = .06; } if (e > 1.35) { p.hx = Math.sin((e - 1.35) * 14) * .09; p.hz = .04; p.hy = 0; } }
      if (st8 === 'wave') { end = 1.9; m = 'open'; jaw = .6; p.bx = -.15; p.bz = 2.35; p.be = 0; p.hz = -.09; p.tz = -.04; p.wv = Math.sin(e * 11) * .42; p.br = .02; }
      if (e > end) { st8 = 'idle'; e = 0; } }
    /* springs, then the joints */
    const o = k => { const q = J[k]; q.t = p[k]; return dt ? sprStep(q, dt) : (q.x = p[k]); }, set2 = (n, x, z, el, k) => { const a = R['a' + n], f = R['e' + n]; if (a) a.g.rotation.set(x, 0, k * z); if (f) f.g.rotation.set(el, 0, (n === 'R' && p.wv) || 0); };
    set2('L', o('ax'), o('az'), o('ae'), -1); set2('R', o('bx'), o('bz'), o('be'), 1);
    const tt_ = R.torso.g; tt_.rotation.set(o('tx'), o('ty'), o('tz')); const br = 1 + (s ? b * .012 : 0); tt_.scale.set(2 - br, br, 1 + (br - 1) * 1.5);
    R.head.g.rotation.set(o('hx'), o('hy'), o('hz')); const sq = o('sq'), k1 = 1 / Math.sqrt(1 + sq); B.scale.set(k1, 1 + sq, k1); B.position.y = y; B.rotation.y = turn;
    if (R.lL) { const l = R.sit ? -1.42 : 0; R.lL.g.rotation.x = l + o('ll'); R.lR.g.rotation.x = l + o('lr'); }
    if (R.roll) { R.roll.rotation.x = wk * 1.2; } R.wheels.forEach(w => { w.rotation.x = wk * (R.sit ? .75 : 1.3); });
    J.tl.t = (st8 !== 'idle' ? Math.sin(e * 12) * .35 : 0) + J.ty.v * .05; if (dt) sprStep(J.tl, dt); R.tail.forEach((q, i) => { q.g.rotation.z = (s ? Math.sin(s * 1.5 - i * .7 + ph) * .09 : 0) + J.tl.x * .6; q.g.rotation.x = -J.hx.v * .02 - (y ? .08 : 0) + (s ? Math.sin(s * 1.1 - i * .6) * .04 : 0); }); R.ears.forEach((q, i) => { q.g.rotation.z = (i ? -1 : 1) * (J.hz.v * .03 + (bt > 0 ? .1 : 0)) - J.sq.x * (i ? -1 : 1); });
    /* face */
    const cl = bt > 0 ? .1 : 1, ey = o('br'); R.eyes.forEach(q => { q.e.scale.y = cl; q.pup.position.x = J.hy.x * .05 + (s ? gz * .05 : 0); }); R.brows && R.brows.forEach(q => { q.position.y = q.userData.y + ey; q.rotation.z = Math.PI / 2 + q.userData.k * (st8 === 'think' ? -.3 : 0); });
    if (R.mouth) { R.mouth.smile.visible = m === 'smile'; R.mouth.open.visible = m === 'open'; R.mouth.oh.visible = m === 'oh'; } if (R.jaw) R.jaw.g.rotation.x += ((m === 'oh' ? .22 : jaw * .42) - R.jaw.g.rotation.x) * Math.min(1, dt * 14 || 1);
    if (sh) { sh.visible = !S.shadows() && md !== 'swim'; sh.scale.setScalar(Math.max(.45, 1 - y * .9)); }
  }
  set(cfg || avCfg());
  S.ticks.push((dt, s) => { if (!B) return;
    if (!s) { /* reduced motion: no body movement, the face still answers */ if (st8 !== 'idle') { e += dt; const m = st8 === 'think' ? 'oh' : 'open'; if (R.mouth) ['smile', 'open', 'oh'].forEach(k => R.mouth[k].visible = k === (e > 1.6 ? 'smile' : m)); if (e > 1.6) { st8 = 'idle'; e = 0; } } return; }
    bl -= dt; bt -= dt; if (bl < 0) { bt = .13; bl = Math.random() < .16 ? .26 : 2.5 + Math.random() * 3.5; } gt -= dt; if (gt < 0) { gz = gz ? 0 : (Math.random() - .5) * .5; gt = gz ? .8 + Math.random() : 5 + Math.random() * 6; }
    const q = g.position; if (lx !== null && dt) { const v = Math.hypot(q.x - lx, q.z - lz) / dt / (g.scale.x || 1); sp += ((v > 30 ? 0 : v) - sp) * Math.min(1, dt * 12); } lx = q.x; lz = q.z; if (md === 'run') wk += dt * 12; else if (sp > .08) wk += dt * Math.min(15, 3 + sp * 3.2);
    pose(dt, s); });
  return { g, set(c) { set(c); }, mode(m) { md = m; }, act(a) { if (a === 'jump') { let i; do i = Math.floor(Math.random() * HAPPY.length); while (i === last); last = i; a = HAPPY[i]; } st8 = a; e = 0; } };
}
/* a small live avatar in any box */
async function buddy(host, act) { try { const S = await Stage(host, { cam: [0, 1.4, 4.7], look: [0, 1.14, 0], fov: 34, plain: true }); const a = Avatar(S); if (act) a.act(act); return a; } catch (e) { host.hidden = true; return { act() {} }; } }
const AVSHOT = {};   // small pictures of the ready-made characters, drawn once per visit
function avatarPage() {
  let c = avCfg();
  page(`<div class="bar" style="justify-content:flex-start"><button class="ic" data-go="me" aria-label="${t('Back', 'ආපසු', 'பின்')}">${ic('back')}</button><h1>${t('Your avatar', 'ඔබේ අවතාරය', 'உமது அவதாரம்')}</h1></div><div class="stage" id="avs" style="height:clamp(230px,38vh,360px);margin-top:10px;touch-action:none"></div>
  <div class="avg" id="avg" role="group" aria-label="${t('Ready-made characters', 'සූදානම් චරිත', 'ஆயத்தப் பாத்திரங்கள்')}">${AVP.map((p, i) => `<button class="avp" data-p="${i}"><canvas width="144" height="144" aria-hidden="true"></canvas><span>${tt(p.n)}</span></button>`).join('')}</div>
  <div class="bar" style="margin-top:10px"><button class="btn" id="rnd" style="flex:1">${t('Surprise me', 'අහඹු ලෙස', 'ஏதோ ஒன்று')}</button><button class="btn main" data-go="home" style="flex:1">${t('Done', 'හරි', 'சரி')}</button></div><div class="sheet" id="avo"></div>`, 'me'); app.className = '';
  let A, base; const same = p => Object.keys(AV0).every(k => p[k] === c[k]);
  const put = i => { const v = $(`[data-p="${i}"] canvas`); if (v && AVSHOT[i]) v.getContext('2d').drawImage(AVSHOT[i], 0, 0); }; AVP.forEach((_, i) => put(i));
  Stage($('#avs'), { cam: [0, 1.55, 5.7], look: [0, 1.08, 0], fov: 34, spin: true, plain: true }).then(S => { S.touched = true; const { T } = S; base = new T.Group(); S.root.add(base); S.mesh(new T.CylinderGeometry(1.08, 1.16, .16, 44), 0xFFF6EA, 0, -.08, 0, base); S.mesh(new T.TorusGeometry(1.1, .035, 10, 60), 0xFFAE85, 0, -.02, 0, base).rotation.x = Math.PI / 2; A = Avatar(S); A.act('wave'); S.pop(A.g, 1, 420); shots(S); }).catch(() => { const a = $('#avs'); if (a) a.hidden = true; });
  /* one picture per frame with the renderer that is already open, put back before the screen is painted */
  function shots(S) { const { T, renderer: r } = S, cam = new T.PerspectiveCamera(30, 1, .1, 50), n = 144; cam.position.set(.7, 1.6, 5.1); cam.lookAt(0, 1.08, 0); let i = 0;
    const f = () => { while (AVSHOT[i]) i++; if (i >= AVP.length || S.dead) { S.ticks = S.ticks.filter(q => q !== f); return; }
      const g = new T.Group(), rig = buildAvatar(S, avFix(AVP[i].c)), pr = r.getPixelRatio(); g.add(rig.base.g); ['L', 'R'].forEach((k, j) => rig['a' + k] && rig['a' + k].g.rotation.set(0, 0, (j ? 1 : -1) * .14)); if (rig.sit && rig.lL) { rig.lL.g.rotation.x = rig.lR.g.rotation.x = -1.42; } if (rig.mouth) rig.mouth.open.visible = rig.mouth.oh.visible = false; S.root.visible = false; S.scene.add(g); r.setViewport(0, 0, n / pr, n / pr); r.render(S.scene, cam);
      const o = document.createElement('canvas'); o.width = o.height = n; const el = r.domElement; o.getContext('2d').drawImage(el, 0, el.height - n, n, n, 0, 0, n, n); AVSHOT[i] = o; S.free(g); S.root.visible = true; r.setViewport(0, 0, el.width / pr, el.height / pr); put(i); i++; };
    S.ticks.push(f); }
  const keep = () => { st.av = { ...c }; save(); };
  const draw = () => { const person = c.kind === 'person'; $$('[data-p]', $('#avg')).forEach((b, i) => b.setAttribute('aria-pressed', same(AVP[i].c)));
    $('#avo').innerHTML = Object.keys(AV).filter(k => person || !['skin', 'hair', 'hcol', 'top', 'aid'].includes(k)).filter(k => !(k === 'hcol' && ['scarf', 'none'].includes(c.hair)) && !(k === 'move' && !AV_SEATS.includes(c.kind))).map(k => `<div class="avr"><b>${tt(AVT[k])}</b><div>${AV[k].map((v, i) => Array.isArray(v) ? `<button class="chipb" data-k="${k}" data-v="${v[0]}" aria-pressed="${c[k] === v[0]}">${t(v[1], v[2], v[3])}</button>` : `<button class="sw" data-k="${k}" data-v="${v}" aria-label="${tt(AVT[k])} ${i + 1}" aria-pressed="${c[k] === v}" style="background-color:${v}"></button>`).join('')}</div></div>`).join('');
    $$('[data-k]', $('#avo')).forEach(b => b.onclick = () => { const { k, v } = b.dataset; c[k] = v; c = avFix(c); keep(); tone('tap'); draw(); A && (A.set(c), A.act('wave')); const n = $(`[data-k="${k}"][data-v="${v}"]`); n && n.focus({ preventScroll: true }); }); };
  $$('[data-p]', $('#avg')).forEach(b => b.onclick = () => { c = { ...AVP[+b.dataset.p].c }; keep(); tone('tap'); draw(); A && (A.set(c), A.act('jump')); });
  draw(); $('#rnd').onclick = () => { Object.keys(AV).forEach(k => { if (k === 'move' || k === 'aid') return; const v = AV[k][rint(0, AV[k].length - 1)]; c[k] = Array.isArray(v) ? v[0] : v; }); c = avFix(c); keep(); tone('tap'); draw(); A && (A.set(c), A.act('jump')); };
}
