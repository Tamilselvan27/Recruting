import React, { createContext, useState, useEffect, useContext } from "react";
import * as microsoftTeams from "@microsoft/teams-js";
import initial_permission from "../Management/Utils/Permissions.json";
import {
  AccountInfo,
  PublicClientApplication,
  InteractionRequiredAuthError,
} from "@azure/msal-browser";
import { msalConfig, loginRequest } from "./authConfig";
import { FluentProvider, teamsLightTheme } from "@fluentui/react-components";
import {
  fetchProfilePicture,
  fetchUsersByID,
  fetchUserPermissions,
  fetchUserGroupsByUserID,
  fetchRecruitCalendar,
} from "../Services/GraphAPI";

// Types
interface GroupDetail {
  groupId: string;
  groupName: string;
  userId: string;
}

interface CurrentUser {
  userID: string | undefined;
  displayName?: string | undefined;
  email?: string | undefined;
  image?: string;
  permissions: any;
  groups?: any;
  group: GroupDetail | null;
  calendarId?: string | null;
}

export interface AuthContextType {
  currentUser: CurrentUser;
  accessToken: string | null;
  refreshToken: () => Promise<string | null>;
  login: () => Promise<void>;
  logout: () => void;
  isInitialized: boolean;
  isTeamsContext: boolean;
  isLoading: boolean;
  isUserDataLoading: boolean;
  error: string | null;
  refreshGroup: () => Promise<void>;
  refreshCalendar: () => Promise<void>;
  isGroupLoading: boolean;
  isRefreshingToken: boolean;
}

// Default values
const defaultCurrentUser: CurrentUser = {
  userID: undefined,
  displayName: undefined,
  email: undefined,
  image: undefined,
  permissions: initial_permission,
  group: null,
  calendarId: null,
};

// Create context with default values
const AuthContext = createContext<AuthContextType>({
  accessToken: null,
  refreshToken: async () => null,
  currentUser: defaultCurrentUser,
  login: async () => {},
  logout: () => {},
  isInitialized: false,
  isTeamsContext: false,
  isLoading: true,
  isUserDataLoading: false,
  error: null,
  refreshGroup: async () => {},
  refreshCalendar: async () => {},
  isGroupLoading: false,
  isRefreshingToken: false,
});

// Hook for consuming the context
export const useAuth = () => useContext(AuthContext);

// Cookie utility functions
const cookieUtils = {
  setCookie: (name: string, value: string, days = 7): void => {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value};${expires};path=/;SameSite=Lax;Secure`;
  },

  getCookie: (name: string): string | null => {
    const nameEQ = `${name}=`;
    const ca = document.cookie.split(";");
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i].trim();
      if (c.indexOf(nameEQ) === 0) {
        return c.substring(nameEQ.length, c.length);
      }
    }
    return null;
  },

  deleteCookie: (name: string): void => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax;Secure`;
  },
};

// Helper function to validate user data
const isValidUserData = (userData: any): userData is CurrentUser => {
  return (
    userData &&
    typeof userData === "object" &&
    userData.userID &&
    typeof userData.userID === "string" &&
    userData.userID.trim() !== ""
  );
};

// Helper function to check if value is an object
const isObject = (value: any): boolean => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

/**
 * Exchange Teams SSO token for Graph API token using OBO flow
 * This should call your backend API endpoint
 */
