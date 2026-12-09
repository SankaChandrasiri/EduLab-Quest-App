# Deploying EduLab Quest: web, Android and iPhone

This guide takes you from the GitHub repository to a live web app, a Google Play app and an App Store app, all sharing **one central setup**:

```
                 one Firebase project
        ┌─────────────────────────────────────┐
        │ Hosting   web app + lessons (data/) │◄── content.url: phones download new lessons from here
        │ Auth      Google and email accounts │
        │ Firestore quest/{uid} = progress    │◄── same account, same progress on every device
        └─────────────────────────────────────┘
            ▲               ▲               ▲
         Web app       Android app      iPhone app
```

All three apps read the same settings file, `www/app-config.js`. Fill it in once (Part A), and every build after that is linked to the same lessons and the same accounts.

Times are rough. Costs and store rules were checked on 9 December 2026; check them again if much time has passed.

---

## Part A. The central setup (once, about 30 minutes)

You need a Google account and a computer with **Node.js 24** (nodejs.org, the LTS version).

1. **Create the Firebase project.** Go to https://console.firebase.google.com → **Add project** → name it `edulab-quest` → you can turn Google Analytics off (the app does not use it) → **Create**.
2. **Register the web app.** In the project, click the **</>** (Web) icon → nickname `EduLab Quest web` → tick **Also set up Firebase Hosting** → **Register**. Firebase shows a `firebaseConfig`. Copy two values from it: `apiKey` and `projectId`.
3. **Turn on sign-in.** **Build → Authentication → Get started → Sign-in method**:
   - **Email/Password** → Enable → Save.
   - **Google** → Enable → choose a support email → Save. Open Google again and copy the **Web client ID** (under *Web SDK configuration*).
4. **Create the database.** **Build → Firestore Database → Create database** → location `asia-south1 (Mumbai)`, the closest to Sri Lanka → **Start in production mode** → Create.
5. **Fill in `www/app-config.js`:**
   ```js
   window.QUEST_CONFIG = {
     content:  { url: 'https://edulab-quest.web.app/' },   // your Hosting address, shown after Part B step 3
     firebase: { apiKey: 'AIza…', projectId: 'edulab-quest' },
     google:   { webClientId: '…apps.googleusercontent.com', iOSClientId: '' }  // iOSClientId: Part D step 4
   };
   ```
   These are public IDs, not passwords. They are safe in the repository. Firestore rules (in `firestore.rules`) make sure each student can read only their own progress.
6. **Add your support email** in `www/privacy.html`: replace every `CONTACT_EMAIL`.
7. Commit and push. GitHub builds and tests all three apps (Actions → *Build and test apps*).

---

## Part B. Web app (15 minutes)

### Option 1, recommended: Firebase Hosting (the central host)
1. Get the code on your computer: `git clone https://github.com/SankaChandrasiri/EduLab-Quest-App.git` then `cd EduLab-Quest-App`.
2. Install the Firebase tool and sign in: `npm install -g firebase-tools` then `firebase login`.
3. Link the folder to your project: `firebase use --add` → pick `edulab-quest` → alias `default`.
4. Publish the web app and the database rules: `firebase deploy`.
5. Open the address it prints (for example `https://edulab-quest.web.app`). Put that address in `content.url` (Part A step 5), then run `firebase deploy` again.
6. In Firebase → **Authentication → Settings → Authorised domains**, check that your `.web.app` address is listed (it is added for you), so Google sign-in works on the web.

Students can install it like an app: in Chrome, **⋮ → Add to Home screen**; on iPhone Safari, **Share → Add to Home Screen**. It works offline after the first visit.

### Option 2: GitHub Pages
The workflow already publishes the web app to Pages. In GitHub: **Settings → Pages → Source: GitHub Actions**. A private repository needs a paid GitHub plan for Pages, and the Actions storage quota must have room. Pages hosts files only: sign-in still uses the Firebase project from Part A.

### Option 3: any web host
Download `EduLab-Quest-web.zip` from **Releases → web-app**, unzip it and upload the files. The site must use HTTPS.

---

## Part C. Android: Google Play (1 to 3 weeks the first time)

### C1. One-time account setup
1. Go to https://play.google.com/console → create a developer account. The fee is **US$25 once**. Choose **Personal** (or **Organisation** if SLSI or a company will publish; that needs a D-U-N-S number). Complete identity verification.
2. **New personal accounts** must run a **closed test with at least 12 testers for 14 days in a row** before they can publish to everyone. Plan for this: ask classmates, teachers or family with Android phones.

### C2. Get the upload file (.aab)
You have an **upload key**: `EduLab-Quest-upload-key.jks` and `Upload key details.txt` (passwords and fingerprints). Keep both private and backed up in two places. Never put them in the repository.

The signed bundle `EduLab-Quest-1.5-release.aab` is ready to upload. For later versions, choose one way:

- **Automatic (recommended).** Add four repository secrets in GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
  | Name | Value |
  |---|---|
  | `ANDROID_KEYSTORE_BASE64` | the key file as base64: on Mac/Linux `base64 -i EduLab-Quest-upload-key.jks`; on Windows PowerShell `[Convert]::ToBase64String([IO.File]::ReadAllBytes("EduLab-Quest-upload-key.jks"))` |
  | `ANDROID_KEYSTORE_PASSWORD` | the store password |
  | `ANDROID_KEY_ALIAS` | `upload` |
  | `ANDROID_KEY_PASSWORD` | the key password |

  Each push then puts a signed `EduLab-Quest-release-signed.aab` on **Releases → play-upload**.
