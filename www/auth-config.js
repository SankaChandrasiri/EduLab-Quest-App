/* Sign-in settings for EduLab Quest. Public IDs, not secrets: they can go in the repository.
   Leave them empty and the game works on this device only, with no sign-in shown. See docs/sign-in-setup.md. */
window.QUEST_AUTH = {
  firebase: {
    apiKey: '',      // Firebase: Project settings > General > Web API key (needed for any sign-in)
    projectId: ''    // Firebase project ID
  },
  google: {
    webClientId: '', // Firebase: Authentication > Sign-in method > Google > Web SDK configuration > Web client ID
    iOSClientId: ''  // Google Cloud: OAuth client ID of type iOS, bundle ID lk.olapp.quest (iPhone only)
  }
};
