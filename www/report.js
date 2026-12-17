'use strict';
/* Weekly report: this week compared with the student's own last week (never with other students), plus the
   next three things to do. "Share as picture" draws it on the phone (no account, no upload, works offline) so a
   student can show a parent or teacher. No name or email is put on the picture. */
const WEEK = 7 * 864e5;
function weekStats(from, to) {
  const E = evs().filter(e => e[4] >= from && e[4] < to);
  let m = 0, x = 0; const days = new Set(), les = new Set();
  E.forEach(([d, s, mm, xx]) => { m += mm; x += xx; days.add(d); les.add(s); });
  return { rounds: E.length, pct: x ? Math.round(100 * m / x) : null, days: days.size, lessons: les.size };
}
function weekReport() {
  const now = Date.now(), A = weekStats(now - WEEK, now + 1), B = weekStats(now - 2 * WEEK, now - WEEK);
  const strong = Object.values(SEC).filter(s => { const r = st.sec[s.id]; return r && r.x && r.m / r.x >= .7 && s.u.g === st.grade; }).length;
  const axes = spAxesTop(), next = axes.filter(a => a.started && a.pct < GOAL).sort((p, q) => p.pct - q.pct).slice(0, 2)
    .concat(axes.filter(a => !a.started || a.n < a.of / 2).sort((p, q) => p.n / p.of - q.n / q.of)).slice(0, 3);
  return { A, B, strong, axes, next, from: new Date(now - WEEK + 864e5), to: new Date(now) };
}
const arrowOf = (a, b) => a == null || b == null || a === b ? '' : a > b ? ' ▲' : ' ▼';
function weekCard() {
  const R = weekReport(), { A, B } = R;
  if (!A.rounds && !B.rounds) return '';
  const row = (lab, a, b, u = '') => `<tr><td>${lab}</td><td><b>${a == null ? '–' : a + u}</b>${arrowOf(a, b)}</td><td>${b == null ? '–' : b + u}</td></tr>`;
  return `<div class="sheet" id="pv-week"><h2>${t('This week', 'මෙම සතිය', 'இந்த வாரம்')}</h2>
    <p class="sub">${t('Compared with your own last week.', 'ඔබේම පසුගිය සතිය සමඟ සසඳා.', 'உமது கடந்த வாரத்துடன் ஒப்பிட்டு.')}</p>
    <table class="tbl wk"><tr><th></th><th>${t('This week', 'මෙම සතිය', 'இந்த வாரம்')}</th><th>${t('Last week', 'පසුගිය සතිය', 'கடந்த வாரம்')}</th></tr>
    ${row(t('Days you studied', 'පාඩම් කළ දින', 'படித்த நாட்கள்'), A.days, B.days)}${row(t('Rounds played', 'ක්‍රීඩා කළ වට', 'விளையாடிய சுற்றுகள்'), A.rounds, B.rounds)}
    ${row(t('Lessons practised', 'පුහුණු වූ පාඩම්', 'பயிற்சி செய்த பாடங்கள்'), A.lessons, B.lessons)}${row(t('Marks', 'ලකුණු', 'புள்ளிகள்'), A.pct, B.pct, '%')}</table>
    <p class="sub">${t(`${R.strong} lessons are strong (70% or more).`, `පාඩම් ${R.strong}ක් ශක්තිමත්ය (70% හෝ වැඩි).`, `${R.strong} பாடங்கள் வலுவானவை (70% அல்லது அதிகம்).`)}</p>
    <button class="btn" id="wkshare" style="width:100%">${t('Share as picture', 'පින්තූරයක් ලෙස බෙදාගන්න', 'படமாகப் பகிர்')}</button></div>`;
}
/* the picture: 1080 × 1350, drawn with the app's fonts */
async function weekPicture() {
  const R = weekReport(), { A, B } = R, c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), F = (w, s) => `${w} ${s}px Gab, NS, NT, sans-serif`;
  if (document.fonts) { await Promise.all(['700 84px Cav', '800 86px Gab', '600 30px NS', '600 30px NT'].map(f => document.fonts.load(f).catch(() => {}))); await document.fonts.ready; }
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#E4F2FF'); g.addColorStop(1, '#FFE9DC'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#173A8A'; x.font = '700 84px Cav, Gab, sans-serif'; x.fillText('EduLab Quest', 80, 150);
  x.font = F(600, 38); x.fillStyle = '#3A4A6B';
  const fmt = d => d.toLocaleDateString(st.lang === 'si' ? 'si-LK' : st.lang === 'ta' ? 'ta-LK' : 'en-GB', { day: 'numeric', month: 'short' });
  x.fillText(`${t('Weekly report', 'සතිපතා වාර්තාව', 'வாராந்த அறிக்கை')} · ${fmt(R.from)} – ${fmt(R.to)} · ${t('Grade', 'ශ්‍රේණිය', 'தரம்')} ${st.grade}`, 80, 215);
  const box = (bx, by, lab, a, b, u = '') => {
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(bx, by, 440, 210, 28); x.fill();
    x.fillStyle = '#2F67CF'; x.font = F(800, 80); x.fillText(a == null ? '–' : a + u, bx + 36, by + 94);
    x.fillStyle = '#3A4A6B'; x.font = F(600, 30); x.fillText(lab, bx + 36, by + 140);
    if (b != null && a != null && a !== b) { x.fillStyle = a > b ? '#2F67CF' : '#B5651D'; x.font = F(700, 30); x.fillText(`${a > b ? '▲' : '▼'} ${t('last week', 'පසුගිය සතිය', 'கடந்த வாரம்')} ${b}${u}`, bx + 36, by + 184); }
  };
  box(80, 270, t('days studied', 'පාඩම් කළ දින', 'படித்த நாட்கள்'), A.days, B.days); box(560, 270, t('marks', 'ලකුණු', 'புள்ளிகள்'), A.pct, B.pct, '%');
  box(80, 500, t('rounds played', 'ක්‍රීඩා කළ වට', 'விளையாடிய சுற்றுகள்'), A.rounds, B.rounds); box(560, 500, t('lessons practised', 'පුහුණු වූ පාඩම්', 'பயிற்சி பாடங்கள்'), A.lessons, B.lessons);
  /* areas as bars */
  x.fillStyle = '#173A8A'; x.font = F(700, 40); x.fillText(t('Strength by area', 'අංශ අනුව ශක්තිය', 'பகுதிவாரி வலிமை'), 80, 780);
  R.axes.forEach((a, i) => { const y = 806 + i * 44; x.fillStyle = '#3A4A6B'; x.font = F(600, 28); x.fillText(a.name.slice(0, 22), 80, y + 26);
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(440, y + 4, 420, 28, 14); x.fill();
    if (a.started) { x.fillStyle = a.pct >= GOAL ? '#2F67CF' : '#FFAE85'; x.beginPath(); x.roundRect(440, y + 4, Math.max(28, 420 * a.pct / 100), 28, 14); x.fill(); }
    x.fillStyle = '#3A4A6B'; x.fillText(a.started ? a.pct + '%' : '–', 880, y + 26); });
  let y = 830 + R.axes.length * 44 + 30;
  x.fillStyle = '#173A8A'; x.font = F(700, 40); x.fillText(t('Next steps', 'ඊළඟ පියවර', 'அடுத்த படிகள்'), 80, y); x.font = F(600, 30); x.fillStyle = '#3A4A6B';
  R.next.forEach((a, i) => x.fillText(`${i + 1}. ${a.started ? t('Improve', 'දියුණු කරන්න', 'மேம்படுத்துக') : t('Start', 'අරඹන්න', 'தொடங்குக')} ${a.name}${a.started ? ` (${a.pct}%)` : ''}`, 80, y + 50 + i * 44));
  return c;
}
async function shareWeek() {
  const c = await weekPicture(), blob = await new Promise(r => c.toBlob(r, 'image/png')), name = `EduLab-Quest-week-${today()}.png`;
  try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'EduLab Quest' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  /* no share sheet (Android app WebView): show the picture full screen to screenshot, and offer a download on the web */
  const url = URL.createObjectURL(blob), o = document.createElement('div'); o.className = 'wkpic';
  o.innerHTML = `<img src="${url}" alt="${esc(t('Weekly report', 'සතිපතා වාර්තාව', 'வாராந்த அறிக்கை'))}"><p>${esc(t('Take a screenshot to share this picture.', 'මෙම පින්තූරය බෙදාගැනීමට තිර රුවක් ගන්න.', 'இப்படத்தைப் பகிரத் திரைப்பிடிப்பு எடுக்கவும்.'))}</p>
    <div class="grid2">${isNative() ? '' : `<a class="btn main" href="${url}" download="${name}">${esc(t('Download', 'බාගන්න', 'பதிவிறக்கு'))}</a>`}<button class="btn" id="wkclose">${esc(t('Close', 'වසන්න', 'மூடு'))}</button></div>`;
  document.body.appendChild(o); $('#wkclose', o).onclick = () => { o.remove(); URL.revokeObjectURL(url); };
}
