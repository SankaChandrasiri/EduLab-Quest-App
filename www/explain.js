'use strict';
/* Step-by-step explanation of every answer. */
const LB = { given: ['Given', 'දී ඇති දේ', 'தரப்பட்டவை'], rule: ['Rule', 'රීතිය', 'விதி'], put: ['Put the numbers in', 'අගයන් ආදේශ කරන්න', 'எண்களைப் பிரதியிடுக'], work: ['Work it out', 'ගණනය කරන්න', 'கணிக்க'], ans: ['Answer', 'පිළිතුර', 'விடை'], key: ['Key fact', 'ප්‍රධාන කරුණ', 'முக்கிய விடயம்'], les: ['From the lesson', 'පාඩමෙන්', 'பாடத்திலிருந்து'], why: ['Why', 'හේතුව', 'காரணம்'], idea: ['Think', 'සිතන්න', 'சிந்திக்க'], bad: ['The wrong line', 'වැරදි පේළිය', 'பிழையான வரி'] };
const steps_ = items => `<p class="sbs">${t('Step by step', 'පියවරෙන් පියවර', 'படிப்படியாக')}</p><ol class="ste">${items.filter(x => x && x[1] !== '' && x[1] != null).map(([l, x]) => `<li>${l ? `<b>${Array.isArray(l) ? tt(l) : l}</b>` : ''}<span>${x}</span></li>`).join('')}</ol>`;
/* works out an arithmetic line one operation at a time: "(30 − 6) ÷ 4" gives ["24 ÷ 4", "6"]; [] if it is not plain arithmetic */
function workOut(e) {
  let s = String(e).replace(/<sup>(\d+)<\/sup>/g, '^$1').replace(/²/g, '^2').replace(/³/g, '^3').replace(/½/g, '0.5').replace(/-/g, '−').replace(/\s+/g, '');
  if (!/^[\d.+−×÷/()√^]+$/.test(s)) return [];
  let a = s.match(/\d+(\.\d+)?|[+−×÷/()√^]/g); if (!a || a.length < 3) return []; a = a.map(x => /\d/.test(x) ? +x : x); const num = x => typeof x === 'number', nice = x => Number.isFinite(x) && x >= 0 && Math.abs(x - rd(x, 4)) < 1e-9, out = [];
  const text = () => a.map((x, i) => num(x) ? minus(x) : x).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/√ /g, '√').replace(/(\d+(?:\.\d+)?) \^ (\d+)/g, '$1<sup>$2</sup>').replace(/ \/ /g, '/');
  for (let g = 0; g < 20 && a.length > 1; g++) {
    let l = a.lastIndexOf('('), r = l < 0 ? a.length : a.indexOf(')', l); if (l >= 0 && r < 0) return []; if (l >= 0 && r === l + 2) { a.splice(l, 3, a[l + 1]); continue; }
    const lo = l + 1; let i, v, n = 3; const find = f => { for (let k = lo; k < r; k++) if (f(a[k], k)) return k; return -1; };
    if ((i = find((x, k) => x === '^' && num(a[k - 1]) && num(a[k + 1]))) >= 0) v = a[i - 1] ** a[i + 1];
    else if ((i = find((x, k) => x === '√' && num(a[k + 1]))) >= 0) { v = Math.sqrt(a[i + 1]); n = 2; }
    else if ((i = find((x, k) => '×÷/'.includes(x) && num(a[k - 1]) && num(a[k + 1]))) >= 0) v = a[i] === '×' ? a[i - 1] * a[i + 1] : a[i - 1] / a[i + 1];
    else if ((i = find((x, k) => '+−'.includes(x) && num(a[k - 1]) && num(a[k + 1]))) >= 0) v = a[i] === '+' ? a[i - 1] + a[i + 1] : a[i - 1] - a[i + 1];
    else return []; if (!nice(v)) return []; a.splice(n === 2 ? i : i - 1, n, rd(v, 4)); for (let k; (k = a.findIndex((x, j) => x === '(' && num(a[j + 1]) && a[j + 2] === ')')) >= 0;) a.splice(k, 3, a[k + 1]); out.push(text());
  }
  if (a.length !== 1) return []; return out.length > 4 ? [out[0], out[1], ...out.slice(-2)] : out;
}
const lines_ = (e, ans) => { const w = workOut(e); return w.length && Math.abs(+w[w.length - 1].replace('−', '-') - ans) < 1e-6 ? w : []; };
const solve = x => { const w = lines_(x.sub, x.ans); return steps_([[LB.given, x.s], [LB.rule, x.rule], [LB.put, x.sub], w.length > 1 && [LB.work, w.slice(0, -1).map(k => '= ' + k).join('<br>')], [LB.ans, `<strong>${x.A}</strong>`]]); };
const solveAll = o => steps_([[LB.rule, o[0].rule], ...o.map(x => [x.s, [x.sub, ...lines_(x.sub, x.ans).slice(0, -1).map(k => '= ' + k)].join('<br>') + `<br>→ <strong>${x.A}</strong>`])]);
const reason = q => q.w && q.w.length ? q.w.join('<br>') : q.p || '';
/* a question from the lesson bank */
const explainQ = q => q.html || steps_(q.s && q.s.u.sj === 's' ? [[LB.key, q.s.k], [LB.les, q.p], ...(q.w || []).map(x => [/\d.*[=→]|[=→].*\d|→/.test(x) ? LB.work : LB.why, x]), [LB.ans, `<strong>${q.o[q.a]}</strong>`]] : [[LB.rule, q.s && q.s.k], ...q.w.map(x => ['', x]), [LB.ans, `<strong>${q.o[q.a]}</strong>`]]);
/* six hand-made games whose working depends on the round */
const atomsIn = f => { const o = {}, add = (s, k) => s.replace(/([A-Z][a-z]?)(\d*)/g, (_, e, n) => { o[e] = (o[e] || 0) + (+n || 1) * k; return ''; }); add(f.replace(/\(([^)]+)\)(\d*)/g, (_, s, n) => { add(s, +n || 1); return ''; }), 1); return o; };
const HAND = {
  atom: r => { const c = conf(r.z).filter(Boolean); return [[LB.given, `Z = ${r.z}: ${t(`${r.z} protons, so ${r.z} electrons`, `ප්‍රෝටෝන ${r.z}, ඉලෙක්ට්‍රෝන ${r.z}`, `${r.z} புரோத்தன், ${r.z} இலத்திரன்`)}`], [LB.rule, 'K ≤ 2, L ≤ 8, M ≤ 8'], [LB.work, c.map((n, i) => `${'KLMN'[i]}: ${n}`).join('<br>') + `<br>${c.join(' + ')} = ${r.z}`], [LB.ans, `<strong>${c.join(', ')}</strong>`]]; },
  seesaw: r => [[LB.rule, t('Clockwise moment = anticlockwise moment', 'දක්ෂිණාවර්ත ඝූර්ණය = වාමාවර්ත ඝූර්ණය', 'வலஞ்சுழித் திருப்பம் = இடஞ்சுழித் திருப்பம்')], [LB.put, `${r.a} × ${r.d} = ${r.b} × d`], [LB.work, `${r.a * r.d} = ${r.b} × d<br>d = ${r.a * r.d} ÷ ${r.b}`], [LB.ans, `<strong>d = ${r.x}</strong>`]],
  line: r => { const [[a, b], [c, d]] = r.p, M = minus; return [[LB.given, `(${M(a)}, ${M(b)}), (${M(c)}, ${M(d)})`], [LB.rule, 'm = (y₂ − y₁) ÷ (x₂ − x₁), y = mx + c'], [LB.work, `m = (${M(d)} − (${M(b)})) ÷ (${M(c)} − (${M(a)}))<br>= ${M(d - b)} ÷ ${M(c - a)}<br>= ${M(r.m)}`], [LB.work, `c = y − mx<br>= ${M(b)} − (${M(r.m)}) × (${M(a)})<br>= ${M(r.c)}`], [LB.ans, `<strong>m = ${M(r.m)}, c = ${M(r.c)}</strong>`]]; },
  curve: r => [[LB.rule, t('y = ±(x + b)² + c turns at (−b, c)', 'y = ±(x + b)² + c හැරුම් ලක්ෂ්‍යය (−b, c)', 'y = ±(x + b)² + c இன் திரும்பற் புள்ளி (−b, c)')], [LB.given, `${t('turning point', 'හැරුම් ලක්ෂ්‍යය', 'திரும்பற் புள்ளி')} (${minus(-r.b || 0)}, ${minus(r.c)})`], [LB.work, `−b = ${minus(-r.b || 0)}, b = ${minus(r.b)}<br>c = ${minus(r.c)}`], [LB.ans, `<strong>y = ${r.s < 0 ? '−' : ''}(x${r.b ? ' ' + sg(r.b) : ''})²${r.c ? ' ' + sg(r.c) : ''}</strong>`]],
  scales: r => { const X1 = r.d > 1 ? `x/${r.d}` : `${r.n}x`, R = r.c - r.b, o = r.b > 0 ? '−' : '+', k = Math.abs(r.b); return [[LB.given, `${X1} ${sg(r.b)} = ${minus(r.c)}`], [`${o} ${k}`, `${X1} = ${minus(r.c)} ${o} ${k}<br>${X1} = ${R}`], [r.d > 1 ? `× ${r.d}` : `÷ ${r.n}`, `x = ${R} ${r.d > 1 ? `× ${r.d}` : `÷ ${r.n}`}`], [LB.ans, `<strong>x = ${r.v}</strong>`]]; },
  react: r => { const [L, R, n] = r.x, sb = f => f.replace(/\d+/g, '<sub>$&</sub>'), side = (F, o) => { const c = {}; F.forEach((f, i) => Object.entries(atomsIn(f)).forEach(([e, k]) => { c[e] = (c[e] || 0) + k * (n ? o[i] : 1); })); return c; }, one_ = F => F.map(() => 1), tab = (a, b) => Object.keys(a).map(e => `${e}: ${a[e]} ${a[e] === b[e] ? '=' : '≠'} ${b[e]}`).join('<br>'), w = (F, o) => F.map((f, i) => (o[i] > 1 ? o[i] : '') + sb(f)).join(' + '), nl = n.slice(0, L.length), nr = n.slice(L.length); return [[LB.given, `${w(L, one_(L))} → ${w(R, one_(R))}`], [t('Count the atoms', 'පරමාණු ගණන් කරන්න', 'அணுக்களை எண்ணுக'), tab(side(L, one_(L)), side(R, one_(R)))], [t('Change only the big numbers', 'විශාල අංක පමණක් වෙනස් කරන්න', 'பெரிய எண்களை மட்டும் மாற்றுக'), `${w(L, nl)} → ${w(R, nr)}`], [t('Check', 'පරීක්ෂා කරන්න', 'சரிபார்'), tab(side(L, nl), side(R, nr))], [LB.ans, `<strong>${w(L, nl)} → ${w(R, nr)}</strong>`]]; } };
