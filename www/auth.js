'use strict';
/* Sign in with Google (Gmail) or with an email and password, and keep progress backed up and in step across devices.
   Firebase Authentication and Cloud Firestore through their REST APIs (no SDK to download).
   Android and iOS use the native Google sheet (Capacitor plugin @capgo/capacitor-social-login); the website uses Google Identity Services.
   Everything stays hidden until app-config.js has the IDs, and the game always works without an account. */
const QA = () => window.QUEST_AUTH || {};
const isNative = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const plat = () => window.Capacitor && Capacitor.getPlatform ? Capacitor.getPlatform() : 'web';
const SLp = () => isNative() && Capacitor.Plugins ? Capacitor.Plugins.SocialLogin : null;
const authOn = () => { const f = QA().firebase || {}; return !!(f.apiKey && f.projectId); };
const googleOn = () => { const g = QA().google || {}; return authOn() && (isNative() ? !!(SLp() && g.webClientId && (plat() !== 'ios' || g.iOSClientId)) : !!g.webClientId); };
const AKEY = 'edulab-quest-acct';
const acct = () => { try { return JSON.parse(localStorage.getItem(AKEY) || 'null'); } catch (e) { return null; } };
const setAcct = v => { try { v ? localStorage.setItem(AKEY, JSON.stringify(v)) : localStorage.removeItem(AKEY); } catch (e) {} };
const jwtOf = x => { try { const s = String(x).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent([...atob(s + '==='.slice((s.length + 3) % 4))].map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''))); } catch (e) { return {}; } };
const loadJs = src => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.appendChild(s); });

/* ---- Firebase sessions ---- */
async function idt(path, body) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${QA().firebase.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'NETWORK'); return j;
}
const sessOf = (j, p) => ({ p, uid: j.localId, email: j.email || '', name: j.displayName || '', id: j.idToken, refresh: j.refreshToken, exp: Date.now() + (+j.expiresIn - 60) * 1000 });
async function token() {
  const a = acct(); if (!a) return null; if (a.exp > Date.now()) return a;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${QA().firebase.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refresh) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { if (r.status === 400) setAcct(null); throw new Error('TOKEN'); }
  const n = { ...a, id: j.id_token, refresh: j.refresh_token, exp: Date.now() + (+j.expires_in - 60) * 1000 }; setAcct(n); return n;
}
const withGoogle = async idToken => { const j = await idt('signInWithIdp', { postBody: `id_token=${idToken}&providerId=google.com`, requestUri: location.origin.startsWith('http') ? location.origin : 'http://localhost', returnSecureToken: true, returnIdpCredential: true }); return sessOf(j, 'google'); };
const withEmail = async (email, password, create) => sessOf(await idt(create ? 'signUp' : 'signInWithPassword', { email, password, returnSecureToken: true }), 'email');
const resetMail = email => idt('sendOobCode', { requestType: 'PASSWORD_RESET', email });
async function nativeGoogle() {
  const g = QA().google; await SLp().initialize({ google: { webClientId: g.webClientId, iOSClientId: g.iOSClientId || undefined, iOSServerClientId: g.webClientId, mode: 'online' } });
  const r = await SLp().login({ provider: 'google', options: { scopes: ['email', 'profile'] } }); return (r.result || {}).idToken;
}
function webGoogleButton(host, done, fail) {
  loadJs('https://accounts.google.com/gsi/client').then(() => {
    google.accounts.id.initialize({ client_id: QA().google.webClientId, ux_mode: 'popup', auto_select: false, callback: r => done(r.credential) });
    google.accounts.id.renderButton(host, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(360, host.offsetWidth || 300), locale: st.lang || 'en' });
  }).catch(fail);
}

