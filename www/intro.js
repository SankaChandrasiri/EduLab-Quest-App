'use strict';
/* Logo animation for the welcome screen, after signing in, and when a signed-in student opens the app.
   The hand-drawn "Q" ring is sketched, filled, then the peach dot orbits into place and the name is written.
   About 2 s; a tap skips it; with reduced motion the finished logo simply fades in.
   Paths come from icons/icon.svg (rough.js, drawn once): [ring fill, ring line, hole fill, hole line, dot fill, dot line]. */
let _logo = null;
const logoSvg = () => _logo || (_logo = fetch('icons/icon.svg').then(r => r.text()).then(s => (s.match(/<path [^>]*\/>/g) || [])).catch(() => []));
const NAME_ = 'EduLab Quest';
/* builds the animated mark into host; resolves when it has finished */
async function logoMark(host, opt = {}) {
  const P = await logoSvg(), size = opt.size || 168, still = calm() || P.length < 6;
  const line = p => p.replace('<path ', '<path pathLength="1" class="li-line" ');
  host.innerHTML = `<div class="li${still ? ' still' : ''}" role="img" aria-label="EduLab Quest">
    <svg viewBox="150 140 724 724" width="${size}" height="${size}" aria-hidden="true">
      <g class="li-ring">${P[0]}${P[2]}</g>${line(P[1])}${line(P[3])}
      <g class="li-orbit"><g class="li-dot">${P[4]}${P[5]}</g></g>
    </svg>${opt.name === false ? '' : `<b class="li-name">${NAME_}</b>`}</div>`;
  if (still) return;
  const svg = $('svg', host), A = (el, k, o) => el && el.animate(k, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)' }, o));
  $$('.li-line', svg).forEach((l, i) => A(l, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 650, delay: i * 180, easing: 'cubic-bezier(.4,0,.2,1)' }));
  A($('.li-ring', svg), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 520 });
  A($('.li-orbit', svg), [{ transform: 'rotate(-320deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, delay: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
  A($('.li-dot', svg), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }], { duration: 900, delay: 700 });
  const nm = $('.li-name', host);
  const last = A(nm, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 750, delay: 1250, easing: 'cubic-bezier(.45,.05,.55,.95)' }) || A($('.li-dot', svg), [{}, {}], { duration: 1, delay: 1600 });
  await last.finished.catch(() => {});
}
/* full-screen version: shown over the app, then fades away; tap to skip */
function logoIntro() {
  if (window.QUEST_SELFTEST || /selftest/.test(location.search)) return Promise.resolve();
  return new Promise(done => {
    const o = document.createElement('div'); o.className = 'intro'; document.body.appendChild(o);
    let gone = false; const end = () => { if (gone) return; gone = true; o.classList.add('out'); setTimeout(() => { o.remove(); done(); }, calm() ? 0 : 320); };
    o.onclick = end;
    logoMark(o, { size: 190 }).then(() => setTimeout(end, calm() ? 700 : 450));
    setTimeout(end, 4000); // never hold the student longer than this
  });
}
