# EduLab Quest
GCE O/L Maths and Science learning games for Grades 10 and 11, in English, Sinhala and Tamil. Web, Android and iOS (Capacitor 8). App id `lk.olapp.quest`.

## Try it on a computer
`npm run serve`, then open http://localhost:8000

## Android
Needs Node 22+, Android Studio and JDK 21.
1. `npm install`
2. `npm run android` (Android Studio opens)
3. Press Run, or Build > Generate Signed App Bundle for the Play Store.

No computer set up? Put this folder in a new GitHub repository. Each push to `main` builds a test APK: Releases > EduLab Quest test app.

## iOS
Needs a Mac with Xcode 26 and, for the App Store, an Apple Developer account.
1. `npm install`
2. `npm run ios`
3. Choose your team under Signing, then press Run.

## Files
- `www/core.js` marks, language, saved progress; `www/games.js` + `www/engines.js` + `www/quests-a.js` + `www/quests-b.js` the over 2,200 quests (1,024 for Maths, 1,234 for Science); `www/avatar.js` the 3D avatar; `www/three-scenes.js` 3D; `www/app.js` screens
- `www/data/` lessons and questions made from EduLab OL by `tools/extract.py` (serve that repository on port 8765 first)
- After changing `www/`, run `npx cap sync`. Change the cache name in `www/sw.js` for each web release.

## Marks
2 for the first try, 1 after one hint or retry, 0 after that. A lesson becomes a "topic to develop" when it has at least 4 marks' worth of answers and is under 70%. Marks stay on the device.

## Version 1.3 (9 Dec 2026)
- Every answer is explained step by step (Given, Rule, Put the numbers in, Work it out, Answer; for science: Key fact, From the lesson, Why).
- New Progress page: marks week by week for Maths and Science, marks by area and topic, a square for every lesson, and suggestions worked out on the phone (no online AI).
- Sign in with Google (Gmail) or email and password, with progress kept in step across devices. Off until `www/auth-config.js` is filled in: see `docs/sign-in-setup.md`.
- Design review results in `design-baseline.json`.
