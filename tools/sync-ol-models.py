#!/usr/bin/env python3
"""Copies the science 3D models from the EduLab OL app (repo OL-maths-app, src/sci/three3d.js) into
www/olmodels.js, unchanged, so EduLab Quest shows the same models. Run again whenever the OL models change:
    python3 tools/sync-ol-models.py ../ol-maths-app
The OL model code calls a small helper kit (c.blob, c.tube, c.ball, c.rod, c.mover, c.pulse, c.label ...).
The adapter at the top of the output gives the same kit on EduLab Quest's 3D stage, with the OL look:
physical materials, moist tissue with a fine grain, glossy model-kit parts."""
import pathlib, re, sys
ol = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '../ol-maths-app')
src = (ol / 'src/sci/three3d.js').read_text()
a = src.index('  /* ---------- science models ---------- */')
b = src.index('  /* which 3D model a maths section opens */')
models = src[a:b]
# the OL viewer's cell() helper, used by the plant and animal cell models
c0 = src.index('      cell(plant) {'); c1 = src.index('      param(defs, draw, opt2 = {}) {')
cell = src[c0:c1].rstrip().rstrip(',')
head = r"""'use strict';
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
@CELL@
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
"""
tail = r"""
  return { M, show };
})();
"""
out = head.replace('@CELL@', cell) + models + tail
p = pathlib.Path(__file__).resolve().parent.parent / 'www/olmodels.js'
p.write_text(out)
print('wrote', p, len(out), 'bytes;', len(re.findall(r'^  M\.\w+ = sci', models, re.M)), 'models:', ', '.join(re.findall(r'^  M\.(\w+) = sci', models, re.M)))
