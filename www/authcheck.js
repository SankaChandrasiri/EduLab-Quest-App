'use strict';
/* Sign-in check (#check): runs every step of sign-in and cloud saving one by one and says, for each, what happened
   and how to fix it. Made for whoever sets up the Firebase and Google Cloud projects. "Copy report" puts the whole log
   on the clipboard to send to a helper. Nothing secret is shown: these IDs are public and tokens are cut short. */
const CKR = { log: [] };
const ckRow = (st, title, detail, fix) => `<div class="ck ${st}"><span class="ck-i" aria-hidden="true">${{ ok: '✓', bad: '✗', warn: '!', run: '…', info: 'i' }[st]}</span><div><b>${esc(title)}</b>${detail ? `<small>${esc(detail)}</small>` : ''}${fix ? `<p class="ck-fix">${fix}</p>` : ''}</div></div>`;
const short = x => x ? String(x).slice(0, 10) + '…' : '(empty)';
/* how to fix each known failure; Google and Firebase error texts vary a little between versions, so match loosely */
function ckFix(m) {
  m = String(m);
  if (/scopes|MainActivity|ModifiedMainActivity/i.test(m)) return 'This phone has an older EduLab Quest. Install version 1.7 or later (it no longer asks Google for extra scopes).';
  if (/DEVELOPER_ERROR|developer console|\b10\b|No credentials|NoCredential|28444|28433|not registered|invalid audience|\[16\]|reauth/i.test(m)) return 'Google does not recognise this copy of the app. In <b>Google Cloud Console → APIs &amp; Services → Credentials</b> (project <b>edulab-quest</b>), there must be an <b>Android</b> OAuth client with package <b>lk.olapp.quest</b> and the SHA-1 of the key that signed this install: the <b>upload key</b> SHA-1 <b>29:72:34:03:7E:C8:1F:98:7C:16:C8:7E:AC:13:8C:92:93:36:FE:4A</b> for the APK sent to you, and the <b>App signing key</b> SHA-1 from Play Console → Test and release → App integrity for copies installed from Google Play. Add both (Firebase → Project settings → Your apps → Android app → Add fingerprint does the same). Wait 5–10 minutes, then try again. Also check that a Google account is added on this phone.';
  if (/cancel/i.test(m)) return 'The Google sheet was closed. If it closed by itself before you could choose an account, the cause is usually the missing SHA-1 above.';
  if (/access_denied|not completed the Google verification|test users|403/i.test(m) && /google|oauth/i.test(m)) return 'Google Cloud Console → Google Auth Platform → Audience: while the app is in <b>Testing</b>, add each tester\'s Gmail under <b>Test users</b>, or press <b>Publish app</b>.';
  if (/INVALID_IDP_RESPONSE|audience|aud/i.test(m)) return 'Firebase refused the Google token. The web client ID in app-config.js must be the one Firebase made: Firebase → Authentication → Sign-in method → Google → Web SDK configuration → Web client ID. If the Android client is in another Google Cloud project, add its client ID under "Allowlist client IDs from external projects" on the same page.';
  if (/OPERATION_NOT_ALLOWED|INVALID_PROVIDER_ID|CONFIGURATION_NOT_FOUND/i.test(m)) return 'Turn on Google: Firebase → Authentication → Sign-in method → Add new provider → Google → Enable → choose a support email → Save. Also enable Email/Password for email accounts.';
  if (/API_KEY|API key not valid|blocked|referer|android client application/i.test(m)) return 'The Web API key is wrong or restricted. Copy it again from Firebase → Project settings → General → Web API key. If you restricted it in Google Cloud Console → Credentials, allow "Identity Toolkit API", "Token Service API" and "Cloud Firestore API", and do not limit it to websites only.';
  if (/does not exist|NOT_FOUND.*database|database.*not/i.test(m)) return 'Create the database: Firebase → Build → Firestore Database → Create database → Production mode → location asia-south1 (Mumbai) → Enable. Then publish the rules (Rules tab, or "firebase deploy" from the project folder).';
  if (/RULES_OPEN/.test(m)) return 'Anyone could read the progress. Firebase → Firestore Database → Rules: paste the rules from firestore.rules in the project and press Publish.';
  if (/PERMISSION_DENIED|Missing or insufficient permissions|\b403\b/i.test(m)) return 'The database rules block this. Firebase → Firestore Database → Rules: paste the rules from firestore.rules in the project and press Publish.';
  if (/OFFLINE|Failed to fetch|NETWORK|network/i.test(m)) return 'No internet, or the connection was blocked. Turn on Wi-Fi or mobile data and run the check again.';
  if (/TOKEN/i.test(m)) return 'The saved sign-in has expired. Sign out, then sign in again.';
  return '';
}
async function ckFetch(url, opt) { const r = await fetch(url, opt); const j = await r.json().catch(() => ({})); return { r, j, msg: (j.error && (j.error.message || j.error.status)) || '' }; }
function signCheck() {
  page(`<div class="bar"><button class="ic" data-go="me" aria-label="${t('Back', 'ආපසු', 'பின்')}">${ic('back')}</button><h1>${t('Sign-in check', 'පිවිසුම් පරීක්ෂාව', 'உள்நுழைவுச் சோதனை')}</h1></div>
  <div class="sheet"><p class="sub">${t('Checks every step of signing in and saving progress to your account, and says how to fix any step that fails. The details are in English for whoever sets up the app.', 'පිවිසීමේ හා ප්‍රගතිය සුරැකීමේ සෑම පියවරක්ම පරීක්ෂා කර, අසාර්ථක පියවරක් නිවැරදි කරන ආකාරය කියයි. විස්තර ඉංග්‍රීසියෙනි.', 'உள்நுழைவதிலும் முன்னேற்றத்தைச் சேமிப்பதிலும் ஒவ்வொரு படியையும் சோதித்து, தோல்வியுற்ற படியைச் சரிசெய்யும் வழியைக் கூறும். விவரங்கள் ஆங்கிலத்தில்.')}</p>
  <div class="grid2" style="margin-top:12px"><button class="btn main" id="ckrun">${t('Run the check', 'පරීක්ෂාව අරඹන්න', 'சோதனையை இயக்கு')}</button><button class="btn" id="ckg">${t('Test Google sign-in', 'Google පිවිසුම පරීක්ෂා කරන්න', 'Google உள்நுழைவைச் சோதி')}</button></div>
  <div id="cklist" aria-live="polite" style="margin-top:12px"></div><button class="btn" id="ckcopy" style="width:100%;margin-top:12px" hidden>${t('Copy report', 'වාර්තාව පිටපත් කරන්න', 'அறிக்கையை நகலெடு')}</button><p class="sub" id="ckmsg"></p></div>`);
  const list = $('#cklist'), rows = [];
  const add = (stt, title, detail = '', err = '') => { const fix = stt === 'bad' || stt === 'warn' ? ckFix(err || detail) : ''; rows.push(ckRow(stt, title, detail, fix)); CKR.log.push(`[${stt.toUpperCase()}] ${title}${detail ? ' — ' + detail : ''}`); list.innerHTML = rows.join(''); $('#ckcopy').hidden = false; };
  const head = () => { rows.length = 0; CKR.log = [`EduLab Quest sign-in check, ${new Date().toISOString()}`, `UA: ${navigator.userAgent}`]; };
  $('#ckcopy').onclick = () => { const txt = CKR.log.join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => $('#ckmsg').textContent = t('Copied. Paste it into a message to your helper.', 'පිටපත් විය. ඔබේ උදව්කරුට පණිවිඩයක අලවන්න.', 'நகலெடுக்கப்பட்டது. உதவியாளருக்கு அனுப்பும் செய்தியில் ஒட்டுக.')).catch(() => { $('#ckmsg').textContent = txt; }); };

  $('#ckrun').onclick = async () => {
    head(); const c = QA(), f = c.firebase || {}, g = c.google || {};
    /* 1 the app */
    let info = ''; try { if (isNative() && Capacitor.Plugins.App) { const a = await Capacitor.Plugins.App.getInfo(); info = `${a.id} ${a.version} (${a.build})`; } } catch (e) {}
    add('info', 'App', `${plat()}${info ? ', ' + info : ''}, online: ${navigator.onLine}`);
    /* 2 settings */
    const keyOk = /^AIza[\w-]{35}$/.test(f.apiKey || ''), cidOk = /^\d+-\w+\.apps\.googleusercontent\.com$/.test(g.webClientId || '');
    add(keyOk && f.projectId ? 'ok' : 'bad', 'Settings in app-config.js', `projectId ${f.projectId || '(empty)'}, apiKey ${short(f.apiKey)}, webClientId ${short(g.webClientId)}`, keyOk ? '' : 'API_KEY');
    if (!cidOk) add('bad', 'Web client ID', 'missing or not in the form 123-abc.apps.googleusercontent.com', 'INVALID_IDP_RESPONSE');
    if (isNative()) add(SLp() ? 'ok' : 'bad', 'Google sign-in plugin in the app', SLp() ? 'found' : 'missing: rebuild the app after npm install and npx cap sync');
    if (plat() === 'ios' && !g.iOSClientId) add('warn', 'iOS client ID', 'empty: Google sign-in is hidden on iPhone until it is filled in', 'iOS');
    if (!authOn()) return add('bad', 'Sign-in is switched off', 'fill in firebase.apiKey and firebase.projectId', 'API_KEY');
    /* 3 Firebase project and key */
    try {
      const { r, j, msg } = await ckFetch(`https://identitytoolkit.googleapis.com/v1/projects?key=${f.apiKey}`);
      if (!r.ok) add('bad', 'Firebase project and API key', `HTTP ${r.status} ${msg}`, msg || 'API_KEY');
      else {
        const num = String(j.projectId || ''), cnum = String(g.webClientId || '').split('-')[0];
        add('ok', 'Firebase project and API key', `project number ${num || '?'}, ${(j.authorizedDomains || []).length} authorised domains`);
        if (num && cnum && num !== cnum) add('warn', 'Web client ID belongs to another project', `client project ${cnum}, Firebase project ${num}`, 'INVALID_IDP_RESPONSE');
        if (!isNative() && j.authorizedDomains && !j.authorizedDomains.includes(location.hostname)) add('warn', 'This website is not an authorised domain', `${location.hostname} — add it in Firebase → Authentication → Settings → Authorized domains`);
      }
    } catch (e) { add('bad', 'Firebase project and API key', String(e.message || e), 'NETWORK'); }
    /* 4 Google turned on in Firebase */
    try {
      const { r, msg } = await ckFetch(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${f.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ providerId: 'google.com', continueUri: 'http://localhost' }) });
      add(r.ok ? 'ok' : 'bad', 'Google sign-in turned on in Firebase', r.ok ? 'yes' : `HTTP ${r.status} ${msg}`, msg);
    } catch (e) { add('bad', 'Google sign-in turned on in Firebase', String(e.message || e), 'NETWORK'); }
    /* 5 Firestore database exists and rules protect it (a request with no sign-in must be refused) */
    try {
      const { r, msg } = await ckFetch(docUrl('check-' + Date.now()));
      if (r.status === 403) add('ok', 'Cloud database (Firestore)', 'exists, and the rules keep each student\'s progress private');
      else if (r.status === 404 && !/does not exist|database/i.test(msg)) add('warn', 'Cloud database (Firestore)', 'exists, but the rules let anyone read: publish firestore.rules', 'RULES_OPEN');
      else if (r.ok) add('warn', 'Cloud database (Firestore)', 'anyone can read it: publish firestore.rules', 'RULES_OPEN');
      else add('bad', 'Cloud database (Firestore)', `HTTP ${r.status} ${msg}`, msg || 'database does not exist');
    } catch (e) { add('bad', 'Cloud database (Firestore)', String(e.message || e), 'NETWORK'); }
    /* 6 the student's own account and cloud save */
    const a = acct();
    if (!a) add('info', 'Account on this phone', 'not signed in: sign in on the You page, then run the check again to test saving');
    else {
      add('info', 'Account on this phone', `${a.p} ${a.email || a.name}, uid ${short(a.uid)}`);
      try {
        const s = await token(); const c0 = cleanProg(await pull(s));
        add('ok', 'Read your saved progress', c0 ? `${Object.keys(c0.sec || {}).length} lessons in the cloud` : 'nothing saved yet');
        await push(s); add('ok', 'Save progress to your account', `${Object.keys(st.sec || {}).length} lessons on this phone, saved`);
        setSync({ at: Date.now(), ok: true, err: '', n: Object.keys(st.sec || {}).length });
      } catch (e) { add('bad', 'Read and save your progress', String(e.message || e), String(e.message || e)); }
    }
    const i = syncInfo(); if (i.err) add('warn', 'Last automatic save', `${i.err} (${i.tried ? new Date(i.tried).toLocaleString() : ''})`, i.err);
    CKR.log.push('done');
  };

  $('#ckg').onclick = async () => {
    head(); const L = (step, d) => add('run', 'Google: ' + step, d);
    if (!googleOn()) return add('bad', 'Google sign-in is hidden', 'needs firebase settings and google.webClientId (and the plugin in the phone app)', 'API_KEY');
    if (!isNative()) return add('info', 'On the website', 'use the Google button on the You page; this test is for the Android and iPhone apps');
    let id;
    try { id = await nativeGoogle(L); } catch (e) { const m = String(e && (e.message || e.code) || e) + (e && e.code ? ' code ' + e.code : ''); return add('bad', 'Google account sheet', m, m); }
    const p = jwtOf(id);
    add(p.aud === QA().google.webClientId ? 'ok' : 'warn', 'Google gave a token', `email ${p.email || '?'}, aud ${short(p.aud)}, azp ${short(p.azp)}`, p.aud === QA().google.webClientId ? '' : 'INVALID_IDP_RESPONSE');
    try { const s = await withGoogle(id); add('ok', 'Firebase accepted the Google token', `uid ${short(s.uid)}`); if (!acct()) { setAcct(s); const r = await syncNow('signin'); add(r.err ? 'bad' : 'ok', 'Signed in and synced', r.err || `${r.n} lessons in your account`, r.err); } }
    catch (e) { add('bad', 'Firebase sign-in with the Google token', String(e.message || e), String(e.message || e)); }
  };
}
