import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardPreview,
  CardFooter,
  Button,
  Checkbox,
  Badge,
  Caption1,
  Body1Strong,
  Persona,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
  Divider,
  Text,
  Tooltip,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Label,
  Textarea,
  Field,
  Input,
  Toast,
  ToastTitle,
  ToastBody,
  useToastController,
  Toaster,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Body1,
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
  partitionAvatarGroupItems,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
  FluentProvider,
  OverlayDrawer,
} from "@fluentui/react-components";
import {
  CalendarClock24Regular,
  ChevronRight20Regular,
  CheckmarkCircle20Filled,
  Clock20Regular,
  Edit20Regular,
  CalendarLtr20Regular,
  PersonAvailable20Regular,
  BookOpen20Regular,
  BriefcaseSearch20Regular,
  MoreHorizontal20Regular,
  Add20Regular,
  Dismiss20Regular,
  DismissCircle20Filled,
  History20Regular,
  Video20Regular,
  Phone20Regular,
  Building20Regular,
  Warning20Regular,
  ChevronDown20Regular,
  ChevronUp20Regular,
  DismissCircle20Regular,
  PhoneCheckmark20Filled,
  Link24Regular,
  Copy24Regular,
  Send24Regular,
  DocumentRegular,
  LocationRegular,
  PeopleCommunityRegular,
  DismissRegular,
} from "@fluentui/react-icons";
import { useId } from "react";
import { Applicant } from "../../Types/interview";
import {
  generateBGVToken,
  BGVTokenData,
  generateBGVTokenForApplicant,
  checkExistingBGVToken,
  ExistingTokenData,
} from "../../Services/BGVServices";
import { ApplicantDrawer } from "../Pages/ApplicantDrawer";

interface ApplicantCardProps {
  jobId: string;
  applicant: Applicant;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  onSchedule?: () => void;
  onNavigate?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onReschedule?: (interviewId: string) => void;
  onCancelInterview?: (interviewId: string) => void;
  isDraggable?: boolean;
  showActions?: boolean;
  compact?: boolean;
  onApprove?: (applicant: Applicant) => void;
  onReject?: (applicant: Applicant, reason: string) => void;
  isManualStage?: boolean;
  currentStage?: {
    name: string;
    description?: string;
  } | null;
}