/* ---- the progress that is saved to the account, and how two copies are merged (nothing is lost) ---- */
const PK = ['sec', 'ev', 'hist', 'qb', 'miss', 'seen', 'av'];
const pickP = o => { const r = {}; PK.forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return r; };
function mergeProg(A, B) {
  if (!B) return A; if (!A) return B; const o = { ...B, ...A }, sec = { ...(B.sec || {}) };
  Object.entries(A.sec || {}).forEach(([k, a]) => { const b = sec[k]; sec[k] = !b || a.x > b.x || (a.x === b.x && a.L >= b.L) ? a : b; }); o.sec = sec;
  const ev = new Map(); [...(B.ev || []), ...(A.ev || [])].forEach(e => ev.set(e[4] ? e[4] + '|' + e[1] : e.join('|'), e)); o.ev = [...ev.values()].sort((x, y) => (x[4] || 0) - (y[4] || 0)).slice(-3000);
  o.hist = (A.hist || []).length >= (B.hist || []).length ? A.hist : B.hist;
  o.qb = { ...(B.qb || {}) }; Object.entries(A.qb || {}).forEach(([k, v]) => { o.qb[k] = Math.max(o.qb[k] || 0, v); });
  o.miss = [...new Set([...(B.miss || []), ...(A.miss || [])])].slice(-120); o.seen = { ...(B.seen || {}), ...(A.seen || {}) }; o.av = A.av || B.av;
  return o;
}
const docUrl = uid => `https://firestore.googleapis.com/v1/projects/${QA().firebase.projectId}/databases/(default)/documents/quest/${uid}`;
async function pull(s) { const r = await fetch(docUrl(s.uid), { headers: { Authorization: 'Bearer ' + s.id } }); if (r.status === 404) return null; const j = await r.json(); if (!r.ok) throw new Error('READ'); try { return JSON.parse(j.fields.data.stringValue); } catch (e) { return null; } }
async function push(s) { const r = await fetch(docUrl(s.uid) + '?updateMask.fieldPaths=data&updateMask.fieldPaths=at', { method: 'PATCH', headers: { Authorization: 'Bearer ' + s.id, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(pickP(st)) }, at: { timestampValue: new Date().toISOString() } } }) }); if (!r.ok) throw new Error('WRITE'); }
let busy = false, dirty = false, timer = 0;
async function syncNow(why) {
  if (!authOn() || !acct() || busy || !navigator.onLine) return; busy = true;
  try { const s = await token(); if (!s) return; const c = await pull(s); const before = JSON.stringify(pickP(st)); if (c) Object.assign(st, mergeProg(pickP(st), pickP(c))); const changed = JSON.stringify(pickP(st)) !== before; if (changed) saveRaw(); await push(s); dirty = false; setAcct({ ...acct(), at: Date.now() }); if (changed && why === 'focus' && location.hash.replace('#', '') === 'scores') scores(); } catch (e) {} finally { busy = false; }
}
const saveRaw = save;
/* every save marks the progress as changed and uploads it a few seconds later */
save = () => { saveRaw(); if (acct()) { dirty = true; clearTimeout(timer); timer = setTimeout(() => syncNow('save'), 4000); } };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow('focus'); else if (dirty) syncNow('hide'); });
window.addEventListener('online', () => syncNow('online'));

/* ---- screens ---- */
const ERR = m => /EMAIL_EXISTS/.test(m) ? t('An account with this email already exists. Sign in instead.', 'මෙම ඊමේල් සහිත ගිණුමක් දැනටමත් ඇත. පිවිසෙන්න.', 'இம்மின்னஞ்சலுடன் கணக்கு ஏற்கெனவே உள்ளது. உள்நுழைக.')
  : /INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(m) ? t('The email or password is not right. Check them and try again.', 'ඊමේල් හෝ මුරපදය වැරදියි. පරීක්ෂා කර නැවත උත්සාහ කරන්න.', 'மின்னஞ்சல் அல்லது கடவுச்சொல் சரியில்லை. சரிபார்த்து மீண்டும் முயல்க.')
  : /WEAK_PASSWORD/.test(m) ? t('Use a password of at least 6 characters.', 'අවම වශයෙන් අක්ෂර 6ක මුරපදයක් යොදන්න.', 'குறைந்தது 6 எழுத்துக் கடவுச்சொல் இடுக.')
  : /TOO_MANY/.test(m) ? t('Too many tries. Wait a few minutes, then try again.', 'උත්සාහයන් වැඩියි. මිනිත්තු කිහිපයකින් නැවත උත්සාහ කරන්න.', 'அதிக முயற்சிகள். சில நிமிடங்களில் மீண்டும் முயல்க.')
  : t('Could not connect. Check the internet and try again. Your progress is safe on this phone.', 'සම්බන්ධ විය නොහැක. අන්තර්ජාලය පරීක්ෂා කර නැවත උත්සාහ කරන්න. ඔබේ ප්‍රගතිය මෙම දුරකථනයේ ආරක්ෂිතයි.', 'இணைக்க முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயல்க. உமது முன்னேற்றம் இத்தொலைபேசியில் பாதுகாப்பாக உள்ளது.');
