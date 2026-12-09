# Sign-in and sync: setting it up

EduLab Quest works without accounts. Sign-in stays hidden until you fill in `www/auth-config.js`.
The values there are public IDs, not passwords, so they can go in the repository.

When it is on, students can:
- **Sign in with email and password** (any email, including Gmail), with "Forgot password?";
- **Continue with Google** (their Gmail account) on the website, Android and iPhone;
- see the same progress on every phone or computer they sign in on. Work done on two devices is merged, so nothing is lost.

Only the progress is saved: marks per lesson, the practice log, best scores, mistakes and the avatar. No name, school or contacts.

## 1. Email sign-in (about 10 minutes)

1. Open <https://console.firebase.google.com> and choose **Create a project**, for example *EduLab Quest*. Google Analytics is not needed. The free Spark plan is enough.
2. **Build → Authentication → Get started → Sign-in method → Email/Password**: turn it on and **Save**.
3. **Build → Firestore Database → Create database**: production mode, location `asia-south1` (Mumbai). Open **Rules**, paste the contents of `firestore.rules` from this repository and **Publish**.
4. **Project settings (gear) → General**: copy the **Web API key** and the **Project ID** into `www/auth-config.js`:
   ```js
   firebase: { apiKey: 'AIza…', projectId: 'edulab-quest' },
   ```
5. If you publish the website: **Authentication → Settings → Authorized domains**, add your site's domain (for example `sankachandrasiri.github.io`).

## 2. Google (Gmail) sign-in

1. **Authentication → Sign-in method → Add new provider → Google**: turn it on, choose a support email, **Save**. Open Google again and copy the **Web client ID** (Web SDK configuration) into `google.webClientId`.
2. **Android**: Google checks the app's signing key.
   - In **Project settings → Your apps → Add app → Android**, package name `lk.olapp.quest`.
   - Add the **SHA-1** fingerprints of every key that signs the app: the test key used by GitHub Actions, your upload key, and, after you publish on Google Play, the **App signing key** shown in Play Console → Test and release → App integrity. (A missing SHA-1 gives the error "code 10" or "code 8".)
3. **iPhone**: in <https://console.cloud.google.com> → APIs & Services → Credentials, create an **OAuth client ID** of type **iOS** with bundle ID `lk.olapp.quest`. Put it in `google.iOSClientId`. Then run `python3 tools/ios-google.py` (the GitHub build runs it too): it adds the **reversed** iOS client ID (`com.googleusercontent.apps.…`) as a URL scheme in `ios/App/App/Info.plist`, so Google can hand the sign-in back to the app. Apple asks apps that offer Google sign-in to also offer Sign in with Apple before App Store review; email sign-in still works on iPhone without it.
4. Commit and push. The next build shows **Continue with Google**.

## How syncing works

- On sign-in, the progress on this device and the progress in the account are merged: for each lesson the record with more answers is kept, and every practice entry, best score and mistake from both is kept.
- After each round the progress is uploaded a few seconds later, and when the app comes back to the front it brings in work done elsewhere.
- Offline play keeps working; it is uploaded when the phone is back online.
- **Sign out** leaves the progress on the phone. To delete the online copy, delete the user in Firebase → Authentication (and its document in Firestore → `quest`).
