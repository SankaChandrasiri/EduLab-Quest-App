/* EduLab Quest: the one settings file for the web app, the Android app and the iPhone app.
   Everything here is a public ID, not a secret, so it can go in the repository.
   Fill it in once (see docs/DEPLOY.md) and all three apps share the same lessons and the same accounts:
   - content.url: the web address of the deployed web app. The phone apps check it for new lessons,
     so lessons can be updated for everyone without a new store release. Empty = use the lessons inside the app.
   - firebase / google: sign-in and progress saved to one central Firebase project. Empty = no sign-in,
     progress stays on the device. */
window.QUEST_CONFIG = {
  content: {
    url: ''          // e.g. 'https://edulab-quest.web.app/' (Firebase Hosting) or 'https://<you>.github.io/EduLab-Quest-App/'
  },
  firebase: {
    apiKey: '',      // Firebase: Project settings > General > Web API key
    projectId: ''    // Firebase project ID
  },
  google: {
    webClientId: '', // Firebase: Authentication > Sign-in method > Google > Web SDK configuration > Web client ID
    iOSClientId: ''  // Google Cloud: OAuth client ID of type iOS, bundle ID lk.olapp.quest
  }
};
window.QUEST_AUTH = window.QUEST_CONFIG; // older name, kept so nothing breaks