/* the sign-in panel: used on the You page and as an optional step on first run */
function accountPanel(host, after) {
  const a = acct();
  if (a) {
    host.innerHTML = `<h2>${t('Your account', 'ඔබේ ගිණුම', 'உமது கணக்கு')}</h2><p style="margin-top:6px"><b>${a.email || a.name || ''}</b><small class="sub">${a.p === 'google' ? t('Signed in with Google', 'Google සමඟ පිවිසී ඇත', 'Google உடன் உள்நுழைந்துள்ளீர்') : t('Signed in with email', 'ඊමේල් සමඟ පිවිසී ඇත', 'மின்னஞ்சலுடன் உள்நுழைந்துள்ளீர்')}. ${a.at ? t('Last saved', 'අවසන් සුරැකීම', 'கடைசியாகச் சேமித்தது') + ' ' + new Date(a.at).toLocaleString(st.lang === 'en' ? 'en-GB' : st.lang) : ''}</small></p>
    <div class="grid2" style="margin-top:10px"><button class="btn" id="asy">${t('Sync now', 'දැන් සමමුහුර්ත කරන්න', 'இப்போது ஒத்திசை')}</button><button class="btn" id="aout">${t('Sign out', 'ඉවත් වන්න', 'வெளியேறு')}</button></div><p class="sub" id="amsg" aria-live="polite" style="margin-top:8px"></p><button class="btn danger" id="adel" style="width:100%;margin-top:8px">${t('Delete my account', 'මගේ ගිණුම මකන්න', 'என் கணக்கை நீக்கு')}</button>`;
    $('#asy', host).onclick = async () => { $('#amsg', host).textContent = '…'; await syncNow('button'); $('#amsg', host).textContent = t('Saved to your account.', 'ඔබේ ගිණුමට සුරැකිණි.', 'உமது கணக்கில் சேமிக்கப்பட்டது.'); };
    /* delete the account and its saved progress (Google Play and the App Store require this in the app); two taps, no pop-up */
    $('#adel', host).onclick = async e => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t('Tap again to delete for ever', 'සදහටම මකා දැමීමට නැවත ඔබන්න', 'நிரந்தரமாக நீக்க மீண்டும் தொடுக'); $('#amsg', host).textContent = t('This deletes your account and the progress saved in it. Progress on this phone stays.', 'මෙය ඔබේ ගිණුම සහ එහි සුරැකි ප්‍රගතිය මකා දමයි. මෙම දුරකථනයේ ප්‍රගතිය ඉතිරි වේ.', 'இது உமது கணக்கையும் அதில் சேமித்த முன்னேற்றத்தையும் நீக்கும். இத்தொலைபேசியில் உள்ள முன்னேற்றம் இருக்கும்.'); return; }
      $('#amsg', host).textContent = '…';
      try {
        const s = await token(); if (!s) throw new Error('TOKEN');
        const r = await fetch(docUrl(s.uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + s.id } }); if (!r.ok && r.status !== 404) throw new Error('DELETE');
        await idt('delete', { idToken: s.id });
        setAcct(null); if (SLp()) SLp().logout({ provider: 'google' }).catch(() => {}); accountPanel(host, after);
        $('#amsg', host) && ($('#amsg', host).textContent = t('Your account was deleted.', 'ඔබේ ගිණුම මකා දමන ලදී.', 'உமது கணக்கு நீக்கப்பட்டது.'));
      } catch (x) { $('#amsg', host).textContent = /CREDENTIAL_TOO_OLD|TOKEN/.test(x.message) ? t('For safety, sign out, sign in again, then delete.', 'ආරක්ෂාව සඳහා ඉවත් වී, නැවත පිවිස, පසුව මකන්න.', 'பாதுகாப்புக்காக வெளியேறி, மீண்டும் உள்நுழைந்து, பின்னர் நீக்குக.') : ERR(x.message); }
    };
    $('#aout', host).onclick = () => { setAcct(null); if (SLp()) SLp().logout({ provider: 'google' }).catch(() => {}); accountPanel(host, after); };
    return;
  }
  host.innerHTML = `<h2>${t('Sign in to keep your progress safe', 'ප්‍රගතිය ආරක්ෂිතව තබා ගැනීමට පිවිසෙන්න', 'முன்னேற்றத்தைப் பாதுகாக்க உள்நுழைக')}</h2><p class="sub">${t('Your marks are backed up and appear on any phone or computer you sign in on. You can play without an account too.', 'ඔබේ ලකුණු උපස්ථ වී, ඔබ පිවිසෙන ඕනෑම දුරකථනයක හෝ පරිගණකයක පෙනේ. ගිණුමක් නැතිවත් ක්‍රීඩා කළ හැක.', 'உமது புள்ளிகள் காப்புப் பிரதியாகி, நீர் உள்நுழையும் எந்தச் சாதனத்திலும் தெரியும். கணக்கு இல்லாமலும் விளையாடலாம்.')}</p>
  ${googleOn() ? `<div id="gbox" style="margin-top:12px;min-height:44px">${isNative() ? `<button class="btn" id="gbtn" style="width:100%">${t('Continue with Google', 'Google සමඟ ඉදිරියට', 'Google உடன் தொடர்க')}</button>` : ''}</div><p class="or">${t('or', 'හෝ', 'அல்லது')}</p>` : ''}
  <form id="ef" novalidate><label for="aem">${t('Email', 'ඊමේල්', 'மின்னஞ்சல்')}</label><input id="aem" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>
  <label for="apw">${t('Password', 'මුරපදය', 'கடவுச்சொல்')}</label><input id="apw" type="password" autocomplete="current-password" minlength="6" required>
  <div class="grid2" style="margin-top:12px"><button class="btn main" type="submit" data-m="in">${t('Sign in', 'පිවිසෙන්න', 'உள்நுழை')}</button><button class="btn" type="submit" data-m="new">${t('Create account', 'ගිණුමක් සාදන්න', 'கணக்கை உருவாக்கு')}</button></div>
  <button type="button" class="lnk" id="afg">${t('Forgot password?', 'මුරපදය අමතකද?', 'கடவுச்சொல் மறந்ததா?')}</button></form><p class="sub" id="amsg" role="alert" style="margin-top:8px"></p>`;
  const msg = s => { $('#amsg', host).textContent = s; }, ok = async s => { setAcct(s); msg(t('Signed in. Bringing your progress together…', 'පිවිසුණා. ඔබේ ප්‍රගතිය එක් කරමින්…', 'உள்நுழைந்தீர். முன்னேற்றத்தை இணைக்கிறது…')); await syncNow('signin'); await logoIntro(); accountPanel(host, after); after && after(); };
  const fail = e => msg(ERR(String(e && e.message || e)));
  if (googleOn()) { if (isNative()) $('#gbtn', host).onclick = () => nativeGoogle().then(withGoogle).then(ok, fail); else webGoogleButton($('#gbox', host), cred => withGoogle(cred).then(ok, fail), fail); }
  let mode = 'in'; $$('[data-m]', host).forEach(b => b.onclick = () => { mode = b.dataset.m; $('#apw', host).autocomplete = mode === 'new' ? 'new-password' : 'current-password'; });
  $('#ef', host).onsubmit = e => { e.preventDefault(); const em = $('#aem', host).value.trim(), pw = $('#apw', host).value; if (!/^\S+@\S+\.\S+$/.test(em)) return msg(t('Type your email address, for example name@gmail.com.', 'ඔබේ ඊමේල් ලිපිනය ලියන්න, උදා: name@gmail.com.', 'மின்னஞ்சல் முகவரியை இடுக, எ.கா. name@gmail.com.')); if (pw.length < 6) return msg(ERR('WEAK_PASSWORD')); msg('…'); withEmail(em, pw, mode === 'new').then(ok, fail); };
  $('#afg', host).onclick = () => { const em = $('#aem', host).value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) return msg(t('Type your email first, then tap this again.', 'පළමුව ඊමේල් ලියා, නැවත මෙය ඔබන්න.', 'முதலில் மின்னஞ்சலை இட்டு, மீண்டும் இதைத் தொடுக.')); resetMail(em).then(() => msg(t('We sent you an email to set a new password.', 'නව මුරපදයක් සැකසීමට ඔබට ඊමේල් එකක් එව්වා.', 'புதிய கடவுச்சொல் அமைக்க மின்னஞ்சல் அனுப்பினோம்.')), fail); };
}
if (authOn() && acct()) setTimeout(() => syncNow('start'), 1500);
