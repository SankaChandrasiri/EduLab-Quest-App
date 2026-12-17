'use strict';
skillQuests(); maths3dQuests(); lessonQuests();
const SKG = {}; Object.keys(GAMES).forEach(k => { const s = GAMES[k].skill; if (s) (SKG[s] = SKG[s] || []).push(k); });
const app = $('#app'), nav = $('#nav');
const IC = { home: '<path d="M3 18c3 2 6 2 9 0s6-2 9 0M12 4v10M12 4l6 9H6z"/>', games: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/>', scores: '<path d="M5 20v-7M12 20V5M19 20v-11"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', on: '<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6"/>', off: '<path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4"/>' };
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const page = (html, tab) => { closeStages(); $$('.confetti').forEach(c => c.remove()); document.body.className = ''; app.className = tab ? 'in' : ''; app.innerHTML = html; scrollTo(0, 0); navBar(tab); $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); };
const TABS = ['home', 'games', 'scores', 'me'], tabName = k => ({ home: t('Lagoon', 'කලපුව', 'கடலேரி'), games: t('Quests', 'අභියෝග', 'சவால்'), scores: t('Progress', 'ප්‍රගතිය', 'முன்னேற்றம்'), me: t('You', 'ඔබ', 'நீங்கள்') })[k];
function navBar(tab) { nav.hidden = !tab; nav.innerHTML = TABS.map(k => [k, tabName(k)]).map(([k, l]) => `<button data-n="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${l}</button>`).join(''); $$('button', nav).forEach(b => b.onclick = () => go(b.dataset.n)); }
const marks = x => x.x ? `${x.m}/${x.x}` : '–';
const MK = () => t('marks', 'ලකුණු', 'புள்ளி');
const segs = (o, cur, fn) => `<div class="seg">${o.map(([k, l]) => `<button data-${fn}="${k}" aria-pressed="${String(k) === String(cur)}">${l}</button>`).join('')}</div>`;

/* ---------- first run ---------- */
function welcome() {
  page(`<div style="padding-top:8vh"><div class="welcome-logo" id="wlogo"></div><p>GCE O/L · 10, 11</p><div class="langs">${[['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].map(([k, l]) => `<button class="btn" data-l="${k}">${l}</button>`).join('')}</div></div>`); logoMark($('#wlogo'));
  $$('[data-l]').forEach(b => b.onclick = async () => { await setLang(b.dataset.l);
    page(`<div style="padding-top:8vh"><h1>${t('Which grade are you in?', 'ඔබ කුමන ශ්‍රේණියේ ද?', 'நீங்கள் எத்தரத்தில்?')}</h1><div class="langs"><button class="btn" data-g="10">${t('Grade 10', '10 ශ්‍රේණිය', 'தரம் 10')}</button><button class="btn" data-g="11">${t('Grade 11', '11 ශ්‍රේණිය', 'தரம் 11')}</button></div><p>${t('This game helps you practise. It does not replace your teacher or textbook.', 'මෙය පුහුණුවට උපකාරයකි. ගුරුවරයා හෝ පෙළපොත වෙනුවට නොවේ.', 'இது பயிற்சிக்கு உதவும். ஆசிரியருக்கோ பாடநூலுக்கோ மாற்றல்ல.')}</p></div>`);
    $$('[data-g]').forEach(g => g.onclick = () => { st.grade = +g.dataset.g; st.ok = 1; save(); if (!authOn() || acct()) return go('home'); page(`<div style="padding-top:4vh"><div class="sheet" id="acct"></div><button class="btn" id="skip" style="width:100%;margin-top:14px">${t('Play without an account', 'ගිණුමක් නැතිව ක්‍රීඩා කරන්න', 'கணக்கு இல்லாமல் விளையாடு')}</button></div>`); accountPanel($('#acct'), () => go('home')); $('#skip').onclick = () => go('home'); }); });
}
async function setLang(l) { st.lang = l; document.documentElement.lang = l; save(); await loadData(); }

