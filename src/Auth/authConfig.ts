export const msalConfig = {
  auth: {
    clientId: "9a38ab69-6e86-4597-95b8-c0769bd96db5",
    authority:
      "https://login.microsoftonline.com/d901ea38-c87b-4364-9a0e-b07820efafe8",
    redirectUri: window.location.origin, // Will handle redirect after login
    postLogoutRedirectUri: window.location.origin,
    navigateToLoginRequestUrl: false,
  },
  cache: {
    // cacheLocation: "sessionStorage", // This is the problem
    cacheLocation: "localStorage", // This is the solution
    storeAuthStateInCookie: false, // You may not need this with localStorage unless supporting IE11
    secureCookies: true,
  },
  system: {
    allowRedirectInIframe: false, // Set to false for security (Teams uses popup)
    windowHashTimeout: 60000,
    iframeHashTimeout: 6000,
    loadFrameTimeout: 0,
    asyncPopups: false,
    loggerOptions: {
      logLevel: 3, // Verbose logging
      loggerCallback: (level: any, message: string, containsPii: boolean) => {
        if (containsPii) {
          return;
        }
        switch (level) {
          case 0: // Error
            console.error("[MSAL]", message);
            return;
          case 1: // Warning
            console.warn("[MSAL]", message);
            return;
          case 2: // Info
            console.info("[MSAL]", message);
            return;
          case 3: // Verbose
            console.debug("[MSAL]", message);
            return;
        }
      },
      piiLoggingEnabled: false,
    },
  },
};

export const loginRequest = {
  scopes: [
    "User.Read",
    "Calendars.ReadWrite.Shared",
    "Mail.Send",
    "openid",
    "profile",
    "email",
    "OnlineMeetings.ReadWrite",
    "OnlineMeetingRecording.Read.All",
    "CallRecordings.Read.All",
    "Calendars.Read",
  ],
  prompt: "select_account", // Always show account picker
  redirectUri: window.location.origin,
};

// These are the scopes that will be requested via OBO flow for Teams
export const teamsOBOScopes = [
  "https://graph.microsoft.com/User.Read",
  "https://graph.microsoft.com/Calendars.ReadWrite.Shared",
  "https://graph.microsoft.com/Mail.Send",
  "https://graph.microsoft.com/OnlineMeetings.ReadWrite",
  "https://graph.microsoft.com/OnlineMeetingRecording.Read.All",
  "https://graph.microsoft.com/CallRecordings.Read.All",
  "https://graph.microsoft.com/Calendars.Read",
];
