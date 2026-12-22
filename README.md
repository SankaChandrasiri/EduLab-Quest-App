# EduLab Quest
GCE O/L Maths and Science learning games for Grades 10 and 11, in English, Sinhala and Tamil. Web, Android and iOS (Capacitor 8). App id `lk.olapp.quest`.

## Try it on a computer
`npm run serve`, then open http://localhost:8000

## Android
Needs Node 24+, Android Studio 2026.1.4+ and JDK 21.
1. `npm install`
2. `npm run android` (Android Studio opens)
3. Press Run, or Build > Generate Signed App Bundle for the Play Store.

No computer set up? GitHub builds everything (same setup as Money Book):
- **Actions > Build Android app**: `EduLab-Quest-<build>.apk` (install to test) and `.aab` (Google Play), signed with the upload key once the 4 secrets are added. Also on Releases > Android app (newest build).
- **Actions > Build iPhone app > Run workflow**: signs with your App Store Connect API key and sends the app to TestFlight (4 Apple secrets). No Mac needed.
- **Actions > Test apps**: every quest in a browser, the release APK on an Android emulator, the app on an iPhone simulator. Screenshots: Releases > test-results. Web app zip: Releases > web-app.

The web app is also published to GitHub Pages when Settings > Pages > Source is set to "GitHub Actions".

## iOS
Needs a Mac with Xcode 26.6 or newer and, for the App Store, an Apple Developer account.
1. `npm install`
2. `npm run ios`
3. Choose your team under Signing, then press Run.

## Files
- `www/core.js` marks, language, saved progress; `www/games.js` + `www/engines.js` + `www/quests-a.js` + `www/quests-b.js` the over 2,200 quests (1,024 for Maths, 1,234 for Science); `www/avatar.js` the 3D avatar; `www/three-scenes.js` 3D; `www/app.js` screens
- `www/data/` lessons and questions made from EduLab OL by `tools/extract.py` (serve that repository on port 8765 first)
- After changing `www/`, run `npx cap sync`. Change the cache name in `www/sw.js` for each web release.

## Marks
2 for the first try, 1 after one hint or retry, 0 after that. A lesson becomes a "topic to develop" when it has at least 4 marks' worth of answers and is under 70%. Marks stay on the device.

## Automatic tests
`www/selftest.js` plays the game by itself: it opens every main screen and theme in English, Sinhala and Tamil, plays quests of every game type, checks each answer gets full marks with a step-by-step explanation, and checks nothing is wider than the screen. Open `http://localhost:8000/?selftest=sample` (a sample) or `?selftest=all` (every quest) and watch the console for `SELFTEST` lines. It never runs for students.
- Browser: `python3 tools/ci/web-test.py www test-results all`
- Android emulator and iPhone simulator: `tools/ci/test-build.sh` makes a test build that starts the self-test on launch; `tools/ci/android-test.sh` and `tools/ci/ios-test.sh` read the results from the device log.

## Deploying
Step-by-step guide for the web app, Google Play and the App Store, all linked to one Firebase project: `docs/DEPLOY.md`. Google Play listing, graphics and form answers: `store/play/`. One settings file for every platform: `www/app-config.js`.

## Version 1.8.0
- **Shared 3D stage** (`www/three-scenes.js`): soft shadows on phones that can afford them, rounded box edges, smooth shading, a gentle opening zoom, drag inertia, tweens where a new move takes over from the old one, arcs (`S.hop`), overshoot (`S.pop`), one instanced confetti pool, and quality that adapts all the time (shadows first, then resolution). `?tier=0|1|2` forces a quality level for testing.
- **Scenery** (`www/scenery.js`): beach, hills, drifting clouds, palms and a sea bed, each merged into a few draw calls.
- **Avatars** (`www/avatar.js`): 9 kinds (person, robot, space rover, owl, blue magpie, leopard, sea turtle, langur, palm squirrel), 10 hair styles, 7 outfits, 8 extras, hearing aids, white cane, running blade and wheelchair, and 16 ready-made characters. Spring-driven motion: breathing, blinking, glances, walking, running, pushing, pulling, swimming, four celebrations and a curious (never sad) reaction to a wrong answer. Reduced motion keeps the body still.
- Saved avatars from older versions still load.

## Version 1.7.3
- The strength map has a Maths | Science switch: Maths shows its 5 areas, Science its 3 (Biology, Physics, Chemistry). Tap an area for its topics; tips to improve are per subject. Long Sinhala and Tamil names on lower spokes are centred instead of split.

## Version 1.7.2
- Removed "Move progress to another device" (the copy-and-paste progress code). Signing in with Google or email now carries progress to a new phone.

