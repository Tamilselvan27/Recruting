import React, { useState, useEffect, useId } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardPreview,
  Body1,
  Body2,
  Caption1,
  Title1,
  Title2,
  Title3,
  Subtitle1,
  Spinner,
  Text,
  Link,
  Badge,
  Avatar,
  Divider,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Input,
  Label,
  Field,
  makeStyles,
  shorthands,
  tokens,
  useToastController,
  Toast,
  ToastTitle,
  Toaster,
} from "@fluentui/react-components";
import {
  Location24Regular,
  Building24Regular,
  Clock24Regular,
  Share24Regular,
  ErrorCircle24Regular,
  Calendar24Regular,
  Briefcase24Regular,
  Money24Regular,
  People24Regular,
  Dismiss24Regular,
  DocumentPdf24Regular,
  CloudArrowUp24Regular,
  CheckmarkCircle24Regular,
} from "@fluentui/react-icons";
import { useParams } from "react-router-dom";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
// Import the service functions and interfaces
import {
  getJobById,
  submitApplication,
  JobData,
  ApplicationData,
} from "../Services/JobApplications";

// Updated JobData interface to include new status fields
interface JobDataExtended extends JobData {
  isActive?: boolean;
  isPublished?: boolean;
  status: any;
  inActiveReason?: string;
  minSalaryRange?: number;
  maxSalaryRange?: number;
}

