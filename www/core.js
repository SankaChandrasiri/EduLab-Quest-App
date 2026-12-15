'use strict';
/* State, language, data and marks. Progress stays on this device. */
const KEY = 'edulab-quest-1';
let st = { lang: '', grade: 10, snd: true, sj: 'm', sec: {}, miss: [], hist: [], seen: {} };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
/* colour themes: the name, its swatches and the browser bar colour */
const THEMES = { ocean: [['Baby blue', 'ළා නිල්', 'வெளிர் நீலம்'], ['#2F67CF', '#FFAE85', '#D6EBFF'], '#D6EBFF'], sunset: [['Sunset', 'හිරු බැසීම', 'அந்தி'], ['#B3400B', '#F5A524', '#FFE1CF'], '#FFE1CF'], violet: [['Violet', 'දම්', 'ஊதா'], ['#6B2FA3', '#F5A524', '#EADFFB'], '#EADFFB'], rose: [['Rose', 'රෝස', 'ரோஜா'], ['#B4235A', '#F5A524', '#FFE0EA'], '#FFE0EA'], night: [['Night', 'රාත්‍රිය', 'இரவு'], ['#8FB0FF', '#F2B84B', '#0E1630'], '#0E1630'] };
const applyTheme = () => { const k = THEMES[st.theme] ? st.theme : 'ocean'; document.documentElement.dataset.theme = k; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = THEMES[k][2]; };
applyTheme();
let save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const t = (en, si, ta) => st.lang === 'si' ? si : st.lang === 'ta' ? ta : en;
const tt = a => t(a[0], a[1], a[2]);
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const minus = v => String(v).replace('-', '−');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

const AREA = {
  num: { sj: 'm', t: ['Numbers', 'සංඛ්‍යා', 'எண்கள்'], c: '#F5A524' }, alg: { sj: 'm', t: ['Algebra', 'වීජ ගණිතය', 'அட்சரகணிதம்'], c: '#F0643C' },
  mea: { sj: 'm', t: ['Measurement', 'මිනුම්', 'அளவீடு'], c: '#8C86C9' }, geo: { sj: 'm', t: ['Geometry', 'ජ්‍යාමිතිය', 'கேத்திரகணிதம்'], c: '#4FA3D1' },
  sta: { sj: 'm', t: ['Statistics', 'සංඛ්‍යානය', 'புள்ளிவிபரவியல்'], c: '#D98CA6' }, bio: { sj: 's', t: ['Biology', 'ජීව විද්‍යාව', 'உயிரியல்'], c: '#E36F9A' },
  phy: { sj: 's', t: ['Physics', 'භෞතික විද්‍යාව', 'பௌதிகவியல்'], c: '#4FA3D1' }, chem: { sj: 's', t: ['Chemistry', 'රසායන විද්‍යාව', 'இரசாயனவியல்'], c: '#8C86C9' } };
const SUBJ = { m: ['Maths', 'ගණිතය', 'கணிதம்'], s: ['Science', 'විද්‍යාව', 'விஞ்ஞானம்'] };
let UNITS = [], SEC = {}, figs = {};
/* ---- lessons: one central source. The app ships with data/; when app-config.js names a content.url,
   newer lessons published there are downloaded in the background and used from the next start. ---- */
