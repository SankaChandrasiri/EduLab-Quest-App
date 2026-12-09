# Answers for the Play Console forms

These match how EduLab Quest 1.5 works. Check them again if you add features (ads, analytics, purchases, new sign-in providers).

## App content > Privacy policy
`<your web app address>/privacy.html` (the file is `www/privacy.html`). Before publishing, replace `CONTACT_EMAIL` in it with your support email.

## App content > App access
"All functionality is available without special access." Sign-in is optional; every lesson works without it.

## App content > Ads
No, the app does not contain ads.

## App content > Content rating (IARC questionnaire)
Category: Reference, News, or Educational. Answer No to violence, fear, sexuality, language, controlled substances, gambling and crude humour. Users can interact or exchange content: No. Shares location: No. Digital purchases: No. Expected rating: Everyone / PEGI 3 / IARC 3+.

## App content > Target audience and content
Target age groups: 13–15 and 16–17 (GCE O/L students). Do not tick "Under 13". Appeal to children: say the app is for teenagers. Because no under-13 group is ticked, the Families policy does not apply, but keep the app ad-free and data-light as it is now.

## App content > Data safety
Does your app collect or share user data? **Yes** (only when the student chooses to sign in).
- Is all collected data encrypted in transit? **Yes**
- Can users ask for their data to be deleted? **Yes** (in-app: You > Your account > Delete my account)
- Data shared with third parties: **None** (Google Firebase is a service provider acting for you, not sharing)

| Data type | Collected | Optional? | Purpose |
|---|---|---|---|
| Personal info > Email address | Yes | Optional | Account management |
| Personal info > Name | Yes (from Google sign-in) | Optional | Account management |
| Personal info > User IDs | Yes | Optional | Account management |
| App activity > Other user-generated content (marks and progress) | Yes | Optional | App functionality |

Not collected: location, contacts, photos, audio, files, calendar, messages, health, financial info, web history, device IDs, crash logs, diagnostics.

## App content > Account deletion
Web link for deleting an account: `<your web app address>/privacy.html#en` (it explains the in-app button and the email route).

## App content > Government apps, Financial features, Health
Not a government app. No financial features. No health features.

## Store settings
App category: Education. Tags: Education, Science, Maths. Contact email: your support email. Website: your web app address.

## Release
Production (or start with Internal testing) > Create new release > upload `EduLab-Quest-1.5-release.aab` > paste the release notes from `listing.md` > Review release > Start rollout.
