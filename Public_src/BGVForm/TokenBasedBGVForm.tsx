// TokenBasedBGVForm.tsx - Complete implementation
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Button,
  Card,
  Subtitle2,
  Body1,
  Toast,
  ToastTitle,
  ToastBody,
  useToastController,
  Toaster,
  Badge,
  Link,
} from "@fluentui/react-components";
import {
  CheckmarkCircle24Regular,
  CheckmarkCircle48Regular,
  ErrorCircle24Regular,
  ErrorCircle48Regular,
} from "@fluentui/react-icons";
import { useId } from "react";
import EmployeeBGVForm from "./EmployeeBGVForm";
import {
  validateBGVToken,
  TokenValidationData,
  submitBGVRequestWithAllData,
} from "../Services/BGVServices";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

const TokenBasedBGVForm: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [tokenData, setTokenData] = useState<TokenValidationData | null>(null);
  const [isValidating, setIsValidating] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);
  const { executeRecaptcha } = useGoogleReCaptcha();
  useEffect(() => {
    validateToken();
  }, [token]);

  const validateToken = async () => {
    if (!token) {
      setValidationError("No token provided");
      setIsValidating(false);
      return;
    }

    try {
      const result = await validateBGVToken(token);

      if (!result.success) {
        setValidationError(result.message || "Invalid token");
        setIsValidating(false);
        return;
      }

      const data = result.data as TokenValidationData;
      setTokenData(data);

      if (data.TokenStatus !== "VALID") {
        setValidationError(getTokenStatusMessage(data.TokenStatus, data));
      }

      setIsValidating(false);
    } catch (error) {
      console.error("Error validating token:", error);
      setValidationError("Failed to validate token. Please try again.");
      setIsValidating(false);
    }
  };

  const getTokenStatusMessage = (
    status: string,
    data: TokenValidationData
  ): string => {
    switch (status) {
      case "USED":
        return `This form has already been submitted${
          data.UsedDate
            ? ` on ${new Date(data.UsedDate).toLocaleDateString()}`
            : ""
        }.`;
      case "EXPIRED":
        return `This form link has expired${
          data.ExpiryDate
            ? ` on ${new Date(data.ExpiryDate).toLocaleDateString()}`
            : ""
        }.`;
      case "INACTIVE":
        return "This form link is no longer active.";
      default:
        return "This form link is invalid.";
    }
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      // Check if reCAPTCHA is ready
      if (!executeRecaptcha) {
        dispatchToast(
          <Toast>
            <ToastTitle>Security verification not ready</ToastTitle>
            <ToastBody>Please refresh the page and try again.</ToastBody>
          </Toast>,
          { intent: "error" }
        );
        return;
      }

      // Execute reCAPTCHA
      console.log("Executing reCAPTCHA for token-based form...");
      let recaptchaToken: string | null = null;

      try {
        recaptchaToken = await executeRecaptcha("submit_token_bgv_form");
      } catch (recaptchaError) {
        console.error("reCAPTCHA execution failed:", recaptchaError);
        // Retry once
        await new Promise((resolve) => setTimeout(resolve, 1000));
        recaptchaToken = await executeRecaptcha("submit_token_bgv_form");
      }

      if (!recaptchaToken || recaptchaToken.trim() === "") {
        dispatchToast(
          <Toast>
            <ToastTitle>Security verification failed</ToastTitle>
            <ToastBody>Please refresh the page and try again.</ToastBody>
          </Toast>,
          { intent: "error" }
        );
        return;
      }

      console.log("reCAPTCHA token obtained successfully");

      // Get current user ID from your auth context or state
      const currentUserId = "00000000-0000-0000-0000-000000000000"; // Replace with actual user ID

      // Add reCAPTCHA token to form data
      const submissionData = {
        ...formData,
        recaptchaToken: recaptchaToken,
      };

      const response = await submitBGVRequestWithAllData(
        token!,
        submissionData,
        currentUserId
      );

      if (!response.success) {
        throw new Error(response.message || "Failed to submit form");
      }

      setIsSubmitted(true);

      dispatchToast(
        <Toast>
          <ToastTitle>Form Submitted Successfully</ToastTitle>
          <ToastBody>
            Your BGV request has been submitted. Reference ID:{" "}
            {response.data.BGVFormattedID}
          </ToastBody>
        </Toast>,
        { intent: "success", timeout: 10000 }
      );
    } catch (error) {
      console.error("Error submitting form:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Submission Failed</ToastTitle>
          <ToastBody>
            {error instanceof Error ? error.message : "An error occurred"}
          </ToastBody>
        </Toast>,
        { intent: "error" }
      );
    }
  };
  // Loading state
  if (isValidating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center flex-col">
        <Spinner />
        <Subtitle2 className="mt-4">Validating form access...</Subtitle2>
        <Body1 className="text-gray-600 mt-2">
          Please wait while we verify your link.
        </Body1>
      </div>
    );
  }

  // Error state
  if (validationError || !tokenData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <ErrorCircle48Regular
            className="text-red-500 mb-4"
            style={{ fontSize: "48px" }}
          />
          <div>
            <Subtitle2 className="mb-4 text-red-700">Access Denied</Subtitle2>
          </div>
          <br />
          <MessageBar intent="error" className="mb-4">
            <MessageBarBody>
              <MessageBarTitle>Invalid Form Link</MessageBarTitle>
              <br />

              {validationError}
            </MessageBarBody>
          </MessageBar>
          <Body1 className="text-gray-600 mb-6 !block">
            Please contact your HR department for a new form link{" "}
            <Link href="mailto:tamilselvan.l@quadrasystems.net">
              Contact HR Department
            </Link>
          </Body1>
        </div>
      </div>
    );
  }

  // Success state - form already submitted
  if (isSubmitted || tokenData.TokenStatus === "USED") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <CheckmarkCircle48Regular
            className="text-green-500 mb-4"
            style={{ fontSize: "48px" }}
          />
          <div>
            <Subtitle2 className="mb-4 text-green-700">
              Form Submitted Successfully
            </Subtitle2>
          </div>
          <br />
          <MessageBar intent="success" className="mb-4">
            <MessageBarBody>
              <MessageBarTitle>Submission Complete</MessageBarTitle>
              <br />
              Your BGV request has been submitted and is being processed.
            </MessageBarBody>
          </MessageBar>
          <Body1 className="text-gray-600 mb-6">
            You will receive updates on your request via email.
          </Body1>
        </div>
      </div>
    );
  }

  // Valid token - show form
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with token info */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <Subtitle2>
                Background Verification Form - {tokenData.FirstName}{" "}
                {tokenData.LastName}
              </Subtitle2>
              <div>
                {" "}
                <Body1 className="text-gray-600">{tokenData.EmailID}</Body1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge appearance="filled" color="success">
                Valid Link
              </Badge>
              <Body1 className="text-gray-600">
                Expires: {new Date(tokenData.ExpiryDate).toLocaleDateString()}
              </Body1>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="max-w-7xl mx-auto p-4">
        <MessageBar intent="warning" className="mb-2">
          <MessageBarBody>
            <MessageBarTitle>Important Notice</MessageBarTitle>
            This form can only be submitted once. Please ensure all information
            is accurate before submitting. The form link will expire on{" "}
            {new Date(tokenData.ExpiryDate).toLocaleDateString()}.
          </MessageBarBody>
        </MessageBar>
      </div>
      {/* <div className="max-w-7xl mx-auto p-4">
        <MessageBar intent="info" className="mb-4">
          <MessageBarBody>
            <MessageBarTitle>Security Notice</MessageBarTitle>
            This form is protected by reCAPTCHA to prevent spam and abuse.
          </MessageBarBody>
        </MessageBar>
      </div> */}
      {/* BGV Form Component */}
      <div className="max-w-7xl mx-auto">
        <EmployeeBGVForm
          initialData={{
            firstName: tokenData.FirstName || "",
            lastName: tokenData.LastName || "",
            gmailAddress: tokenData.EmailID || "",
          }}
          onSubmit={handleFormSubmit}
          isTokenBased={true}
          bgvRequestId={tokenData.BGVRequestID}
        />
      </div>

      <Toaster toasterId={toastId} />
    </div>
  );
};

export default TokenBasedBGVForm;