const useStyles = makeStyles({
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8f9fa",
  },
  header: {
    background: "url('/home-banner.jpg')", // Assuming home-banner is in the public folder
    backgroundPosition: "20% 30%",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  headerContent: {
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.padding("16px", "24px"),
  },
  logoSection: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
  },
  companyLogo: {
    width: "120px",
    height: "40px",
    objectFit: "contain",
  },
  mainContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    ...shorthands.padding("24px"),
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    ...shorthands.gap("24px"),
    "@media (max-width: 968px)": {
      gridTemplateColumns: "1fr",
    },
  },
  contentSection: {
    backgroundColor: "#ffffff",
    ...shorthands.borderRadius("8px"),
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    ...shorthands.padding("32px"),
  },
  sidebar: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("20px"),
    position: "sticky",
    top: "100px",
    height: "fit-content",
  },
  sidebarCard: {
    backgroundColor: "#ffffff",
    ...shorthands.borderRadius("8px"),
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    ...shorthands.padding("24px"),
  },
  jobHeader: {
    ...shorthands.borderBottom("1px", "solid", "#e9ecef"),
    ...shorthands.padding("0", "0", "24px", "0"),
    ...shorthands.margin("0", "0", "24px", "0"),
  },
  jobTitle: {
    fontSize: "28px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "12px", "0"),
    "&:first-letter": { textTransform: "uppercase" },
  },
  jobMeta: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    ...shorthands.gap("24px"),
    ...shorthands.margin("16px", "0", "0", "0"),
  },
  metaItem: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    color: "#6c757d",
  },
  metaIcon: {
    color: "#6c757d",
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "16px", "0"),
  },
  subSectionTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "16px", "0"),
  },

  sectionContent: {
    color: "#495057",
    lineHeight: "1.6",
  },
  section: {
    ...shorthands.margin("0", "0", "32px", "0"),
  },
  infoGrid: {
    display: "grid",
    ...shorthands.gap("20px"),
  },
  infoItem: {
    display: "flex",
    alignItems: "flex-start",
    ...shorthands.gap("12px"),
  },
  infoIcon: {
    color: "#6c757d",
    marginTop: "2px",
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: "14px",
    color: "#6c757d",
    ...shorthands.margin("0", "0", "4px", "0"),
  },
  infoValue: {
    fontSize: "16px",
    color: "#212529",
    fontWeight: "500",
  },
  applyButton: {
    width: "100%",
    height: "48px",
    fontSize: "16px",
    fontWeight: "600",
    backgroundColor: "#ff6600",
    color: "#ffffff",
    ...shorthands.borderRadius("25px"),
    ...shorthands.border("none"),
    cursor: "pointer",
    transition: "background-color 0.2s",
    ":hover": {
      backgroundColor: "rgb(245 98 0)",
    },
    ":disabled": {
      backgroundColor: "#ccc",
      cursor: "not-allowed",
    },
  },
  shareButton: {
    width: "100%",
    height: "40px",
    fontSize: "14px",
    fontWeight: "500",
    backgroundColor: "transparent",
    color: "#ff6600",
    ...shorthands.border("1px", "solid", "#ff6600"),
    ...shorthands.borderRadius("25px"),
    cursor: "pointer",
    transition: "all 0.2s",
    ":hover": {
      backgroundColor: "rgb(255 248 243)",
    },
  },
  actionButtons: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
  },
  bulletList: {
    ...shorthands.margin("0"),
    ...shorthands.padding("0", "0", "0", "20px"),
    "& li": {
      ...shorthands.margin("0", "0", "8px", "0"),
      color: "#495057",
      lineHeight: "1.6",
    },
  },
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
  },
  errorContainer: {
    minHeight: "100vh",
    backgroundColor: "#f8f9fa",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  errorCard: {
    width: "100%",
    maxWidth: "400px",
    ...shorthands.padding("32px"),
    textAlign: "center",
    backgroundColor: "#ffffff",
    ...shorthands.borderRadius("8px"),
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  errorIcon: {
    color: tokens.colorPaletteRedForeground1,
    ...shorthands.margin("0", "0", "16px", "0"),
  },
  companySection: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("16px"),
    ...shorthands.margin("0", "0", "8px", "0"),
  },
  companyAvatar: {
    width: "56px",
    height: "56px",
    objectFit: "contain",
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: "24px",
    fontWeight: "600",
    color: "#ffffff",
    ...shorthands.margin("0", "0", "4px", "0"),
    "&:first-letter": { textTransform: "uppercase" },
  },
  companyWebsite: {
    fontSize: "14px",
    color: "#0066cc",
    textDecoration: "none",
    ":hover": {
      textDecoration: "underline",
    },
  },
  dialogSurface: {
    maxWidth: "600px",
    width: "100%",
  },
  dialogHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  formField: {
    marginBottom: "20px",
  },
  uploadArea: {
    ...shorthands.border("2px", "dashed", "#d1d5db"),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("32px"),
    textAlign: "center",
    backgroundColor: "rgb(255 255 255)",
    cursor: "pointer",
    transition: "all 0.2s",
    ":hover": {
      ...shorthands.borderColor("#ff6600"),
      backgroundColor: "rgb(255 244 237)",
    },
  },
  uploadAreaActive: {
    ...shorthands.borderColor("#e65c00"),
    backgroundColor: "rgb(255 244 237)",
  },
  uploadIcon: {
    color: "#e65c00",
    marginBottom: "12px",
  },
  uploadedFile: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
    ...shorthands.padding("12px"),
    ...shorthands.border("1px", "solid", "#e5e7eb"),
    ...shorthands.borderRadius("6px"),
    backgroundColor: "#f9fafb",
    marginTop: "12px",
  },
  fileIcon: {
    color: "#dc2626",
  },
  fileName: {
    flex: 1,
    fontSize: "14px",
    color: "#374151",
  },
  removeFileButton: {
    color: "#6b7280",
    cursor: "pointer",
    ":hover": {
      color: "#374151",
    },
  },
  recaptchaNotice: {
    fontSize: "12px",
    color: "#6c757d",
    textAlign: "center",
    ...shorthands.margin("16px", "0", "0", "0"),
    lineHeight: "1.4",
  },
  successIcon: {
    color: tokens.colorPaletteGreenForeground1,
  },
});

// Loading skeleton component
const JobPreviewSkeleton = () => {
  const styles = useStyles();
  return (
    <div className={styles.loadingContainer}>
      <Spinner
        size="large"
        label="Loading job details..."
        className="*:!text-[#ff6600]"
        labelPosition="below"
      />
    </div>
  );
};