/* any other answer: turn its explanation into steps */
function stepify(w, r, G, ctx) {
  w = w || ''; if (w.includes('class="ste"')) return w; const own = HAND[Object.keys(HAND).find(k => GAMES[k] === G)]; if (own) return steps_(own(r));
  const it = [], e = G.eng, s = SEC[r.sec], cfg = G.cfg || {}, plain = x => String(x).replace(/<[^>]+>/g, '').trim();
  if (e === 'order') r.it.forEach(x => it.push(['', lab(x)]));
  else if (e === 'sort') (cfg.bins || []).forEach((b, k) => it.push([lab(b), r.it.filter(x => x[1] === k).map(x => lab(x[0])).join(', ') || '–']));
  else {
    if (e === 'spot' && r.lines) it.push([LB.bad, r.lines[r.bad]]);
    let h = ''; try { h = ['match', 'cell', 'pins', 'ptable', 'tf', 'atom'].includes(e || '') || !e ? '' : ctx.hint() || ''; } catch (x) {}
    if (h && !plain(w).includes(plain(h))) it.push([LB.idea, h]);
    const parts = w.replace(/(Rs|රු|ரூ)\. /g, '$1. ').split(/<br\s*\/?>|<\/?div[^>]*>|\u0001/).flatMap(x => x.replace(/([a-z஀-෿°)%])\. (?=\S)/g, '$1.\u0001').split('\u0001')).map(x => x.trim()).filter(x => plain(x));
    parts.forEach(x => { const c = x.split(/ (?==)| (?=⇒)/); if (c.length > 1 && !(c.length === 2 && !/\d/.test(c[0])) && !/<(?!\/?(su[bp]|b)>)/.test(x)) { const m = []; c.forEach((y, i) => { m.push(y); const ex = y.replace(/^= ?/, ''), nx = c[i + 1] && parseFloat(c[i + 1].replace(/^[=⇒] ?/, '').replace('−', '-')); if (Number.isFinite(nx)) lines_(ex, nx).slice(0, -1).forEach(z => m.push('= ' + z)); }); const p = it[it.length - 1]; if (/^=/.test(x) && p && p[0] !== LB.idea) { p[1] += '<br>' + m.join('<br>'); p[0] = LB.work; } else it.push([m.length > 1 ? LB.work : '', m.join('<br>')]); } else if (/^=/.test(x) && it.length && it[it.length - 1][0] !== LB.idea) { it[it.length - 1][1] += '<br>' + x; it[it.length - 1][0] = LB.work; } else it.push(['', x]); });
    if (e === 'tiles') it.push([LB.ans, r.it.filter(x => x[1]).map(x => lab(x[0])).join('<br>')]);
  }
  const A = Array.isArray(r.o) && typeof r.a === 'number' && e === 'poe' ? r.o[r.a] : typeof r.ans === 'number' && ['tune', 'key', 'wheels', 'sling', 'bridge', 'm3d'].includes(e) ? minus(r.ans) + (r.u ? (/^[°%]| /.test(r.u) ? r.u : ' ' + r.u) : '') : '';
  if (A && plain(it.length ? it[it.length - 1][1] : '') !== plain(A)) it.push([LB.ans, `<strong>${A}</strong>`]);
  if (it.length < 3 && s && s.k && !it.some(x => plain(x[1]).includes(plain(s.k)))) it.unshift([LB.key, s.k]);
  if (it.length < 2 && s) it.unshift([LB.les, s.t]);
  return steps_(it);
}