/* ---------- lagoon (home) ---------- */
function suggest() { const w = weak({})[0], n = nextNew({ sj: st.sj }) || nextNew({}); return w ? [w, t('Your weakest topic so far', 'දැනට ඔබේ දුර්වලම මාතෘකාව', 'இதுவரை உமது பலவீனமான தலைப்பு')] : n ? [n, t('Your next lesson', 'ඔබේ ඊළඟ පාඩම', 'அடுத்த பாடம்')] : [secs({})[0], t('Keep it fresh', 'මතකය අලුත් කරන්න', 'நினைவைப் புதுப்பிக்க')]; }
function home() {
  const ql = questList(st.sj, st.grade), dq = ql[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % ql.length];
  const [s, lab] = suggest(), due = st.miss.filter(q => SEC[q.split('.')[0]] && SEC[q.split('.')[0]].u.g === st.grade).length;
  page(`<p class="brand"><img src="icons/icon.svg" alt="" width="28" height="28">EduLab Quest</p><div class="bar">${segs([['m', tt(SUBJ.m)], ['s', tt(SUBJ.s)]], st.sj, 'sj')}${segs([[10, '10'], [11, '11']], st.grade, 'gr')}</div><div class="lagoon" id="lg"></div>
   <div class="sheet next" style="position:relative;margin-top:-6px"><p>${lab}</p><h2>${s.t}</h2><button class="btn main" data-go="play-${s.id}">${t('Sail now', 'යාත්‍රා කරමු', 'பயணிக்க')}</button>${due ? `<button class="btn" data-go="miss">${t(`Fix my mistakes (${due})`, `මගේ වැරදි නිවැරදි කරමු (${due})`, `என் தவறுகளைத் திருத்த (${due})`)}</button>` : ''}<button class="btn" data-go="game-${dq}">${t('Quest of the day', 'අද දවසේ අභියෝගය', 'இன்றைய சவால்')}: ${tt(GAMES[dq].n)}</button></div>`, 'home');
  $$('[data-sj]').forEach(b => b.onclick = () => { st.sj = b.dataset.sj; save(); home(); }); $$('[data-gr]').forEach(b => b.onclick = () => { st.grade = +b.dataset.gr; save(); home(); });
  lagoon($('#lg'), st.sj, k => { const x = total(secs({ ar: k })); return { pct: x.pct * Math.min(1, x.n / Math.max(1, x.of) * 4), label: x.x ? `${marks(x)} ${MK()}` : `${x.of} ${t('lessons', 'පාඩම්', 'பாடங்கள்')}` }; }, k => go('isle-' + k));
}
/* ---------- island: topics and lessons ---------- */
const secRow = s => { const r = total([s]), gs = Object.keys(GAMES).filter(k => !GAMES[k].skill && (GAMES[k].secs || []).includes(s.id)), sks = Object.values(SKILL).filter(x => x.sec === s.id); return `<div class="row"><div>${s.t}<small>${chip(s.id)} &nbsp; <span class="mk">${marks(r)}</span></small>${gs.length || sks.length ? `<span class="qs">${sks.map(x => `<button class="go" data-go="skill-${x.id}">${skGames(x.id).length} ${t('games', 'ක්‍රීඩා', 'விளையாட்டு')}</button>`).join('')}${gs.map(g => `<button class="go" data-go="game-${g}">${tt(GAMES[g].n)}</button>`).join('')}</span>` : ''}</div><button class="go" data-go="play-${s.id}" aria-label="${t('Play', 'ක්‍රීඩා කරන්න', 'விளையாடு')}: ${esc(s.t)}">${t('Play', 'අරඹන්න', 'ஆடு')}</button></div>`; };
const unitRow = (u, open) => `<details ${open ? 'open' : ''}><summary><span>${u.t}</span><span class="mk">${marks(total(u.s))}</span></summary>${u.s.map(secRow).join('')}${u.sj === 's' ? `<div class="row"><div></div><button class="go" data-go="match-${u.id}">${tt(GAMES.match.n)}</button></div>` : ''}</details>`;
function isle(k) { const a = AREA[k], x = total(secs({ ar: k })); st.sj = a.sj; save();
  page(`<div class="bar" style="justify-content:flex-start"><button class="ic" data-go="home" aria-label="${t('Back', 'ආපසු', 'பின்')}">${ic('back')}</button><h1>${tt(a.t)}</h1></div><div class="sheet"><div class="bar"><span class="big">${x.x ? `${x.m}<small style="font-size:20px">/${x.x} ${MK()}</small>` : "–"}</span><span class="sub">${x.n}/${x.of} ${t('lessons', 'පාඩම්', 'பாடங்கள்')}</span></div><div class="meter" style="--c:${a.c};margin:10px 0 14px"><i style="width:${x.pct}%"></i></div><button class="btn main" style="width:100%" data-go="mix-${k}">${t('Mixed round', 'මිශ්‍ර වටය', 'கலப்புச் சுற்று')}</button></div><div class="sheet">${units({ ar: k }).map((u, i) => unitRow(u, i === 0)).join('')}</div>`, 'home'); }