const CONTENT = () => { const u = ((window.QUEST_CONFIG || {}).content || {}).url || ''; return u ? u.replace(/\/?$/, '/') : ''; };
const CK = 'quest-content', CV = 'edulab-quest-content';
let bundledV = null;
const bundled = () => bundledV || (bundledV = fetch('data/version.json').then(r => r.ok ? r.json() : { v: 0 }).catch(() => ({ v: 0 })));
async function getData(name) {
  const rem = CONTENT();
  if (rem && 'caches' in window) try {
    const have = +localStorage.getItem(CV) || 0;
    if (have > (await bundled()).v) { const hit = await (await caches.open(CK)).match(rem + 'data/' + name); if (hit) return await hit.json(); }
  } catch (e) { /* fall back to the lessons inside the app */ }
  const r = await fetch('data/' + name); if (!r.ok) throw new Error('data ' + r.status); return r.json();
}
async function updateContent() {
  const rem = CONTENT(); if (!rem || !('caches' in window) || !navigator.onLine) return;
  try {
    const V = await (await fetch(rem + 'data/version.json', { cache: 'no-store' })).json(), have = Math.max(+localStorage.getItem(CV) || 0, (await bundled()).v);
    if (!(V.v > have)) return;
    const c = await caches.open(CK);
    for (const f of V.files) { const r = await fetch(rem + 'data/' + f, { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(rem + 'data/' + f, r); }
    localStorage.setItem(CV, V.v); console.log('content updated to', V.v);
  } catch (e) { console.warn('content update skipped:', e.message); }
}
async function loadData() {
  UNITS = await getData(`${st.lang || 'en'}.json`); SEC = {};
  UNITS.forEach(u => u.s.forEach(s => { s.u = u; s.q.forEach((q, i) => { q.id = s.id + '.' + i; q.s = s; }); SEC[s.id] = s; }));
}
const loadFigs = g => figs[g] || (figs[g] = getData(`fig${g}.json`).catch(() => ({})));
const units = f => UNITS.filter(u => u.g === st.grade && (!f.sj || u.sj === f.sj) && (!f.ar || u.ar === f.ar));
const secs = f => units(f).flatMap(u => u.s);

/* ---- marks: one record per lesson { m: marks, x: out of, L: mastery, d: days right } ---- */
function record(a) {               // { sec, marks, max, first } first = right on the first try with no help
  const r = st.sec[a.sec] = st.sec[a.sec] || { m: 0, x: 0, L: .3, d: [] };
  r.m += a.marks; r.x += a.max;
  if (r.x > 40) { r.m *= 40 / r.x; r.x = 40; }          // older marks fade, so improving shows
  r.L = Scoring.mastery(r.L, a.first);
  if (a.first && r.d[r.d.length - 1] !== today()) r.d = [...r.d, today()].slice(-3);
  st.ev = [...(st.ev || []), [today(), a.sec, a.marks, a.max, Date.now()]].slice(-3000);
  if (a.qid) { st.miss = st.miss.filter(i => i !== a.qid); if (!a.first) st.miss.push(a.qid); st.miss = st.miss.slice(-120); st.seen[a.qid] = 1; }
  save();
}
const total = list => { let m = 0, x = 0, n = 0; list.forEach(s => { const r = st.sec[s.id]; if (r) { m += r.m; x += r.x; n++; } }); return { m: Math.round(m), x: Math.round(x), n, of: list.length, pct: x ? Math.round(100 * m / x) : 0 }; };
const levelOf = id => { const r = st.sec[id]; return r ? Scoring.level(r.L, r.d.length) : 'none'; };
const LV = { none: ['Not started', 'ආරම්භ කර නැත', 'தொடங்கவில்லை', '○'], learning: ['Learning', 'ඉගෙනෙමින්', 'கற்கிறது', '◔'], nearly: ['Nearly', 'ආසන්නයි', 'கிட்டத்தட்ட', '◑'], mastered: ['Mastered', 'ප්‍රගුණ කළා', 'தேர்ச்சி', '●'] };
const chip = id => { const l = levelOf(id); return `<span class="lv ${l}">${LV[l][3]} ${tt(LV[l])}</span>`; };
/* Topics to develop: under 70% after at least 4 marks' worth of questions, weakest first. */
const weak = f => secs(f).filter(s => { const r = st.sec[s.id]; return r && r.x >= 4 && r.m / r.x < .7; }).sort((a, b) => st.sec[a.id].m / st.sec[a.id].x - st.sec[b.id].m / st.sec[b.id].x);
const nextNew = f => secs(f).find(s => !st.sec[s.id] && s.q.length);

/* ---- sound: short soft tones ---- */
let AC; function tone(kind) {
  if (!st.snd) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
    ({ right: [523, 659, 784], tap: [440], nearly: [440, 494], wrong: [330], end: [523, 659, 784, 1047] }[kind] || []).forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + i * .09; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(.07, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .24); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + .26); });
  } catch (e) {}
}