## Version 1.7.1 (security and safety)
Based on `docs/research/Learning game UX and app security.md`:
- Security: content security policy in the app and website, security headers in `firebase.json`, Google display names escaped, cloud progress checked before it is merged, stricter Firestore rules (owner-only get, no listing, exact fields and types, no future timestamps), Android backup and phone-to-phone transfer of app data turned off.
- Sign-in session: the short-lived ID token stays in memory; the refresh token goes to the Android Keystore / iOS Keychain through `@capgo/capacitor-secure-storage` when the app is built with it. Google sign-in lists supervised (Family Link) accounts. Google stays hidden on iPhone until Sign in with Apple is added (`appleSignIn` in app-config.js), as App Store guideline 4.8 requires.
- Consent: before signing in, a student chooses "16 or older" or "under 16, and my parent or guardian agrees" (Sri Lanka PDPA No. 9 of 2022, in force 1 Jan 2027). Kept with the progress; the privacy page explains it.
- Shared phones: on signing out, a student can remove their progress from the phone; it stays in the account.
- Weekly report on Progress: this week against the student's own last week, and a "Share as picture" image with strength by area and next steps (no name, made on the phone).
- Capacitor 9.2.0.

## Version 1.7
- Google sign-in on Android fixed: the app no longer passes a scopes list to the Google plugin (the plugin rejects any scopes on a stock MainActivity, which made "Continue with Google" fail).
- Progress follows the student: it is saved to the account a few seconds after each change, and pulled, merged and shown when the app opens or the student signs in on a new phone ("Welcome back! N lessons of progress came back"). The You page shows when progress was last saved, or why it could not be.
- Sign-in check (You → Sign-in check, `www/authcheck.js`): tests the settings, the Firebase key, Google turned on, the Firestore database and rules, the Google account sheet, the token and a real save, and says how to fix each failed step. "Copy report" copies the log.
- Version codes from GitHub builds are now 200 + run number (1.7.N); the locally built 1.7.0 bundle is version code 120.
- New logo: a very simple hand-drawn "Q" (an orbit ring with a peach dot) on baby blue, drawn with rough.js (Android, iOS, web, splash and Play files). Themed Android icons use `www/icons/icon-mono.svg`.
- The app's default colour theme ("Baby blue") now uses the logo colours: baby blue, peach and blue.
- Logo animation (`www/intro.js`): the ring is sketched, the dot orbits into place and "EduLab Quest" is written in Caveat (OFL). Plays on the welcome screen, after signing in, and when a signed-in student opens the app; tap to skip; still image with reduced motion.
- Progress has a strength map: a spider graph of every main area of Maths and Science. Tap an area to see a spider graph of its topics. Each graph shows marks, lessons tried and the 70% "strong" line, lists the topics to improve next with a Go button, and has a table view. All worked out on the phone (`www/spider.js`).

## Version 1.6 (11 Dec 2026)
- 3D: the same science models as the EduLab OL app (heart, eye, flower, digestive system, neuron, lungs, kidneys, nephron, and more), copied by `tools/sync-ol-models.py` so both apps stay the same. Three new explorers: lungs, kidneys and nephron.
- More realistic 3D everywhere: studio reflections made in code (no download), physical materials (moist tissue with a fine grain, glass beakers, glossy atoms), soft contact shadows, and quality tiers so low-cost phones stay smooth.
- New, simpler icon: an amber flask with a plus sign cut out, on royal blue. Clear at small sizes, in grayscale and as an Android themed icon.
- Smooth screens: screens slide in while already live (no frozen screenshots). Drag sideways to move between Lagoon, Quests, Progress and You; drag from the left edge to go back from a deeper screen. A short fade only when the phone asks for reduced motion.
- Research behind these changes: research_notes and the report "Realistic 3D icon and swipe motion".

## Version 1.5 (9 Dec 2026)
- New app icon: an atom with π at its centre, for science and maths.
- Colourful Progress page: a ring for each area, lessons by level, a 12-week practice calendar, and section shortcuts. Area colours come from a palette checked for colour blindness, in light and dark themes.
- Smooth slide-and-fade between screens (View Transitions; off when the phone asks for reduced motion).
- Central data: one settings file (`www/app-config.js`); lessons can be updated from the web app without a store release (`tools/data-version.py`); one Firebase project for hosting, accounts and progress (`firebase.json`).
- Delete my account, in the app (required by Google Play and the App Store).
- Updated to Capacitor 9.1 (Node 24, Xcode 27, iOS 16+, Android 8.0+ with SDK 37, Gradle 9.8, Android Gradle Plugin 9.4); release builds are minified and tested on the emulator.
- Google Play files: signed release bundle, store graphics and listing in English, Sinhala and Tamil, privacy policy (`www/privacy.html`).

## Version 1.4 (9 Dec 2026)
- Colour themes: Ocean, Sunset, Violet, Rose and Night (dark), chosen on the You page. No green theme.
- New sailboat app icon on royal blue.
- Google sign-in on iPhone: `tools/ios-google.py` adds the URL scheme.
- GitHub builds the web app, Android app and iPhone simulator app, and tests all three.

## Version 1.3 (9 Dec 2026)
- Every answer is explained step by step (Given, Rule, Put the numbers in, Work it out, Answer; for science: Key fact, From the lesson, Why).
- New Progress page: marks week by week for Maths and Science, marks by area and topic, a square for every lesson, and suggestions worked out on the phone (no online AI).
- Sign in with Google (Gmail) or email and password, with progress kept in step across devices. Off until `www/app-config.js` is filled in: see `docs/sign-in-setup.md`.
- Design review results in `design-baseline.json`.
