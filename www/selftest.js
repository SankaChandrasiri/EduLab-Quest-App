'use strict';
/* Self-test: plays the game by itself and prints SELFTEST lines to the console (Android logcat, iOS device log, browser).
   Off unless the page is opened with ?selftest=all|sample or a test build sets window.QUEST_SELFTEST. Never runs for students. */
async function runSelfTest(mode) {
  const out = (...a) => console.log('SELFTEST', ...a), wait = ms => new Promise(r => setTimeout(r, ms)), fails = [], errs = [];
  const until = async (f, ms) => { for (let n = 0; n < ms / 50; n++) { try { if (f()) return true; } catch (e) {} await wait(50); } return false; };
  window.addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
  window.addEventListener('unhandledrejection', e => errs.push('promise: ' + String(e.reason && e.reason.message || e.reason).slice(0, 160)));
  const KIND = { balloons: 'stairs', run: 'stairs', podium: 'order', steps: 'order', truth: 'tiles' };
  function solve() {
    const r = P.rounds[P.i], g = GAMES[P.gid], e = P.gid === 'netfold' ? 'net' : KIND[g.eng] || g.eng, q = s => document.querySelector(s).click();
    try {
      if (e === 'net') q('[data-f="' + ({ 0: 2, 2: 0, 1: 3, 3: 1, 4: 5, 5: 4 })[r.star] + '"]');
      else if (e === 'sure') { q('.opt[data-i="' + r.ord.indexOf(r.q.a) + '"]'); q('[data-c="1"]'); }
      else if (e === 'poe') q('.opt[data-i="' + r.ord.indexOf(r.a) + '"]');
      else if (e === 'pins') q('.pin[data-i="' + r.p + '"]');
      else if (e === 'spot') q('.opt[data-i="' + r.bad + '"]');
      else if (e === 'ptable') q('[data-z="' + r.z + '"]');
      else if (e === 'tf') q('[data-t="' + (r.yes ? 1 : 0) + '"]');
      else if (e === 'stairs') q('.opt[data-i="' + r.ord.indexOf(r.q.a) + '"]');
      else if (e === 'key') { for (const ch of String(r.ans)) q('[data-p="' + ch + '"]'); }
      else if (e === 'order') r.it.forEach((_, i) => q('.pool [data-i="' + i + '"]'));
      else if (e === 'sort') r.it.forEach((x, i) => { q('.pool [data-i="' + i + '"]'); q('[data-b="' + x[1] + '"]'); });
      else if (e === 'tiles') r.it.forEach((x, i) => x[1] && q('.tile[data-i="' + i + '"]'));
      else P.ctx.reveal();
    } catch (x) { P.ctx.reveal(); }
    const go = document.getElementById('go'); go.disabled = false; go.click();
  }
  st.ok = 1; st.snd = false; save();
  const langs = ['en', 'si', 'ta'], wide = () => document.documentElement.scrollWidth > innerWidth + 1;
  const settle = () => Promise.all(document.getAnimations().filter(a => a.effect && a.effect.target === app).map(a => a.finished.catch(() => {})));   // the 0.3 s slide-in moves the screen sideways on purpose
  let pass = 0, n = 0;
  out('START', mode, navigator.userAgent.slice(0, 80), innerWidth + 'x' + innerHeight, 'quests', Object.keys(GAMES).length);
  for (const [li, lang] of langs.entries()) {
    await setLang(lang); st.grade = li ? 11 : 10; save();
    for (const h of ['home', 'games', 'scores', 'me', 'avatar', 'isle-num', 'isle-phy']) {
      location.hash = h; await wait(900); await settle(); n++;
      if (!document.querySelector('#app').children.length) fails.push(`${lang} screen ${h}: empty`); else if (wide()) fails.push(`${lang} screen ${h}: wider than the screen`); else pass++;
    }
    for (const th of Object.keys(THEMES)) { st.theme = th; applyTheme(); n++; if (getComputedStyle(document.documentElement).getPropertyValue('--deep').trim()) pass++; else fails.push(`${lang} theme ${th}`); }
    st.theme = 'ocean'; applyTheme(); save();
    let ids = Object.keys(GAMES).filter(k => k !== 'sail' && GAMES[k].eng);
    if (!(mode === 'all' && li === 0)) { const seen = {}; ids = ids.filter((k, i) => { const e = GAMES[k].eng; seen[e] = (seen[e] || 0) + 1; return seen[e] <= 2 || i % (mode === 'all' ? 9 : 40) === li; }); }
    for (const k of ids) {
      n++; location.hash = 'game-' + k;
      if (!await until(() => P && P.gid === k && P.phase === 'playing', 9000)) { fails.push(`${lang} ${k}: did not start`); continue; }
      solve();
      if (!await until(() => P.phase === 'feedback', 3000)) { fails.push(`${lang} ${k}: no feedback`); continue; }
      if (n % 25 === 0) out('AT', lang, k, 'pass', pass, 'of', n);
      await settle(); const F = document.getElementById('fb'), m = P.log.length ? P.log[P.log.length - 1].marks : -1, steps = F.querySelectorAll('.ste li').length;
      if (m !== 2) fails.push(`${lang} ${k}: marks ${m}`); else if (steps < 2) fails.push(`${lang} ${k}: no step-by-step`); else if (/undefined|\bNaN\b|\[object/.test(F.textContent)) fails.push(`${lang} ${k}: bad text`); else if (wide()) fails.push(`${lang} ${k}: wider than the screen`); else pass++;
    }
    out('LANG', lang, 'pass', pass, 'of', n);
  }
  location.hash = 'scores'; await wait(600);
  fails.slice(0, 40).forEach(f => out('FAIL', f)); [...new Set(errs)].slice(0, 20).forEach(e => out('ERROR', e));
  out('DONE', 'pass=' + pass, 'fail=' + fails.length, 'errors=' + new Set(errs).size, 'total=' + n);
  window.SELFTEST_RESULT = { pass, fail: fails.length, errors: new Set(errs).size, total: n, fails, errs };
}
(() => { const m = (location.search.match(/selftest=(\w+)/) || [])[1] || window.QUEST_SELFTEST; if (m) setTimeout(() => runSelfTest(m).catch(e => console.log('SELFTEST DONE pass=0 fail=1 errors=1 crash ' + e)), 2500); })();