- **On your computer.** Download `EduLab-Quest-release-unsigned.aab` from **Releases → play-upload** and sign it (Java is needed):
  ```
  jarsigner -keystore EduLab-Quest-upload-key.jks -signedjar EduLab-Quest-release.aab EduLab-Quest-release-unsigned.aab upload
  ```
- **In Android Studio.** Copy `android/keystore.properties.example` to `android/keystore.properties`, fill it in, then run `npm ci && npx cap sync android` and **Build → Generate Signed App Bundle**.

Before each new upload, raise `versionCode` (and `versionName`) in `android/app/build.gradle`. Play refuses a versionCode it has seen before.

### C3. Create the app in Play Console
1. **Create app** → name `EduLab Quest` → default language English (United Kingdom) → **App** → **Free** → accept the declarations.
2. **Store presence → Main store listing**: copy the text from `store/play/listing.md`; upload `store/play/icon-512.png`, `store/play/en/feature-graphic.png` and `store/play/en/phone-1.png` … `phone-5.png`. Under **Manage translations**, add Sinhala (si-LK) and Tamil (ta-IN) with the `si` and `ta` folders.
3. **Policy → App content**: answer each form with `store/play/play-console-answers.md` (privacy policy address, ads: none, content rating, target audience 13–17, data safety, account deletion link).
4. **Testing → Closed testing → Create track** → add your testers' Gmail addresses → **Create release** → upload the `.aab` → paste the release notes → **Review → Start rollout**. Send testers the opt-in link. Wait 14 days with 12 or more testers opted in.
5. **Production → Apply for production access**, answer the questions about the test, then create a production release with the same bundle. First reviews usually take a few days.

### C4. Google sign-in on Android
1. In Play Console → **Test and release → App integrity → App signing**, copy the **SHA-1** of the *App signing key* (Google re-signs your app with it).
2. In Firebase → **Project settings → Your apps → Add app → Android** → package `lk.olapp.quest` → add that SHA-1 and the upload key SHA-1 from `Upload key details.txt` → Register. You do not need to add `google-services.json`; the app signs in through the Web client ID.

---

## Part D. iPhone: App Store (1 to 2 weeks the first time)

### D1. What you need
- An **Apple Developer Program** membership: **US$99 a year** (developer.apple.com/programs). Enrol as an individual or as an organisation (D-U-N-S number).
- A **Mac with Xcode 27 or later** (Capacitor 9 needs it). No Mac? Rent a cloud Mac (for example MacinCloud), or use a CI service that can sign and upload (Codemagic, Bitrise, or GitHub Actions with your certificates stored as secrets).

### D2. Build and upload
1. On the Mac: `git clone …`, `cd EduLab-Quest-App`, `npm ci`, `npx cap sync ios`, `python3 tools/ios-google.py`, `npx cap open ios`.
2. In Xcode, select the **App** target → **Signing & Capabilities** → tick *Automatically manage signing* → choose your **Team**. The bundle ID is `lk.olapp.quest`.
3. In https://appstoreconnect.apple.com → **Apps → + → New App** → iOS, name `EduLab Quest`, primary language English (UK), bundle ID `lk.olapp.quest`, SKU `edulab-quest`.
4. **Google sign-in on iPhone (optional).** In Google Cloud Console (the same project as Firebase) → **APIs & Services → Credentials → Create credentials → OAuth client ID → iOS** → bundle ID `lk.olapp.quest`. Put the client ID in `google.iOSClientId` and run `python3 tools/ios-google.py`.
   *Apple's rule (guideline 4.8):* an app that offers Google sign-in must also offer an equally private option, usually **Sign in with Apple**. Until that is added, leave `iOSClientId` empty: the iPhone app then offers email sign-in only, which is allowed.
5. In Xcode: choose **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App → App Store Connect → Upload**.
6. In App Store Connect → **TestFlight**: install the build on your own iPhone with the TestFlight app and play through it. Add up to 100 internal testers if you like.

### D3. Store page and review
1. **App Information**: category *Education*; age rating questionnaire (all *None* → 4+); privacy policy URL `<web address>/privacy.html`.
2. **App Privacy**: Data used to track you: none. Data linked to you (only with an account): *Contact Info → Email address* and *Name*, *Identifiers → User ID*, *Usage Data → Product interaction* (progress), all for **App Functionality**.
3. **Prepare for Submission**: screenshots for a 6.9-inch iPhone (1320 × 2868) and, if you keep iPad support, a 13-inch iPad. Make them in the iOS Simulator (**File → Save Screen**) or adapt `tools/play-assets.py`. Paste the description and keywords from `store/play/listing.md`.
4. **App Review information**: say sign-in is optional and all content works without it. If you turned sign-in on, give a demo email account and password.
5. **Add for Review → Submit**. Reviews usually take one to three days.

---

## Part E. Keeping everything linked

| You change | Do this | Who gets it |
|---|---|---|
| Lessons or questions in `www/data/` | `python3 tools/data-version.py`, commit, `firebase deploy` | Web at once. Android and iPhone download them in the background and use them from the next start, with no store update |
| Game code, design, new features | Raise the version numbers, commit, `firebase deploy`, then new store releases | Web at once; phones after the store update |
| Nothing | Students sign in on any device | Progress merges across phone, tablet and web; nothing is lost |

The version numbers live in `package.json`, `android/app/build.gradle` (`versionCode`, `versionName`) and the iOS project (`MARKETING_VERSION`, `CURRENT_PROJECT_VERSION`).

## Checks before each release
1. GitHub → **Actions → Build and test apps** is green: every quest in the browser, the release APK on an Android emulator, and the app on an iPhone simulator.
2. Look at the screenshots in **Releases → test-results**.
3. Install the test APK from **Releases → test-apk** on a real, low-cost Android phone and play a few quests offline.