const ApplicantCard: React.FC<ApplicantCardProps> = ({
  jobId,
  applicant,
  isSelected = false,
  onSelect,
  onSchedule,
  onNavigate,
  onDragStart,
  onEdit,
  onReschedule,
  onCancelInterview,
  onApprove,
  onReject,
  isDraggable = false,
  showActions = true,
  compact = true,
  isManualStage = false,
  currentStage = null,
}) => {
  const [showAllInterviews, setShowAllInterviews] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // BGV Token Generator States
  const [showBGVDialog, setShowBGVDialog] = useState(false);
  const [expiryDays, setExpiryDays] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedToken, setGeneratedToken] = useState<BGVTokenData | null>(
    null
  );
  const [
    selectedApplicant,
    setSelectedApplicant,
  ]: any = useState<Applicant | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [bgvRequestId, setBgvRequestId] = useState<string>("");
  const [bgvStatusInfo, setBgvStatusInfo] = useState<{
    hasSubmittedBGV: boolean;
    submissionDate?: string;
    bgvRequestId?: string;
    status?: string;
  } | null>(null);
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);
  const [
    existingTokenData,
    setExistingTokenData,
  ] = useState<ExistingTokenData | null>(null);
  const [isCheckingToken, setIsCheckingToken] = useState(false);

  // Check for existing token when BGV dialog opens
  useEffect(() => {
    if (showBGVDialog && !existingTokenData) {
      checkForExistingToken();
    }
  }, [showBGVDialog]);

  const checkBGVStatusForHired = async () => {
    try {
      const result = await checkExistingBGVToken(applicant.ID);
      if (result.success && result.data?.tokenData) {
        const tokenData = result.data.tokenData;
        setBgvStatusInfo({
          hasSubmittedBGV: tokenData.IsUsed || tokenData.TokenStatus === "USED",
          submissionDate: tokenData.UsedDate,
          bgvRequestId: tokenData.BGVFormattedID,
          status: tokenData.BGVStatus,
        });
      }
    } catch (error) {
      console.error("Error checking BGV status for hired candidate:", error);
    }
  };
  const isHired = applicant.currentPipeline?.stage?.stageName === "Hired";

  useEffect(() => {
    if (isHired && !bgvStatusInfo) {
      checkBGVStatusForHired();
    }
  }, [isHired]);

  const checkForExistingToken = async () => {
    setIsCheckingToken(true);
    try {
      const result = await checkExistingBGVToken(applicant.ID);
      if (result.success) {
        setExistingTokenData(result.data || null);
      }
    } catch (error) {
      console.error("Error checking existing token:", error);
    } finally {
      setIsCheckingToken(false);
    }
  };

  const handleGenerateBGVToken = async (forceRegenerate: boolean = false) => {
    if (!applicant.firstName || !applicant.lastName || !applicant.email) {
      dispatchToast(
        <Toast>
          <ToastTitle>Missing Information</ToastTitle>
          <ToastBody>
            Applicant must have first name, last name, and email to generate BGV
            form.
          </ToastBody>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateBGVTokenForApplicant(
        applicant.ID,
        applicant.firstName,
        applicant.lastName,
        applicant.email,
        expiryDays,
        forceRegenerate
      );

      if (result.success && result.data) {
        setGeneratedToken(result.data);
        setExistingTokenData(null);

        // Check if token was extended
        const action = result.isExtended ? "extended" : "generated";
        const title = result.isExtended
          ? "BGV Token Extended"
          : "BGV Token Generated";

        dispatchToast(
          <Toast>
            <ToastTitle>{title}</ToastTitle>
            <ToastBody>
              {result.isExtended
                ? `Expired token has been extended successfully. New expiry: ${new Date(
                    result.data.ExpiryDate
                  ).toLocaleDateString()}`
                : `BGV form URL has been generated successfully. BGV Request ID: ${result.data.BGVFormattedID}`}
            </ToastBody>
          </Toast>,
          { intent: "success" }
        );
      } else {
        throw new Error(result.message || "Failed to generate token");
      }
    } catch (error) {
      console.error("Error generating BGV token:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Generation Failed</ToastTitle>
          <ToastBody>
            {error instanceof Error ? error.message : "An error occurred"}
          </ToastBody>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleViewDetails = (applicant: Applicant) => {
    console.log(applicant);
    setSelectedApplicant(applicant);
    setIsDrawerOpen(true);
  };

  const resetBGVDialog = () => {
    setGeneratedToken(null);
    setExistingTokenData(null);
    setExpiryDays(30);
  };

  const getExistingTokenUrl = (token: string) => {
    const baseUrl = window.location.origin;
    return `https://localhost:53000/index_Public.html#/BGV/${token}`;
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ""}${
      lastName?.charAt(0) || ""
    }`.toUpperCase();
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return { date: "N/A", time: "N/A" };

    try {
      const date = new Date(dateString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const isTomorrow =
        new Date(now.getTime() + 24 * 60 * 60 * 1000).toDateString() ===
        date.toDateString();

      let dateDisplay = date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });

      if (isToday) dateDisplay = "Today";
      else if (isTomorrow) dateDisplay = "Tomorrow";

      return {
        date: dateDisplay,
        time: date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        isUpcoming: date > now,
        isPast: date < now,
      };
    } catch (error) {
      console.warn("Invalid date format:", dateString);
      return {
        date: "Invalid Date",
        time: "",
        isUpcoming: false,
        isPast: false,
      };
    }
  };

  const getInterviewTypeIcon = (type: string) => {
    switch (type) {
      case "phone":
        return <Phone20Regular className="w-4 h-4" />;
      case "video":
        return <Video20Regular className="w-4 h-4" />;
      case "in-person":
        return <Building20Regular className="w-4 h-4" />;
      default:
        return <CalendarClock24Regular className="w-4 h-4" />;
    }
  };

  const getOverallInterviewStatus = () => {
    const status = applicant.currentPipeline?.status || "Pending";

    if (status === "Hired") {
      return {
        badge: (
          <Badge
            appearance="filled"
            color="success"
            icon={<PhoneCheckmark20Filled />}
          >
            Hired
          </Badge>
        ),
        priority: 0,
      };
    }

    if (isManualStage) {
      if (status === "Completed") {
        return {
          badge: (
            <Badge
              appearance="filled"
              color="success"
              icon={<CheckmarkCircle20Filled />}
            >
              Approved
            </Badge>
          ),
          priority: 1,
        };
      }

      if (status === "Rejected") {
        return {
          badge: (
            <Badge
              appearance="filled"
              color="danger"
              icon={<DismissCircle20Filled />}
            >
              Rejected
            </Badge>
          ),
          priority: 3,
        };
      }

      return {
        badge: (
          <Badge appearance="outline" color="warning">
            Pending Review
          </Badge>
        ),
        priority: 2,
      };
    }

    const scheduled = applicant.scheduledInterviews?.length || 0;
    const completed = applicant.completedInterviews?.length || 0;
    const cancelled = applicant.cancelledInterviews?.length || 0;

    if (completed > 0) {
      return {
        badge: (
          <Badge
            appearance="filled"
            color="success"
            icon={<CheckmarkCircle20Filled />}
          >
            Completed
          </Badge>
        ),
        priority: 1,
      };
    }

    if (scheduled > 0) {
      const upcomingCount =
        applicant.scheduledInterviews?.filter(
          (interview) => new Date(interview.scheduledDateTime) > new Date()
        ).length || 0;

      return {
        badge: (
          <Badge appearance="filled" color="brand">
            {upcomingCount > 0
              ? `${upcomingCount} Scheduled`
              : `${scheduled} Past Due`}
          </Badge>
        ),
        priority: upcomingCount > 0 ? 2 : 4,
      };
    }

    if (cancelled > 0) {
      return {
        badge: (
          <Badge appearance="outline" color="danger">
            {cancelled} Cancelled
          </Badge>
        ),
        priority: 5,
      };
    }

    return {
      badge: (
        <Badge appearance="outline" color="informative">
          No Interviews
        </Badge>
      ),
      priority: 6,
    };
  };

  const getAllInterviews = () => {
    const all = [
      ...(applicant.scheduledInterviews || []).map((interview) => ({
        ...interview,
        status: "Scheduled",
      })),
      ...(applicant.completedInterviews || []).map((interview) => ({
        ...interview,
        status: "Completed",
      })),
      ...(applicant.cancelledInterviews || []).map((interview) => ({
        ...interview,
        status: "Cancelled",
      })),
    ].sort(
      (a, b) =>
        new Date(b.scheduledDateTime).getTime() -
        new Date(a.scheduledDateTime).getTime()
    );

    return all;
  };

  const handleCopyBGVUrl = async () => {
    if (!generatedToken) return;

    try {
      await navigator.clipboard.writeText(generatedToken.bgvUrl);
      dispatchToast(
        <Toast>
          <ToastTitle>URL Copied</ToastTitle>
          <ToastBody>BGV form URL has been copied to clipboard.</ToastBody>
        </Toast>,
        { intent: "success" }
      );
    } catch (error) {
      console.error("Error copying URL:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Copy Failed</ToastTitle>
          <ToastBody>Failed to copy URL to clipboard.</ToastBody>
        </Toast>,
        { intent: "error" }
      );
    }
  };

  const handleSendBGVEmail = () => {
    if (!generatedToken || !applicant.email) return;

    const subject = encodeURIComponent("BGV Form - Action Required");
    const body = encodeURIComponent(`
Dear ${applicant.firstName} ${applicant.lastName},

Congratulations on your successful selection! Please complete your Background Verification form by clicking the link below:

${generatedToken.bgvUrl}

Important Notes:
- This link will expire on ${new Date(
      generatedToken.ExpiryDate
    ).toLocaleDateString()}
- The form can only be submitted once
- Please ensure all information is accurate before submitting

If you have any questions, please contact HR.

Best regards,
HR Team
    `);

    const mailtoUrl = `mailto:${applicant.email}?subject=${subject}&body=${body}`;
    window.open(mailtoUrl);
  };

  const handleBGVClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowBGVDialog(true);
  };

  const getCardClasses = () => {
    const baseClasses = [
      "transition-all duration-300 ease-out cursor-pointer",
      "hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1",
      compact ? "min-h-[160px] min-w-[300px]" : "min-h-[200px]",
      "max-w-sm w-full",
    ];

    if (isSelected) {
      baseClasses.push(
        "bg-gradient-to-br from-blue-50 to-indigo-50",
        "border-2 border-blue-500",
        "shadow-lg shadow-blue-500/20"
      );
    } else {
      baseClasses.push("border border-gray-200 bg-white");
    }

    return baseClasses.filter(Boolean).join(" ");
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    if (
      target.closest("button") ||
      target.closest('input[type="checkbox"]') ||
      target.closest('[role="checkbox"]') ||
      target.closest('[role="menuitem"]') ||
      target.closest("a") ||
      target.closest("[tabindex]")
    ) {
      return;
    }

    if (onSelect) {
      onSelect(!isSelected);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", applicant.ID);
    onDragStart?.(e);
  };

  const handleScheduleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSchedule?.();
  };

  const handleApproveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onApprove?.(applicant);
  };

  const handleRejectClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = () => {
    onReject?.(applicant, rejectReason);
    setShowRejectDialog(false);
    setRejectReason("");
  };

  const handleRescheduleClick = (interviewId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onReschedule?.(interviewId);
  };

  const handleCancelClick = (interviewId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCancelInterview?.(interviewId);
  };

  const allInterviews = getAllInterviews();
  const statusInfo = getOverallInterviewStatus();
  const visibleInterviews = showAllInterviews
    ? allInterviews
    : allInterviews.slice(0, 2);

  // Check if applicant is hired

  const renderInterviewCard = (interview: any, index: number) => {
    console.log(interview);
    const dateTimeInfo = formatDateTime(interview.scheduledDateTime);
    const isScheduled = interview.status === "Scheduled";
    const isCompleted = interview.status === "Completed";
    const isCancelled = interview.status === "Cancelled";

    return (
      <div
        key={interview.interviewId || index}
        className={`rounded-lg p-3 border ${
          isCompleted
            ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
            : isCancelled
            ? "bg-gradient-to-r from-red-50 to-rose-50 border-red-200"
            : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Body1Strong
              className={`font-semibold ${
                isCompleted
                  ? "text-green-900"
                  : isCancelled
                  ? "text-red-900"
                  : "text-blue-900"
              }`}
            >
              {interview.title || `Interview ${index + 1}`}
            </Body1Strong>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              appearance="tint"
              color={isCompleted ? "success" : isCancelled ? "danger" : "brand"}
              style={{ zIndex: 1 }}
              size="small"
            >
              {interview.status}
            </Badge>
            <Tooltip
              content={interview.type || "Cancelled"}
              relationship="label"
            >
              {getInterviewTypeIcon(interview.type)}
            </Tooltip>

            {/* <Caption1
              className={`font-medium capitalize ${
                isCompleted
                  ? "text-green-700"
                  : isCancelled
                  ? "text-red-700"
                  : "text-blue-700"
              }`}
            >
              {interview.type}
            </Caption1> */}
          </div>
        </div>

        <div className="space-y-2 ">
          <div className="flex items-center gap-3">
            <CalendarClock24Regular
              className={`w-4 h-4 shrink-0 ${
                isCompleted
                  ? "text-green-600"
                  : isCancelled
                  ? "text-red-600"
                  : "text-blue-600"
              }`}
            />
            <div className="flex items-center gap-2">
              <Caption1 className="text-gray-700 font-medium">
                {dateTimeInfo.date}{" "}
                <Caption1 className="text-gray-600">
                  at {dateTimeInfo.time}
                </Caption1>
              </Caption1>

              {dateTimeInfo.isPast && isScheduled && (
                <Warning20Regular
                  className="w-4 h-4 text-orange-500"
                  title="Past due"
                />
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock20Regular
              className={`w-4 h-4 shrink-0 ${
                isCompleted
                  ? "text-green-600"
                  : isCancelled
                  ? "text-red-600"
                  : "text-blue-600"
              }`}
            />
            <Caption1 className="text-gray-600">
              {interview.duration} minutes
            </Caption1>
          </div>

          {interview.location && (
            <div className="flex items-center gap-3">
              <LocationRegular
                className={`w-4 h-4 shrink-0 ${
                  isCompleted
                    ? "text-green-600"
                    : isCancelled
                    ? "text-red-600"
                    : "text-blue-600"
                }`}
              />
              <Caption1 className="text-gray-600 ">
                {interview.location}
              </Caption1>
            </div>
          )}

          {interview.interviewers && interview.interviewers.length > 0 && (
            <div className="flex items-center gap-3">
              <PeopleCommunityRegular
                className={`w-4 h-4 shrink-0 ${
                  isCompleted
                    ? "text-green-600"
                    : isCancelled
                    ? "text-red-600"
                    : "text-blue-600"
                }`}
              />
              <div className="flex items-center gap-3">
                {(() => {
                  // Extract display names for avatars
                  const interviewerNames = interview.interviewers.map(
                    (i: {
                      id: string;
                      displayName: string;
                      email: string;
                      isPrimary: boolean;
                      role: string;
                    }) => i.displayName
                  );

                  const {
                    inlineItems,
                    overflowItems,
                  }: any = partitionAvatarGroupItems({
                    items: interviewerNames,
                    layout: "stack",
                  });

                  return (
                    <AvatarGroup size={24} layout="stack" key="interviewers">
                      {inlineItems.map((name: string) => (
                        <AvatarGroupItem name={name} key={name} />
                      ))}
                      {overflowItems && (
                        <AvatarGroupPopover>
                          {overflowItems.map((name: string) => (
                            <AvatarGroupItem name={name} key={name} />
                          ))}
                        </AvatarGroupPopover>
                      )}
                    </AvatarGroup>
                  );
                })()}
              </div>
            </div>
          )}
        </div>

        {!isManualStage &&
          !isHired &&
          isScheduled &&
          (onReschedule || onCancelInterview) && (
            <div className="flex gap-2 pt-2 mt-3 border-t border-gray-200">
              {onReschedule && (
                <Button
                  size="small"
                  appearance="outline"
                  onClick={(e) =>
                    handleRescheduleClick(interview.interviewId, e)
                  }
                  icon={<Edit20Regular />}
                >
                  Reschedule
                </Button>
              )}
              {onCancelInterview && (
                <Button
                  size="small"
                  appearance="subtle"
                  onClick={(e) => handleCancelClick(interview.interviewId, e)}
                  icon={<Dismiss20Regular />}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}
      </div>
    );
  };

  const renderHiredContent = () => {
    return (
      <div className="rounded-lg p-4 mb-4 border bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center justify-between mb-3">
          <Body1Strong className="text-green-900 font-semibold">
            🎉 Congratulations! Candidate Hired
          </Body1Strong>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <PhoneCheckmark20Filled className="w-4 h-4 shrink-0 text-green-600" />
            <Caption1 className="text-green-700 font-medium">
              Successfully completed the hiring process
            </Caption1>
          </div>

          <div className="flex items-center gap-3">
            <CalendarClock24Regular className="w-4 h-4 shrink-0 text-green-600" />
            <Caption1 className="text-gray-600">
              Hired on:{" "}
              {new Date(
                applicant.currentPipeline?.createdAt || applicant.ModifiedAt
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Caption1>
          </div>

          {currentStage?.name && (
            <div className="flex items-center gap-3">
              <Caption1 className="text-gray-600">
                Final Stage: {currentStage.name}
              </Caption1>
            </div>
          )}

          {/* BGV Status Display */}
          {bgvStatusInfo?.hasSubmittedBGV && bgvStatusInfo.submissionDate ? (
            <div className="pt-2 border-t border-green-200">
              <div className="rounded-lg p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckmarkCircle20Filled className="w-4 h-4 text-blue-600" />
                  <Body1Strong className="text-blue-900">
                    BGV Form Submitted
                  </Body1Strong>
                  {bgvStatusInfo.bgvRequestId && (
                    <Badge appearance="tint" color="brand" size="small">
                      {bgvStatusInfo.bgvRequestId}
                    </Badge>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <CalendarClock24Regular className="w-4 h-4 shrink-0 text-blue-600" />
                    <Caption1 className="text-blue-700 font-medium">
                      Submitted on:{" "}
                      {new Date(
                        bgvStatusInfo.submissionDate
                      ).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </Caption1>
                  </div>

                  {bgvStatusInfo.status && (
                    <div className="flex items-center gap-3">
                      <DocumentRegular className="w-4 h-4 shrink-0 text-blue-600" />
                      <Caption1 className="text-blue-700">
                        Status: {bgvStatusInfo.status}
                      </Caption1>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* BGV Action Button - Only show if BGV not submitted */
            <div className="pt-2 border-t border-green-200">
              <Button
                size="small"
                appearance="primary"
                onClick={handleBGVClick}
                icon={<DocumentRegular />}
                className="bg-green-600 hover:bg-green-700"
              >
                Generate BGV Form
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderManualStageContent = () => {
    const status = applicant.currentPipeline?.status || "Pending";

    return (
      <div className="rounded-lg p-4 border bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
        <div className="flex items-center justify-between mb-3">
          <Body1Strong className="text-amber-900 font-semibold">
            Manual Review Required
          </Body1Strong>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <CalendarClock24Regular className="w-4 h-4 shrink-0 text-gray-500" />
            <Caption1 className="text-gray-600">
              In stage since:{" "}
              {new Date(
                applicant.currentPipeline?.createdAt || applicant.CreatedAt
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Caption1>
          </div>

          {currentStage?.description && (
            <div className="flex items-center gap-3">
              <Caption1 className="text-gray-600">
                {currentStage.description}
              </Caption1>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Card
        // draggable={isDraggable}
        // onDragStart={handleDragStart}
        onClick={handleCardClick}
        className={getCardClasses()}
        appearance="filled"
        size="medium"
        style={{ borderRadius: "10px" }}
      >
        {/* Header with selection and status */}
        <CardHeader
          image={
            <>
              {isHired ? (
                <></>
              ) : (
                <>
                  {onSelect && (
                    <div className="flex items-center">
                      <Checkbox
                        checked={isSelected}
                        onChange={(e, data) => {
                          e.stopPropagation();
                          onSelect(!!data.checked);
                        }}
                        className="transition-transform hover:scale-110"
                      />
                    </div>
                  )}
                </>
              )}
            </>
          }
          header={
            <div className="flex items-center justify-between w-full min-w-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Persona
                  name={`${applicant.firstName} ${applicant.lastName}`}
                  avatar={{
                    initials: getInitials(
                      applicant.firstName,
                      applicant.lastName
                    ),
                  }}
                  secondaryText={applicant.ApplicantCode}
                  size="medium"
                  textAlignment="start"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {statusInfo.badge}
              </div>
            </div>
          }
        />

        {/* Preview Section */}
        <CardPreview className="px-4">
          {isHired ? (
            renderHiredContent()
          ) : isManualStage ? (
            renderManualStageContent()
          ) : allInterviews.length > 0 ? (
            <div className="space-y-3">
              {visibleInterviews.map((interview, index) =>
                renderInterviewCard(interview, index)
              )}

              {allInterviews.length > 2 && (
                <div className="flex justify-center pt-2">
                  <Button
                    appearance="subtle"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllInterviews(!showAllInterviews);
                    }}
                    icon={
                      showAllInterviews ? (
                        <ChevronUp20Regular />
                      ) : (
                        <ChevronDown20Regular />
                      )
                    }
                  >
                    {showAllInterviews
                      ? `Show Less`
                      : `Show ${allInterviews.length - 2} More Interviews`}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg p-4 border bg-gradient-to-r from-gray-50 to-slate-50 border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <Body1Strong className="text-gray-900 font-semibold">
                  Application Details
                </Body1Strong>
                <Badge appearance="tint" color="informative">
                  <Caption1>New Application</Caption1>
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <BriefcaseSearch20Regular className="w-4 h-4 shrink-0 text-blue-600" />
                  <Caption1 className="text-gray-700">
                    {applicant.experienced ? "Experienced" : "Fresher"}
                  </Caption1>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarClock24Regular className="w-4 h-4 shrink-0 text-gray-500" />
                  <Caption1 className="text-gray-600">
                    Applied:{" "}
                    {new Date(applicant.CreatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </Caption1>
                </div>

                {applicant.currentPipeline?.stage && (
                  <div className="flex items-center gap-3">
                    <PersonAvailable20Regular className="w-4 h-4 shrink-0 text-green-600" />
                    <Caption1 className="text-gray-600">
                      Stage: {applicant.currentPipeline.stage.stageName}
                    </Caption1>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardPreview>

        {/* Footer Actions - Hide for hired applicants */}
        {showActions && !isHired && (
          <CardFooter className="px-1 pb-2 flex gap-2 justify-between">
            <div className="flex gap-2">
              {isManualStage ? (
                <>
                  <Button
                    size="small"
                    appearance="primary"
                    onClick={handleApproveClick}
                    icon={<CheckmarkCircle20Filled />}
                    disabled={applicant.currentPipeline?.status === "Completed"}
                  >
                    Approve
                  </Button>
                  <Button
                    size="small"
                    appearance="outline"
                    onClick={handleRejectClick}
                    disabled={applicant.currentPipeline?.status === "Rejected"}
                  >
                    Reject
                  </Button>
                </>
              ) : (
                <Button
                  size="small"
                  appearance="primary"
                  onClick={handleScheduleClick}
                  icon={<Add20Regular />}
                >
                  Schedule New
                </Button>
              )}
            </div>

            <div className="flex gap-1">
              {onEdit && (
                <Tooltip content="Edit Applicant" relationship="label">
                  <Button
                    size="small"
                    appearance="subtle"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onEdit();
                    }}
                    icon={<Edit20Regular />}
                  />
                </Tooltip>
              )}

              {onNavigate && (
                <Tooltip content="View Details" relationship="label">
                  <Button
                    size="small"
                    appearance="outline"
                    onClick={(e) => {
                      handleViewDetails(applicant);
                    }}
                    icon={<ChevronRight20Regular />}
                  />
                </Tooltip>
              )}
            </div>
          </CardFooter>
        )}
      </Card>

      {/* BGV Token Generator Dialog */}
      <Dialog
        open={showBGVDialog}
        onOpenChange={(_, data) => {
          setShowBGVDialog(!!data?.open);
          if (!data?.open) {
            resetBGVDialog();
          }
        }}
      >
        <DialogSurface style={{ maxWidth: "700px", width: "90vw" }}>
          <DialogTitle>
            <div className="flex items-center gap-3">
              <Link24Regular className="text-blue-600" />
              BGV Form Management
            </div>
          </DialogTitle>
          <DialogBody>
            <DialogContent>
              <div className="space-y-4">
                {/* Candidate Information */}
                <div className="rounded-lg p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                  <div className="space-y-1">
                    <Persona
                      textAlignment="start"
                      name={`${applicant.firstName} ${applicant.lastName}`}
                      presence={{ status: "available" }}
                      secondaryText={applicant.email || "Not provided "}
                      tertiaryText={applicant.ApplicantCode}
                      avatar={{ color: "colorful" }}
                      size="large"
                    />
                  </div>
                </div>

                {/* Loading State */}
                {isCheckingToken && (
                  <div className="flex items-center justify-center p-4">
                    <Spinner />
                    <Body1 className="ml-3">
                      Checking existing BGV tokens...
                    </Body1>
                  </div>
                )}

                {!isCheckingToken &&
                  existingTokenData?.hasExistingToken &&
                  existingTokenData.tokenData && (
                    <div className="rounded-lg p-4 mb-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200">
                      <div className="flex items-center justify-between mb-3">
                        <Body1Strong className="text-orange-900">
                          BGV Status
                        </Body1Strong>
                        <Badge
                          appearance="filled"
                          color={
                            existingTokenData.tokenData.TokenStatus === "VALID"
                              ? "success"
                              : existingTokenData.tokenData.TokenStatus ===
                                "USED"
                              ? "informative"
                              : existingTokenData.tokenData.TokenStatus ===
                                "EXPIRED"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {existingTokenData.tokenData.TokenStatus === "USED"
                            ? "BGV Submitted"
                            : existingTokenData.tokenData.TokenStatus}
                        </Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="grid grid-cols-2 gap-4">
                          <Caption1 className="text-orange-800">
                            <strong>BGV Request ID:</strong>{" "}
                            {existingTokenData.tokenData.BGVFormattedID}
                          </Caption1>
                          <Caption1 className="text-orange-800">
                            <strong>BGV Status:</strong>{" "}
                            {existingTokenData.tokenData.BGVStatus}
                          </Caption1>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <Caption1 className="text-orange-800">
                            <strong>Created:</strong>{" "}
                            {new Date(
                              existingTokenData.tokenData.CreatedDate
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Caption1>
                          <Caption1 className="text-orange-800">
                            <strong>Expires:</strong>{" "}
                            {new Date(
                              existingTokenData.tokenData.ExpiryDate
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Caption1>
                        </div>

                        {/* Show submission date when BGV is completed */}
                        {existingTokenData.tokenData.IsUsed &&
                          existingTokenData.tokenData.UsedDate && (
                            <div className="pt-2 border-t border-orange-200">
                              <div className="flex items-center gap-2">
                                <CheckmarkCircle20Filled className="w-4 h-4 text-green-600" />
                                <Caption1 className="text-green-800 font-medium">
                                  <strong>BGV Submitted on:</strong>{" "}
                                  {new Date(
                                    existingTokenData.tokenData.UsedDate
                                  ).toLocaleDateString("en-US", {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </Caption1>
                              </div>
                            </div>
                          )}
                      </div>

                      {/* Actions based on status */}
                      {existingTokenData.tokenData.TokenStatus === "VALID" && (
                        <div className="space-y-3">
                          <Field label="BGV Form URL">
                            <div className="flex gap-2">
                              <Input
                                value={getExistingTokenUrl(
                                  existingTokenData.tokenData.Token
                                )}
                                readOnly
                                className="flex-1"
                              />
                              <Tooltip content="Copy URL" relationship="label">
                                <Button
                                  icon={<Copy24Regular />}
                                  onClick={async () => {
                                    try {
                                      await navigator.clipboard.writeText(
                                        getExistingTokenUrl(
                                          existingTokenData.tokenData!.Token
                                        )
                                      );
                                      dispatchToast(
                                        <Toast>
                                          <ToastTitle>URL Copied</ToastTitle>
                                          <ToastBody>
                                            BGV form URL copied to clipboard.
                                          </ToastBody>
                                        </Toast>,
                                        { intent: "success" }
                                      );
                                    } catch (error) {
                                      console.error(
                                        "Error copying URL:",
                                        error
                                      );
                                    }
                                  }}
                                  appearance="outline"
                                />
                              </Tooltip>
                            </div>
                          </Field>

                          <div className="flex gap-2">
                            {applicant.email && (
                              <Button
                                appearance="outline"
                                icon={<Send24Regular />}
                                onClick={() => {
                                  const subject = encodeURIComponent(
                                    "BGV Form - Action Required"
                                  );
                                  const body = encodeURIComponent(`
Dear ${applicant.firstName} ${applicant.lastName},

Please complete your Background Verification form by clicking the link below:

${getExistingTokenUrl(existingTokenData.tokenData!.Token)}

Important Notes:
- This link will expire on ${new Date(
                                    existingTokenData.tokenData!.ExpiryDate
                                  ).toLocaleDateString()}
- The form can only be submitted once
- Your BGV Reference ID: ${existingTokenData.tokenData!.BGVFormattedID}

Best regards,
HR Team
                                `);

                                  const mailtoUrl = `mailto:${applicant.email}?subject=${subject}&body=${body}`;
                                  window.open(mailtoUrl);
                                }}
                                className="flex-1"
                              >
                                Send Reminder Email
                              </Button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Show completion message for submitted BGVs */}
                      {existingTokenData.tokenData.TokenStatus === "USED" && (
                        <div className="pt-3 border-t border-orange-200">
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200">
                            <CheckmarkCircle20Filled className="w-5 h-5 text-green-600" />
                            <div>
                              <Body1Strong className="text-green-800">
                                BGV Form Successfully Submitted
                              </Body1Strong>
                              <Caption1 className="text-green-700 block">
                                The candidate has completed their background
                                verification form.
                              </Caption1>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Show expiration message for expired tokens */}
                      {existingTokenData?.tokenData?.TokenStatus ===
                        "EXPIRED" && (
                        <div className="pt-3 border-t border-orange-200">
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                            <DismissCircle20Filled className="w-5 h-5 text-red-600" />
                            <div className="flex-1">
                              <Body1Strong className="text-red-800">
                                BGV Token Expired
                              </Body1Strong>
                              <div>
                                <Caption1 className="text-red-700 block">
                                  This token expired on{" "}
                                  {new Date(
                                    existingTokenData.tokenData.ExpiryDate
                                  ).toLocaleDateString()}
                                </Caption1>
                              </div>
                            </div>
                          </div>

                          {/* Option to extend the expired token */}
                          <div className="mt-3 space-y-2">
                            <Field label="Extend Token Validity (Days)">
                              <Input
                                type="number"
                                value={expiryDays.toString()}
                                onChange={(e) =>
                                  setExpiryDays(parseInt(e.target.value) || 30)
                                }
                                min="1"
                                max="365"
                              />
                            </Field>

                            <div className="flex gap-2">
                              <Button
                                appearance="primary"
                                size="small"
                                onClick={() => handleGenerateBGVToken(false)}
                                disabled={isGenerating}
                                icon={
                                  isGenerating ? (
                                    <Spinner size="tiny" />
                                  ) : (
                                    <Link24Regular />
                                  )
                                }
                                className="flex-1"
                              >
                                {isGenerating
                                  ? "Extending Token..."
                                  : "Extend Expired Token"}
                              </Button>

                              {/* <Tooltip
                                content="Generate a completely new token instead"
                                relationship="label"
                              >
                                <Button
                                  appearance="outline"
                                  size="small"
                                  onClick={() => handleGenerateBGVToken(true)}
                                  disabled={isGenerating}
                                >
                                  Generate New
                                </Button>
                              </Tooltip> */}
                            </div>

                            <Caption1 className="text-gray-600 block text-center">
                              💡 Extending will keep the same token URL and just
                              update the expiry date
                            </Caption1>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {/* Validation Message for Missing Data */}
                {(!applicant.firstName ||
                  !applicant.lastName ||
                  !applicant.email) && (
                  <MessageBar intent="warning">
                    <MessageBarBody>
                      <MessageBarTitle>
                        Missing Required Information
                      </MessageBarTitle>
                      Please ensure the candidate has first name, last name, and
                      email before generating BGV form.
                    </MessageBarBody>
                  </MessageBar>
                )}

                {/* New Token Generation Section */}
                {!isCheckingToken &&
                  (!existingTokenData?.hasExistingToken ||
                    !existingTokenData.tokenData) &&
                  !generatedToken && (
                    <>
                      {/* Expiry Days Input */}
                      <Field
                        label="Link Expiry (Days)"
                        hint="Number of days the BGV form link will remain valid"
                      >
                        <Input
                          type="number"
                          value={expiryDays.toString()}
                          onChange={(e) =>
                            setExpiryDays(parseInt(e.target.value) || 30)
                          }
                          min="1"
                          max="365"
                        />
                      </Field>

                      {/* Auto-generation Notice */}
                      <div className="rounded-lg p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200">
                        <Body1Strong className="text-indigo-900 mb-2 block">
                          New BGV Request Creation
                        </Body1Strong>
                        <div className="space-y-1">
                          <ol type="1">
                            <li>
                              <Caption1 className="text-indigo-800">
                                A new BGV request will be automatically created
                                for this candidate
                              </Caption1>
                            </li>
                            <li>
                              <Caption1 className="text-indigo-800">
                                Only one active BGV token is allowed per
                                applicant
                              </Caption1>
                            </li>
                            <li>
                              <Caption1 className="text-indigo-800">
                                The candidate will receive a unique, secure form
                                link
                              </Caption1>
                            </li>
                          </ol>
                        </div>
                      </div>

                      {/* Generate Button */}
                      <div className="pt-4">
                        <Button
                          appearance="primary"
                          onClick={() => handleGenerateBGVToken(false)}
                          disabled={
                            isGenerating ||
                            !applicant.firstName ||
                            !applicant.lastName ||
                            !applicant.email
                          }
                          icon={
                            isGenerating ? (
                              <Spinner size="tiny" />
                            ) : (
                              <Link24Regular />
                            )
                          }
                          className="w-full"
                        >
                          {isGenerating
                            ? "Creating BGV Request & Generating URL..."
                            : "Generate BGV Form URL"}
                        </Button>
                      </div>
                    </>
                  )}

                {/* Generated Token Display */}
                {generatedToken && (
                  <>
                    {/* Generated URL Display */}
                    <Field label="Generated BGV Form URL">
                      <div className="flex gap-2">
                        <Input
                          value={generatedToken.bgvUrl}
                          readOnly
                          className="flex-1"
                        />
                        <Tooltip content="Copy URL" relationship="label">
                          <Button
                            icon={<Copy24Regular />}
                            onClick={handleCopyBGVUrl}
                            appearance="outline"
                          />
                        </Tooltip>
                      </div>
                    </Field>

                    {/* BGV Request Information */}
                    <div className="rounded-lg p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                      <div className="space-y-1">
                        <Caption1 className="text-green-800 !block">
                          <strong>BGV Request ID:</strong>{" "}
                          {generatedToken.BGVFormattedID}
                        </Caption1>

                        <Caption1 className="text-green-800 !block">
                          <strong>Created:</strong>{" "}
                          {new Date().toLocaleString()}
                        </Caption1>
                        <Caption1 className="text-green-800 !block">
                          <strong>Expires:</strong>{" "}
                          {new Date(generatedToken.ExpiryDate).toLocaleString()}
                        </Caption1>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 my-4">
                      {applicant.email && (
                        <Button
                          appearance="secondary"
                          icon={<Send24Regular />}
                          onClick={handleSendBGVEmail}
                          className="flex-1"
                        >
                          Send Email
                        </Button>
                      )}
                    </div>
                  </>
                )}

                {/* Important Notes */}
              </div>
            </DialogContent>
          </DialogBody>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Close</Button>
            </DialogTrigger>
          </DialogActions>
        </DialogSurface>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={showRejectDialog}
        onOpenChange={(_, data) => setShowRejectDialog(!!data?.open)}
      >
        <DialogSurface>
          <DialogTitle>Reject Applicant</DialogTitle>
          <DialogBody>
            <DialogContent>
              <div className="space-y-4 py-4">
                <div>
                  <Field label={"Reason for rejection (optional):"}>
                    <Textarea
                      id="reject-reason"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Please provide a reason for rejection..."
                      rows={3}
                    />
                  </Field>
                </div>
              </div>
            </DialogContent>
          </DialogBody>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Cancel</Button>
            </DialogTrigger>
            <Button
              appearance="primary"
              onClick={handleRejectConfirm}
              icon={<DismissCircle20Regular />}
            >
              Reject Applicant
            </Button>
          </DialogActions>
        </DialogSurface>
      </Dialog>

      <FluentProvider>
        <OverlayDrawer
          open={isDrawerOpen}
          onOpenChange={(_, { open }) => setIsDrawerOpen(open)}
          position="end"
          size="large"
        >
          <DrawerHeader>
            <DrawerHeaderTitle
              action={
                <Button
                  appearance="subtle"
                  aria-label="Close"
                  icon={<DismissRegular />}
                  onClick={() => setIsDrawerOpen(false)}
                />
              }
            >
              <span className="flex flex-row items-start gap-5">
                <Persona
                  size="huge"
                  name={`${selectedApplicant?.firstName} ${selectedApplicant?.lastName}`}
                  secondaryText={`${selectedApplicant?.ApplicantCode}`}
                  avatar={{ color: "colorful" }}
                />
                <Badge className="mt-1">
                  {selectedApplicant?.currentPipeline?.stage.stageName}
                </Badge>
              </span>
            </DrawerHeaderTitle>
          </DrawerHeader>

          <DrawerBody>
            {selectedApplicant && (
              <ApplicantDrawer jobId={jobId} applicant={selectedApplicant} />
            )}
          </DrawerBody>
        </OverlayDrawer>
      </FluentProvider>

      {/* Toast Container */}
      <Toaster toasterId={toastId} />
    </>
  );
};

export default ApplicantCard;

// components/BGVStatusBadge.tsx

interface BGVStatusBadgeProps {
  status: "VALID" | "USED" | "EXPIRED" | "INACTIVE";
  size?: "small" | "medium" | "large";
}

export const BGVStatusBadge: React.FC<BGVStatusBadgeProps> = ({
  status,
  size = "small",
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case "VALID":
        return {
          color: "success" as const,
          icon: <CheckmarkCircle20Filled />,
          text: "Active",
        };
      case "USED":
        return {
          color: "informative" as const,
          icon: <CheckmarkCircle20Filled />,
          text: "BGV Submitted", // More descriptive text
        };
      case "EXPIRED":
        return {
          color: "danger" as const,
          icon: <DismissCircle20Filled />,
          text: "Expired",
        };
      case "INACTIVE":
        return {
          color: "warning" as const,
          icon: <Warning20Regular />,
          text: "Inactive",
        };
      default:
        return {
          color: "subtle" as const,
          icon: <Clock20Regular />,
          text: "Unknown",
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge
      appearance="filled"
      color={config.color}
      icon={config.icon}
      size={size}
    >
      {config.text}
    </Badge>
  );
};
