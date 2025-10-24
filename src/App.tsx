import React, { useEffect, useState } from "react";
import { AuthProvider } from "./Auth/AuthProvider";
import LoginButton from "./Auth/LoginButton";
import "./App.css";
import {
  Button,
  FluentProvider,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarGroup,
  MessageBarTitle,
  teamsLightTheme,
} from "@fluentui/react-components";

import { DismissRegular } from "@fluentui/react-icons";

function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOnlineMessage, setShowOnlineMessage] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOnlineMessage(true);

      // Set a timeout to hide the online message after 3 seconds
      const timer = setTimeout(() => {
        setShowOnlineMessage(false);
      }, 3000);

      // Clean up timer if component unmounts during the 3 seconds
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOnlineMessage(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Clean up event listeners on component unmount
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const dismissMessage = () => {
    setShowOnlineMessage(false);
  };

  return (
    <>
      {" "}
      <FluentProvider theme={teamsLightTheme}>
        {isOnline && showOnlineMessage ? (
          <div className="absolute z-1000 w-screen">
            <MessageBarGroup animate="both">
              <MessageBar intent="success" shape="square">
                <MessageBarBody>
                  <div className="fontRaleway">
                    Great! You're back online and ready to go.
                  </div>
                </MessageBarBody>
                <MessageBarActions
                  containerAction={
                    <Button
                      onClick={dismissMessage}
                      aria-label="dismiss"
                      appearance="transparent"
                      icon={<DismissRegular />}
                    />
                  }
                />
              </MessageBar>
            </MessageBarGroup>
          </div>
        ) : !isOnline ? (
          <div className="absolute z-1000 w-screen">
            <MessageBarGroup animate="both">
              <MessageBar intent="error" shape="square">
                <MessageBarBody>
                  <div className="fontRaleway">
                    You've lost connection. Please check your network.
                  </div>
                </MessageBarBody>
              </MessageBar>
            </MessageBarGroup>
          </div>
        ) : null}
      </FluentProvider>
      <AuthProvider>
        <div className="app-container">
          <LoginButton />
        </div>
      </AuthProvider>
    </>
  );
}

export default App;
