'use strict';
/* Progress: graphs by subject and topic, and suggestions worked out on this phone (no online AI).
   Research: dashboards help little on their own (Kaliisa 2024), so every graph leads to an action;
   compare the student with their own past, not with others (personal-best feedback). */
const SC = { m: 'var(--cm)', s: 'var(--cs)' };   // validated pair: lightness, chroma, colour-blind separation, contrast
const dayOf = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const DAY = 864e5, daysAgo = s => Math.round((dayOf(today()) - dayOf(s)) / DAY);
const evs = () => (st.ev || []).filter(e => SEC[e[1]]);
/* last day each lesson was practised, and its marks on the last two days compared with before */
function lessonLog() {
  const L = {}; evs().forEach(([d, s, m, x]) => { const o = L[s] = L[s] || { last: d, days: {} }; o.last = d; const k = o.days[d] = o.days[d] || [0, 0]; k[0] += m; k[1] += x; });
  Object.values(L).forEach(o => { const D = Object.keys(o.days).sort((a, b) => dayOf(a) - dayOf(b)), p = ds => { let m = 0, x = 0; ds.forEach(d => { m += o.days[d][0]; x += o.days[d][1]; }); return x ? Math.round(100 * m / x) : null; }; o.now = p(D.slice(-2)); o.before = D.length > 2 ? p(D.slice(0, -2)) : null; });
  return L;
}
/* ---- suggestions: plain rules, each with its reason ---- */
function coach(sj) {
  const L = lessonLog(), out = [], pc = id => { const r = st.sec[id]; return r && r.x ? Math.round(100 * r.m / r.x) : 0; }, nm = s => `<b>${s.t}</b>`;
  const all = secs({ sj }).filter(s => s.q.length);
  all.filter(s => L[s.id] && L[s.id].before !== null && L[s.id].before - L[s.id].now >= 20).slice(0, 1).forEach(s => out.push({ k: 9, go: 'play-' + s.id, ic: '↘', text: t(`Look again at ${nm(s)}`, `${nm(s)} නැවත බලන්න`, `${nm(s)} ஐ மீண்டும் பார்க்க`), why: t(`Your marks fell from ${L[s.id].before}% to ${L[s.id].now}%.`, `ඔබේ ලකුණු ${L[s.id].before}% සිට ${L[s.id].now}% දක්වා අඩු විය.`, `உமது புள்ளிகள் ${L[s.id].before}% இலிருந்து ${L[s.id].now}% ஆகக் குறைந்தன.`) }));
  weak({ sj }).slice(0, 2).forEach(s => out.push({ k: 8 - pc(s.id) / 100, go: 'play-' + s.id, ic: '↑', text: t(`Practise ${nm(s)}`, `${nm(s)} පුහුණු වන්න`, `${nm(s)} பயிற்சி செய்க`), why: t(`${pc(s.id)}% so far. Getting to 70% makes it a strong topic.`, `මෙතෙක් ${pc(s.id)}%. 70% ට ළඟා වූ විට එය ශක්තිමත් මාතෘකාවකි.`, `இதுவரை ${pc(s.id)}%. 70% ஐ அடைந்தால் அது வலுவான தலைப்பு.`) }));
  all.filter(s => ['mastered', 'nearly'].includes(levelOf(s.id)) && L[s.id] && daysAgo(L[s.id].last) >= 7).sort((a, b) => daysAgo(L[b.id].last) - daysAgo(L[a.id].last)).slice(0, 1).forEach(s => out.push({ k: 6, go: 'play-' + s.id, ic: '↻', text: t(`Review ${nm(s)}`, `${nm(s)} පුනරීක්ෂණය කරන්න`, `${nm(s)} மீட்டல் செய்க`), why: t(`Last practised ${daysAgo(L[s.id].last)} days ago. A short review now helps you remember it at the exam.`, `අවසන් වරට දින ${daysAgo(L[s.id].last)}කට පෙර. දැන් කෙටි පුනරීක්ෂණයක් විභාගයට මතක තබා ගැනීමට උදවු වේ.`, `கடைசியாக ${daysAgo(L[s.id].last)} நாட்களுக்கு முன். இப்போது சிறு மீட்டல் தேர்வுக்கு நினைவில் வைக்க உதவும்.`) }));
  const u = units({ sj }).find(u => u.s.some(s => st.sec[s.id]) && u.s.some(s => !st.sec[s.id] && s.q.length)), n = u ? u.s.find(s => !st.sec[s.id] && s.q.length) : nextNew({ sj });
  if (n) out.push({ k: 4, go: 'play-' + n.id, ic: '+', text: t(`Start ${nm(n)}`, `${nm(n)} අරඹන්න`, `${nm(n)} ஐத் தொடங்குக`), why: u ? t(`The next lesson in ${u.t}, which you have started.`, `ඔබ ඇරඹූ ${u.t} හි ඊළඟ පාඩම.`, `நீர் தொடங்கிய ${u.t} இன் அடுத்த பாடம்.`) : t('A new topic to begin.', 'ඇරඹීමට නව මාතෘකාවක්.', 'தொடங்க ஒரு புதிய தலைப்பு.') });
  const other = sj === 'm' ? 's' : 'm', lastO = evs().filter(e => SEC[e[1]].u.sj === other).pop();
  if (evs().length && (!lastO || daysAgo(lastO[0]) >= 5)) out.push({ k: 3, ps: other, ic: '⇄', text: t(`Switch to ${tt(SUBJ[other])} for a while`, `ටික වේලාවකට ${tt(SUBJ[other])} වෙත මාරු වන්න`, `சிறிது நேரம் ${tt(SUBJ[other])} க்கு மாறுக`), why: lastO ? t(`You have not practised it for ${daysAgo(lastO[0])} days.`, `දින ${daysAgo(lastO[0])}ක් පුහුණු වී නැත.`, `${daysAgo(lastO[0])} நாட்களாகப் பயிற்சி இல்லை.`) : t('You have not started it yet.', 'ඔබ තවම එය ආරම්භ කර නැත.', 'நீர் இன்னும் தொடங்கவில்லை.') });
  return out.sort((a, b) => b.k - a.k).slice(0, 4);
}
/* ---- chart helpers: SVG, one axis, labels in text colours, a tap shows the value ---- */
const W_ = 320;
function lineChart() {
  const wk = d => Math.floor((dayOf(today()) - dayOf(d)) / (7 * DAY)), N = 8, S = { m: Array(N).fill(null).map(() => [0, 0]), s: Array(N).fill(null).map(() => [0, 0]) };
  evs().forEach(([d, s, m, x]) => { const w = wk(d); if (w < N) { const k = S[SEC[s].u.sj][N - 1 - w]; k[0] += m; k[1] += x; } });
  const V = k => S[k].map(([m, x]) => x ? Math.round(100 * m / x) : null), H = 150, P = { l: 34, r: 74, t: 10, b: 26 }, X = i => P.l + i * (W_ - P.l - P.r) / (N - 1), Y = v => P.t + (100 - v) * (H - P.t - P.b) / 100;
  if (!['m', 's'].some(k => V(k).some(v => v !== null))) return '';
  const lab = i => i === N - 1 ? t('This week', 'මේ සතිය', 'இவ்வாரம்') : t(`${N - 1 - i} weeks ago`, `සති ${N - 1 - i}කට පෙර`, `${N - 1 - i} வாரங்களுக்கு முன்`);
  let g = [0, 50, 100].map(v => `<line x1="${P.l}" x2="${W_ - P.r}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" class="ax">${v}%</text>`).join('') + [0, 7].map(i => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i ? 'end' : 'start'}" class="ax">${lab(i)}</text>`).join('');
  const ends = [];
  ['m', 's'].forEach(k => { const v = V(k); let d = ''; v.forEach((y, i) => { if (y === null) return; d += `${d && v[i - 1] !== null ? 'L' : 'M'}${X(i)},${Y(y)}`; }); g += `<path d="${d}" fill="none" style="stroke:${SC[k]}" stroke-width="2" stroke-linejoin="round"/>` + v.map((y, i) => y === null ? '' : `<circle cx="${X(i)}" cy="${Y(y)}" r="4.5" style="fill:${SC[k]};stroke:var(--paper)" stroke-width="2"/><circle cx="${X(i)}" cy="${Y(y)}" r="14" fill="transparent" data-tip="${tt(SUBJ[k])}, ${lab(i)}: ${y}%"><title>${tt(SUBJ[k])}, ${lab(i)}: ${y}%</title></circle>`).join(''); const li = v.map((y, i) => y === null ? -1 : i).filter(i => i >= 0).pop(); if (li !== undefined) ends.push({ k, y: Y(v[li]), x: X(li), v: v[li] }); });
  if (ends.length === 2 && Math.abs(ends[0].y - ends[1].y) < 16) { const s_ = ends[0].y < ends[1].y ? 1 : -1; ends[0].y -= 8 * s_; ends[1].y += 8 * s_; }
  g += ends.map(e => `<text x="${e.x + 8}" y="${e.y + 4}" class="el">${tt(SUBJ[e.k])} ${e.v}%</text>`).join('');
  const rows = [...Array(N).keys()].map(i => `<tr><td>${lab(i)}</td><td>${V('m')[i] ?? '–'}</td><td>${V('s')[i] ?? '–'}</td></tr>`).join('');
  return `<div class="sheet" id="pv-wk"><h2>${t('Your marks, week by week', 'සතියෙන් සතියට ඔබේ ලකුණු', 'வாரந்தோறும் உமது புள்ளிகள்')}</h2><p class="sub">${t('Compared with your own past weeks. Tap a point.', 'ඔබේම පසුගිය සති සමඟ සසඳයි. ලක්ෂ්‍යයක් ඔබන්න.', 'உமது முந்தைய வாரங்களுடன் ஒப்பீடு. புள்ளியைத் தொடுக.')}</p>
  <div class="lgd">${['m', 's'].map(k => `<span><i style="background:${SC[k]}"></i>${tt(SUBJ[k])}</span>`).join('')}</div>
  <svg class="chart" viewBox="0 0 ${W_} ${H}" role="img" aria-label="${t('Marks per week, Maths and Science', 'සතියකට ලකුණු, ගණිතය සහ විද්‍යාව', 'வாரத்திற்கு புள்ளிகள், கணிதம், விஞ்ஞானம்')}">${g}</svg><p class="tip" aria-live="polite"></p>
  <details><summary>${t('Show as a table', 'වගුවක් ලෙස', 'அட்டவணையாக')}</summary><table class="tbl"><tr><th></th><th>${tt(SUBJ.m)}</th><th>${tt(SUBJ.s)}</th></tr>${rows}</table></details></div>`;
}
/* ---- colourful views: one hue per area (validated categorical palette, --a-<area>), lightness for level ---- */
const ACOL = ar => `var(--a-${ar})`, LVO = { mastered: 1, nearly: .62, learning: .32 };
const areasOf = sj => Object.keys(AREA).filter(ar => AREA[ar].sj === sj && units({ sj, ar }).length);
const jumps = () => `<nav class="jump" aria-label="${t('Sections', 'කොටස්', 'பகுதிகள்')}">${[['sp', t('Map', 'සිතියම', 'வரைபடம்')], ['ar', t('Areas', 'අංශ', 'பகுதிகள்')], ['wk', t('Weeks', 'සති', 'வாரங்கள்')], ['lv', t('Levels', 'මට්ටම්', 'நிலைகள்')], ['dy', t('Days', 'දින', 'நாட்கள்')], ['tp', t('Topics', 'මාතෘකා', 'தலைப்புகள்')]].map(([k, l]) => `<button data-jump="pv-${k}">${l}</button>`).join('')}</nav>`;
function areaRings(sj) {
  const R = 26, C = 2 * Math.PI * R;
  return `<div class="sheet" id="pv-ar"><h2>${t('Areas at a glance', 'අංශ එක බැල්මෙන්', 'பகுதிகள் ஒரே பார்வையில்')}</h2><p class="sub">${t('Your marks in each area. Tap a ring for details.', 'එක් එක් අංශයේ ඔබේ ලකුණු. විස්තර සඳහා වළල්ලක් ඔබන්න.', 'ஒவ்வொரு பகுதியிலும் உமது புள்ளிகள். விவரங்களுக்கு வளையத்தைத் தொடுக.')}</p>
  <div class="rings chart">${areasOf(sj).map(ar => { const L = secs({ sj, ar }), y = total(L), done = L.filter(s => levelOf(s.id) === 'mastered').length, nm = tt(AREA[ar].t);
    const tip = t(`${nm}: ${y.x ? y.pct + '% of marks' : 'not started'}, ${y.n} of ${L.length} lessons tried, ${done} mastered`, `${nm}: ${y.x ? 'ලකුණු ' + y.pct + '%' : 'ආරම්භ කර නැත'}, පාඩම් ${L.length}න් ${y.n}ක් උත්සාහ කළා, ${done}ක් ප්‍රගුණයි`, `${nm}: ${y.x ? 'புள்ளிகள் ' + y.pct + '%' : 'தொடங்கவில்லை'}, ${L.length} பாடங்களில் ${y.n} முயன்றது, ${done} தேர்ச்சி`);
    return `<button class="ring" data-tip="${tip}" aria-label="${tip}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" class="rt"/><circle cx="32" cy="32" r="${R}" class="rv" style="stroke:${ACOL(ar)};--d:${(C * (1 - y.pct / 100)).toFixed(1)};--c:${C.toFixed(1)}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - y.pct / 100)).toFixed(1)}"/><text x="32" y="37" text-anchor="middle">${y.x ? y.pct + '%' : '–'}</text></svg><span>${nm}</span></button>`; }).join('')}</div><p class="tip" aria-live="polite"></p></div>`;
}
function levelBars(sj) {
  const lv = ['mastered', 'nearly', 'learning', 'none'];
  return `<div class="sheet" id="pv-lv"><h2>${t('Lessons by level', 'මට්ටම අනුව පාඩම්', 'நிலை வாரியாகப் பாடங்கள்')}</h2><p class="sub">${t('Darker means stronger. Tap a part of a bar.', 'තද පැහැය යනු වඩා ශක්තිමත්. තීරුවක කොටසක් ඔබන්න.', 'அடர் நிறம் என்றால் அதிக வலிமை. பட்டையின் பகுதியைத் தொடுக.')}</p>
  <div class="lgd">${lv.map(l => `<span><i class="lk" style="${l === 'none' ? '' : `background:var(--deep);opacity:${LVO[l]}`}"></i>${tt(LV[l])}</span>`).join('')}</div>
  <div class="chart lvb">${areasOf(sj).map(ar => { const L = secs({ sj, ar }), n = {}; lv.forEach(l => n[l] = 0); L.forEach(s => n[levelOf(s.id)]++); const nm = tt(AREA[ar].t);
    return `<div class="lvr"><span class="nm">${nm}<small>${n.mastered}/${L.length}</small></span><span class="stk">${lv.filter(l => n[l]).map(l => `<i data-tip="${nm}: ${n[l]} ${tt(LV[l])}" style="flex:${n[l]};${l === 'none' ? '' : `background:${ACOL(ar)};opacity:${LVO[l]}`}"></i>`).join('')}</span></div>`; }).join('')}</div><p class="tip" aria-live="polite"></p></div>`;
}
function calendar() {
  const N = 12, by = {}, start = new Date(dayOf(today()) - ((new Date().getDay() + 6) % 7 + 7 * (N - 1)) * DAY);
  evs().forEach(([d, , m, x]) => { const k = by[d] = by[d] || [0, 0, 0]; k[0]++; k[1] += m; k[2] += x; });
  const step = q => q >= 30 ? 1 : q >= 15 ? .78 : q >= 5 ? .52 : q ? .28 : 0, key = D => `${D.getFullYear()}-${D.getMonth() + 1}-${D.getDate()}`, S = 20, G = 4, X0 = 26;
  let g = '', days = 0, qs = 0;
  for (let w = 0; w < N; w++) for (let d = 0; d < 7; d++) { const D = new Date(+start + (w * 7 + d) * DAY); if (D > dayOf(today())) continue; const v = by[key(D)], q = v ? v[0] : 0; if (q) { days++; qs += q; }
    const lab = D.toLocaleDateString(st.lang === 'si' ? 'si-LK' : st.lang === 'ta' ? 'ta-LK' : 'en-GB', { day: 'numeric', month: 'short' }), tip = q ? t(`${lab}: ${q} answers, ${Math.round(100 * v[1] / v[2])}% marks`, `${lab}: පිළිතුරු ${q}, ලකුණු ${Math.round(100 * v[1] / v[2])}%`, `${lab}: ${q} விடைகள், புள்ளிகள் ${Math.round(100 * v[1] / v[2])}%`) : t(`${lab}: no practice`, `${lab}: පුහුණුවක් නැත`, `${lab}: பயிற்சி இல்லை`);
    g += `<rect x="${X0 + w * (S + G)}" y="${d * (S + G)}" width="${S}" height="${S}" rx="5" class="cd" ${q ? `style="fill:var(--cm);fill-opacity:${step(q)}"` : ''} data-tip="${tip}"/>`; }
  g += [0, 3, 6].map(d => `<text x="${X0 - 6}" y="${d * (S + G) + 14}" text-anchor="end" class="ax">${tt([['Mon', 'සඳු', 'திங்'], ['Thu', 'බ්‍රහ', 'வியா'], ['Sun', 'ඉරි', 'ஞாயி']][d / 3])}</text>`).join('');
  const Wd = X0 + N * (S + G), H = 7 * (S + G);
  return `<div class="sheet" id="pv-dy"><h2>${t('Practice days', 'පුහුණු වූ දින', 'பயிற்சி நாட்கள்')}</h2><p class="sub">${t(`Last 12 weeks: ${days} days, ${qs} answers. Short practice on many days helps you remember more than one long day.`, `පසුගිය සති 12: දින ${days}, පිළිතුරු ${qs}. දිගු එක් දිනකට වඩා බොහෝ දිනවල කෙටි පුහුණුව මතකයට උපකාරී වේ.`, `கடந்த 12 வாரங்கள்: ${days} நாட்கள், ${qs} விடைகள். ஒரு நீண்ட நாளை விடப் பல நாட்களில் சிறிய பயிற்சி அதிகம் நினைவில் நிற்க உதவும்.`)}</p>
  <svg class="chart cal" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${t(`${days} practice days in the last 12 weeks`, `පසුගිය සති 12 තුළ පුහුණු දින ${days}`, `கடந்த 12 வாரங்களில் ${days} பயிற்சி நாட்கள்`)}">${g}</svg><p class="tip" aria-live="polite"></p>
  <div class="lgd scale"><span>${t('Fewer', 'අඩු', 'குறைவு')}</span>${[0, .28, .52, .78, 1].map(o => `<i class="lk" style="${o ? `background:var(--cm);opacity:${o}` : ''}"></i>`).join('')}<span>${t('More answers', 'වැඩි පිළිතුරු', 'அதிக விடைகள்')}</span></div></div>`;
}
const CELL = { mastered: '✓', nearly: '½', learning: '•', none: '' };
function topicList(sj) {
  const cnt = { none: 0, learning: 0, nearly: 0, mastered: 0 }; secs({ sj }).forEach(s => cnt[levelOf(s.id)]++);
  return `<div class="sheet" id="pv-tp"><h2>${t('By area and topic', 'අංශය හා මාතෘකාව අනුව', 'பகுதி, தலைப்பு வாரியாக')}</h2><p class="sub">${t('Open an area to see its topics. The bar is your marks. Each square is one lesson: tap it to practise.', 'මාතෘකා බැලීමට අංශයක් විවෘත කරන්න. තීරුව ඔබේ ලකුණුයි. සෑම කොටුවක්ම එක් පාඩමකි: පුහුණුවට ඔබන්න.', 'தலைப்புகளைக் காண பகுதியைத் திறக்க. பட்டை உமது புள்ளிகள். ஒவ்வொரு சதுரமும் ஒரு பாடம்: பயிற்சிக்குத் தொடுக.')}</p>
  <div class="lgd">${['mastered', 'nearly', 'learning', 'none'].map(l => `<span><i class="cell ${l}">${CELL[l]}</i>${tt(LV[l])} ${cnt[l]}</span>`).join('')}</div>
  ${Object.keys(AREA).map(ar => { const U = units({ sj, ar }); if (!U.length) return ''; const y = total(U.flatMap(u => u.s)); return `<details class="ar"><summary><span class="bar"><b>${tt(AREA[ar].t)}</b><span class="mk">${y.x ? y.pct + '%' : '–'}</span></span><span class="meter" style="--c:${ACOL(ar)}"><i style="width:${y.pct}%"></i></span><small class="sub">${U.length} ${t('topics', 'මාතෘකා', 'தலைப்புகள்')}, ${y.n}/${y.of} ${t('lessons started', 'පාඩම් ඇරඹූ', 'பாடங்கள் தொடங்கியவை')}</small></summary>${U.map(u => { const x = total(u.s); return `<div class="tp"><div class="bar"><b>${u.t}</b><span class="mk">${x.x ? `${x.pct}%` : '–'}</span></div><span class="meter" style="--c:${SC[sj]}" role="img" aria-label="${u.t}: ${x.x ? x.pct + '%' : tt(LV.none)}"><i style="width:${x.pct}%"></i></span><span class="cells">${u.s.map(s => { const l = levelOf(s.id); return `<button class="cell ${l}" data-go="play-${s.id}" aria-label="${s.t}: ${tt(LV[l])}" title="${s.t}: ${tt(LV[l])}">${CELL[l]}</button>`; }).join('')}</span></div>`; }).join('')}</details>`; }).join('')}</div>`;
}
function scores() {
  const sj = st.sj === 's' ? 's' : 'm', x = total(secs({ sj })), mastered = secs({ sj }).filter(s => levelOf(s.id) === 'mastered').length, C = coach(sj), last = st.hist.slice(-14);
  const best = Math.max(0, ...last), wkpb = st.hist.length ? Math.max(...st.hist) : 0;
  page(`<div class="bar"><h1>${t('Progress', 'ප්‍රගතිය', 'முன்னேற்றம்')}</h1>${segs([[10, '10'], [11, '11']], st.grade, 'gr')}</div>
  <div style="margin-top:12px">${segs([['m', tt(SUBJ.m)], ['s', tt(SUBJ.s)]], sj, 'ps')}</div>
  ${x.x ? '' : `<div class="sheet"><h2>${t('Your graphs start here', 'ඔබේ ප්‍රස්තාර මෙතැනින් අරඹයි', 'உமது வரைபடங்கள் இங்கே தொடங்கும்')}</h2><p class="sub">${t('Play any quest in this subject. Your marks by area, topic and week appear after the first round.', 'මෙම විෂයයේ ඕනෑම ක්‍රීඩාවක් කරන්න. පළමු වටයෙන් පසු අංශය, මාතෘකාව හා සතිය අනුව ලකුණු පෙනේ.', 'இப்பாடத்தில் எந்த விளையாட்டையும் விளையாடுக. முதல் சுற்றின் பின் பகுதி, தலைப்பு, வாரம் வாரியாகப் புள்ளிகள் தோன்றும்.')}</p></div>`}<div class="sheet hero"${x.x ? '' : ' hidden'}><div><div class="big" style="color:${SC[sj]}">${x.x ? x.pct + '%' : '–'}</div><p class="sub">${x.x ? `${marks(x)} ${MK()}` : t('No marks yet', 'තවම ලකුණු නැත', 'இன்னும் புள்ளிகள் இல்லை')}</p></div><div><div class="big">${mastered}<small>/${x.of}</small></div><p class="sub">${t('lessons mastered', 'ප්‍රගුණ කළ පාඩම්', 'தேர்ச்சிபெற்ற பாடங்கள்')}</p></div></div>
  <div class="sheet"><h2>${t('Suggested for you', 'ඔබට යෝජනා', 'உமக்கான பரிந்துரைகள்')}</h2><p class="sub">${t('Worked out on this phone from your marks. No internet or online AI is used.', 'ඔබේ ලකුණු අනුව මෙම දුරකථනයේම ගණනය කරයි. අන්තර්ජාලය හෝ මාර්ගගත AI භාවිත නොකරයි.', 'உமது புள்ளிகளிலிருந்து இத்தொலைபேசியிலேயே கணிக்கப்படுகிறது. இணையமோ இணைய AI யோ பயன்படுத்தப்படவில்லை.')}</p>
  ${C.length ? C.map(c => `<div class="row sug"><span class="si" aria-hidden="true">${c.ic}</span><div>${c.text}<small>${c.why}</small></div><button class="go" ${c.ps ? `data-ps="${c.ps}"` : `data-go="${c.go}"`}>${t('Go', 'යන්න', 'செல்')}</button></div>`).join('') : `<p style="margin-top:8px">${t('Play a few quests and suggestions will appear here.', 'ක්‍රීඩා කිහිපයක් කළ විට යෝජනා මෙහි පෙනේ.', 'சில விளையாட்டுகளை விளையாடினால் பரிந்துரைகள் இங்கே தோன்றும்.')}</p><button class="btn main" data-go="games" style="margin-top:10px;width:100%">${t('Find a quest', 'ක්‍රීඩාවක් සොයන්න', 'விளையாட்டைத் தேடுக')}</button>`}</div>
  ${x.x ? jumps() : ''}${weekCard()}${spider()}${x.x ? areaRings(sj) : ''}${lineChart()}${x.x ? levelBars(sj) + calendar() + topicList(sj) : ''}
  ${last.length ? `<div class="sheet"><h2>${t('Last rounds', 'අවසන් වට', 'இறுதிச் சுற்றுகள்')}</h2><div class="hist" role="img" aria-label="${last.map(h => h + '%').join(', ')}">${last.map(h => `<i style="height:${Math.max(3, h)}%"></i>`).join('')}</div><p class="sub">${t('Latest', 'නවතම', 'கடைசி')}: ${last[last.length - 1]}%. ${t('Your best ever', 'ඔබේ හොඳම', 'உமது சிறந்தது')}: ${wkpb}%${best === wkpb && last[last.length - 1] === wkpb ? ' ★' : ''}</p></div>` : ''}`, 'scores');
  $$('[data-gr]').forEach(b => b.onclick = () => { st.grade = +b.dataset.gr; save(); scores(); });
  $$('[data-jump]').forEach(b => b.onclick = () => { const e = document.getElementById(b.dataset.jump); if (e) e.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); });
  $$('[data-ps]').forEach(b => b.onclick = () => { st.sj = b.dataset.ps; save(); scores(); });
  spWire(0); if ($('#wkshare')) $('#wkshare').onclick = shareWeek;
  $$('.chart:not(.sp)').forEach(c => c.addEventListener('click', e => { const k = e.target.closest('[data-tip]'); if (k) { $$('.on', c).forEach(o => o.classList.remove('on')); k.classList.add('on'); c.nextElementSibling.textContent = k.dataset.tip; e.stopPropagation(); } }, true));
}