const exchangeTokenViaOBO = async (ssoToken: string): Promise<string> => {
  try {
    // Point to your backend URL
    const backendUrl = "http://localhost:5000";

    const response = await fetch(`${backendUrl}/auth/exchange-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ssoToken: ssoToken,
        scopes: [
          "User.Read",
          "Calendars.ReadWrite.Shared",
          "Mail.Send",
          "OnlineMeetings.ReadWrite",
          "OnlineMeetingRecording.Read.All",
          "CallRecordings.Read.All",
          "Calendars.Read",
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error || `Token exchange failed: ${response.statusText}`
      );
    }

    const data = await response.json();

    if (!data.success || !data.accessToken) {
      throw new Error("No access token received from OBO exchange");
    }

    return data.accessToken;
  } catch (error) {
    console.error("Error exchanging token via OBO:", error);
    throw error;
  }
};

/**
 * Authentication Provider Component
 * Handles both Teams and regular browser authentication flows
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser>(
    defaultCurrentUser
  );
  const [isTeamsContext, setIsTeamsContext] = useState<boolean | undefined>(
    undefined
  );
  const [
    msalInstance,
    setMsalInstance,
  ] = useState<PublicClientApplication | null>(null);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUserDataLoading, setIsUserDataLoading] = useState(false);
  const [isGroupLoading, setIsGroupLoading] = useState(false);
  const [isRefreshingToken, setIsRefreshingToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLoadedFromCookies, setHasLoadedFromCookies] = useState(false);
  const [authSetupComplete, setAuthSetupComplete] = useState(false);

  // Initialize state from cookies on component mount
  useEffect(() => {
    const initializeFromCookies = () => {
      try {
        const savedToken = cookieUtils.getCookie("auth_token");
        const savedUserData = cookieUtils.getCookie("user_data");

        console.log("Loading from cookies:", {
          hasToken: !!savedToken,
          hasUserData: !!savedUserData,
        });

        if (savedToken && savedToken.trim()) {
          console.log("Found saved token in cookies");
          setAccessToken(savedToken);
        }

        if (savedUserData && savedUserData.trim()) {
          try {
            const userData = JSON.parse(savedUserData);
            console.log("Parsed user data from cookies:", userData);

            if (isValidUserData(userData)) {
              // Convert groups to group if needed
              if (userData.groups && !userData.group) {
                if (isObject(userData.groups)) {
                  const groupIds = Object.keys(userData.groups);
                  if (groupIds.length > 0) {
                    userData.group = userData.groups[groupIds[0]];
                  } else {
                    userData.group = null;
                  }
                } else if (
                  Array.isArray(userData.groups) &&
                  userData.groups.length > 0
                ) {
                  userData.group = userData.groups[0];
                } else {
                  userData.group = null;
                }
                delete userData.groups;
              }

              if (!userData.group || !isObject(userData.group)) {
                userData.group = null;
              }

              if (!userData.calendarId) {
                userData.calendarId = null;
              }

              console.log("Found valid saved user data in cookies:", userData);
              setCurrentUser(userData);
            }
          } catch (e) {
            console.warn("Failed to parse saved user data:", e);
          }
        }
      } catch (error) {
        console.error("Error loading from cookies:", error);
      } finally {
        setHasLoadedFromCookies(true);
      }
    };

    initializeFromCookies();
  }, []);

  // Initialize auth environment - detect Teams or browser
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const teamsInitPromise = microsoftTeams.app.initialize();
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(
            () => reject(new Error("Teams initialization timed out")),
            3000
          );
        });

        await Promise.race([teamsInitPromise, timeoutPromise]);
        setIsTeamsContext(true);
        console.log("Running in Teams context");
      } catch (error) {
        setIsTeamsContext(false);
        console.log("Running in browser context", error);
      }
    };

    initializeAuth();
  }, []);

  // Setup auth based on context
  useEffect(() => {
    const setupAuth = async () => {
      if (!hasLoadedFromCookies) {
        console.log("Waiting for cookies to load before setting up auth");
        return;
      }

      if (authSetupComplete) {
        console.log("Auth setup already complete, skipping");
        return;
      }

      setError(null);

      try {
        if (isTeamsContext === true) {
          console.log("Setting up Teams authentication");
          await setupTeamsAuth();
        } else if (isTeamsContext === false) {
          console.log("Setting up MSAL authentication");
          await initializeMsal();
        }
        setAuthSetupComplete(true);
      } catch (error) {
        console.error("Error during auth setup:", error);
        setError(
          `Authentication setup failed: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
        setIsLoading(false);
      }
    };

    if (isTeamsContext !== undefined && hasLoadedFromCookies) {
      setupAuth();
    }
  }, [isTeamsContext, hasLoadedFromCookies, authSetupComplete]);

  // Setup Teams authentication with OBO flow
  const setupTeamsAuth = async () => {
    const savedToken = cookieUtils.getCookie("auth_token");
    const savedUserData = cookieUtils.getCookie("user_data");

    setIsInitialized(true);

    // If we have both token and valid user data, we're good to go
    if (
      savedToken &&
      savedToken.trim() &&
      savedUserData &&
      isValidUserData(currentUser)
    ) {
      console.log("Using saved Teams token and user data");
      setAccessToken(savedToken);
      setIsLoading(false);
      return;
    }

    // No valid token/data, get fresh token via OBO
    console.log("No saved token, getting Teams token via OBO flow");
    await refreshToken(true);
  };

  // Initialize MSAL for browser context with proper configuration
  // In AuthProvider.tsx

  const initializeMsal = async () => {
    try {
      console.log("Initializing MSAL...");
      const instance = new PublicClientApplication(msalConfig);
      await instance.initialize();

      // Set instance immediately so it can be used
      setMsalInstance(instance);

      const response = await instance.handleRedirectPromise();
      console.log(
        "Redirect promise handled:",
        response ? "Response received" : "No response"
      );

      let activeAccount: AccountInfo | null = null;
      if (response) {
        // A redirect just completed. Use the account from the response.
        activeAccount = response.account;
        instance.setActiveAccount(activeAccount); // Set as active for future calls
      } else {
        // No redirect, check for accounts from the cache (localStorage)
        const accounts = instance.getAllAccounts();
        if (accounts.length > 0) {
          activeAccount = accounts[0];
          instance.setActiveAccount(activeAccount);
        }
      }

      console.log("Active account:", activeAccount?.username);

      if (activeAccount) {
        // We have a valid session in MSAL, acquire a token silently.
        console.log("Found active MSAL account, acquiring token...");
        const token = await acquireToken(instance, activeAccount, true);

        // If acquireToken fails and starts a redirect, it returns null.
        // The logic will be picked up by handleRedirectPromise on the next load.
        if (!token) {
          console.log(
            "Token acquisition initiated a redirect. Waiting for page reload."
          );
          // Don't set isLoading to false, let the redirect happen.
          return;
        }
      } else {
        // No active account from redirect or cache. User is not logged in.
        console.log("No MSAL accounts found. User is not logged in.");
        // Clear any potentially stale data
        setAccessToken(null);
        cookieUtils.deleteCookie("auth_token");
        cookieUtils.deleteCookie("user_data");
      }

      setIsInitialized(true);
      setIsLoading(false);
    } catch (error) {
      console.error("MSAL initialization error:", error);
      setError(
        `Authentication initialization failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
      setIsLoading(false);
    }
  };

  // Teams: Get SSO token and exchange for Graph API token via OBO
  const getTeamsTokenViaOBO = async (): Promise<string | null> => {
    try {
      console.log("Getting Teams SSO token...");

      // Step 1: Get the SSO token from Teams
      const ssoToken = await microsoftTeams.authentication.getAuthToken();

      if (!ssoToken || !ssoToken.trim()) {
        throw new Error("No SSO token received from Teams");
      }

      console.log("SSO token received, exchanging via OBO flow...");

      // Step 2: Exchange SSO token for Graph API token using your backend OBO endpoint
      const graphToken = await exchangeTokenViaOBO(ssoToken);

      if (!graphToken || !graphToken.trim()) {
        throw new Error("No Graph API token received from OBO exchange");
      }

      console.log("Graph API token received successfully via OBO");
      return graphToken;
    } catch (error) {
      console.error("Error getting Teams token via OBO:", error);
      throw error;
    }
  };

  // Handle token refresh - returns the token
  // In AuthProvider.tsx

  const refreshToken = async (
    isInitialLoad = false
  ): Promise<string | null> => {
    if (isRefreshingToken) {
      console.warn("Token refresh already in progress.");
      return null; // Or wait for the existing promise
    }

    try {
      setError(null);
      setIsRefreshingToken(true);

      let newToken: string | null = null;

      if (isTeamsContext) {
        // Your Teams logic is likely fine as it doesn't depend on MSAL's browser cache
        console.log("Refreshing token in Teams context...");
        newToken = await getTeamsTokenViaOBO();
        if (!newToken)
          throw new Error("Failed to get a new token via OBO for Teams.");

        setAccessToken(newToken);
        cookieUtils.setCookie("auth_token", newToken);
        console.log("Teams token refreshed successfully.");
      } else if (msalInstance) {
        console.log("Attempting to refresh MSAL token...");
        const accounts = msalInstance.getAllAccounts();
        console.log(`MSAL accounts found: ${accounts.length}`);

        if (accounts.length > 0) {
          // This is the happy path
          console.log("Found MSAL account, acquiring token silently...");
          newToken = await acquireToken(msalInstance, accounts[0]);
        } else {
          // ***** THIS IS THE CRITICAL CHANGE *****
          // No accounts found. The session is lost. We must re-authenticate.
          console.error(
            "No MSAL accounts found. Session is lost. Login is required."
          );
          setError("Your session has expired. Please log in again.");

          // Trigger the interactive login flow instead of failing silently.
          // We use a timeout to ensure the UI has time to update with the error message.
          setTimeout(() => {
            if (msalInstance) {
              msalInstance.loginRedirect(loginRequest);
            }
          }, 100);

          // Return null as we can't get a token right now.
          return null;
        }
      } else {
        throw new Error("Authentication system not initialized.");
      }

      return newToken;
    } catch (error) {
      console.error("Error during token refresh:", error);
      setError(
        `Token refresh failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
      // If silent acquisition fails and requires interaction, the acquireToken function will handle it.
      // This catch block is for other unexpected errors.
      return null;
    } finally {
      // Only set loading states for initial load, not for background refreshes
      if (isInitialLoad) {
        setIsLoading(false);
      }
      setIsRefreshingToken(false);
    }
  };

  // Acquire token using MSAL - returns the token
  const acquireToken = async (
    instance: PublicClientApplication,
    account: AccountInfo,
    isInitialLoad = false
  ): Promise<string | null> => {
    try {
      console.log("Acquiring token silently for account:", account.username);
      const tokenResponse = await instance.acquireTokenSilent({
        ...loginRequest,
        account: account,
      });

      if (tokenResponse?.accessToken?.trim()) {
        console.log("Token acquired successfully");
        setAccessToken(tokenResponse.accessToken);
        cookieUtils.setCookie("auth_token", tokenResponse.accessToken);
        return tokenResponse.accessToken;
      } else {
        console.error("No access token returned");
        setError("Failed to acquire access token");
        if (isInitialLoad) {
          setIsLoading(false);
        }
        return null;
      }
    } catch (error) {
      console.error("Error acquiring token silently:", error);

      // Interactive fallback
      if (error instanceof InteractionRequiredAuthError) {
        try {
          console.log("Silent token acquisition failed, trying redirect");
          // Use redirect instead of popup for better reliability
          await instance.acquireTokenRedirect(loginRequest);
          return null; // Token will be available after redirect
        } catch (redirectError) {
          console.error(
            "Error during redirect token acquisition:",
            redirectError
          );
          setError(
            `Login redirect failed: ${
              redirectError instanceof Error
                ? redirectError.message
                : "Unknown error"
            }`
          );
          if (isInitialLoad) {
            setIsLoading(false);
          }
          return null;
        }
      } else {
        setError(
          `Token acquisition failed: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
        if (isInitialLoad) {
          setIsLoading(false);
        }
        return null;
      }
    }
  };

  // Handle login
  const login = async () => {
    if (isLoading) return;

    if (!isTeamsContext && msalInstance) {
      try {
        setIsLoading(true);
        setError(null);

        console.log("Starting login process via redirect");
        // Use redirect for more reliable auth flow
        await msalInstance.loginRedirect(loginRequest);
        // Execution will stop here and resume after redirect
      } catch (error) {
        console.error("Error during login:", error);
        setError(
          `Login failed: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
        setIsLoading(false);
      }
    } else if (isTeamsContext) {
      await refreshToken();
    } else {
      setError("Authentication context not initialized");
      console.error("Login attempted before authentication was initialized");
    }
  };

  // Handle logout
  const logout = () => {
    setError(null);

    if (!isTeamsContext && msalInstance) {
      console.log("Logging out...");
      const accounts = msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        msalInstance.logoutRedirect({
          account: accounts[0],
        });
      }
    } else {
      console.log("Logout not supported in Teams context");
    }

    // Clear all state and cookies
    setAccessToken(null);
    setCurrentUser(defaultCurrentUser);
    cookieUtils.deleteCookie("auth_token");
    cookieUtils.deleteCookie("user_data");
    setIsLoading(false);
  };

  // Fetch user permissions
  const fetchAndSetUserPermissions = async (userId: string) => {
    try {
      console.log("Fetching user permissions for:", userId);
      const permissionsResponse = await fetchUserPermissions(userId);

      if (permissionsResponse?.success && permissionsResponse.data) {
        console.log(
          "User permissions fetched successfully:",
          permissionsResponse.data.permissions
        );
        return permissionsResponse.data.permissions;
      } else {
        console.warn("No permissions data received, using default permissions");
        return initial_permission;
      }
    } catch (error) {
      console.error("Error fetching user permissions:", error);
      return initial_permission;
    }
  };

  // Fetch a single group for a specific user
  const fetchAndSetUserGroup = async (
    userId: string
  ): Promise<GroupDetail | null> => {
    if (!userId?.trim()) {
      console.warn("No userId provided for fetching group");
      return null;
    }

    try {
      console.log("Fetching user group for userId:", userId);
      const groupResponse = await fetchUserGroupsByUserID(userId);

      if (groupResponse?.success && groupResponse.data) {
        console.log("User group fetched successfully:", groupResponse.data);
        return groupResponse.data;
      } else {
        console.warn("No group data received, returning null");
        return null;
      }
    } catch (error) {
      console.error("Error fetching user group:", error);
      return null;
    }
  };

  // Fetch calendar ID for the user
  const fetchAndSetCalendarId = async (
    token: string
  ): Promise<string | null> => {
    if (!token?.trim()) {
      console.warn("No access token provided for fetching calendar");
      return null;
    }

    try {
      console.log("Fetching calendar ID for user");
      const calendarResponse = await fetchRecruitCalendar(token);

      if (calendarResponse?.id) {
        console.log("Calendar ID fetched successfully:", calendarResponse.id);
        return calendarResponse.id;
      } else {
        console.warn("No calendar ID received, returning null");
        return null;
      }
    } catch (error) {
      console.error("Error fetching calendar ID:", error);
      return null;
    }
  };

  // Refresh group function
  const refreshGroup = async () => {
    if (!currentUser.userID?.trim()) {
      console.warn("Cannot refresh group: No user ID available");
      setError("Cannot refresh group: User not logged in");
      return;
    }

    try {
      setIsGroupLoading(true);
      setError(null);

      console.log("Refreshing user group for userID:", currentUser.userID);
      const group = await fetchAndSetUserGroup(currentUser.userID);

      const updatedUser = {
        ...currentUser,
        group: group,
      };

      setCurrentUser(updatedUser);
      cookieUtils.setCookie("user_data", JSON.stringify(updatedUser));

      console.log("Group refreshed successfully:", group);
    } catch (error) {
      console.error("Error refreshing group:", error);
      setError(
        `Failed to refresh group: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsGroupLoading(false);
    }
  };

  // Refresh calendar function
  const refreshCalendar = async () => {
    if (!accessToken?.trim()) {
      console.warn("Cannot refresh calendar: No access token available");
      setError("Cannot refresh calendar: User not authenticated");
      return;
    }

    try {
      setError(null);

      console.log("Refreshing calendar ID");
      const calendarId = await fetchAndSetCalendarId(accessToken);

      const updatedUser = {
        ...currentUser,
        calendarId: calendarId,
      };

      setCurrentUser(updatedUser);
      cookieUtils.setCookie("user_data", JSON.stringify(updatedUser));

      console.log("Calendar ID refreshed successfully:", calendarId);
    } catch (error) {
      console.error("Error refreshing calendar:", error);
      setError(
        `Failed to refresh calendar: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  };

  // Fetch user data after authentication
  const fetchUserData = async (forceRefresh = false) => {
    if (!accessToken?.trim()) {
      console.log("No access token available for fetching user data");
      setIsUserDataLoading(false);
      setIsLoading(false);
      return;
    }

    // If we already have valid user data and not forcing refresh, skip
    if (!forceRefresh && currentUser.userID?.trim()) {
      console.log("User data already available, skipping fetch");
      setIsLoading(false);
      return;
    }

    try {
      setIsUserDataLoading(true);

      // Check for cached user data first (unless forcing refresh)
      if (!forceRefresh) {
        const cachedUserData = cookieUtils.getCookie("user_data");
        if (cachedUserData?.trim()) {
          try {
            const userData = JSON.parse(cachedUserData) as any;

            if (isValidUserData(userData)) {
              // Convert groups to group if needed
              if (userData.groups && !userData.group) {
                let candidateGroup = null;

                if (isObject(userData.groups)) {
                  const groupIds = Object.keys(userData.groups);
                  if (groupIds.length > 0) {
                    candidateGroup = userData.groups[groupIds[0]];
                  }
                } else if (
                  Array.isArray(userData.groups) &&
                  userData.groups.length > 0
                ) {
                  candidateGroup = userData.groups[0];
                }

                if (
                  candidateGroup &&
                  typeof candidateGroup === "object" &&
                  candidateGroup.groupId &&
                  candidateGroup.groupName
                ) {
                  userData.group = candidateGroup;
                } else {
                  userData.group = null;
                }

                delete userData.groups;
              }

              if (
                !userData.group ||
                typeof userData.group !== "object" ||
                !userData.group.groupId ||
                !userData.group.groupName
              ) {
                userData.group = null;
              }

              if (!userData.calendarId) {
                userData.calendarId = null;
              }

              const typedUserData: CurrentUser = {
                userID: userData.userID,
                displayName: userData.displayName,
                email: userData.email,
                image: userData.image,
                permissions: userData.permissions,
                group: userData.group,
                calendarId: userData.calendarId,
              };

              console.log("Using cached user data:", typedUserData);
              setCurrentUser(typedUserData);
              setIsUserDataLoading(false);
              setIsLoading(false);
              return;
            }
          } catch (e) {
            console.log("Cached user data invalid, fetching fresh data");
          }
        }
      }

      console.log("Fetching fresh user data...");
      let user: CurrentUser = { ...defaultCurrentUser };

      if (isTeamsContext) {
        console.log("Fetching user data from Teams context");
        try {
          const context = await microsoftTeams.app.getContext();
          if (context?.user) {
            user = {
              userID: context.user.id,
              displayName: context.user.displayName || undefined,
              email: context.user.userPrincipalName || undefined,
              permissions: initial_permission,
              group: null,
              calendarId: null,
            };
            console.log("Teams user data fetched:", user);

            if (!user.displayName?.trim()) {
              console.log("Display name missing, fetching from API");
              try {
                if (context.user.id) {
                  const userDetails = await fetchUsersByID(context.user.id);
                  if (userDetails?.[0]?.displayName) {
                    user.displayName = userDetails[0].displayName;
                    console.log(
                      "Display name fetched from API:",
                      user.displayName
                    );
                  }
                }
              } catch (apiError) {
                console.warn(
                  "Failed to fetch display name from API:",
                  apiError
                );
              }
            }
          } else {
            console.error("Teams context missing user data");
            setError("Could not retrieve user information from Teams");
            setIsLoading(false);
            setIsUserDataLoading(false);
            return;
          }
        } catch (teamsError) {
          console.error("Error getting Teams context:", teamsError);
          setError(
            `Failed to get user data from Teams: ${
              teamsError instanceof Error ? teamsError.message : "Unknown error"
            }`
          );
          setIsLoading(false);
          setIsUserDataLoading(false);
          return;
        }
      } else if (msalInstance) {
        console.log("Fetching user data from MSAL");
        const accounts = msalInstance.getAllAccounts();
        if (accounts.length > 0) {
          const account = accounts[0];
          user = {
            userID: account.idTokenClaims?.oid as string,
            displayName: account.name || undefined,
            email: account.username || undefined,
            permissions: initial_permission,
            group: null,
            calendarId: null,
          };
          console.log("MSAL user data fetched:", user);
        } else {
          console.error("No accounts found in MSAL");
          setError("No user account found");
          setIsLoading(false);
          setIsUserDataLoading(false);
          return;
        }
      }

      // Validate user data before proceeding
      if (!isValidUserData(user)) {
        console.error("Fetched user data is invalid:", user);
        setError("Invalid user data received");
        setIsLoading(false);
        setIsUserDataLoading(false);
        return;
      }

      // Fetch user permissions if we have a user ID
      if (user.userID) {
        try {
          const userPermissions = await fetchAndSetUserPermissions(user.userID);
          user.permissions = userPermissions;
          console.log("User permissions updated:", userPermissions);
        } catch (permissionError) {
          console.warn(
            "Failed to fetch user permissions, using defaults:",
            permissionError
          );
        }
      }

      // Fetch user group
      if (user.userID) {
        try {
          const userGroup = await fetchAndSetUserGroup(user.userID);
          user.group = userGroup;
          console.log("User group updated:", userGroup);
        } catch (groupError) {
          console.warn("Failed to fetch user group, using null:", groupError);
          user.group = null;
        }
      } else {
        console.warn("No userID available, skipping group fetch");
        user.group = null;
      }

      // Fetch calendar ID
      try {
        const calendarId = await fetchAndSetCalendarId(accessToken);
        user.calendarId = calendarId;
        console.log("Calendar ID updated:", calendarId);
      } catch (calendarError) {
        console.warn("Failed to fetch calendar ID, using null:", calendarError);
        user.calendarId = null;
      }

      // Fetch profile picture if we have a user ID
      if (user.userID) {
        try {
          console.log("Fetching profile picture for user:", user.userID);
          const profilePictureUrl = await fetchProfilePicture(user.userID);
          if (profilePictureUrl?.trim()) {
            user.image = profilePictureUrl;
            console.log("Profile picture fetched successfully");
          }
        } catch (profileError) {
          console.warn("Failed to fetch profile picture:", profileError);
        }
      }

      // Update state and save to cookies
      console.log("Setting user data:", user);
      setCurrentUser(user);
      cookieUtils.setCookie("user_data", JSON.stringify(user));
      console.log("User data saved to cookies:", user);
    } catch (error) {
      console.error("Error fetching user data:", error);
      setError(
        `Failed to fetch user data: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsUserDataLoading(false);
      setIsLoading(false);
    }
  };

  // Fetch user data when we have token but no user data
  useEffect(() => {
    const shouldFetchUserData =
      accessToken &&
      accessToken.trim() &&
      (!currentUser.userID || !currentUser.userID.trim()) &&
      !isUserDataLoading &&
      isInitialized;

    if (shouldFetchUserData) {
      console.log("Access token available but no user data, fetching...");
      fetchUserData();
    } else if (!accessToken || !accessToken.trim()) {
      setIsUserDataLoading(false);
      if (authSetupComplete && isInitialized) {
        console.log("No token available, clearing loading state");
        setIsLoading(false);
      }
    } else if (accessToken && currentUser.userID && currentUser.userID.trim()) {
      console.log("Have both token and user data, clearing loading state");
      setIsLoading(false);
    }
  }, [
    accessToken,
    currentUser.userID,
    isUserDataLoading,
    authSetupComplete,
    isInitialized,
  ]);

  // Cleanup blob URLs when component unmounts or user changes
  useEffect(() => {
    return () => {
      if (currentUser.image && currentUser.image.startsWith("blob:")) {
        URL.revokeObjectURL(currentUser.image);
      }
    };
  }, [currentUser.image]);

  // Prepare context value
  const contextValue: AuthContextType = {
    accessToken,
    refreshToken,
    currentUser,
    login,
    logout,
    isInitialized,
    isTeamsContext: isTeamsContext === true,
    isLoading,
    isUserDataLoading,
    error,
    refreshGroup,
    refreshCalendar,
    isGroupLoading,
    isRefreshingToken,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {isLoading ? (
        <FluentProvider theme={teamsLightTheme}>
          <div className="min-h-screen w-full relative overflow-hidden flex items-center">
            <img
              loading="lazy"
              src="/background.png"
              className="absolute z-0 inset-0 w-full h-full object-cover"
              alt="Background"
            />
            <div className="relative z-10 space-y-4 w-full flex flex-col items-center bg-white/4 backdrop-blur-xl justify-center h-screen">
              <img
                loading="lazy"
                src="./public/Talent.gif"
                alt="Microsoft"
                className="w-22 h-13"
              />
              <h3 className="text-sm md:text-lg font-medium">
                Please wait while we check your login details...
              </h3>
            </div>
          </div>
        </FluentProvider>
      ) : (
        <>
          {isUserDataLoading ? (
            <FluentProvider theme={teamsLightTheme}>
              <div className="min-h-screen w-full relative overflow-hidden flex items-center">
                <img
                  loading="lazy"
                  src="/background.png"
                  className="absolute z-0 inset-0 w-full h-full object-cover"
                  alt="Background"
                />
                <div className="relative z-10 space-y-4 w-full flex flex-col items-center bg-white/4 backdrop-blur-xl justify-center h-screen">
                  <img
                    loading="lazy"
                    src="./public/Talent.gif"
                    alt="Microsoft"
                    className="w-22 h-13"
                  />
                  <h3 className="text-sm md:text-lg font-medium">
                    Please wait while we loading details...
                  </h3>
                </div>
              </div>
            </FluentProvider>
          ) : (
            <>{children}</>
          )}
        </>
      )}
    </AuthContext.Provider>
  );
};