/* ---------- games ---------- */
const qSec = k => SEC[(GAMES[k].secs || [])[0]], qArea = k => k === 'match' ? 'bio' : qSec(k) ? qSec(k).u.ar : null;
const questList = (sj, g) => Object.keys(GAMES).filter(k => { const a = qArea(k); return a && (!sj || AREA[a].sj === sj) && (!g || k === 'match' || (GAMES[k].secs || []).some(i => SEC[i] && SEC[i].u.g === g)); });
const skGames = id => SKG[id] || [];
let gf = { g: 0, s: '' };
function games() {
  const all = Object.keys(GAMES), done = all.filter(k => (st.qb || {})[k] >= 70).length, anyS = all.filter(k => !qArea(k));
  page(`<h1>${t('Quests', 'අභියෝග', 'சவால்கள்')}</h1><p class="sub">${done ? t(`You have won ${done} quests with 70% or more.`, `ඔබ 70% හෝ වැඩි ලකුණින් අභියෝග ${done}ක් ජයගෙන ඇත.`, `நீர் 70% அல்லது அதற்கு மேல் பெற்று ${done} சவால்களை வென்றுள்ளீர்.`) : t('Win a quest with 70% or more to see it here.', '70% හෝ වැඩි ලකුණින් අභියෝගයක් ජය ගන්න.', '70% அல்லது அதற்கு மேல் பெற்று ஒரு சவாலை வெல்க.')}</p><div class="bar" style="margin-top:8px;flex-wrap:wrap">${segs([['m', tt(SUBJ.m)], ['s', tt(SUBJ.s)]], st.sj, 'sj')}${segs([[0, t('All', 'සියල්ල', 'எல்லாம்')], [10, '10'], [11, '11']], gf.g, 'gr')}</div><input id="qs" class="find" type="search" placeholder="${t('Search quests', 'සොයන්න', 'தேடுக')}" aria-label="${t('Search quests', 'සොයන්න', 'தேடுக')}" value="${esc(gf.s)}"><div id="ql"></div>`, 'games');
  const card = k => { const g = GAMES[k], a = qArea(k), b = (st.qb || {})[k]; return `<button class="game" data-go="${k === 'sail' ? 'mix-all' : 'game-' + k}" style="--c:${a ? AREA[a].c + '66' : '#C9D8FB'}"><span>${g.ic}</span><b>${tt(g.n)}</b><small>${qSec(k) && g.eng ? qSec(k).t : tt(g.d)}${g.three ? ' (3D)' : ''}${b !== undefined ? `<br><span class="mk">${t('Best', 'හොඳම', 'சிறந்தது')} ${b}%</span>` : ''}</small></button>`; };
  const skCard = x => { const g = skGames(x.id), w = g.filter(k => (st.qb || {})[k] >= 70).length; return `<button class="game" data-go="skill-${x.id}" style="--c:${AREA[SEC[x.sec].u.ar].c}66"><span>${svgIcon(x.bank ? EIC.pins : EIC.tiles)}</span><b>${SEC[x.sec].t}</b><small>${x.bank ? '' : tt(x.task) + '<br>'}<span class="mk">${w}/${g.length} ${t('games won', 'ජයගත්', 'வென்றவை')}</span></small></button>`; };
  const draw = () => { const f = gf.s.trim().toLowerCase(), hit = k => !f || [tt(GAMES[k].n), GAMES[k].n[0], tt(GAMES[k].d), qSec(k) ? qSec(k).t : ''].join(' ').toLowerCase().includes(f), L = questList(st.sj, gf.g).filter(k => !GAMES[k].skill && hit(k)), SK = Object.values(SKILL).filter(x => SEC[x.sec] && SEC[x.sec].u.sj === st.sj && (!gf.g || SEC[x.sec].u.g === gf.g) && (!f || (SEC[x.sec].t + ' ' + tt(x.task) + ' ' + x.task[0] + ' ' + (skGames(x.id).some(k => tt(MECH[GAMES[k].mech][0]).toLowerCase().includes(f)) ? f : '')).toLowerCase().includes(f))), A = anyS.concat('sail').filter((k, i, z) => z.indexOf(k) === i && hit(k));
    $('#ql').innerHTML = (A.length ? `<h2 class="gh">${t('Any topic', 'ඕනෑම මාතෘකාවක්', 'எத்தலைப்பும்')}</h2><div class="games">${A.map(card).join('')}</div>` : '') + Object.keys(AREA).filter(a => AREA[a].sj === st.sj).map(a => { const q = L.filter(k => qArea(k) === a), z = SK.filter(x => SEC[x.sec].u.ar === a), n = q.length + z.reduce((m, x) => m + skGames(x.id).length, 0); return n ? `<h2 class="gh">${tt(AREA[a].t)} (${n})</h2><div class="games">${q.map(card).join('')}${z.filter(x => !x.bank).map(skCard).join('')}</div>${z.some(x => x.bank) ? `<details class="sheet" ${f ? 'open' : ''}><summary><span>${t('3D games for every lesson', 'සෑම පාඩමකටම ත්‍රිමාණ ක්‍රීඩා', 'ஒவ்வொரு பாடத்திற்கும் 3D விளையாட்டு')} (${z.filter(x => x.bank).length * 5})</span></summary><div class="games">${z.filter(x => x.bank).map(skCard).join('')}</div></details>` : ''}` : ''; }).join('') || `<p class="sub" style="margin-top:20px">${t('No quest matches. Try another word.', 'ගැළපෙන කිසිවක් නැත. වෙනත් වචනයක් බලන්න.', 'பொருந்தவில்லை. வேறு சொல்லை முயல்க.')}</p>`; $$('[data-go]', $('#ql')).forEach(b => b.onclick = () => go(b.dataset.go)); };
  draw(); $('#qs').oninput = e => { gf.s = e.target.value; draw(); }; $$('[data-sj]').forEach(b => b.onclick = () => { st.sj = b.dataset.sj; save(); games(); }); $$('[data-gr]').forEach(b => b.onclick = () => { gf.g = +b.dataset.gr; games(); });
}
function skillPage(id) {
  const x = SKILL[id], s = SEC[x.sec];
  page(`<div class="bar" style="justify-content:flex-start"><button class="ic" data-go="games" aria-label="${t('Back', 'ආපසු', 'பின்')}">${ic('back')}</button><h1>${s.t}</h1></div><p class="sub" style="margin-top:6px">${tt(x.task)}</p><div class="games">${skGames(id).map(k => { const g = GAMES[k], b = (st.qb || {})[k]; return `<button class="game" data-go="game-${k}" style="--c:${AREA[s.u.ar].c}66"><span>${g.ic}</span><b>${tt(MECH[g.mech][0])}${g.three ? ' (3D)' : ''}</b><small>${tt(g.d)}${b !== undefined ? `<br><span class="mk">${t('Best', 'හොඳම', 'சிறந்தது')} ${b}%</span>` : ''}</small></button>`; }).join('')}</div>`, 'games');
}
/* ---------- scores ---------- */
/* ---------- you ---------- */
function me() {
  page(`<h1>${t('You', 'ඔබ', 'நீங்கள்')}</h1>${authOn() ? '<div class="sheet" id="acct"></div>' : ''}<button class="sheet avc" data-go="avatar"><span id="mav" class="rav"></span><b>${t('Change your avatar', 'අවතාරය වෙනස් කරන්න', 'அவதாரத்தை மாற்று')}</b></button><div class="sheet"><label class="f" style="margin-top:0">${t('Language', 'භාෂාව', 'மொழி')}</label>${segs([['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']], st.lang, 'l')}<label class="f">${t('Grade', 'ශ්‍රේණිය', 'தரம்')}</label>${segs([[10, '10'], [11, '11']], st.grade, 'gr')}<label class="f">${t('Sound', 'ශබ්දය', 'ஒலி')}</label>${segs([[true, t('On', 'ඇත', 'ஆம்')], [false, t('Off', 'නැත', 'இல்லை')]], st.snd, 'sn')}<label class="f">${t('Colour theme', 'වර්ණ තේමාව', 'நிறக் கருப்பொருள்')}</label><div class="themes" role="group">${Object.entries(THEMES).map(([k, v]) => `<button data-th="${k}" aria-pressed="${(st.theme || 'ocean') === k}"><i aria-hidden="true">${v[1].map(c => `<b style="background:${c}"></b>`).join('')}</i>${tt(v[0])}</button>`).join('')}</div></div>
  <div class="sheet"><h2>${t('Move progress to another device', 'ප්‍රගතිය වෙනත් උපාංගයකට', 'முன்னேற்றத்தை வேறு சாதனத்திற்கு')}</h2><p class="sub">${t('Your marks stay on this device. Copy this code, then paste it on the other device and press Load.', 'ලකුණු මෙම උපාංගයේ පමණි. කේතය පිටපත් කර අනෙක් උපාංගයේ අලවා “පූරණය” ඔබන්න.', 'புள்ளிகள் இச்சாதனத்தில் மட்டும். குறியீட்டை நகலெடுத்து மற்றதில் ஒட்டி “ஏற்று” அழுத்துக.')}</p><textarea id="code" aria-label="code" spellcheck="false"></textarea><div class="bar" style="margin-top:8px"><button class="btn" id="cp" style="flex:1">${t('Copy', 'පිටපත්', 'நகல்')}</button><button class="btn" id="ld" style="flex:1">${t('Load', 'පූරණය', 'ஏற்று')}</button></div><p id="msg" aria-live="polite" class="sub"></p></div>
  <div class="sheet"><p class="sub">${t('Questions come from EduLab OL. This game helps you practise; it does not replace your teacher or textbook. No ads. Nothing is collected unless you sign in, and then only your progress is saved to your account.', 'ප්‍රශ්න EduLab OL වෙතිනි. මෙය පුහුණුවට පමණි; ගුරුවරයා හෝ පෙළපොත වෙනුවට නොවේ. දැන්වීම් නැත. ඔබ පිවිසුණහොත් පමණක් ඔබේ ප්‍රගතිය ඔබේ ගිණුමට සුරැකේ; වෙනත් කිසිවක් එකතු නොකරයි.', 'வினாக்கள் EduLab OL இலிருந்து. இது பயிற்சிக்கு மட்டும்; ஆசிரியருக்கோ பாடநூலுக்கோ மாற்றல்ல. விளம்பரம் இல்லை. நீர் உள்நுழைந்தால் மட்டும் உமது முன்னேற்றம் உமது கணக்கில் சேமிக்கப்படும்; வேறு எதுவும் சேகரிக்கப்படாது.')}</p></div>`, 'me');
  $$('[data-l]').forEach(b => b.onclick = async () => { await setLang(b.dataset.l); me(); }); $$('[data-gr]').forEach(b => b.onclick = () => { st.grade = +b.dataset.gr; save(); me(); }); $$('[data-sn]').forEach(b => b.onclick = () => { st.snd = b.dataset.sn === 'true'; save(); me(); });
  $$('[data-th]').forEach(b => b.onclick = () => { st.theme = b.dataset.th; save(); applyTheme(); me(); $('[data-th="' + st.theme + '"]').focus(); });
  if (authOn()) { accountPanel($('#acct'), () => {}); $('#acct').insertAdjacentHTML('afterend', `<button class="btn" id="ckgo" style="width:100%;margin-top:10px">${t('Sign-in check', 'පිවිසුම් පරීක්ෂාව', 'உள்நுழைவுச் சோதனை')}</button>`); $('#ckgo').onclick = () => go('check'); }
  buddy($('#mav'), 'wave'); const pack = () => btoa(unescape(encodeURIComponent(JSON.stringify({ sec: st.sec, miss: st.miss, hist: st.hist, qb: st.qb, av: st.av })))); $('#code').value = pack(); const say = s => { $('#msg').textContent = s; };
  $('#cp').onclick = () => { $('#code').select(); navigator.clipboard && navigator.clipboard.writeText($('#code').value).then(() => say(t('Copied', 'පිටපත් කළා', 'நகலெடுக்கப்பட்டது')), () => {}); };
  $('#ld').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); const sec = {}; Object.entries(o.sec).forEach(([k, r]) => { if (SEC[k] && [r.m, r.x, r.L].every(Number.isFinite)) sec[k] = { m: r.m, x: r.x, L: r.L, d: (r.d || []).map(String).slice(-3) }; }); Object.entries(sec).forEach(([k, r]) => { if (!st.sec[k] || st.sec[k].x < r.x) st.sec[k] = r; });   // never lose marks already here
      st.miss = [...new Set([...st.miss, ...(o.miss || []).map(String).filter(q => SEC[q.split('.')[0]])])]; st.qb = st.qb || {}; Object.entries(o.qb || {}).forEach(([k, v]) => { if (GAMES[k] && Number.isFinite(v)) st.qb[k] = Math.max(st.qb[k] || 0, v); }); if (!st.av && o.av) { st.av = o.av; st.av = avCfg(); } if (!st.hist.length) st.hist = (o.hist || []).filter(Number.isFinite); save(); say(t('Progress loaded', 'ප්‍රගතිය පූරණය කළා', 'முன்னேற்றம் ஏற்றப்பட்டது')); } catch (e) { say(t('That code is not complete. Copy it again.', 'කේතය සම්පූර්ණ නැත. නැවත පිටපත් කරන්න.', 'குறியீடு முழுமையாக இல்லை. மீண்டும் நகலெடுக்க.')); } };
}
/* ---------- play ---------- */
const choose = (list, n) => { const a = shuf(list), rank = q => st.miss.includes(q.id) ? 0 : st.seen[q.id] ? 2 : 1; return a.sort((x, y) => rank(x) - rank(y)).slice(0, n); };
const asRounds = qs => qs.map(q => ({ q, sec: q.s.id }));
let P = null;
async function play(gid, rounds, title, back, again) {
  const G = GAMES[gid]; if (!rounds.length) return go('home');
  page(`<div class="play"><header><button class="ic" id="quit" aria-label="${t('Leave', 'ඉවත් වන්න', 'வெளியேறு')}">${ic('x')}</button><div class="prog"><i style="width:0"></i></div><span id="cnt"></span><button class="ic" id="snd" aria-label="${t('Sound', 'ශබ්දය', 'ஒலி')}"></button></header><div class="bar"><p class="sub">${title}</p>${G.three ? '' : '<div class="bud" id="bud"></div>'}</div><div class="stage ${G.tall ? 'tall' : ''} ${G.auto ? 'auto' : ''} ${G.eng === 'key' ? 'short' : ''}" ${G.none ? 'hidden' : ''} id="stage"></div><div id="panel"></div><div id="fb" aria-live="polite"></div></div><div class="foot"><div><button class="btn" id="hint"></button><button class="btn main" id="go"></button></div></div>`);
  const my = P = { gid, rounds, i: -1, log: [], phase: 'load' }; $('#quit').onclick = () => go(back);
  const sd = () => { $('#snd').innerHTML = ic(st.snd ? 'on' : 'off'); }; sd(); $('#snd').onclick = () => { st.snd = !st.snd; save(); sd(); };
  let bud = null; if ($('#bud')) buddy($('#bud')).then(b => { bud = b; });
  const ctx = await G.mount($('#stage'), $('#panel'), { ready: () => { if (my.phase === 'playing') $('#go').disabled = false; } });
  if (P !== my || !$('#panel')) return; my.ctx = ctx;
  const fb = (c, h, b) => { $('#fb').innerHTML = `<div class="fb ${c}"><b>${h}</b><div>${b}</div></div>`; const f = $('[data-fig]'); if (f) { const id = f.dataset.fig, q = my.rounds[my.i].q, put = s => { if (s && f.isConnected) { f.innerHTML = `<svg viewBox="0 0 640 400" role="img" aria-label="${t('Diagram', 'රූප සටහන', 'வரிப்படம்')}">${s}</svg>`; } }; if (q && q.f) put(q.f); else if (q && q.s.u.sj === 'm') loadFigs(q.s.u.g).then(o => put(o[id])); }
    requestAnimationFrame(() => { const e = $('#fb'), f = $('.foot'); if (!e || !f) return; const over = e.getBoundingClientRect().bottom - (innerHeight - f.offsetHeight - 12); if (over > 0) scrollBy({ top: Math.min(over, e.getBoundingClientRect().top - 60), behavior: calm() ? 'auto' : 'smooth' }); }); };
  const next = () => { if (++my.i >= rounds.length) return done(); my.phase = 'playing'; my.tries = my.hints = 0; $('#fb').innerHTML = ''; $('#cnt').textContent = `${my.i + 1}/${rounds.length}`; $('.prog i').style.width = 100 * my.i / rounds.length + '%'; $('#hint').textContent = t('Hint (−1 mark)', 'ඉඟිය (−1 ලකුණ)', 'குறிப்பு (−1 புள்ளி)'); $('#hint').disabled = false; $('#go').textContent = t('Check', 'පරීක්ෂා කරන්න', 'சரிபார்'); $('#go').disabled = true; ctx.round(rounds[my.i]); if (gid === 'scales') $('#go').disabled = true; scrollTo(0, 0); $('#qt') && $('#qt').focus({ preventScroll: true }); };
  $('#hint').onclick = () => { if (my.phase !== 'playing' || my.hints) return; my.hints = 1; $('#hint').disabled = true; fb('nearly', t('Hint', 'ඉඟිය', 'குறிப்பு'), ctx.hint()); };
  $('#go').onclick = () => {
    if (my.phase === 'feedback') return next(); if (my.phase !== 'playing') return;
    const c = ctx.check(); if (!c) return; my.tries++; const right = c.band === 'right', help = my.tries - 1 + my.hints;
    if (!right && my.tries < 2 && !c.final) { tone(c.band); fb(c.band, c.band === 'nearly' ? '~ ' + t('Nearly. Try again', 'ආසන්නයි. නැවත උත්සාහ කරන්න', 'கிட்டத்தட்ட. மீண்டும் முயல்க') : '✗ ' + t('Not yet. Try again', 'තවම නැහැ. නැවත උත්සාහ කරන්න', 'இன்னும் இல்லை. மீண்டும் முயல்க'), c.why); if (gid === 'sail' || gid === 'cell' || gid === 'match' || G.redo) $('#go').disabled = true; return; }
    const r = rounds[my.i], m = Scoring.attemptMarks({ right, tries: my.tries, hints: my.hints, max: 2 }); my.phase = 'feedback';
    const a = { sec: r.sec, skill: r.sec, marks: m, max: 2, first: right && !help, qid: r.q && r.q.id }; my.log.push(a); record(a); tone(c.band);
    const w = right ? c.why : ctx.reveal(); ctx.lock(); bud && bud.act(right ? 'jump' : 'think'); fb(right ? 'right' : 'wrong', right ? `✓ ${t('Right', 'නිවැරදියි', 'சரி')}, ${m}/2 ${MK()}` : '✗ ' + t('Here is the answer', 'පිළිතුර මෙන්න', 'விடை இதோ'), stepify(w, r, G, ctx));
    $('#hint').disabled = true; $('#go').disabled = false; $('#go').textContent = my.i + 1 < rounds.length ? t('Next', 'ඊළඟ', 'அடுத்து') : t('See my result', 'ප්‍රතිඵලය බලන්න', 'முடிவைக் காண்க');
  };
  const done = () => { my.phase = 'result'; const r = Scoring.report(my.log); st.hist.push(r.pct); st.qb = st.qb || {}; if (gid !== 'sail') st.qb[gid] = Math.max(st.qb[gid] || 0, r.pct); st.hist = st.hist.slice(-60); save(); tone('end');
    const by = [...new Set(my.log.map(a => a.sec))].map(id => { const l = my.log.filter(a => a.sec === id); return [SEC[id], l.reduce((s, a) => s + a.marks, 0), l.length * 2]; }).sort((a, b) => a[1] / a[2] - b[1] / b[2]), lo = by[0][1] / by[0][2] < .7 ? by[0] : null, hi = by[by.length - 1][1] / by[by.length - 1][2] >= .7 ? by[by.length - 1] : null;
    page(`<h1 tabindex="-1" id="rh">${title}</h1><div class="sheet" style="text-align:center"><div id="rav" class="rav"></div><div class="stars" role="img" aria-label="${r.stars}/3">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div><div class="big">${r.marks} / ${r.max}</div><p class="sub">${MK()}, ${r.pct}%</p></div>
    <div class="sheet">${hi ? `<p><b style="color:var(--right)">✓ ${t('Going well', 'හොඳින් කරයි', 'நன்றாக உள்ளது')}</b><br>${hi[0].t}</p>` : ''}${lo ? `<p style="margin-top:${hi ? 10 : 0}px"><b style="color:var(--nearly)">${t('Work on this', 'මෙය දියුණු කරන්න', 'இதை மேம்படுத்துக')}</b><br>${lo[0].t}${lo[0].k ? `<span class="sub">${lo[0].k}</span>` : ''}</p>` : ''}</div>
    ${by.length > 1 ? `<div class="sheet"><h2>${t('Marks by lesson', 'පාඩම අනුව ලකුණු', 'பாட வாரியாக')}</h2>${by.map(([s, m, x]) => `<div class="row"><div>${s.t}</div><span class="mk">${m}/${x}</span></div>`).join('')}</div>` : ''}
    <div class="langs"><button class="btn main" data-a="1">${lo ? t('Practise this now', 'දැන් පුහුණු වන්න', 'இப்போது பயிற்சி செய்க') : t('Play again', 'නැවත ක්‍රීඩා කරන්න', 'மீண்டும் விளையாடு')}</button><button class="btn" data-go="${back}">${t('Done', 'අවසන්', 'முடிந்தது')}</button></div>`);
    $('[data-a]').onclick = () => lo && lo[0].q.length && gid === 'sail' && location.hash !== '#play-' + lo[0].id ? go('play-' + lo[0].id) : again(); $('#rh').focus({ preventScroll: true }); buddy($('#rav'), r.pct >= 50 ? 'jump' : 'wave'); if (r.pct >= 90 && !calm()) confetti(); };
  next();
}
function confetti() { const c = document.createElement('canvas'); c.className = 'confetti'; c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9'; c.width = innerWidth; c.height = innerHeight; document.body.append(c); const x = c.getContext('2d'), p = Array.from({ length: 60 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, a: Math.random() * 6.3, v: 2 + Math.random() * 7, c: ['#F0643C', '#F5A524', '#5B8DEF', '#fff'][rint(0, 3)] })); let n = 0; (function f() { x.clearRect(0, 0, c.width, c.height); p.forEach(q => { q.x += Math.cos(q.a) * q.v; q.y += Math.sin(q.a) * q.v + n * .07; x.fillStyle = q.c; x.fillRect(q.x, q.y, 8, 5); }); if (n++ < 80) requestAnimationFrame(f); else c.remove(); })(); }

/* ---------- routes: #home #games #scores #me #isle-alg #play-m10-1-1 #mix-alg #mix-all #miss #game-atom #match-s10-1 ---------- */
function route() {
  P = null; if (!st.ok || !UNITS.length) return welcome();
  const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), k = i < 0 ? h : h.slice(0, i), v = i < 0 ? '' : h.slice(i + 1), N = 8;
  if (k === 'isle' && AREA[v]) return isle(v);
  if (k === 'play' && SEC[v]) { const s = SEC[v]; return play('sail', asRounds(choose(s.q, N)), s.t, 'isle-' + s.u.ar, route); }
  if (k === 'mix') { const l = secs(AREA[v] ? { ar: v } : {}), w = [...weak(AREA[v] ? { ar: v } : {}).slice(0, 3), ...shuf(l.filter(s => st.sec[s.id])).slice(0, 5), ...l.filter(s => !st.sec[s.id])]; return play('sail', asRounds([...new Set(w)].filter(s => s.q.length).slice(0, N).map(s => choose(s.q, 1)[0])), AREA[v] ? tt(AREA[v].t) : tt(GAMES.sail.n), AREA[v] ? 'isle-' + v : 'games', route); }
  if (k === 'miss') { const q = st.miss.map(id => { const s = SEC[id.split('.')[0]]; return s && s.u.g === st.grade && s.q[+id.split('.')[1]]; }).filter(Boolean); return q.length ? play('sail', asRounds(shuf(q).slice(0, N)), t('My mistakes', 'මගේ වැරදි', 'என் தவறுகள்'), 'home', route) : go('home'); }
  if (k === 'game' && GAMES[v] && v !== 'sail') return play(v, GAMES[v].rounds(), tt(GAMES[v].n), GAMES[v].skill ? 'skill-' + GAMES[v].skill : 'games', route);
  if (k === 'match' && UNITS.some(u => u.id === v && u.sj === 's')) return play('match', GAMES.match.rounds({ unit: v }), UNITS.find(u => u.id === v).t, 'isle-' + UNITS.find(u => u.id === v).ar, route);
  if (k === 'check') return signCheck();
  if (k === 'avatar') return avatarPage();
  if (k === 'skill' && SKILL[v]) return skillPage(v);
  ({ games, scores, me }[k] || home)();
}
/* ---------- screen motion ----------
   A screen change slides the new screen in while it is already live (transform and opacity only, no screenshots),
   so nothing freezes and taps work at once. On the four tab screens a finger can drag the screen sideways to the next tab;
   on deeper screens a drag from the left edge goes back. Reduced motion: a short fade only. */
