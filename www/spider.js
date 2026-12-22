'use strict';
/* Spider (radar) graphs of progress, worked out on this phone (no online AI).
   Level 1: the main areas of one subject (a Maths | Science switch). Tap an area: its topics. Tap a topic: what it means and a lesson to practise.
   Two series: marks (filled) and lessons tried (dashed), with a 70% ring = "strong" (same bar as the suggestions).
   Under the graph: which topics to improve next, each with its reason and a Go button. */
const SP = { lvl: null, sj: null }; /* sj: which subject's map (null = the subject chosen on Home) */
const GOAL = 70;
/* wrap a label into lines no wider than w px, using the app's real font */
let _cx;
function spWrap(s, w, px) {
  _cx = _cx || document.createElement('canvas').getContext('2d');
  _cx.font = `600 ${px}px Gab, NS, NT, sans-serif`;
  const out = []; let line = '';
  const push = word => { // break words longer than a line (long Tamil and Sinhala words)
    if (_cx.measureText(word).width <= w) return [word];
    const parts = []; let p = '';
    for (const ch of Array.from(word)) { if (_cx.measureText(p + ch).width > w && p) { parts.push(p); p = ch; } else p += ch; }
    return p ? [...parts, p] : parts;
  };
  String(s).split(/\s+/).forEach(word => push(word).forEach((piece, i) => {
    const tryL = line && i === 0 ? line + ' ' + piece : (line && i > 0 ? null : piece);
    if (tryL !== null && _cx.measureText(tryL).width <= w) line = tryL; else { if (line) out.push(line); line = piece; }
  }));
  if (line) out.push(line);
  if (out.length > 3) { out.length = 3; out[2] = out[2].replace(/.$/, '…'); }
  return out;
}
/* font size that keeps the longest word on one line (min 11px) */
function spFit(s, w, px) { _cx = _cx || document.createElement('canvas').getContext('2d'); _cx.font = `600 ${px}px Gab, NS, NT, sans-serif`; const m = Math.max(...String(s).split(/\s+/).map(x => _cx.measureText(x).width)); return m > w ? Math.max(11, Math.floor(px * w / m)) : px; }
/* one axis = { key, name, pct, tried, of, n, started, col, go } */
function spAxesTop(sj) {
  return Object.keys(AREA).filter(ar => units({ ar }).length && (!sj || AREA[ar].sj === sj)).map(ar => {
    const L = secs({ ar }), y = total(L);
    return { key: ar, name: tt(AREA[ar].t), pct: y.pct, n: y.n, of: L.length, started: y.x > 0, col: `var(--a-${ar})`, sj: AREA[ar].sj, go: spPick(L), drill: true };
  });
}
function spAxesArea(ar) {
  return units({ ar }).map(u => { const y = total(u.s); return { key: u.id, name: u.t, pct: y.pct, n: y.n, of: u.s.length, started: y.x > 0, col: `var(--a-${ar})`, sj: u.sj, go: spPick(u.s) }; });
}
/* the lesson to practise in a group: the weakest one under 70%, else the first not started, else the weakest */
function spPick(L) {
  const pc = s => { const r = st.sec[s.id]; return r && r.x ? r.m / r.x : null; };
  const tried = L.filter(s => pc(s) !== null).sort((a, b) => pc(a) - pc(b));
  const s = tried.find(s => pc(s) < GOAL / 100) || L.find(s => pc(s) === null) || tried[0] || L[0];
  return s ? 'play-' + s.id : 'games';
}
function spSvg(A, title) {
  const W = 440, R = 116, cx = W / 2, cy = R + 64, n = A.length, px = 14;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n, H = cy + R * Math.max(...A.map((_, i) => Math.sin(ang(i)))) + 74, P = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const poly = f => A.map((a, i) => P(i, R * f(a) / 100).map(v => v.toFixed(1)).join(',')).join(' ');
  let g = '';
  [25, 50, 75, 100].forEach(v => { g += `<polygon points="${A.map((_, i) => P(i, R * v / 100).join(',')).join(' ')}" class="sp-ring${v === 100 ? ' o' : ''}"/>`; });
  g += `<polygon points="${A.map((_, i) => P(i, R * GOAL / 100).join(',')).join(' ')}" class="sp-goal"/>`;
  A.forEach((_, i) => { const [x, y] = P(i, R); g += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="sp-ax"/>`; });
  [50, 100].forEach(v => { g += `<text x="${cx + 4}" y="${(cy - R * v / 100 + 12).toFixed(1)}" class="ax sp-v">${v}%</text>`; });
  g += `<g class="sp-shape" style="transform-origin:${cx}px ${cy}px"><polygon points="${poly(a => a.of ? 100 * a.n / a.of : 0)}" class="sp-tried"/><polygon points="${poly(a => a.pct)}" class="sp-marks"/>`;
  A.forEach((a, i) => { const [x, y] = P(i, R * a.pct / 100); g += a.started ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" class="sp-pt" style="fill:${a.col}"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" class="sp-pt none"/>`; });
  g += '</g>';
  A.forEach((a, i) => {
    const c = Math.cos(ang(i)), s = Math.sin(ang(i)), P0 = P(i, R + 16), y = P0[1];
    /* beside the spoke when the name fits there; a long word on a lower or upper spoke goes centred under or over it instead of being split */
    let x = P0[0], side = Math.abs(c) > .3;
    if (side && Math.abs(s) > .3 && spFit(a.name, Math.min(c > 0 ? W - x - 4 : x - 4, 140), px) < 12) { side = false; x = Math.max(74, Math.min(W - 74, x)); }
    const maxW = Math.min(side ? (c > 0 ? W - x - 4 : x - 4) : 140, 140), fs = spFit(a.name, maxW, px), lines = spWrap(a.name, maxW, fs);
    const anchor = side ? (c > 0 ? 'start' : 'end') : 'middle', lh = fs + 2;
    const val = a.started ? `${a.pct}%` : t('not started', 'ආරම්භ කර නැත', 'தொடங்கவில்லை');
    const rows = [...lines, val], top = s < -.3 ? y - lh * (rows.length - 1) : s > .3 ? y + fs * .8 : y - lh * (rows.length - 1) / 2 + fs * .35;
    const tip = spTip(a);
    g += `<g class="sp-lab${a.drill ? ' drill' : ''}" role="button" tabindex="0" data-k="${a.key}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">`
      + `<rect x="${(anchor === 'start' ? x - 6 : anchor === 'end' ? x - maxW - 2 : x - maxW / 2 - 4).toFixed(1)}" y="${(top - fs - 4).toFixed(1)}" width="${maxW + 8}" height="${rows.length * lh + 8}" rx="8" class="sp-hit"/>`
      + rows.map((l, j) => `<text x="${x.toFixed(1)}" y="${(top + j * lh).toFixed(1)}" text-anchor="${anchor}" class="${j === rows.length - 1 ? 'sp-pc' + (a.started ? '' : ' none') : 'sp-nm'}" style="font-size:${fs}px${j === rows.length - 1 && a.started ? `;fill:${a.pct < GOAL ? 'var(--nearly)' : 'var(--right)'}` : ''}">${esc(l)}</text>`).join('')
      + '</g>';
  });
  return `<svg class="chart sp" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg>`;
}
function spTip(a) {
  const y = a.started ? t(`${a.pct}% of marks`, `ලකුණු ${a.pct}%`, `புள்ளிகள் ${a.pct}%`) : t('not started yet', 'තවම ආරම්භ කර නැත', 'இன்னும் தொடங்கவில்லை');
  return `${a.name}: ${y}, ${t(`${a.n} of ${a.of} lessons tried`, `පාඩම් ${a.of}න් ${a.n}ක් උත්සාහ කළා`, `${a.of} பாடங்களில் ${a.n} முயன்றது`)}${a.drill ? '. ' + t('Tap to see its topics.', 'එහි මාතෘකා බැලීමට ඔබන්න.', 'அதன் தலைப்புகளைக் காணத் தொடுக.') : ''}`;
}
/* which topics to improve: weakest started ones under 70%, then the least tried. Each says why. */
function spAdvice(A) {
  const weakA = A.filter(a => a.started && a.pct < GOAL).sort((p, q) => p.pct - q.pct);
  const fresh = A.filter(a => !a.started || a.n < a.of / 2).filter(a => !weakA.includes(a)).sort((p, q) => p.n / p.of - q.n / q.of);
  const out = weakA.slice(0, 3).map(a => ({ a, ic: '↑', text: t(`Improve <b>${esc(a.name)}</b>`, `<b>${esc(a.name)}</b> වැඩි දියුණු කරන්න`, `<b>${esc(a.name)}</b> ஐ மேம்படுத்துக`), why: t(`${a.pct}% now. ${GOAL - a.pct} more points makes it strong.`, `දැන් ${a.pct}%. තවත් ලකුණු ${GOAL - a.pct}කින් ශක්තිමත් වේ.`, `இப்போது ${a.pct}%. இன்னும் ${GOAL - a.pct} புள்ளிகளில் வலுவாகும்.`) }));
  fresh.slice(0, Math.max(1, 3 - out.length)).forEach(a => out.push({ a, ic: '+', text: t(`Start more of <b>${esc(a.name)}</b>`, `<b>${esc(a.name)}</b> තවත් අරඹන්න`, `<b>${esc(a.name)}</b> இல் மேலும் தொடங்குக`), why: t(`Only ${a.n} of ${a.of} lessons tried. Gaps in a topic show up in the exam.`, `පාඩම් ${a.of}න් ${a.n}ක් පමණි. මාතෘකාවක හිඩැස් විභාගයේදී පෙනේ.`, `${a.of} பாடங்களில் ${a.n} மட்டுமே. தலைப்பின் இடைவெளிகள் பரீட்சையில் தெரியும்.`) }));
  const best = A.filter(a => a.started && a.pct >= GOAL).sort((p, q) => q.pct - p.pct)[0];
  return out.slice(0, 3).map(o => `<div class="row sug"><span class="si" aria-hidden="true">${o.ic}</span><div>${o.text}<small>${o.why}</small></div><button class="go" data-go="${o.a.go}">${t('Go', 'යන්න', 'செல்')}</button></div>`).join('')
    + (best ? `<p class="sub sp-best">★ ${t(`Strongest: ${esc(best.name)} (${best.pct}%). Keep it fresh with a short round each week.`, `වඩාත්ම ශක්තිමත්: ${esc(best.name)} (${best.pct}%). සතිපතා කෙටි වටයකින් එය මතකයේ තබා ගන්න.`, `மிக வலுவானது: ${esc(best.name)} (${best.pct}%). வாரந்தோறும் சிறு சுற்றால் நினைவில் வைக்க.`)}</p>` : '')
    || `<p class="sub">${t('Everything here is at 70% or more. Well done!', 'මෙහි සියල්ල 70% හෝ ඊට වැඩිය. ඉතා හොඳයි!', 'இங்குள்ள அனைத்தும் 70% அல்லது அதற்கு மேல். நன்று!')}</p>`;
}
function spBody(ar) {
  const sj = SP.sj || st.sj || 'm', top = !ar, A = top ? spAxesTop(sj) : spAxesArea(ar);
  const title = top ? `${tt(SUBJ[sj])}: ${t('main areas', 'ප්‍රධාන අංශ', 'முக்கிய பகுதிகள்')}` : `${tt(AREA[ar].t)}: ${t('topics', 'මාතෘකා', 'தலைப்புகள்')}`;
  const y = top ? null : total(secs({ ar }));
  return `${top ? `<h2>${t('Your strength map', 'ඔබේ ශක්ති සිතියම', 'உமது வலிமை வரைபடம்')}</h2>${segs([['m', tt(SUBJ.m)], ['s', tt(SUBJ.s)]], sj, 'spsj')}<p class="sub">${sj === 'm' ? t('Each spoke is a main area of Maths. Further out means more marks. Tap an area to open its topics.', 'සෑම කූරක්ම ගණිතයේ ප්‍රධාන අංශයකි. පිටතට යන තරමට ලකුණු වැඩිය. මාතෘකා බැලීමට අංශයක් ඔබන්න.', 'ஒவ்வொரு கம்பியும் கணிதத்தின் ஒரு முக்கிய பகுதி. வெளியே செல்லச் செல்ல அதிக புள்ளிகள். தலைப்புகளைத் திறக்கப் பகுதியைத் தொடுக.') : t('Each spoke is a part of Science: Biology, Physics and Chemistry. Further out means more marks. Tap one to open its topics.', 'සෑම කූරක්ම විද්‍යාවේ කොටසකි: ජීව විද්‍යාව, භෞතික විද්‍යාව සහ රසායන විද්‍යාව. පිටතට යන තරමට ලකුණු වැඩිය. මාතෘකා බැලීමට එකක් ඔබන්න.', 'ஒவ்வொரு கம்பியும் விஞ்ஞானத்தின் ஒரு பகுதி: உயிரியல், பௌதிகவியல், இரசாயனவியல். வெளியே செல்லச் செல்ல அதிக புள்ளிகள். தலைப்புகளைத் திறக்க ஒன்றைத் தொடுக.')}</p>`
    : `<div class="bar sp-head"><button class="ic" data-sp="" aria-label="${t('Back to all areas', 'සියලු අංශ වෙත', 'எல்லாப் பகுதிகளுக்கும்')}">${ic('back')}</button><h2>${tt(AREA[ar].t)}<small class="sub"> ${tt(SUBJ[AREA[ar].sj])}, ${t('Grade', 'ශ්‍රේණිය', 'தரம்')} ${st.grade} · ${y.x ? y.pct + '%' : '–'}</small></h2></div><p class="sub">${t('Each spoke is a topic in this area. Tap a topic for details.', 'සෑම කූරක්ම මෙම අංශයේ මාතෘකාවකි. විස්තර සඳහා මාතෘකාවක් ඔබන්න.', 'ஒவ்வொரு கம்பியும் இப்பகுதியின் ஒரு தலைப்பு. விவரங்களுக்குத் தலைப்பைத் தொடுக.')}</p>`}
  <div class="lgd"><span><i style="background:var(--deep);opacity:.55"></i>${t('Marks', 'ලකුණු', 'புள்ளிகள்')}</span><span><i class="sp-k-tried"></i>${t('Lessons tried', 'උත්සාහ කළ පාඩම්', 'முயன்ற பாடங்கள்')}</span><span><i class="sp-k-goal"></i>${t('70% = strong', '70% = ශක්තිමත්', '70% = வலுவானது')}</span></div>
  ${spSvg(A, title)}<p class="tip" aria-live="polite"></p>
  <h2 class="sp-h">${top ? t('Improve these next', 'ඊළඟට මේවා දියුණු කරන්න', 'அடுத்து இவற்றை மேம்படுத்துக') : t('Topics to improve', 'දියුණු කළ යුතු මාතෘකා', 'மேம்படுத்த வேண்டிய தலைப்புகள்')}</h2>${spAdvice(A)}
  <details><summary>${t('Show as a table', 'වගුවක් ලෙස', 'அட்டவணையாக')}</summary><table class="tbl"><tr><th></th><th>${t('Marks', 'ලකුණු', 'புள்ளிகள்')}</th><th>${t('Lessons', 'පාඩම්', 'பாடங்கள்')}</th></tr>${A.map(a => `<tr><td>${esc(a.name)}</td><td>${a.started ? a.pct + '%' : '–'}</td><td>${a.n}/${a.of}</td></tr>`).join('')}</table></details>`;
}
function spider() { return `<div class="sheet sp-card" id="pv-sp">${spBody(SP.lvl)}</div>`; }
function spWire(dir) {
  const card = document.getElementById('pv-sp'); if (!card) return;
  if (dir && !calm()) card.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.05,.7,.1,1)' });
  $$('[data-go]', card).forEach(b => b.onclick = () => go(b.dataset.go));
  $$('[data-sp]', card).forEach(b => b.onclick = () => { SP.lvl = null; card.innerHTML = spBody(null); spWire(-1); });
  $$('[data-spsj]', card).forEach(b => b.onclick = () => { if (b.dataset.spsj === (SP.sj || st.sj || 'm')) return; SP.sj = b.dataset.spsj; SP.lvl = null; card.innerHTML = spBody(null); spWire(SP.sj === 's' ? 1 : -1); $('[data-spsj="' + SP.sj + '"]', card).focus(); });
  const tip = $('.tip', card);
  const pick = el => {
    $$('.sp-lab.on', card).forEach(o => o.classList.remove('on')); el.classList.add('on');
    if (el.classList.contains('drill')) { SP.lvl = el.dataset.k; SP.sj = AREA[SP.lvl].sj; card.innerHTML = spBody(SP.lvl); spWire(1); card.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }
    else tip.textContent = el.dataset.tip;
  };
  $$('.sp-lab', card).forEach(el => { el.onclick = e => { e.stopPropagation(); pick(el); }; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); } }; });
}
