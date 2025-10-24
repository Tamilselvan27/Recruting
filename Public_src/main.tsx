import "./main.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import App from "./App";

const root = createRoot(document.getElementById("root")!);

root.render(
  <FluentProvider theme={webLightTheme}>
    <GoogleReCaptchaProvider reCaptchaKey="6LcYnPErAAAAAL4VBWAQJFbYMyE3BT9zRoKGt2Ev">
      <App />
    </GoogleReCaptchaProvider>
  </FluentProvider>
);
