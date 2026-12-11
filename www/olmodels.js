'use strict';
/* Science 3D models from the EduLab OL app (same models, copied by tools/sync-ol-models.py; do not edit the
   models here, edit them in OL-maths-app and sync). Below: an adapter that gives the OL helper kit on a Stage. */
const OLM = (() => {
  const tri = (en, si, ta) => [en, si, ta], PI = Math.PI, T = x => typeof x === 'string' ? x : tt(x);
  const M = {};
  let TH, root, anims, labels;
  const edges = (geo, mesh) => { const e = new TH.LineSegments(new TH.EdgesGeometry(geo, 25), new TH.LineBasicMaterial({ color: 0x1b2a33, transparent: true, opacity: 0.7 })); mesh.add(e); };
  const add = mesh => { root.add(mesh); return mesh; };
  let ctx;
  const kit = () => ctx = {
    TH, add, anim(f) { anims.push(f); },
    ball(c, r, p) { const m = add(new TH.Mesh(new TH.SphereGeometry(r, 32, 22), new TH.MeshStandardMaterial({ color: c, roughness: 0.4 }))); m.userData.look = 'gloss'; m.position.set(...p); return m; },
    rod(a, b, c, r = 0.06) { const A = new TH.Vector3(...a), B = new TH.Vector3(...b), d = B.clone().sub(A); const m = add(new TH.Mesh(new TH.CylinderGeometry(r, r, d.length(), 20), new TH.MeshStandardMaterial({ color: c }))); m.userData.look = 'gloss'; m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); return m; },
    line(pts, c) { const g = new TH.BufferGeometry().setFromPoints(pts.map(p => new TH.Vector3(...p))); add(new TH.Line(g, new TH.LineBasicMaterial({ color: c }))); },
    ring(R, tilt) { const m = add(new TH.Mesh(new TH.TorusGeometry(R, 0.015, 8, 96), new TH.MeshBasicMaterial({ color: 0x90a4ae }))); m.rotation.x = PI / 2 + tilt * 0.3; m.rotation.y = tilt; },
    orbiter(c, r, R, tilt, a0, sp) { const m = ctx.ball(c, r, [R, 0, 0]); anims.push(t => { const a = a0 + t * sp; const p = new TH.Vector3(R * Math.cos(a), R * Math.sin(a), 0); p.applyEuler(new TH.Euler(PI / 2 + tilt * 0.3, tilt, 0)); m.position.copy(p); }); },
    rndBall(R) { let p; do { p = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1]; } while (Math.hypot(...p) > 1); return p.map(v => v * R); },
    blob(r, c, p, sx = 1, sy = 1, sz = 1, op = 0.85) { const m = add(new TH.Mesh(new TH.SphereGeometry(r, 64, 40), new TH.MeshStandardMaterial({ color: c, transparent: op < 1, opacity: op, roughness: 0.55, depthWrite: op >= 0.6 }))); m.position.set(...p); m.scale.set(sx, sy, sz); return m; },
    tube(pts, r, c, op = 1) { const cv = new TH.CatmullRomCurve3(pts.map(p => new TH.Vector3(...p))); const m = add(new TH.Mesh(new TH.TubeGeometry(cv, Math.max(48, pts.length * 16), r, 20, false), new TH.MeshStandardMaterial({ color: c, roughness: 0.5, transparent: op < 1, opacity: op }))); m._cv = cv; return m; },
    mover(pts, c, r = 0.12, sp = 0.15, n = 1) { const cv = new TH.CatmullRomCurve3(pts.map(p => new TH.Vector3(...p))); for (let j = 0; j < n; j++) { const m = ctx.ball(c, r, [0, 0, 0]); anims.push(t => { m.position.copy(cv.getPointAt(((t * sp + j / n) % 1 + 1) % 1)); }); } },
    pulse(m, amp = 0.08, sp = 6) { const s0 = m.scale.clone(); anims.push(t => { const k = 1 + amp * Math.max(0, Math.sin(t * sp)); m.scale.set(s0.x * k, s0.y * k, s0.z * k); }); },
    label(p, txt) { labels.push([p, txt]); },
    pick(keys, cur, draw) { draw(cur); },
    param(defs, draw) { const v = {}; defs.forEach(d => v[d[0]] = d[4]); draw(v); },
    clear() { root.clear(); anims = []; labels = []; },
      cell(plant) {
        const blob = (r, c, p, sx = 1, sy = 1, sz = 1, op = 0.35) => { const m = add(new TH.Mesh(new TH.SphereGeometry(r, 64, 40), new TH.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.6 }))); m.position.set(...p); m.scale.set(sx, sy, sz); return m; };
        if (plant) { const w = add(new TH.Mesh(new TH.BoxGeometry(6, 4, 4), new TH.MeshStandardMaterial({ color: 0x7cb342, transparent: true, opacity: 0.18 }))); edges(new TH.BoxGeometry(6, 4, 4), w); ctx.label([3, 2, 2], tri('cell wall (cellulose)', 'සෛල බිත්තිය (සෙලියුලෝස්)', 'கலச்சுவர் (செலுலோசு)')); blob(1.4, 0x81d4fa, [0.6, 0, 0], 1.4, 1, 1, 0.45); ctx.label([0.6, 1.3, 0], tri('large central vacuole', 'විශාල මධ්‍ය රික්තකය', 'பெரிய மையப் புன்வெற்றிடம்'));
          for (let k = 0; k < 9; k++) { const m = blob(0.28, 0x2e7d32, [-2.4 + (k % 3) * 0.5, -1.4 + Math.floor(k / 3) * 1.3, 1.4 - (k % 2) * 2.6], 1.5, 0.8, 0.8, 0.95); m.rotation.z = k; } ctx.label([-2.4, -1.4, 1.4], tri('chloroplast', 'හරිතලවය', 'பச்சையவுருமணி')); }
        else { blob(2.6, 0xffcc80, [0, 0, 0], 1.25, 0.9, 1, 0.22); ctx.label([3.1, 0.8, 0], tri('cell membrane', 'සෛල පටලය', 'கலமென்சவ்வு')); }
        blob(0.9, 0x7e57c2, plant ? [-1.6, 0.6, 0] : [0, 0, 0], 1, 1, 1, 0.7); ctx.label(plant ? [-1.6, 1.5, 0] : [0, 0.95, 0], tri('nucleus', 'න්‍යෂ්ටිය', 'கரு'));
        blob(0.25, 0x4a148c, plant ? [-1.6, 0.6, 0.8] : [0.3, 0.2, 0.8], 1, 1, 1, 1); ctx.label(plant ? [-1.6, 0.6, 0.9] : [0.3, 0.2, 0.9], tri('nucleolus', 'න්‍යෂ්ටිකාව', 'புன்கரு'));
        for (let k = 0; k < 6; k++) { const m = blob(0.22, 0xef5350, [(k - 2.5) * 0.7, plant ? -1.4 : -1.4, plant ? -1.2 : 1.1], 2, 0.9, 0.9, 0.95); m.rotation.y = k; }
        ctx.label([-1.75, -1.4, plant ? -1.2 : 1.1], tri('mitochondria: respiration', 'මයිටොකොන්ඩ්‍රියා: ශ්වසනය', 'இழைமணிகள்: சுவாசம்'));
        for (let k = 0; k < 40; k++) ctx.ball('#5d4037', 0.05, ctx.rndBall(plant ? 1.8 : 2.4).map((v, j) => v * (j === 0 ? 1.3 : 0.9)));
        ctx.label(plant ? [1.6, -1.6, 1] : [1.8, -1.2, -0.8], tri('ribosomes and cytoplasm', 'රයිබොසෝම සහ සෛලප්ලාස්මය', 'இரைபோசோம்களும் குழியவுருவும்'));
      }
  };
  /* OL look: physical materials, moist tissue with a fine grain, glossy model-kit parts */
  let grainTex = null;
  const grain = () => grainTex || (grainTex = (() => { const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), v = new Float32Array(n * n);
    for (const [sc, amp] of [[32, 0.5], [16, 0.3], [6, 0.2]]) { const m = Math.ceil(n / sc) + 1, r = Array.from({ length: m * m }, () => Math.random());
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const gx = x / sc, gy = y / sc, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), at = (a, b) => r[((b % (m - 1)) * m) + (a % (m - 1))];
        v[y * n + x] += amp * ((at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy); } }
    for (let k = 0; k < n * n; k++) { const c = Math.round(v[k] * 255); im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = c; im.data[k * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new TH.CanvasTexture(cv); t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(3, 3); return t; })());
  const realize = () => root.traverse(o => {
    if (!o.isMesh || !o.material || o.material.userData.rl || !o.material.isMeshStandardMaterial) return;
    const a = o.material, look = o.userData.look || 'tissue';
    const p = new TH.MeshPhysicalMaterial({ color: a.color, transparent: a.transparent, opacity: a.opacity, side: a.side, depthWrite: a.depthWrite, envMapIntensity: 1 });
    if (look === 'gloss') Object.assign(p, { roughness: 0.28, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    else Object.assign(p, { roughness: 0.48, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.3, sheenRoughness: 0.6, sheenColor: a.color.clone().lerp(new TH.Color(0xffffff), 0.3), bumpMap: grain(), bumpScale: 1.2 });
    p.userData.rl = 1; o.material = p; a.dispose();
  });
  /* show an OL model on a Stage, scaled to fit; parts' pin positions are given in the OL model's own units and
     moved with it. Returns the model's info text and its OL labels. */
  function show(S, key, parts, size = 4.6) {
    const m = M[key]; TH = S.T; anims = []; labels = []; root = new TH.Group(); kit();
    /* the OL app's lighting for its models: filmic tone mapping and a cool rim light behind */
    if (S.renderer) { S.renderer.toneMapping = TH.ACESFilmicToneMapping; S.renderer.toneMappingExposure = .95; }
    const rim = new TH.DirectionalLight(0xcfe3ff, .9); rim.position.set(-6, 4, -8); S.scene.add(rim);
    const info = (m.build(ctx) || {}).info || ''; realize();
    const box = new TH.Box3().setFromObject(root), c = box.getCenter(new TH.Vector3()), d = box.getSize(new TH.Vector3()), k = Math.min(size * 1.35 / d.x, size / d.y, size * 1.3 / d.z);   // the stage is wider than it is tall
    const g = new TH.Group(); g.add(root); root.position.copy(c).multiplyScalar(-1); g.scale.setScalar(k); S.root.add(g);
    if (parts) parts.forEach(p => { p.ol = p.ol || p[2]; p[2] = p.ol.map((v, i) => (v - c.getComponent(i)) * k); });
    S.shadow(-d.y * k / 2 - .15, Math.max(d.x, d.z) * k * .7);
    const A = anims; if (A.length) S.ticks.push((dt, s) => A.forEach(f => f(s)));
    return { info, labels: labels.map(([p, txt]) => [p.map((v, i) => (v - c.getComponent(i)) * k), txt]) };
  }
  /* ---------- science models ---------- */
  const sci = (t, f) => ({ t, kind: 'sci', build: f });
  M.atom = sci(tri('Atom (Bohr model)', 'පරමාණුව (බෝර් ආකෘතිය)', 'அணு (போர் மாதிரி)'), c => c.param([['Z', tri('atomic number', 'පරමාණුක ක්‍රමාංකය', 'அணுவெண்'), 1, 20, 11]], v => {
    c.clear(); const Z = Math.round(v.Z), sh = S.chem.shells(Z), N = S.chem.MASS[Z - 1] - Z;
    for (let k = 0; k < Z + N; k++) { const p = c.rndBall(0.55); c.ball(k < Z ? '#D9534F' : '#9AA5A8', 0.22, p); }
    sh.forEach((n, j) => { const R = 1.6 + j * 1.1, tilt = j * 0.7; c.ring(R, tilt); for (let k = 0; k < n; k++) c.orbiter('#2F80ED', 0.14, R, tilt, k / n * 2 * PI, 1.2 / (j + 1)); });
    c.label([0, 0.9, 0], tri('nucleus: protons + neutrons', 'න්‍යෂ්ටිය: ප්‍රෝටෝන + නියුට්‍රෝන', 'கரு: புரோத்தன்கள் + நியூத்திரன்கள்'));
    c.label([1.6, 0, 0], tri('electron shell', 'ඉලෙක්ට්‍රෝන කවචය', 'இலத்திரன் கூடு'));
    return { info: `${S.chem.EL[Z - 1]} · ${T(S.chem.NAMES[S.chem.EL[Z - 1]])} · ${sh.join(', ')}` };
  }));
  M.plantcell = sci(tri('Plant cell', 'ශාක සෛලය', 'தாவரக் கலம்'), c => { c.cell(true); return {}; });
  M.animalcell = sci(tri('Animal cell', 'සත්ත්ව සෛලය', 'விலங்குக் கலம்'), c => { c.cell(false); return {}; });
  M.dna = sci(tri('DNA double helix', 'DNA ද්විත්ව හෙලික්සය', 'DNA இரட்டைச் சுருளி'), c => {
    const pairs = [['#E53935', '#43A047'], ['#1E88E5', '#FDD835']];
    for (let k = 0; k < 24; k++) {
      const y = -4 + k * 0.34, a = k * 0.55, p1 = [Math.cos(a) * 1.3, y, Math.sin(a) * 1.3], p2 = [-Math.cos(a) * 1.3, y, -Math.sin(a) * 1.3];
      c.ball('#455A64', 0.16, p1); c.ball('#455A64', 0.16, p2); const pr = pairs[k % 2]; c.rod(p1, [p1[0] / 2.2, y, p1[2] / 2.2], pr[0], 0.07); c.rod([p2[0] / 2.2, y, p2[2] / 2.2], p2, pr[1], 0.07);
    }
    c.label([1.4, 3.4, 0], tri('sugar–phosphate backbone', 'සීනි–පොස්ෆේට් කොඳු නාරටිය', 'வெல்லம்–பொசுபேற்று முதுகெலும்பு'));
    c.label([0, 0, 0], tri('base pairs: A–T and C–G', 'භෂ්ම යුගල: A–T සහ C–G', 'மூலச் சோடிகள்: A–T, C–G'));
    return {};
  });
  const MOL = {
    H2O: [['O', 0, 0, 0], ['H', 0.76, 0.58, 0], ['H', -0.76, 0.58, 0]], CO2: [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]],
    CH4: [['C', 0, 0, 0], ['H', 0.63, 0.63, 0.63], ['H', -0.63, -0.63, 0.63], ['H', -0.63, 0.63, -0.63], ['H', 0.63, -0.63, -0.63]],
    NH3: [['N', 0, 0, 0], ['H', 0.94, -0.33, 0], ['H', -0.47, -0.33, 0.81], ['H', -0.47, -0.33, -0.81]],
    C2H4: [['C', 0.67, 0, 0], ['C', -0.67, 0, 0], ['H', 1.23, 0.92, 0], ['H', 1.23, -0.92, 0], ['H', -1.23, 0.92, 0], ['H', -1.23, -0.92, 0]],
    C2H6: [['C', 0.77, 0, 0], ['C', -0.77, 0, 0], ['H', 1.15, 1.0, 0], ['H', 1.15, -0.5, 0.87], ['H', 1.15, -0.5, -0.87], ['H', -1.15, -1.0, 0], ['H', -1.15, 0.5, 0.87], ['H', -1.15, 0.5, -0.87]],
    C3H8: [['C', 0, 0.4, 0], ['C', 1.27, -0.4, 0], ['C', -1.27, -0.4, 0], ['H', 0, 1.05, 0.88], ['H', 0, 1.05, -0.88], ['H', 2.15, 0.25, 0], ['H', 1.3, -1.05, 0.88], ['H', 1.3, -1.05, -0.88], ['H', -2.15, 0.25, 0], ['H', -1.3, -1.05, 0.88], ['H', -1.3, -1.05, -0.88]],
    C2H5OH: [['C', 0.77, 0, 0], ['C', -0.77, 0, 0], ['O', 1.35, 1.2, 0], ['H', 2.3, 1.15, 0], ['H', 1.15, -0.5, 0.87], ['H', 1.15, -0.5, -0.87], ['H', -1.15, -1.0, 0], ['H', -1.15, 0.5, 0.87], ['H', -1.15, 0.5, -0.87]],
    O2: [['O', 0.6, 0, 0], ['O', -0.6, 0, 0]], N2: [['N', 0.55, 0, 0], ['N', -0.55, 0, 0]], HCl: [['H', 0.64, 0, 0], ['Cl', -0.64, 0, 0]], C6H12O6: null
  };
  const ACOL = { H: '#ECEFF1', C: '#37474F', O: '#E53935', N: '#1E88E5', Cl: '#43A047', Na: '#8E24AA' }, ARAD = { H: 0.28, C: 0.42, O: 0.42, N: 0.42, Cl: 0.5, Na: 0.5 };
  const DOUBLE = { CO2: [[0, 1], [0, 2]], C2H4: [[0, 1]], O2: [[0, 1]] }, TRIPLE = { N2: [[0, 1]] };
  M.molecule = sci(tri('Molecules', 'අණු', 'மூலக்கூறுகள்'), c => c.pick(Object.keys(MOL).filter(k => MOL[k]), 'H2O', k => {
    c.clear(); const at = MOL[k];
    at.forEach(([e, x, y, z]) => c.ball(ACOL[e], ARAD[e], [x * 1.6, y * 1.6, z * 1.6]));
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) { const d = Math.hypot(at[i][1] - at[j][1], at[i][2] - at[j][2], at[i][3] - at[j][3]); if (d < 1.7 && !(at[i][0] === 'H' && at[j][0] === 'H')) { const n = (DOUBLE[k] || []).some(p => p[0] === i && p[1] === j) ? 2 : (TRIPLE[k] || []).some(p => p[0] === i && p[1] === j) ? 3 : 1; for (let q = 0; q < n; q++) { const off = (q - (n - 1) / 2) * 0.16; c.rod([at[i][1] * 1.6, at[i][2] * 1.6 + off, at[i][3] * 1.6], [at[j][1] * 1.6, at[j][2] * 1.6 + off, at[j][3] * 1.6], '#90A4AE', 0.08); } } }
    return { info: `${k.replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])} · ${T(tri('white H, grey C, red O, blue N, green Cl', 'සුදු H, අළු C, රතු O, නිල් N, කොළ Cl', 'வெள்ளை H, சாம்பல் C, சிவப்பு O, நீலம் N, பச்சை Cl'))}` };
  }));
  M.nacl = sci(tri('Sodium chloride crystal', 'සෝඩියම් ක්ලෝරයිඩ් ස්ඵටිකය', 'சோடியம் குளோரைட்டுப் பளிங்கு'), c => {
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) c.ball((x + y + z) & 1 ? '#8E24AA' : '#43A047', (x + y + z) & 1 ? 0.3 : 0.45, [x * 1.3, y * 1.3, z * 1.3]);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { c.rod([-1.3, a * 1.3, b * 1.3], [1.3, a * 1.3, b * 1.3], '#B0BEC5', 0.03); c.rod([a * 1.3, -1.3, b * 1.3], [a * 1.3, 1.3, b * 1.3], '#B0BEC5', 0.03); c.rod([a * 1.3, b * 1.3, -1.3], [a * 1.3, b * 1.3, 1.3], '#B0BEC5', 0.03); }
    c.label([1.3, 1.3, 1.3], tri('Na⁺ (purple)', 'Na⁺ (දම්)', 'Na⁺ (ஊதா)')); c.label([0, 0, 0], tri('Cl⁻ (green)', 'Cl⁻ (කොළ)', 'Cl⁻ (பச்சை)'));
    return { info: T(tri('Each ion is surrounded by 6 ions of the opposite charge', 'සෑම අයනයක්ම ප්‍රතිවිරුද්ධ ආරෝපිත අයන 6 කින් වට වී ඇත', 'ஒவ்வொரு அயனும் எதிர் ஏற்றமுள்ள 6 அயன்களால் சூழப்பட்டுள்ளது')) };
  });
  M.solenoid = sci(tri('Magnetic field of a coil', 'දඟරයක චුම්බක ක්ෂේත්‍රය', 'சுருளின் காந்தப்புலம்'), c => {
    for (let k = 0; k < 120; k++) { const a = k * 0.42, x = -3 + k * 0.05; c.ball('#F2994A', 0.07, [x, Math.cos(a) * 1, Math.sin(a) * 1]); }
    for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * PI; const pts = []; for (let t = 0; t <= 1; t += 0.05) { const ang = t * 2 * PI; pts.push([3.4 * Math.cos(ang), (0.25 + 1.6 * Math.abs(Math.sin(ang))) * Math.cos(a) * (Math.sin(ang) >= 0 ? 1 : 1), (0.25 + 1.6 * Math.abs(Math.sin(ang))) * Math.sin(a)]); } c.line(pts, '#2F80ED'); }
    c.label([3.4, 0, 0], 'N'); c.label([-3.4, 0, 0], 'S');
    return { info: T(tri('Inside the coil the field is strong and uniform', 'දඟරය තුළ ක්ෂේත්‍රය ප්‍රබල හා ඒකාකාරයි', 'சுருளினுள் புலம் வலிமையானதும் சீரானதும்')) };
  });


  /* ---------- human body systems (Grade 10 ch 8, Grade 11 ch 6) ---------- */
  M.heart = sci(tri('Human heart', 'මිනිස් හදවත', 'மனித இதயம்'), c => {
    const RA = c.blob(1.0, 0x5c6bc0, [-1.05, 1.0, 0], 1, 0.9, 0.9), RV = c.blob(1.25, 0x3949ab, [-0.75, -0.75, 0.15], 1, 1.15, 0.9);
    const LA = c.blob(1.0, 0xe57373, [1.05, 1.05, -0.2], 1, 0.9, 0.9), LV = c.blob(1.35, 0xd32f2f, [0.75, -0.85, 0], 1, 1.25, 0.95);
    [RA, RV, LA, LV].forEach((m, j) => c.pulse(m, j % 2 ? 0.07 : 0.05, 6.5));
    c.rod([0, -0.2, 0.6], [0, -2.6, 0.2], '#f5f5f5', 0.08);
    c.tube([[0.4, 0.6, 0.2], [0.5, 2.6, 0.2], [-0.3, 3.4, 0], [-1.2, 3.0, 0], [-1.6, 2.2, -0.3]], 0.38, 0xc62828);
    c.tube([[-0.4, 0.2, 0.6], [-0.2, 2.2, 0.8], [0.7, 2.7, 0.9], [1.9, 2.5, 0.7]], 0.32, 0x1e88e5);
    c.tube([[-1.4, 4.2, 0], [-1.4, 2.6, 0], [-1.2, 1.4, 0]], 0.3, 0x283593); c.tube([[-1.3, -3.2, 0], [-1.3, -1.4, 0], [-1.2, 0.5, 0]], 0.3, 0x283593);
    c.tube([[2.9, 1.6, -0.3], [1.9, 1.4, -0.3], [1.3, 1.2, -0.2]], 0.22, 0xef5350);
    c.mover([[-1.4, 4.0, 0], [-1.2, 1.0, 0.3], [-0.8, -0.8, 0.6], [-0.3, 2.2, 0.9], [1.9, 2.5, 0.7]], '#1565C0', 0.12, 0.18, 4);
    c.mover([[2.9, 1.6, -0.1], [1.1, 1.0, 0.3], [0.8, -1.0, 0.6], [0.5, 2.6, 0.5], [-0.3, 3.4, 0.3], [-1.6, 2.2, 0]], '#E53935', 0.12, 0.18, 4);
    c.label([-2.6, 1.6, 0.8], tri('right atrium', 'දකුණු කර්ණිකාව', 'வலது சோணையறை')); c.label([-2.2, -1.8, 1.1], tri('right ventricle', 'දකුණු කෝෂිකාව', 'வலது இதயவறை'));
    c.label([2.6, 0.6, 0.6], tri('left atrium', 'වම් කර්ණිකාව', 'இடது சோணையறை')); c.label([1.6, -2.4, 1.2], tri('left ventricle (thickest wall)', 'වම් කෝෂිකාව (ඝනම බිත්තිය)', 'இடது இதயவறை (தடித்த சுவர்)'));
    c.label([0.2, 3.9, 0], tri('aorta: to the body', 'මහා ධමනිය: දේහයට', 'பெருநாடி: உடலுக்கு')); c.label([2.4, 2.9, 0.8], tri('pulmonary artery: to the lungs', 'පුප්ඵුසීය ධමනිය: පෙණහලුවලට', 'நுரையீரல் நாடி: நுரையீரலுக்கு'));
    c.label([-2.2, 4.4, 0], tri('vena cava', 'මහා ශිරාව', 'பெருநாளம்')); c.label([3.2, 1.4, -0.3], tri('pulmonary vein', 'පුප්ඵුසීය ශිරාව', 'நுரையீரல் நாளம்'));
    return { info: T(tri('Blue: blood low in oxygen (right side). Red: blood rich in oxygen (left side). Blood passes the heart twice in one round: double circulation.', 'නිල්: ඔක්සිජන් අඩු රුධිරය (දකුණු පැත්ත). රතු: ඔක්සිජන් බහුල රුධිරය (වම් පැත්ත). එක් වටයකදී රුධිරය හදවත හරහා දෙවරක් යයි: ද්විත්ව සංසරණය.', 'நீலம்: ஒட்சிசன் குறைந்த குருதி (வலப்புறம்). சிவப்பு: ஒட்சிசன் நிறைந்த குருதி (இடப்புறம்). ஒரு சுற்றில் குருதி இதயத்தை இருமுறை கடக்கிறது: இரட்டைச் சுற்றோட்டம்.')) };
  });
  M.lungs = sci(tri('Lungs and breathing', 'පෙණහලු සහ ආශ්වාසය', 'நுரையீரலும் சுவாசித்தலும்'), c => {
    const L = c.blob(1.6, 0xf48fb1, [-1.7, -0.3, 0], 0.85, 1.35, 0.8, 0.45), R = c.blob(1.6, 0xf48fb1, [1.7, -0.3, 0], 0.9, 1.35, 0.8, 0.45);
    c.tube([[0, 4.2, 0], [0, 2.0, 0]], 0.28, 0xb0bec5);
    for (let k = 0; k < 6; k++) c.rod([-0.32, 3.8 - k * 0.32, 0], [0.32, 3.8 - k * 0.32, 0], '#eceff1', 0.06);
    [-1, 1].forEach(sg => {
      c.tube([[0, 2.0, 0], [sg * 0.9, 1.4, 0], [sg * 1.5, 0.8, 0]], 0.18, 0x90a4ae);
      [[0.4, 0.3], [-0.2, -0.6], [0.5, -1.2], [-0.4, -1.7]].forEach(([dx, dy], j) => {
        const e = [sg * (1.6 + dx + 0.6), dy - 0.2, (j % 2 ? 0.3 : -0.3)];
        c.tube([[sg * 1.5, 0.8, 0], [sg * (1.5 + dx * 0.5), (0.8 + dy) / 2, 0], e], 0.07, 0x78909c);
        for (let a = 0; a < 5; a++) c.ball('#EC407A', 0.13, [e[0] + Math.cos(a * 1.3) * 0.2, e[1] + Math.sin(a * 1.3) * 0.2, e[2] + 0.1]);
      });
    });
    const D = c.blob(3.4, 0xa1887f, [0, -2.8, 0], 1.1, 0.25, 0.75, 0.6);
    const y0 = D.position.y; c.anim(t => { const b = Math.sin(t * 1.6); const k = 1 + 0.07 * b; L.scale.set(0.85 * k, 1.35 * k, 0.8 * k); R.scale.set(0.9 * k, 1.35 * k, 0.8 * k); D.position.y = y0 - 0.35 * b; });
    c.mover([[0, 4.6, 0], [0, 2.0, 0], [-1.5, 0.8, 0], [-2.2, -0.4, 0.3]], '#29B6F6', 0.1, 0.25, 3);
    c.label([0, 3.2, 0.3], tri('trachea (windpipe), with rings of cartilage', 'ශ්වාසනාලය, කාටිලේජ වළලු සමඟ', 'வாதனாளி, கசியிழைய வளையங்களுடன்')); c.label([1.0, 1.5, 0.2], tri('bronchus', 'ශ්වසනිකාව', 'சுவாசப்பை')); c.label([-2.6, 0.0, 0.3], tri('bronchioles', 'ශ්වාසනිකා', 'சுவாசச் சிறுகுழாய்கள்'));
    c.label([2.6, -1.7, 0.4], tri('alveoli: gas exchange', 'වායු ගෝණිකා: වායු හුවමාරුව', 'சிற்றறைகள்: வாயுப் பரிமாற்றம்')); c.label([0, -2.8, 0.9], tri('diaphragm', 'මහාප්‍රාචීරය', 'பிரிமென்றகடு'));
    return { info: T(tri('Breathing in: the diaphragm moves down and the ribs move up and out, the chest gets bigger and air flows in. Breathing out is the reverse.', 'ආශ්වාසය: මහා ප්‍රාචීරය පහළට ද ඉළ ඇට ඉහළට සහ පිටතට ද යයි; පපුව විශාල වී වාතය ඇතුළට ගලයි. ප්‍රශ්වාසය ප්‍රතිවිරුද්ධයි.', 'உட்சுவாசம்: பிரிமென்றகடு கீழிறங்கி விலா எலும்புகள் மேலும் வெளியும் நகர, மார்பு பெரிதாகி வளி உள்ளே வருகிறது. வெளிச்சுவாசம் இதன் மறுதலை.')) };
  });
  M.digestive = sci(tri('Digestive system', 'ආහාර ජීර්ණ පද්ධතිය', 'சமிபாட்டுத் தொகுதி'), c => {
    const path = [[0, 5.2, 0], [0, 3.0, 0], [0.2, 1.6, 0]];
    c.tube(path, 0.2, 0xef9a9a);
    const st = c.blob(1.0, 0xe57373, [0.9, 1.0, 0], 1.5, 0.9, 0.8, 0.8); st.rotation.z = -0.4;
    const liv = c.blob(1.2, 0x8d4b3b, [-1.3, 1.5, 0.2], 1.6, 0.75, 0.8, 0.85); liv.rotation.z = 0.3;
    c.blob(0.35, 0x66bb6a, [-1.0, 0.8, 0.8], 1, 1.3, 1, 0.9);
    c.blob(0.5, 0xffcc80, [0.6, 0.15, -0.4], 2.2, 0.5, 0.6, 0.9);
    const si = []; for (let k = 0; k <= 40; k++) { const a = k * 0.62, r = 0.6 + 0.5 * ((k % 8) / 8); si.push([Math.cos(a) * r, -0.9 - k * 0.055, Math.sin(a) * r * 0.7 + 0.3]); }
    c.tube([[1.9, 0.7, 0], [1.6, 0.0, 0.2], ...si], 0.16, 0xf8bbd0);
    const li = [[-0.6, -3.2, 0.3], [-1.9, -3.0, 0], [-2.1, -1.5, 0], [-2.0, 0.1, 0], [-0.5, 0.0, -0.4], [1.8, 0.0, -0.4], [2.1, -1.6, 0], [1.7, -3.3, 0], [0.4, -3.8, 0], [0.2, -4.6, 0]];
    c.tube(li, 0.3, 0xbcaaa4, 0.85);
    c.mover([...path, [1.4, 1.1, 0.4], [1.9, 0.7, 0], [1.6, 0.0, 0.2], ...si.filter((p, j) => j % 4 === 0), ...li], '#FFB300', 0.15, 0.04, 2);
    c.label([0, 3.6, 0.3], tri('oesophagus: peristalsis', 'ආහාර මාර්ගය: ක්‍රමාකුංචනය', 'களம்: குடற்சுற்றசைவு')); c.label([1.6, 1.4, 0.6], tri('stomach: acid and pepsin (protein)', 'ආමාශය: අම්ලය සහ පෙප්සින් (ප්‍රෝටීන)', 'இரைப்பை: அமிலமும் பெப்சினும் (புரதம்)'));
    c.label([-1.8, 2.1, 0.6], tri('liver: makes bile', 'අක්මාව: පිත නිපදවයි', 'ஈரல்: பித்தம் சுரக்கிறது')); c.label([-1.0, 0.8, 1.1], tri('gall bladder', 'පිත්තාශය', 'பித்தப்பை'));
    c.label([1.3, 0.15, -0.6], tri('pancreas: enzymes', 'අග්න්‍යාශය: එන්සයිම', 'சதையி: நொதியங்கள்')); c.label([0.3, -1.9, 1.0], tri('small intestine: digestion ends, food absorbed by villi', 'කුඩා අන්ත්‍රය: ජීර්ණය අවසන්, අංකුර මගින් අවශෝෂණය', 'சிறுகுடல்: சமிபாடு முடிந்து சடைமுளைகளால் அகத்துறிஞ்சல்'));
    c.label([-2.3, -1.5, 0.3], tri('large intestine: water absorbed', 'මහා අන්ත්‍රය: ජලය අවශෝෂණය', 'பெருங்குடல்: நீர் அகத்துறிஞ்சப்படுகிறது'));
    return { info: T(tri('Follow the yellow food: mouth → oesophagus → stomach → small intestine → large intestine → rectum.', 'කහ ආහාරය අනුගමනය කරන්න: මුඛය → ආහාර මාර්ගය → ආමාශය → කුඩා අන්ත්‍රය → මහා අන්ත්‍රය → ගුද මාර්ගය.', 'மஞ்சள் உணவைப் பின்தொடர்க: வாய் → களம் → இரைப்பை → சிறுகுடல் → பெருங்குடல் → நேர்குடல்.')) };
  });
  M.urinary = sci(tri('Kidneys and urinary system', 'වකුගඩු සහ මූත්‍ර පද්ධතිය', 'சிறுநீரகங்களும் சிறுநீர்த் தொகுதியும்'), c => {
    [-1, 1].forEach(sg => {
      const k = c.blob(0.9, 0x8e3b46, [sg * 1.7, 1.6, 0], 0.75, 1.3, 0.6, 0.95); k.rotation.z = sg * 0.2;
      c.tube([[sg * 1.4, 1.0, 0.2], [sg * 1.1, -0.5, 0.3], [sg * 0.5, -2.2, 0.3]], 0.09, 0xfdd835);
      c.tube([[sg * 0.25, 3.8, -0.4], [sg * 0.3, 1.8, -0.4], [sg * 1.2, 1.7, -0.2]], 0.12, 0xd32f2f);
      c.tube([[sg * 1.2, 1.4, -0.1], [sg * 0.5, 1.4, -0.6], [sg * 0.55, -1.0, -0.6]], 0.12, 0x3949ab);
      c.mover([[sg * 1.4, 1.0, 0.2], [sg * 1.1, -0.5, 0.3], [sg * 0.5, -2.2, 0.3]], '#FBC02D', 0.07, 0.3, 3);
    });
    c.rod([0.25, 4.2, -0.4], [0.25, -1.2, -0.4], '#d32f2f', 0.16); c.rod([-0.25, 4.2, -0.6], [-0.25, -1.2, -0.6], '#3949ab', 0.17);
    const b = c.blob(0.8, 0xfff176, [0, -2.7, 0.3], 1.1, 0.85, 0.9, 0.7); c.pulse(b, 0.06, 1.2); c.tube([[0, -3.4, 0.3], [0, -4.4, 0.3]], 0.09, 0xfdd835);
    c.label([-1.9, 2.8, 0], tri('kidney: filters the blood', 'වකුගඩුව: රුධිරය පෙරයි', 'சிறுநீரகம்: குருதியை வடிக்கிறது')); c.label([0.4, 3.6, -0.3], tri('renal artery (in)', 'වෘක්ක ධමනිය (ඇතුළට)', 'சிறுநீரக நாடி (உள்ளே)'));
    c.label([-0.7, 0.6, -0.6], tri('renal vein (out)', 'වෘක්ක ශිරාව (පිටතට)', 'சிறுநீரக நாளம் (வெளியே)')); c.label([1.1, -0.6, 0.4], tri('ureter', 'මුත්‍රවාහිනිය', 'சிறுநீர்க்கான்'));
    c.label([0.9, -2.7, 0.6], tri('urinary bladder', 'මුත්‍රාශය', 'சிறுநீர்ப்பை')); c.label([0, -4.3, 0.4], tri('urethra', 'මුත්‍ර මාර්ගය', 'சிறுநீர்வழி'));
    return { info: T(tri('Each kidney has about a million nephrons. Open the nephron model to see how urine is made.', 'සෑම වකුගඩුවකම වෘක්කාණු මිලියනයක් පමණ ඇත. මුත්‍රා සෑදෙන ආකාරය බැලීමට වෘක්කාණු ආකෘතිය විවෘත කරන්න.', 'ஒவ்வொரு சிறுநீரகத்திலும் சுமார் ஒரு மில்லியன் சிறுநீரகத்திகள் உள்ளன. சிறுநீர் உருவாவதைக் காண சிறுநீரகத்தி மாதிரியைத் திறக்கவும்.')) };
  });
  M.nephron = sci(tri('Nephron', 'වෘක්කාණුව', 'சிறுநீரகத்தி'), c => {
    const cap = c.blob(0.9, 0xffcdd2, [-2.6, 2.2, 0], 1, 1, 1, 0.35);
    for (let k = 0; k < 26; k++) { const a = k * 0.9, r = 0.45; c.ball('#C62828', 0.12, [-2.6 + Math.cos(a) * r * Math.sin(k), 2.2 + Math.sin(a) * r, Math.cos(k * 1.7) * r]); }
    c.tube([[-4.2, 2.6, 0], [-3.2, 2.4, 0], [-2.6, 2.2, 0]], 0.1, 0xc62828); c.tube([[-2.6, 2.2, 0], [-3.0, 3.2, 0], [-4.0, 3.6, 0]], 0.08, 0xd84315);
    const pct = [[-1.8, 2.0, 0], [-1.2, 2.6, 0.3], [-0.6, 1.9, -0.3], [0, 2.6, 0.3], [0.5, 2.0, -0.2], [0.9, 1.2, 0]];
    const loop = [[0.9, 1.2, 0], [0.9, -2.6, 0], [1.3, -3.2, 0], [1.7, -2.6, 0], [1.7, 1.0, 0]];
    const dct = [[1.7, 1.0, 0], [2.2, 1.7, 0.3], [2.7, 1.1, -0.3], [3.1, 1.7, 0.2], [3.5, 1.4, 0]];
    c.tube(pct, 0.16, 0xffb74d); c.tube(loop, 0.13, 0x4fc3f7); c.tube(dct, 0.15, 0xaed581); c.tube([[3.5, 3.4, 0], [3.5, 1.4, 0], [3.5, -3.8, 0]], 0.22, 0xfff176);
    c.mover([[-2.6, 2.2, 0], ...pct, ...loop.slice(1), ...dct.slice(1), [3.5, -3.8, 0]], '#F9A825', 0.1, 0.07, 3);
    c.label([-2.6, 3.3, 0.3], tri("glomerulus in Bowman's capsule: filtration", 'බෝමන් ප්‍රාවරයේ ගුච්ඡිකාව: පෙරීම', 'பௌமனின் உறையில் கலன் கோளம்: வடித்தல்'));
    c.label([0, 2.8, 0.4], tri('proximal tubule: useful substances reabsorbed', 'ආසන්න නාලිකාව: ප්‍රයෝජනවත් ද්‍රව්‍ය ප්‍රති අවශෝෂණය', 'அண்மை சிறுகுழாய்: பயனுள்ளவை மீள அகத்துறிஞ்சல்'));
    c.label([1.3, -3.4, 0.3], tri('loop of Henle: water saved', 'හෙන්ලේ පුඩුව: ජලය රැක ගනී', 'ஹென்லியின் தடம்: நீர் சேமிப்பு')); c.label([2.8, 2.0, 0.4], tri('distal tubule', 'දූරස්ථ නාලිකාව', 'சேய்மை சிறுகுழாய்'));
    c.label([3.6, -3.2, 0.3], tri('collecting duct: urine', 'එකතු කරන නාලය: මුත්‍රා', 'சேகரிப்புக் கான்: சிறுநீர்'));
    return { info: T(tri('Filtration → selective reabsorption → secretion. What is left in the collecting duct is urine.', 'පෙරීම → වරණීය ප්‍රති අවශෝෂණය → ස්‍රාවය. එකතු කරන නාලයේ ඉතිරි වන්නේ මුත්‍රා ය.', 'வடித்தல் → தேர்ந்து மீள அகத்துறிஞ்சல் → சுரத்தல். சேகரிப்புக் கானில் எஞ்சுவது சிறுநீர்.')) };
  });
  M.eye = sci(tri('Human eye', 'මිනිස් ඇස', 'மனிதக் கண்'), c => {
    c.blob(2.2, 0xfafafa, [0, 0, 0], 1, 1, 1, 0.25);
    const ret = c.add(new c.TH.Mesh(new c.TH.SphereGeometry(2.05, 40, 24, 0, 2 * PI, 0, PI * 0.62), new c.TH.MeshStandardMaterial({ color: 0xe57373, side: c.TH.DoubleSide, transparent: true, opacity: 0.5 }))); ret.rotation.z = PI / 2;
    c.blob(1.0, 0xb3e5fc, [-1.85, 0, 0], 0.45, 1, 1, 0.45);
    const lens = c.blob(0.85, 0xfff9c4, [-1.2, 0, 0], 0.42, 1, 1, 0.8);
    const iris = c.add(new c.TH.Mesh(new c.TH.TorusGeometry(0.75, 0.28, 12, 40), new c.TH.MeshStandardMaterial({ color: 0x6d4c41 }))); iris.rotation.y = PI / 2; iris.position.x = -1.55;
    c.tube([[2.0, 0, 0], [3.0, 0.2, 0], [4.0, 0.6, 0]], 0.3, 0xffe082); c.ball('#FFCA28', 0.2, [2.12, 0, 0]);
    [-0.6, 0, 0.6].forEach(y => c.line([[-3.8, y * 1.6, 0], [-1.25, y, 0], [2.05, 0, 0]], '#FFA000'));
    c.anim(t => { const k = 0.42 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.8)); lens.scale.x = k; });
    c.label([-2.3, 1.0, 0], tri('cornea', 'ස්වච්ඡ පටලය', 'விழிவெண்படலம்')); c.label([-1.6, 1.2, 0.2], tri('iris and pupil', 'තාරාමණ්ඩලය සහ කනීනිකාව', 'கதிராளியும் கண்மணியும்'));
    c.label([-1.2, -0.95, 0.2], tri('lens: changes shape to focus', 'කාචය: නාභිගත කිරීමට හැඩය වෙනස් කරයි', 'வில்லை: குவிக்க வடிவம் மாற்றுகிறது')); c.label([1.6, 1.4, 0.3], tri('retina: image forms here', 'දෘෂ්ටි විතානය: ප්‍රතිබිම්බය මෙහි සෑදේ', 'விழித்திரை: விம்பம் இங்கு தோன்றுகிறது'));
    c.label([2.12, 0, 0.3], tri('yellow spot', 'පීත බින්දුව', 'மஞ்சட்புள்ளி')); c.label([3.6, 0.5, 0.2], tri('optic nerve: to the brain', 'දෘෂ්ටි ස්නායුව: මොළයට', 'பார்வை நரம்பு: மூளைக்கு'));
    return { info: T(tri('Light is bent by the cornea and lens and focused on the retina. The image is upside down; the brain turns it the right way up.', 'ස්වච්ඡ පටලය හා කාචය මගින් ආලෝකය වර්තනය කර දෘෂ්ටි විතානය මත නාභිගත කරයි. ප්‍රතිබිම්බය උඩු යටිකුරු ය; මොළය එය නිවැරදි කරයි.', 'விழிவெண்படலமும் வில்லையும் ஒளியை முறித்து விழித்திரையில் குவிக்கின்றன. விம்பம் தலைகீழானது; மூளை அதைச் சரியாக்குகிறது.')) };
  });
  M.neuron = sci(tri('Neuron (nerve cell)', 'නියුරෝනය (ස්නායු සෛලය)', 'நியூரன் (நரம்புக் கலம்)'), c => {
    c.blob(0.9, 0xce93d8, [-4, 0, 0], 1, 0.9, 0.9, 0.85); c.ball('#6A1B9A', 0.35, [-4, 0, 0.3]);
    for (let k = 0; k < 7; k++) { const a = PI * 0.45 + k * PI * 1.1 / 6, e = [-4 + Math.cos(a) * 2.2, Math.sin(a) * 2.2, (k % 2 ? 0.4 : -0.4)]; c.tube([[-4 + Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0], [-4 + Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0], e], 0.07, 0xba68c8); c.tube([e, [e[0] + Math.cos(a + 0.5) * 0.6, e[1] + Math.sin(a + 0.5) * 0.6, e[2]]], 0.04, 0xba68c8); c.tube([e, [e[0] + Math.cos(a - 0.5) * 0.6, e[1] + Math.sin(a - 0.5) * 0.6, e[2]]], 0.04, 0xba68c8); }
    c.tube([[-3.1, 0, 0], [4.2, 0, 0]], 0.1, 0xab47bc);
    for (let k = 0; k < 6; k++) { const m = c.add(new c.TH.Mesh(new c.TH.CylinderGeometry(0.28, 0.28, 0.95, 20), new c.TH.MeshStandardMaterial({ color: 0xfff8e1, roughness: 0.4 }))); m.rotation.z = PI / 2; m.position.x = -2.4 + k * 1.15; }
    for (let k = 0; k < 4; k++) { const a = -0.6 + k * 0.4, e = [5.2, Math.sin(a) * 1.2, Math.cos(k) * 0.3]; c.tube([[4.2, 0, 0], e], 0.05, 0xab47bc); c.ball('#8E24AA', 0.16, e); }
    c.mover([[-3.1, 0, 0], [4.2, 0, 0], [5.2, 0, 0]], '#FFEB3B', 0.16, 0.35, 2);
    c.label([-4, 1.1, 0], tri('cell body with nucleus', 'න්‍යෂ්ටිය සහිත සෛල දේහය', 'கருவுடன் கலவுடல்')); c.label([-5.6, 1.4, 0], tri('dendrites: receive signals', 'ද්‍රැමාකෘතික: සංඥා ලබා ගනී', 'கிளைமுளைகள்: சைகைகளைப் பெறுகின்றன'));
    c.label([0, 0.5, 0], tri('axon with myelin sheath', 'මයලින් කොපුව සහිත අක්ෂය', 'மயலின் உறையுடன் நரம்புமுளை')); c.label([5.2, 1.0, 0], tri('axon endings: pass the signal on', 'අක්ෂ අග්‍ර: සංඥාව ඉදිරියට යවයි', 'நரம்புமுளை முனைகள்: சைகையைக் கடத்துகின்றன'));
    return { info: T(tri('The yellow pulse is a nerve impulse. It travels one way: dendrites → cell body → axon → the next neuron or a muscle.', 'කහ ස්පන්දනය ස්නායු ආවේගයකි. එය එක් දිශාවකට යයි: ද්‍රැමාකෘතික → සෛල දේහය → අක්ෂය → ඊළඟ නියුරෝනය හෝ පේශියක්.', 'மஞ்சள் துடிப்பு ஒரு நரம்புக் கணத்தாக்கம். அது ஒரே திசையில் செல்கிறது: கிளைமுளைகள் → கலவுடல் → நரம்புமுளை → அடுத்த நியூரன் அல்லது தசை.')) };
  });
  M.flower = sci(tri('Parts of a flower', 'පුෂ්පයක කොටස්', 'பூவின் பகுதிகள்'), c => {
    c.rod([0, -4, 0], [0, 0, 0], '#558B2F', 0.15); c.blob(0.6, 0x7cb342, [0, 0.1, 0], 1, 0.5, 1, 0.95);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; const p = c.blob(0.9, 0xf06292, [Math.cos(a) * 1.3, 0.6, Math.sin(a) * 1.3], 1.4, 0.18, 0.75, 0.7); p.rotation.y = -a; p.rotation.z = 0.35; }
    for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * 2 * PI; const p = c.blob(0.6, 0x689f38, [Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9], 1.3, 0.15, 0.6, 0.9); p.rotation.y = -a; p.rotation.z = 0.6; }
    c.blob(0.4, 0x9ccc65, [0, 0.7, 0], 1, 1.1, 1, 0.95); c.rod([0, 1.1, 0], [0, 2.4, 0], '#AED581', 0.08); c.ball('#C5E1A5', 0.22, [0, 2.5, 0]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, e = [Math.cos(a) * 0.65, 1.9, Math.sin(a) * 0.65]; c.rod([Math.cos(a) * 0.3, 0.6, Math.sin(a) * 0.3], e, '#FFF59D', 0.04); c.blob(0.14, 0xffb300, e, 1, 1.6, 1, 1); }
    for (let k = 0; k < 3; k++) c.ball('#2E7D32', 0.12, [0.12 * Math.cos(k * 2), 0.65, 0.12 * Math.sin(k * 2)]);
    c.mover([[2.5, 3.5, 0.6], [1.0, 3.0, 0.2], [0, 2.6, 0]], '#FFD54F', 0.06, 0.2, 4);
    c.label([0, 2.8, 0], tri('stigma: catches pollen', 'කලංකය: පරාග ලබා ගනී', 'சூலகமுடி: மகரந்தத்தைப் பிடிக்கிறது')); c.label([0.3, 1.7, 0.2], tri('style', 'කීලය', 'சூலகத்தண்டு'));
    c.label([0, 0.7, 0.6], tri('ovary with ovules', 'ඩිම්බ සහිත ඩිම්බකෝෂය', 'சூல்வித்துகளுடன் சூலகம்')); c.label([0.65, 2.1, 0.6], tri('anther (makes pollen) on a filament', 'සූත්‍රිකාව මත පරාගකෝෂය (පරාග සාදයි)', 'இழையில் மகரந்தக்கூடு (மகரந்தம் உருவாக்கும்)'));
    c.label([1.8, 0.8, 0.8], tri('petal', 'පෙත්ත', 'அல்லி')); c.label([1.0, -0.2, -1.0], tri('sepal', 'බාහිර දලය', 'புல்லி'));
    return { info: T(tri('Pollination: pollen moves from an anther to a stigma. Fertilisation: the ovule becomes a seed and the ovary becomes a fruit.', 'පරාගණය: පරාග පරාගකෝෂයේ සිට කලංකයට යයි. සංසේචනය: ඩිම්බය බීජයක් ද ඩිම්බකෝෂය ඵලයක් ද වේ.', 'மகரந்தச் சேர்க்கை: மகரந்தம் மகரந்தக்கூட்டிலிருந்து சூலகமுடிக்குச் செல்கிறது. கருக்கட்டல்: சூல்வித்து வித்தாகவும் சூலகம் பழமாகவும் மாறுகிறது.')) };
  });


  return { M, show };
})();