// Error component
const JobPreviewError = ({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) => {
  const styles = useStyles();
  return (
    <div className={styles.errorContainer}>
      <Card className={styles.errorCard}>
        <div className={styles.errorIcon}>
          <ErrorCircle24Regular />
        </div>
        <Title2>Error Loading Job</Title2>
        <Body1 style={{ margin: "8px 0 24px 0" }}>{error}</Body1>
        <Button appearance="primary" onClick={onRetry}>
          Try Again
        </Button>
      </Card>
    </div>
  );
};

const JobPreview: React.FC = () => {
  const styles = useStyles();
  const { Id: jobId } = useParams<{ Id: string }>();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [jobData, setJobData] = useState<JobDataExtended | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationData, setApplicationData] = useState<ApplicationData>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    resume: null,
  });

  type ApplicationFormErrors = {
    firstName?: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
    resume?: string;
  };
  const [formErrors, setFormErrors] = useState<ApplicationFormErrors>({});

  // Format job description to handle section titles
  // Format job description to handle section titles and remove HTML tags
  const formatJobDescription = (description: string) => {
    // Remove HTML tags first
    const cleanDescription = description
      .replace(/<br\s*\/?>/gi, "\n") // Convert <br> to newlines
      .replace(/<div>/gi, "\n") // Convert <div> to newlines
      .replace(/<\/div>/gi, "") // Remove closing </div>
      .replace(/<[^>]*>/g, ""); // Remove any other HTML tags

    const lines = cleanDescription.split("\n");
    const elements: JSX.Element[] = [];
    let currentParagraph: string[] = [];
    let key = 0;

    const flushParagraph = () => {
      if (currentParagraph.length > 0) {
        const text = currentParagraph.join("\n").trim();
        if (text) {
          elements.push(
            <p
              key={`p-${key++}`}
              style={{ marginBottom: "16px", lineHeight: "1.6" }}
            >
              {text}
            </p>
          );
        }
        currentParagraph = [];
      }
    };

    lines.forEach((line) => {
      const trimmedLine = line.trim();

      // Skip empty lines
      if (!trimmedLine) {
        if (currentParagraph.length > 0) {
          flushParagraph();
        }
        return;
      }

      // Check if line looks like a section header
      const isSectionHeader =
        trimmedLine &&
        !trimmedLine.endsWith(".") &&
        !trimmedLine.endsWith(",") &&
        !trimmedLine.startsWith("-") &&
        !trimmedLine.startsWith("•") &&
        !trimmedLine.startsWith("*") &&
        trimmedLine.length < 80 &&
        (trimmedLine === trimmedLine.toUpperCase() ||
          /^[A-Z][a-zA-Z\s&/]+$/.test(trimmedLine));

      if (isSectionHeader) {
        flushParagraph();
        elements.push(
          <h3
            key={`h-${key++}`}
            className={styles.subSectionTitle}
            style={{ marginTop: "24px", marginBottom: "12px" }}
          >
            {trimmedLine}
          </h3>
        );
      } else if (
        trimmedLine.startsWith("-") ||
        trimmedLine.startsWith("•") ||
        trimmedLine.startsWith("*")
      ) {
        // Handle bullet points
        flushParagraph();
        if (
          elements.length === 0 ||
          !Array.isArray(elements[elements.length - 1]?.props?.children)
        ) {
          elements.push(
            <ul key={`ul-${key++}`} className={styles.bulletList}>
              {[]}
            </ul>
          );
        }
        const lastElement = elements[elements.length - 1];
        const bulletText = trimmedLine.replace(/^[-•*]\s*/, "");
        const updatedChildren = [
          ...(Array.isArray(lastElement.props.children)
            ? lastElement.props.children
            : []),
          <li key={`li-${key++}`}>{bulletText}</li>,
        ];
        elements[elements.length - 1] = (
          <ul key={lastElement.key} className={styles.bulletList}>
            {updatedChildren}
          </ul>
        );
      } else {
        currentParagraph.push(line);
      }
    });

    flushParagraph();

    return <div>{elements}</div>;
  };
  // Helper function to format salary range
  const formatSalaryDisplay = (job: JobDataExtended): string => {
    console.log(job);
    console.log(
      `₹${job.minSalaryRange}00000 - ₹${job.maxSalaryRange}00000 a year`
    );
    if (job.minSalaryRange && job.maxSalaryRange) {
      return `₹${job.minSalaryRange}00000 - ₹${job.maxSalaryRange}00000 a year`;
    }
    return "Competitive";
  };

  useEffect(() => {
    const fetchJobData = async () => {
      if (!jobId) {
        setError("No job ID provided");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        // Use the imported service function
        const result = await getJobById(jobId);

        if (result.success && result.data) {
          const job = result.data as JobDataExtended;

          setJobData(job);
        } else {
          setError(result.error || "Failed to load job data");
        }
      } catch (err) {
        console.error("Error fetching job data:", err);
        setError("An unexpected error occurred. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobData();
  }, [jobId]);

  const handleRetry = () => {
    setError("");
    setIsLoading(true);
    // Re-trigger useEffect by refreshing or re-calling fetch
    window.location.reload();
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  };

  // Form validation
  const validateForm = (): boolean => {
    const errors: ApplicationFormErrors = {};
    if (!applicationData.firstName.trim())
      errors.firstName = "First name is required";
    if (!applicationData.lastName.trim())
      errors.lastName = "Last name is required";
    if (!applicationData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicationData.email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!applicationData.phoneNumber.trim()) {
      errors.phoneNumber = "Phone number is required";
    } else if (
      !/^[0-9]{10}$/.test(applicationData.phoneNumber.replace(/\D/g, ""))
    ) {
      errors.phoneNumber = "Please enter a valid 10-digit phone number";
    }
    if (!applicationData.resume) errors.resume = "Resume is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (!allowedTypes.includes(file.type)) {
        setFormErrors({
          ...formErrors,
          resume: "Please upload a PDF or Word document",
        });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFormErrors({
          ...formErrors,
          resume: "File size should not exceed 5MB",
        });
        return;
      }
      setApplicationData({ ...applicationData, resume: file });
      setFormErrors({ ...formErrors, resume: undefined });
    }
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add(styles.uploadAreaActive);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove(styles.uploadAreaActive);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove(styles.uploadAreaActive);
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = ({
        target: { files: [file] },
      } as unknown) as React.ChangeEvent<HTMLInputElement>;
      handleFileUpload(event);
    }
  };

  const generateEmailContent = () => {
    if (!jobData) return "";

    let emailBody = `Hey,\n\n`;
    emailBody += `Quadrasystems.net India Private Limited is looking for ${jobData.title}\n\n`;
    emailBody += `Location: ${jobData.location}\n`;
    emailBody += `Department: ${jobData.department}\n`;
    emailBody += `Employment Type: ${jobData.jobNature}\n`;
    emailBody += `Experience Required: ${jobData.workExperience} Years\n`;
    emailBody += `Number of Openings: ${jobData.numPositions}\n\n`;

    emailBody += `Key Skills Required:\n`;
    jobData.skills.forEach((skill: any) => {
      emailBody += `• ${skill.name}\n`;
    });

    emailBody += `\nCompany Website: ${window.location.href}\n`;
    emailBody += `\nBest regards`;

    return emailBody;
  };

  const handleSendEmail = () => {
    const emailContent = generateEmailContent();
    const subject = `Job Opportunity - ${jobData?.title} at ${jobData?.company.name}`;

    const estimatedEncodedLength = (subject.length + emailContent.length) * 3;

    if (estimatedEncodedLength > 2000 || emailContent.length > 1000) {
      dispatchToast(
        <Toast>
          <ToastTitle>
            Email content is too large for mailto protocol. Please use Copy to
            Clipboard instead.
          </ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(emailContent);
    const mailtoUrl = `mailto:?subject=${encodedSubject}&body=${encodedBody}`;

    window.location.href = mailtoUrl;

    dispatchToast(
      <Toast>
        <ToastTitle>Opening email client...</ToastTitle>
      </Toast>,
      { intent: "info" }
    );
  };

  // Remove uploaded file
  const removeFile = () => {
    setApplicationData({ ...applicationData, resume: null });
  };

  // Handle form submission with reCAPTCHA
  const handleSubmit = async () => {
    if (!validateForm() || !jobId) {
      return;
    }

    // Additional check: only allow submission for published jobs
    if (jobData?.status !== "Published") {
      dispatchToast(
        <Toast>
          <ToastTitle>
            This job is not currently accepting applications.
          </ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    // Check if reCAPTCHA is ready
    if (!executeRecaptcha) {
      dispatchToast(
        <Toast>
          <ToastTitle>reCAPTCHA not ready. Please try again.</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Execute reCAPTCHA
      console.log("Executing reCAPTCHA...");
      const recaptchaToken = await executeRecaptcha("submit_application");

      if (!recaptchaToken) {
        dispatchToast(
          <Toast>
            <ToastTitle>
              Security verification failed. Please try again.
            </ToastTitle>
          </Toast>,
          { intent: "error" }
        );
        setIsSubmitting(false);
        return;
      }

      console.log("reCAPTCHA token obtained successfully");

      // Add recaptchaToken to application data
      const submissionData = {
        ...applicationData,
        recaptchaToken,
      };

      // Use the imported service function for submission
      const result: any = await submitApplication(jobId, submissionData);

      if (result.success) {
        // Reset form
        setApplicationData({
          firstName: "",
          lastName: "",
          email: "",
          phoneNumber: "",
          resume: null,
        });
        setFormErrors({});
        setIsDialogOpen(false);

        dispatchToast(
          <Toast>
            <ToastTitle>
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                Application submitted successfully! You will receive a
                confirmation email shortly.
              </div>
            </ToastTitle>
          </Toast>,
          { intent: "success", timeout: 5000 }
        );
      } else {
        // Handle specific error types
        if (result.error === "MALWARE_DETECTED") {
          // Clear the resume file from form
          setApplicationData({
            ...applicationData,
            resume: null,
          });

          // Show specific malware error
          dispatchToast(
            <Toast>
              <ToastTitle>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ErrorCircle24Regular style={{ color: "#d13438" }} />
                    <strong>Malware Detected in File</strong>
                  </div>
                  <div style={{ fontSize: "14px", marginTop: "4px" }}>
                    {result.message}
                  </div>
                  {result.details?.reason && (
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#605e5c",
                        marginTop: "4px",
                      }}
                    >
                      Scan Result: {result.details.reason}
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: "13px",
                      marginTop: "8px",
                      fontWeight: "500",
                    }}
                  >
                    Please upload a safe file and try again.
                  </div>
                </div>
              </ToastTitle>
            </Toast>,
            { intent: "error", timeout: 8000 }
          );
        } else if (result.error === "SCAN_FAILED") {
          // Clear the resume file from form
          setApplicationData({
            ...applicationData,
            resume: null,
          });

          // Show scan failed error
          dispatchToast(
            <Toast>
              <ToastTitle>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ErrorCircle24Regular style={{ color: "#d13438" }} />
                    <strong>File Security Scan Failed</strong>
                  </div>
                  <div style={{ fontSize: "14px", marginTop: "4px" }}>
                    {result.message}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      marginTop: "8px",
                      fontWeight: "500",
                    }}
                  >
                    Please try uploading your file again.
                  </div>
                </div>
              </ToastTitle>
            </Toast>,
            { intent: "error", timeout: 7000 }
          );
        } else if (result.error === "NOT_A_RESUME") {
          // Clear the resume file from form
          setApplicationData({
            ...applicationData,
            resume: null,
          });

          // Show not a resume error
          dispatchToast(
            <Toast>
              <ToastTitle>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ErrorCircle24Regular style={{ color: "#d13438" }} />
                    <strong>Invalid Resume File</strong>
                  </div>
                  <div style={{ fontSize: "14px", marginTop: "4px" }}>
                    {result.message}
                  </div>
                  {result.details?.reason && (
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#605e5c",
                        marginTop: "4px",
                      }}
                    >
                      AI Analysis: {result.details.reason}
                    </div>
                  )}
                  {result.details?.confidence && (
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#605e5c",
                        marginTop: "2px",
                      }}
                    >
                      Confidence: {result.details.confidence}%
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: "13px",
                      marginTop: "8px",
                      fontWeight: "500",
                    }}
                  >
                    Please upload a valid resume/CV document.
                  </div>
                </div>
              </ToastTitle>
            </Toast>,
            { intent: "error", timeout: 9000 }
          );
        } else if (
          result.error === "TEXT_EXTRACTION_FAILED" ||
          result.error === "INSUFFICIENT_TEXT"
        ) {
          // Clear the resume file from form
          setApplicationData({
            ...applicationData,
            resume: null,
          });

          // Show text extraction error
          dispatchToast(
            <Toast>
              <ToastTitle>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ErrorCircle24Regular style={{ color: "#d13438" }} />
                    <strong>Unable to Process Document</strong>
                  </div>
                  <div style={{ fontSize: "14px", marginTop: "4px" }}>
                    {result.message}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      marginTop: "8px",
                      fontWeight: "500",
                    }}
                  >
                    Please ensure your resume is a valid PDF or Word document
                    with readable text.
                  </div>
                </div>
              </ToastTitle>
            </Toast>,
            { intent: "error", timeout: 8000 }
          );
        } else {
          // Generic error
          dispatchToast(
            <Toast>
              <ToastTitle>
                Submission failed: {result.error || result.message}
              </ToastTitle>
            </Toast>,
            { intent: "error", timeout: 5000 }
          );
        }
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>
            An unexpected error occurred. Please try again.
          </ToastTitle>
        </Toast>,
        { intent: "error", timeout: 5000 }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <JobPreviewSkeleton />;
  }

  if (error || !jobData) {
    return (
      <JobPreviewError error={error || "Job not found"} onRetry={handleRetry} />
    );
  }

  return (
    <div className={styles.container}>
      <Toaster toasterId={toasterId} />

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoSection}>
            <img
              className={styles.companyAvatar}
              src="/quadralogo.png"
              alt="Company Logo"
            />
            <a
              href={`https://${jobData.company.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.companyWebsite}
            >
              <div className={styles.companyName}>{jobData.company.name}</div>
            </a>
          </div>
        </div>
      </div>

      <div className={styles.mainContent}>
        {/* Main Content */}
        <div className={styles.contentSection}>
          {/* Job Header */}
          <div className={styles.jobHeader}>
            <h1 className={styles.jobTitle}>{jobData.title}</h1>
            <div className={styles.companySection}>
              <div className={styles.companyInfo}></div>
            </div>
            <div className={styles.jobMeta}>
              <div className={styles.metaItem}>
                <Location24Regular className={styles.metaIcon} />
                <Text size={300}>{jobData.location}</Text>
              </div>
              <div className={styles.metaItem}>
                <Briefcase24Regular className={styles.metaIcon} />
                <Text size={300}>{jobData.workExperience} Years</Text>
              </div>
              <div className={styles.metaItem}>
                <Building24Regular className={styles.metaIcon} />
                <Text size={300}>{jobData.department}</Text>
              </div>
              <div className={styles.metaItem}>
                <Clock24Regular className={styles.metaIcon} />
                <Text size={300}>{jobData.jobNature}</Text>
              </div>
            </div>
          </div>

          {/* Job Description */}
          {/* Job Description */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Job Description</h2>
            <div className={styles.sectionContent}>
              {formatJobDescription(jobData.jobDescription)}
            </div>
          </div>

          {/* Requirements */}
          {/* <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Requirements</h2>
            <ul className={styles.bulletList}>
              {jobData.skills.map((skill: any, index: number) => (
                <li key={index}>{skill.name}</li>
              ))}
            </ul>
          </div> */}

          {/* About Company */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>
              About {jobData.company.name}
            </h2>
            <div className={styles.sectionContent}>
              <p>{jobData.company.description}</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          {/* Apply Card - Only show for Published jobs */}
          {jobData.status === "Published" && (
            <div className={styles.sidebarCard}>
              <div className={styles.actionButtons}>
                <Dialog
                  open={isDialogOpen}
                  onOpenChange={(event, data) => setIsDialogOpen(data.open)}
                >
                  <DialogTrigger disableButtonEnhancement>
                    <button className={styles.applyButton}>Apply Now</button>
                  </DialogTrigger>
                  <DialogSurface className={styles.dialogSurface}>
                    <DialogBody>
                      <DialogTitle>
                        <div className={styles.dialogHeader}>
                          <span>Apply for {jobData.title}</span>
                          <DialogTrigger disableButtonEnhancement>
                            <Button
                              appearance="subtle"
                              icon={<Dismiss24Regular />}
                              size="small"
                            />
                          </DialogTrigger>
                        </div>
                      </DialogTitle>
                      <DialogContent>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSubmit();
                          }}
                        >
                          <Field
                            className={styles.formField}
                            label="First Name"
                            required
                            validationState={
                              formErrors.firstName ? "error" : undefined
                            }
                            validationMessage={formErrors.firstName}
                          >
                            <Input
                              value={applicationData.firstName}
                              onChange={(e, data) =>
                                setApplicationData({
                                  ...applicationData,
                                  firstName: data.value,
                                })
                              }
                              placeholder="Enter your first name"
                              disabled={isSubmitting}
                            />
                          </Field>

                          <Field
                            className={styles.formField}
                            label="Last Name"
                            required
                            validationState={
                              formErrors.lastName ? "error" : undefined
                            }
                            validationMessage={formErrors.lastName}
                          >
                            <Input
                              value={applicationData.lastName}
                              onChange={(e, data) =>
                                setApplicationData({
                                  ...applicationData,
                                  lastName: data.value,
                                })
                              }
                              placeholder="Enter your last name"
                              disabled={isSubmitting}
                            />
                          </Field>

                          <Field
                            className={styles.formField}
                            label="Email"
                            required
                            validationState={
                              formErrors.email ? "error" : undefined
                            }
                            validationMessage={formErrors.email}
                          >
                            <Input
                              type="email"
                              value={applicationData.email}
                              onChange={(e, data) =>
                                setApplicationData({
                                  ...applicationData,
                                  email: data.value,
                                })
                              }
                              placeholder="Enter your email address"
                              disabled={isSubmitting}
                            />
                          </Field>

                          <Field
                            className={styles.formField}
                            label="Phone Number"
                            required
                            validationState={
                              formErrors.phoneNumber ? "error" : undefined
                            }
                            validationMessage={formErrors.phoneNumber}
                          >
                            <Input
                              type="tel"
                              value={applicationData.phoneNumber}
                              onChange={(e, data) =>
                                setApplicationData({
                                  ...applicationData,
                                  phoneNumber: data.value,
                                })
                              }
                              placeholder="Enter your phone number"
                              disabled={isSubmitting}
                            />
                          </Field>

                          <Field
                            className={styles.formField}
                            label="Resume"
                            required
                            validationState={
                              formErrors.resume ? "error" : undefined
                            }
                            validationMessage={formErrors.resume}
                          >
                            <input
                              type="file"
                              id="resume-upload"
                              accept=".pdf,.doc,.docx"
                              onChange={handleFileUpload}
                              style={{ display: "none" }}
                              disabled={isSubmitting}
                            />
                            {!applicationData.resume ? (
                              <label
                                htmlFor="resume-upload"
                                className={styles.uploadArea}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                style={{
                                  cursor: isSubmitting
                                    ? "not-allowed"
                                    : "pointer",
                                  opacity: isSubmitting ? 0.6 : 1,
                                }}
                              >
                                <CloudArrowUp24Regular
                                  className={styles.uploadIcon}
                                />
                                <div>
                                  <Text size={400} weight="semibold">
                                    Click to upload or drag and drop
                                  </Text>
                                </div>
                                <div>
                                  <Caption1>PDF, DOC, DOCX (Max 5MB)</Caption1>
                                </div>
                              </label>
                            ) : (
                              <div className={styles.uploadedFile}>
                                <DocumentPdf24Regular
                                  className={styles.fileIcon}
                                />
                                <span className={styles.fileName}>
                                  {applicationData.resume.name}
                                </span>
                                {!isSubmitting && (
                                  <Dismiss24Regular
                                    className={styles.removeFileButton}
                                    onClick={removeFile}
                                  />
                                )}
                              </div>
                            )}
                          </Field>

                          <div className={styles.recaptchaNotice}>
                            This site is protected by reCAPTCHA and the Google{" "}
                            <a
                              href="https://policies.google.com/privacy"
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#0066cc" }}
                            >
                              Privacy Policy
                            </a>{" "}
                            and{" "}
                            <a
                              href="https://policies.google.com/terms"
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#0066cc" }}
                            >
                              Terms of Service
                            </a>{" "}
                            apply.
                          </div>
                        </form>
                      </DialogContent>
                      <DialogActions>
                        <DialogTrigger disableButtonEnhancement>
                          <Button
                            appearance="secondary"
                            disabled={isSubmitting}
                          >
                            Cancel
                          </Button>
                        </DialogTrigger>
                        <Button
                          appearance="primary"
                          onClick={handleSubmit}
                          disabled={isSubmitting}
                          className="!bg-[#ff6600] hover:!bg-[#e65c00]"
                        >
                          {isSubmitting ? (
                            <>
                              <Spinner
                                size="tiny"
                                style={{ marginRight: "8px" }}
                              />
                              Submitting...
                            </>
                          ) : (
                            "Submit Application"
                          )}
                        </Button>
                      </DialogActions>
                    </DialogBody>
                  </DialogSurface>
                </Dialog>

                <button
                  className={styles.shareButton}
                  onClick={handleSendEmail}
                >
                  <Share24Regular style={{ marginRight: "8px" }} />
                  Share via email
                </button>
              </div>
            </div>
          )}

          {/* Job Information Card */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.sectionTitle}>Job Information</h3>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <Calendar24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Date Posted</div>
                  <div className={styles.infoValue}>
                    {formatDate(jobData.targetDate)}
                  </div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Briefcase24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Experience Level</div>
                  <div className={styles.infoValue}>
                    {jobData.workExperience} Years
                  </div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Money24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Salary Range</div>
                  <div className={styles.infoValue}>
                    {formatSalaryDisplay(jobData)}
                  </div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <People24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Number of Openings</div>
                  <div className={styles.infoValue}>
                    {jobData.numPositions} Position
                    {jobData.numPositions > 1 ? "s" : ""}
                  </div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Clock24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Employment Type</div>
                  <div className={styles.infoValue}>{jobData.jobNature}</div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Building24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Department</div>
                  <div className={styles.infoValue}>{jobData.department}</div>
                </div>
              </div>

              <div className={styles.infoItem}>
                <Location24Regular className={styles.infoIcon} />
                <div className={styles.infoContent}>
                  <div className={styles.infoLabel}>Location</div>
                  <div className={styles.infoValue}>{jobData.location}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobPreview;
