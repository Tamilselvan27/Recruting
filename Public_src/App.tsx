import React, { useEffect, useState } from "react";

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
import { Routes, Route, HashRouter as Router } from "react-router-dom";
import EmployeeBGVForm from "./BGVForm/EmployeeBGVForm";
import Privacy from "./Privacy/Privacy";
import TokenBasedBGVForm from "./BGVForm/TokenBasedBGVForm";
import JobListingsPage from "./Recruit/JobListingsPage";
import JobPreview from "./Recruit/JobPreview";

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
      <div className="app-container ">
        <Router>
          <FluentProvider className="flex-grow overflow-auto">
            <div className="max-w-full">
              <Routes>
                <Route path="/" element={<Privacy />} />

                <Route path="/BGV">
                  <Route path=":token" element={<TokenBasedBGVForm />} />
                </Route>

                <Route
                  path="/recruitlist"
                  element={<JobListingsPage />}
                ></Route>
                <Route path="/previewjd/:Id" element={<JobPreview />} />
              </Routes>
            </div>
          </FluentProvider>
        </Router>
      </div>
    </>
  );
}

export default App;