const DEPTH = h => { const k = h.replace('#', '').split('-')[0]; return { '': 0, home: 0, games: 1, scores: 2, me: 3, isle: 4, skill: 4, avatar: 4, play: 5, mix: 5, miss: 5, game: 5, match: 5 }[k] ?? 0; };
const tabOf = h => TABS.indexOf(h.replace('#', '').split('-')[0] || 'home');
const EASE_IN = 'cubic-bezier(.05,.7,.1,1)', EASE_STD = 'cubic-bezier(.2,0,0,1)';   // Material 3: emphasized decelerate, standard
let lastHash = location.hash, swipeDir = 0;
function enter(dir, fromSwipe) {
  const pk = $('.peek'), done = () => pk && pk.remove();
  if (!app.animate) return done();
  if (fromSwipe || calm()) { app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm() ? 150 : 170, easing: EASE_STD }); if (pk) pk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: EASE_STD }).finished.then(done, done); return; }
  done(); if (!dir) return;
  app.animate([{ transform: `translate3d(${dir * 32}px,0,0)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: dir > 0 ? 300 : 220, easing: dir > 0 ? EASE_IN : EASE_STD });
}
addEventListener('hashchange', () => {
  const a = DEPTH(lastHash), b = DEPTH(location.hash), sw = swipeDir; lastHash = location.hash; swipeDir = 0;
  route(); if (UNITS.length) enter(sw || (b > a ? 1 : b < a ? -1 : 0), !!sw);
});
(() => {
  let s = null;
  const W = () => app.clientWidth || innerWidth;
  const sideScroll = el => { for (let e = el; e && e !== app; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
  const blocked = el => el.closest('canvas,input,textarea,select,[contenteditable],.noswipe,.stage,svg.chart') || sideScroll(el);
  const peek = (k, x) => { let p = $('.peek'); if (!p) { p = document.createElement('div'); p.className = 'peek'; p.setAttribute('aria-hidden', 'true'); document.body.append(p); }
    if (p.dataset.k !== k) { p.dataset.k = k; p.innerHTML = k === 'back' ? '' : `<div>${ic(k)}<b>${tabName(k)}</b></div>`; $$('button', nav).forEach(b => b.classList.toggle('pre', b.dataset.n === k)); }
    p.dataset.side = x > 0 ? 'l' : 'r'; p.style.transform = `translate3d(${x}px,0,0)`; return p; };
  const end = () => { document.documentElement.classList.remove('swiping'); $$('.pre', nav).forEach(b => b.classList.remove('pre')); s = null; };
  app.addEventListener('pointerdown', e => {
    if (s || (e.pointerType === 'mouse' && e.button) || !UNITS.length) return;
    const tab = nav.hidden ? -1 : tabOf(location.hash), edge = tab < 0 && e.clientX < 28 && !(P && P.phase === 'playing') && history.length > 1;
    if ((tab < 0 && !edge) || blocked(e.target)) return;
    s = { x: e.clientX, y: e.clientY, id: e.pointerId, tab, edge, on: false, h: [] };
  }, { passive: true });
  addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.on) { if (Math.hypot(dx, dy) < 10) return; if (Math.abs(dy) > Math.abs(dx) * .84) { s = null; return; }   // more than 40 degrees from flat: a scroll, not a swipe
      s.on = true; document.documentElement.classList.add('swiping'); try { app.setPointerCapture(e.pointerId); } catch (x) {} }
    const dir = dx < 0 ? 1 : -1, to = s.edge ? (dx > 0 ? 'back' : null) : TABS[s.tab + dir] || null, w = W();
    s.to = to; s.dir = dir; s.dx = to ? dx : dx / 3;   // rubber band past the first and last tab
    app.style.transform = `translate3d(${s.dx}px,0,0)`;
    if (to) peek(to, s.dx + (dx < 0 ? w : -w)); else { const p = $('.peek'); p && p.remove(); $$('.pre', nav).forEach(b => b.classList.remove('pre')); }
    s.h.push([e.clientX, e.timeStamp]); if (s.h.length > 6) s.h.shift();
  }, { passive: true });
  const up = e => {
    if (!s || e.pointerId !== s.id) return; if (!s.on) { s = null; return; }
    const w = W(), h = s.h, v = h.length > 1 ? (h[h.length - 1][0] - h[0][0]) / Math.max(1, h[h.length - 1][1] - h[0][1]) : 0;   // px per ms
    const go = s.to && e.type === 'pointerup' && (Math.abs(s.dx) > w * .3 || (Math.abs(v) > .45 && Math.sign(v) === Math.sign(s.dx)));
    const eat = x => { x.stopPropagation(); x.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 80);   // the drag is not a tap
    const p = $('.peek'), out = go ? -s.dir * w : 0, ms = go ? Math.max(120, Math.min(260, (w - Math.abs(s.dx)) / Math.max(Math.abs(v), 1.4))) : 220, cur = s;
    const a = app.animate([{ transform: `translate3d(${cur.dx}px,0,0)` }, { transform: `translate3d(${out}px,0,0)` }], { duration: ms, easing: go ? 'cubic-bezier(.2,.6,.3,1)' : EASE_STD, fill: 'forwards' });
    if (p) p.animate([{ transform: p.style.transform }, { transform: `translate3d(${go ? 0 : (cur.dx < 0 ? w : -w)}px,0,0)` }], { duration: ms, easing: go ? 'cubic-bezier(.2,.6,.3,1)' : EASE_STD, fill: 'forwards' });
    a.finished.then(() => { app.style.transform = ''; a.cancel(); end();
      if (!go) { p && p.remove(); return; }
      swipeDir = -cur.dir; if (cur.to === 'back') history.back(); else location.hash = cur.to; });
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
})();
(async () => { document.documentElement.lang = st.lang || 'en'; try { await loadData(); await secureLoad(); route(); if (st.ok && authOn() && acct()) logoIntro(); if (authOn() && acct()) syncNow('start'); setTimeout(updateContent, 4000); } catch (e) { console.error(e); app.innerHTML = `<p class="load" style="font-size:18px">${t('The lessons did not load. Close the app and open it again.', 'පාඩම් පූරණය නොවීය. යෙදුම වසා නැවත විවෘත කරන්න.', 'பாடங்கள் ஏற்றப்படவில்லை. செயலியை மூடி மீண்டும் திறக்க.')}</p>`; } })();
if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { const h = location.hash; if (!h || h === '#home') Capacitor.Plugins.App.exitApp(); else go($('#quit') ? (P && GAMES[P.gid].secs ? 'games' : 'home') : 'home'); });
else if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
