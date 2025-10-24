import React, { createContext, useState, useContext, useEffect } from "react";
import { PublicClientApplication } from "@azure/msal-browser";
import { msalConfig, loginRequest } from "./authConfig";
const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [msalInstance, setMsalInstance] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const initializeMsal = async () => {
      const msalInstance = new PublicClientApplication(msalConfig);
      await msalInstance.initialize();
      setMsalInstance(msalInstance);
      setIsInitialized(true);

      const accounts = msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        setUser(accounts[0]);
        await acquireToken(msalInstance, accounts[0]);
      }
    };

    initializeMsal();
  }, []);

  const login = async () => {
    if (!isInitialized) {
      console.error("MSAL is not initialized yet");
      return;
    }
    try {
      const loginResponse = await msalInstance.loginPopup(loginRequest);
      setUser(loginResponse.account);
      await acquireToken(msalInstance, loginResponse.account);
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  const logout = () => {
    if (!isInitialized) {
      console.error("MSAL is not initialized yet");
      return;
    }
    msalInstance.logout();
    setUser(null);
    setToken(null);
  };

  const acquireToken = async (msalInstance, account) => {
    try {
      const tokenResponse = await msalInstance.acquireTokenSilent({
        ...loginRequest,
        account: account,
      });
      setToken(tokenResponse.accessToken);
    } catch (error) {
      console.error("Error acquiring token:", error);
      if (error.name === "InteractionRequiredAuthError") {
        try {
          const tokenResponse = await msalInstance.acquireTokenPopup(
            loginRequest
          );
          setToken(tokenResponse.accessToken);
        } catch (popupError) {
          console.error("Error during popup token acquisition:", popupError);
        }
      }
    }
  };

  const value = {
    user,
    token,
    login,
    logout,
    isInitialized,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
