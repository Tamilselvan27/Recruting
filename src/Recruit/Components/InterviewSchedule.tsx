import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Badge,
  Button,
  Input,
  Dropdown,
  Option,
  Avatar,
  Tooltip,
  FluentProvider,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
  OverlayDrawer,
  Label,
  Card,
  Caption1,
  Body1Strong,
  Subtitle2,
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
  partitionAvatarGroupItems,
} from "@fluentui/react-components";
import {
  Clock20Regular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  ArrowCounterclockwise20Regular,
  Video20Regular,
  Person20Regular,
  Phone20Regular,
  Location20Regular,
  Link20Regular,
  BriefcaseRegular,
  CalendarDateRegular,
  PersonFeedbackRegular,
  SearchRegular,
  FilterRegular,
  BuildingRegular,
  DocumentRegular,
  DismissRegular,
  Video16Regular,
  Person16Regular,
  Phone16Regular,
  ChevronDownRegular,
  ChevronUpRegular,
  PersonRegular,
  PeopleCommunityRegular,
} from "@fluentui/react-icons";
import FeedbackForm from "./FeedbackForm";
import { useAuth } from "../../Auth/AuthProvider";
import FeedbackPreviewDialog from "./FeedbackPreviewDialog";
import { CancelInterviewDialog } from "./CancelInterviewDialog";
import { fetchApplicantDetailByID } from "../../Services/Applicant";
import { getInterviewDetailsById } from "../../Services/InterviewScheduling";
import RescheduleDialog from "./Interview Schedular/RescheduleFormData ";
import { ApplicantDrawer } from "../Pages/ApplicantDrawer";
import PreviewJDForm from "../Pages/PreviewJDForm";
import CustomPagination from "../Components/CustomPagination";

// Enhanced Interviewer interface
interface Interviewer {
  id: string;
  displayName: string;
  email: string;
  role?: string;
  isPrimary?: boolean;
}

// Enhanced Interview interface with proper interviewer handling
interface Interview {
  ID: string;
  InterviewTitle: string;
  InterviewType: string;
  ScheduledDateTime: string;
  Duration: number;
  Status: string;
  Location?: string;
  MeetingLink?: string;
  ApplicantName: string;
  JobRole: string;
  Notes: string;
  Department: string;
  JobLocation: string;
  ApplicantCode: string;
  ApplicantEmail: string;
  ApplicantPhone: string;
  PipelineStage: string;
  JobSkills: string[];
  Email: string;
  ApplicantID: string;
  JobPostingID: string;
  ApplicantPipelineID: string;
  interviewers?: Interviewer[];
  OutlookEventID?: string;
  isTeamsmeeting?: boolean;
  meetingLink?: string;
  // Array of interviewers with proper typing
}

interface ScheduledInterview {
  interviewId: string;
  applicantId: string;
  title: string;
  type: "phone" | "video" | "in-person";
  scheduledDateTime: string;
  duration: number;
  location: string;
  meetingLink?: string;
  isTeamsMeeting: boolean; // Keep only this one
  status: "Scheduled" | "Completed" | "Cancelled" | "Rescheduled";
  notes: string;
  timeZone?: string;
  stageId?: string;
  interviewers?: Interviewer[];
  outlookEventId?: string;
  originalDateTime?: string;
  rescheduleCount?: number;
  rescheduleReason?: string;
  lastRescheduledAt?: string;
  stage?: string;
  interviewerId?: string;
  // Remove these duplicate properties:
  // isTeamsmeeting?: boolean;
  // OutlookEventID?: string;
}

interface InterviewScheduleProps {
  interviews: Interview[];
  onSelectInterview: (interview: Interview) => void;
  statusFilter?: string;
  onRefresh?: () => void;
  onCancelInterview?: (details: any) => any;
  onRescheduleInterview?: (details: any) => any;
  stages?: any[];
}

interface CancelInterviewData {
  interviewId: string;
  reason: string;
  applicantId: string;
}

interface Applicant {
  ID: string;
  firstName: string;
  lastName: string;
  email: string;
  ApplicantCode: string;
}

export default function InterviewSchedule({
  interviews,
  onSelectInterview,
  statusFilter = "all",
  onRefresh,
  onCancelInterview,
  onRescheduleInterview,
  stages = [],
}: InterviewScheduleProps) {
  console.log(interviews);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(
    null
  );
  const [jdData, setJDOverview] = useState<string>("");

  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "asc" as "asc" | "desc",
  });
  const { currentUser, accessToken }: any = useAuth();
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });

  const [typeFilter, setTypeFilter] = useState("all");
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [
    selectedInterviewForCancel,
    setSelectedInterviewForCancel,
  ] = useState<Interview | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isJDPreviewOpen, setIsJDPreviewOpen] = useState(false);

  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [
    selectedInterviewForReschedule,
    setSelectedInterviewForReschedule,
  ] = useState<Interview | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [
    rescheduleInterviewData,
    setRescheduleInterviewData,
  ] = useState<ScheduledInterview | null>(null);
  const [
    rescheduleApplicantData,
    setRescheduleApplicantData,
  ] = useState<Applicant | null>(null);

  useEffect(() => {
    if (statusFilter && statusFilter !== "all") {
      setFilterStatus(statusFilter);
    } else {
      setFilterStatus("all");
    }
  }, [statusFilter]);

  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [previewInterview, setPreviewInterview] = useState(null);

  const handlePreviewFeedback = (interview: any) => {
    setPreviewInterview(interview);
    setShowPreviewDialog(true);
  };

  const handleViewDetails = (applicant: any) => {
    setSelectedApplicant({
      ID: applicant.ApplicantID,
      ApplicantName: applicant.ApplicantName,
      ApplicantCode: applicant.ApplicantCode,
    });
    setIsDrawerOpen(true);
  };

  const handleClosePreview = () => {
    setShowPreviewDialog(false);
    setPreviewInterview(null);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setTypeFilter("all");
  };

  // Enhanced filter function to include interviewer names in search
  const filteredInterviews = interviews
    .filter((interview) => {
      const matchesStatus =
        filterStatus === "all" ||
        interview.Status.toLowerCase() === filterStatus;

      // Enhanced search to include interviewer names
      const interviewerNames =
        interview.interviewers
          ?.map((i) => i.displayName)
          .join(" ")
          .toLowerCase() || "";
      const matchesSearch =
        interview.InterviewTitle.toLowerCase().includes(
          searchTerm.toLowerCase()
        ) ||
        interview.ApplicantName.toLowerCase().includes(
          searchTerm.toLowerCase()
        ) ||
        interview.JobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interview.Department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interview.ApplicantCode.toLowerCase().includes(
          searchTerm.toLowerCase()
        ) ||
        interviewerNames.includes(searchTerm.toLowerCase());

      const matchesType =
        typeFilter === "all" ||
        interview.InterviewType.toLowerCase() === typeFilter.toLowerCase();

      return matchesStatus && matchesSearch && matchesType;
    })
    .sort((a, b) => {
      let comparison = 0;

      switch (sortConfig.key) {
        case "date":
          comparison =
            new Date(a.ScheduledDateTime).getTime() -
            new Date(b.ScheduledDateTime).getTime();
          break;
        case "name":
          comparison = a.ApplicantName.localeCompare(b.ApplicantName);
          break;
        case "role":
          comparison = a.JobRole.localeCompare(b.JobRole);
          break;
        case "status":
          comparison = a.Status.localeCompare(b.Status);
          break;
        default:
          comparison = 0;
      }

      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

  useEffect(() => {
    const totalCount = filteredInterviews.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);

    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [filteredInterviews.length, pagination.pageSize]);

  const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
  const paginatedInterviews = filteredInterviews.slice(
    startIndex,
    startIndex + pagination.pageSize
  );

  const formatDateTime = (dateString: string) => {
    if (!dateString) return { date: "N/A", time: "N/A" };

    try {
      const cleanDateString = dateString.replace("Z", "");
      const date = new Date(cleanDateString);

      const year = date.getFullYear();
      const month = date.getMonth();
      const day = date.getDate();
      const hour = date.getHours();
      const minute = date.getMinutes();

      const istDate = new Date(year, month, day, hour, minute);

      const now = new Date();
      const isToday = istDate.toDateString() === now.toDateString();
      const isTomorrow =
        new Date(now.getTime() + 24 * 60 * 60 * 1000).toDateString() ===
        istDate.toDateString();

      let dateDisplay = istDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });

      if (isToday) dateDisplay = "Today";
      else if (isTomorrow) dateDisplay = "Tomorrow";

      const hours = istDate.getHours();
      const minutes = istDate.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, "0");

      return {
        date: dateDisplay,
        time: `${displayHours}:${displayMinutes} ${ampm}`,
        isUpcoming: istDate > now,
        isPast: istDate < now,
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

  const isInterviewPast = (scheduledDateTime: string) => {
    if (!scheduledDateTime) return false;

    try {
      const cleanDateString = scheduledDateTime.replace("Z", "");
      const date = new Date(cleanDateString);

      const year = date.getFullYear();
      const month = date.getMonth();
      const day = date.getDate();
      const hour = date.getHours();
      const minute = date.getMinutes();

      const istDate = new Date(year, month, day, hour, minute);
      const currentDate = new Date();

      return istDate < currentDate;
    } catch (error) {
      console.warn("Error parsing date:", scheduledDateTime);
      return false;
    }
  };

  const getWorkflowStatus = (interview: Interview) => {
    const isPast = isInterviewPast(interview.ScheduledDateTime);
    const status = interview.Status.toLowerCase();

    if (status === "cancelled") {
      return "cancelled";
    } else if (status === "completed") {
      return "completed";
    } else if (isPast) {
      return "awaiting_feedback";
    } else if (!isPast) {
      return "upcoming";
    } else if (status === "rescheduled") {
      return "rescheduled";
    }
    return "unknown";
  };

  const shouldShowFeedbackButton = (interview: Interview) => {
    return getWorkflowStatus(interview) === "awaiting_feedback";
  };

  const shouldShowPreviewFeedbackButton = (interview: Interview) => {
    return getWorkflowStatus(interview) === "completed";
  };

  const shouldShowRescheduleButtons = (interview: Interview) => {
    const workflowStatus = getWorkflowStatus(interview);
    return (
      workflowStatus === "upcoming" ||
      workflowStatus === "rescheduled" ||
      workflowStatus === "awaiting_feedback"
    );
  };

  const handleAddFeedback = (interview: Interview) => {
    setSelectedInterview(interview);
    setShowFeedbackForm(true);
  };

  const handleCloseFeedback = () => {
    setShowFeedbackForm(false);
    setSelectedInterview(null);
  };

  const handleFeedbackSubmit = async (feedbackData: any) => {
    console.log("Feedback submitted:", feedbackData);

    if (feedbackData.apiResponse?.success) {
      const {
        isRejected,
        isApproved,
        recommendation,
      } = feedbackData.apiResponse.data;
      console.log("Interview feedback processed:", {
        isRejected,
        isApproved,
        recommendation,
      });
    }

    setShowFeedbackForm(false);
    setSelectedInterview(null);

    if (onRefresh) {
      onRefresh();
    }
  };

  const convertToScheduledInterview = async (
    interview: Interview
  ): Promise<any> => {
    try {
      console.log(interview);

      // Enhanced interviewer handling - try multiple sources and formats
      let interviewers: Interviewer[] = [];

      console.log("Final processed interviewers:", interview.isTeamsmeeting);

      return {
        interviewId: interview.ID,
        applicantId: interview?.ApplicantID || interview.ApplicantID,
        title: interview?.InterviewTitle || interview.InterviewTitle,
        type: (
          interview?.InterviewType || interview.InterviewType
        ).toLowerCase() as "phone" | "video" | "in-person",
        scheduledDateTime:
          interview?.ScheduledDateTime || interview.ScheduledDateTime,
        duration: interview?.Duration || interview.Duration,
        location: interview?.Location || interview.Location || "",
        meetingLink: interview?.MeetingLink || interview.MeetingLink || "",
        isTeamsMeeting: interview.isTeamsmeeting,
        status: interview.Status as
          | "Scheduled"
          | "Completed"
          | "Cancelled"
          | "Rescheduled",
        notes: interview?.Notes || interview.Notes || "",
        timeZone: "Asia/Kolkata",
        stage: interview?.PipelineStage || interview.PipelineStage,
        stageId:
          interview?.ApplicantPipelineID || interview.ApplicantPipelineID,
        outlookEventId: interview?.OutlookEventID || interview?.OutlookEventID,
        interviewers: interview.interviewers,
        rescheduleCount: 0,
        originalDateTime: interview?.ScheduledDateTime,
        interviewerId: interviewers[0]?.id || currentUser?.userID,
      };
    } catch (error) {
      console.error("Error fetching interview details:", error);

      // Enhanced fallback - preserve all interview data
      const fallbackInterviewers = interview.interviewers || [];
      console.log("Fallback interviewers:", fallbackInterviewers);

      // Fallback isTeamsMeeting detection
      const fallbackIsTeamsMeeting = Boolean(
        interview.isTeamsmeeting ||
          interview.MeetingLink?.toLowerCase().includes("teams") ||
          interview.meetingLink?.toLowerCase().includes("teams")
      );

      return {
        interviewId: interview.ID,
        applicantId: interview.ApplicantID,
        title: interview.InterviewTitle,
        type: interview.InterviewType.toLowerCase() as
          | "phone"
          | "video"
          | "in-person",
        scheduledDateTime: interview.ScheduledDateTime,
        duration: interview.Duration,
        location: interview.Location || "",
        meetingLink: interview.MeetingLink || "",
        isTeamsMeeting: fallbackIsTeamsMeeting,
        status: interview.Status as
          | "Scheduled"
          | "Completed"
          | "Cancelled"
          | "Rescheduled",
        notes: interview.Notes || "",
        stage: interview.PipelineStage,
        stageId: interview.ApplicantPipelineID,
        interviewers: fallbackInterviewers,
        interviewerId: fallbackInterviewers[0]?.id || currentUser?.userID,
        timeZone: "Asia/Kolkata",
        rescheduleCount: 0,
        originalDateTime: interview.ScheduledDateTime,
        outlookEventId: interview.OutlookEventID, // Add this for fallback
      };
    }
  };

  const convertToApplicant = async (
    interview: Interview
  ): Promise<Applicant> => {
    try {
      const applicantDetails = await fetchApplicantDetailByID(
        interview.ApplicantID
      );

      return {
        ID: applicantDetails.ID,
        firstName: applicantDetails.firstName,
        lastName: applicantDetails.lastName,
        email: applicantDetails.email,
        ApplicantCode: applicantDetails.ApplicantCode,
      };
    } catch (error) {
      console.error("Error fetching applicant details:", error);
      const nameParts = interview.ApplicantName.split(" ");
      return {
        ID: interview.ApplicantID,
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: interview.ApplicantEmail,
        ApplicantCode: interview.ApplicantCode,
      };
    }
  };

  const handleReschedule = async (interview: Interview) => {
    console.log("Opening reschedule dialog for interview:", interview);
    setSelectedInterviewForReschedule(interview);

    try {
      const [interviewData, applicantData] = await Promise.all([
        convertToScheduledInterview(interview),
        convertToApplicant(interview),
      ]);

      // Log the data to debug
      console.log("Interview data for reschedule:", interviewData);
      console.log("Interviewers:", interviewData.interviewers);
      console.log("isTeamsMeeting:", interviewData.isTeamsMeeting);

      setRescheduleInterviewData(interviewData);
      setRescheduleApplicantData(applicantData);
      setIsRescheduleOpen(true);
    } catch (error) {
      console.error("Error preparing reschedule data:", error);
      // Still open the dialog with the original interview data
      setRescheduleInterviewData({
        interviewId: interview.ID,
        applicantId: interview.ApplicantID,
        title: interview.InterviewTitle,
        type: interview.InterviewType.toLowerCase() as
          | "phone"
          | "video"
          | "in-person",
        scheduledDateTime: interview.ScheduledDateTime,
        duration: interview.Duration,
        location: interview.Location || "",
        meetingLink: interview.MeetingLink || "",
        isTeamsMeeting: interview.MeetingLink?.includes("teams") || false,
        status: "Scheduled",
        notes: interview.Notes || "",
        interviewers: interview.interviewers || [],
        stage: interview.PipelineStage,
        stageId: interview.ApplicantPipelineID,
      });
      setRescheduleApplicantData({
        ID: interview.ApplicantID,
        firstName: interview.ApplicantName.split(" ")[0] || "",
        lastName: interview.ApplicantName.split(" ").slice(1).join(" ") || "",
        email: interview.ApplicantEmail,
        ApplicantCode: interview.ApplicantCode,
      });
      setIsRescheduleOpen(true);
    }
  };

  const handleRescheduleSuccess = async (
    updatedInterview: ScheduledInterview
  ) => {
    setIsRescheduling(true);

    try {
      console.log("Processing reschedule request:", updatedInterview);
      console.log("Interviewers in reschedule:", updatedInterview.interviewers);
      console.log("Teams meeting status:", updatedInterview.isTeamsMeeting);

      const applicantDetails = await fetchApplicantDetailByID(
        updatedInterview.applicantId
      );

      // Ensure we have all interviewers with proper structure
      const interviewers = (updatedInterview.interviewers || []).map(
        (interviewer: Interviewer) => ({
          id: interviewer.id,
          displayName: interviewer.displayName,
          email: interviewer.email,
          role: interviewer.role || "Interviewer",
          isPrimary: interviewer.isPrimary || false,
        })
      );

      console.log("Processed interviewers for API:", interviewers);

      const attendees = [
        {
          emailAddress: {
            address: applicantDetails.email || "",
            name: `${applicantDetails.firstName} ${applicantDetails.lastName}`.trim(),
          },
          type: "required",
        },
        ...interviewers.map((interviewer: Interviewer) => ({
          emailAddress: {
            address: interviewer.email,
            name: interviewer.displayName,
          },
          type: interviewer.isPrimary ? "required" : "optional",
        })),
      ];

      const rescheduleRequest = {
        interviewId: updatedInterview.interviewId,
        newScheduledDateTime: updatedInterview.scheduledDateTime,
        newDuration: updatedInterview.duration,
        type: updatedInterview.type,
        newLocation: updatedInterview.location,
        newMeetingLink: updatedInterview.meetingLink,
        reason: updatedInterview.rescheduleReason || "Interview rescheduled",
        attendees: attendees,
        status: "Rescheduled",
        isTeamsMeeting: Boolean(updatedInterview.isTeamsMeeting), // Ensure boolean
        interviewerId: interviewers[0]?.id || currentUser?.userID,
        modifiedByUserId: currentUser?.userID,
        interviewers: interviewers, // Pass all interviewers
        applicantEmail: applicantDetails.email,
        applicantName: `${applicantDetails.firstName} ${applicantDetails.lastName}`.trim(),
        companyName: "Quadrasystems.net India Pvt Ltd",
        interviewerName:
          interviewers.length > 1
            ? interviewers.map((i) => i.displayName).join(", ")
            : interviewers[0]?.displayName ||
              currentUser?.displayName ||
              "Interview Team",
        interviewTitle: updatedInterview.title,
        interviewDescription: `Interview rescheduled for ${updatedInterview.scheduledDateTime} at ${updatedInterview.location}`,
        outlookEventId: updatedInterview.outlookEventId, // Include outlook event ID
        timeZone: updatedInterview.timeZone || "Asia/Kolkata",
        // Add these fields to ensure data registration
        notes: updatedInterview.notes,
        rescheduleCount: (updatedInterview.rescheduleCount || 0) + 1,
        lastRescheduledAt: new Date().toISOString(),
      };

      console.log("Final reschedule request:", rescheduleRequest);

      if (onRescheduleInterview) {
        const result = await onRescheduleInterview(rescheduleRequest);
        console.log("Reschedule API result:", result);
      }

      setIsRescheduleOpen(false);
      setSelectedInterviewForReschedule(null);
      setRescheduleInterviewData(null);
      setRescheduleApplicantData(null);
      setIsRescheduling(false);

      if (onRefresh) {
        onRefresh();
      }

      console.log("Interview rescheduled successfully");
    } catch (error) {
      setIsRescheduling(false);
      console.error("Failed to reschedule interview:", error);
      throw error;
    }
  };

  const handleCancel = (interview: Interview) => {
    console.log("Opening cancel dialog for interview:", interview);
    setSelectedInterviewForCancel(interview);
    setIsCancelOpen(true);
  };

  const handleCancelSuccess = async (cancelData: CancelInterviewData) => {
    setIsCancelling(true);

    try {
      console.log("Processing cancel request:", cancelData);

      const applicantDetails = await fetchApplicantDetailByID(
        cancelData.applicantId
      );
      const interviewDetails = await getInterviewDetailsById(
        cancelData.interviewId,
        accessToken
      );
      console.log(interviewDetails);
      const cancelRequest = {
        interviewId: cancelData.interviewId,
        reason: cancelData.reason,
        modifiedByUserId: currentUser?.userID,
        applicantEmail: applicantDetails.email,
        applicantName: `${applicantDetails.firstName} ${applicantDetails.lastName}`.trim(),
        companyName: "Quadrasystems.net India Pvt Ltd",
        interviewerName: currentUser?.displayName || "Interview Team",
        interviewTitle:
          selectedInterviewForCancel?.InterviewTitle ||
          interviewDetails.data[0]?.InterviewTitle,
        scheduledDateTime:
          selectedInterviewForCancel?.ScheduledDateTime ||
          interviewDetails.data[0]?.ScheduledDateTime,
        location:
          selectedInterviewForCancel?.Location ||
          interviewDetails.data[0]?.Location ||
          "Online",
        interviewers: selectedInterviewForCancel?.interviewers || [],
        iCalUId: interviewDetails.data[0]?.iCalUId,
      };
      console.log("Final cancel request:", cancelRequest);

      if (onCancelInterview) {
        await onCancelInterview(cancelRequest);
      }

      setIsCancelOpen(false);
      setSelectedInterviewForCancel(null);
      setIsCancelling(false);

      if (onRefresh) {
        onRefresh();
      }

      console.log("Interview cancelled successfully");
    } catch (error) {
      setIsCancelling(false);
      console.error("Failed to cancel interview:", error);
      throw error;
    }
  };

  const handleJoinMeeting = (meetingLink: string) => {
    window.open(meetingLink, "_blank");
  };

  const getWorkflowStatusBadge = (interview: Interview) => {
    const workflowStatus = getWorkflowStatus(interview);

    switch (workflowStatus) {
      case "upcoming":
        return (
          <Badge appearance="outline" size="small" color="brand">
            Upcoming
          </Badge>
        );
      case "awaiting_feedback":
        return (
          <Badge appearance="filled" size="small" color="warning">
            Awaiting Feedback
          </Badge>
        );
      case "completed":
        return (
          <Badge appearance="filled" size="small" color="success">
            Completed
          </Badge>
        );
      case "cancelled":
        return (
          <Badge appearance="ghost" size="small" color="danger">
            Cancelled
          </Badge>
        );
      case "rescheduled":
        return (
          <Badge appearance="tint" size="small" color="warning">
            Rescheduled
          </Badge>
        );
      default:
        return (
          <Badge appearance="outline" size="small">
            {interview.Status}
          </Badge>
        );
    }
  };

  const getInterviewTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "video":
        return <Video16Regular />;
      case "in-person":
        return <Person16Regular />;
      case "phone":
        return <Phone16Regular />;
      default:
        return <Person16Regular />;
    }
  };

  const handleJobPosting = (id: string) => {
    setJDOverview(id);
  };

  const handleSortChange = (column: string) => {
    setSortConfig((prev) => ({
      key: column,
      direction:
        prev.key === column && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination((prev) => ({
      ...prev,
      pageSize: itemsPerPage,
      currentPage: 1,
    }));
  };

  return (
    <FluentProvider>
      <Card className="p-2 space-y-2">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div className="flex-grow max-w-md">
            <Input
              placeholder="Search applicants, roles, departments, interviewers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              contentAfter={<SearchRegular />}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Dropdown
              value={filterStatus}
              onOptionSelect={(e, data) =>
                setFilterStatus(data.optionValue || "all")
              }
            >
              <Option value="all">All Status</Option>
              <Option value="scheduled">Scheduled</Option>
              <Option value="completed">Completed</Option>
              <Option value="cancelled">Cancelled</Option>
              <Option value="rescheduled">Rescheduled</Option>
            </Dropdown>

            <Dropdown
              value={typeFilter}
              onOptionSelect={(e, data) =>
                setTypeFilter(data.optionValue || "all")
              }
            >
              <Option value="all">All Types</Option>
              <Option value="video">Video</Option>
              <Option value="phone">Phone</Option>
              <Option value="in-person">In-Person</Option>
            </Dropdown>

            <Button
              appearance="subtle"
              icon={<FilterRegular />}
              onClick={handleClearFilters}
            >
              Clear
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-2 space-y-2 mt-4">
        <Table aria-label="Interview schedule table" className="w-full">
          <TableHeader>
            <TableRow>
              <TableHeaderCell
                onClick={() => handleSortChange("name")}
                className="cursor-pointer min-w-[200px] group"
              >
                <div className="flex items-center gap-2">
                  <Body1Strong>Applicant</Body1Strong>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {sortConfig.key === "name" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                      ))}
                  </div>
                </div>
              </TableHeaderCell>

              <TableHeaderCell
                onClick={() => handleSortChange("role")}
                className="cursor-pointer min-w-[200px] group"
              >
                <div className="flex items-center gap-2">
                  <Body1Strong>Job Role</Body1Strong>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {sortConfig.key === "role" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                      ))}
                  </div>
                </div>
              </TableHeaderCell>

              <TableHeaderCell
                onClick={() => handleSortChange("date")}
                className="cursor-pointer min-w-[180px] group"
              >
                <div className="flex items-center gap-2">
                  <Body1Strong>Date & Time</Body1Strong>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {sortConfig.key === "date" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                      ))}
                  </div>
                </div>
              </TableHeaderCell>

              <TableHeaderCell className="min-w-[200px]">
                <Body1Strong>Interviewers</Body1Strong>
              </TableHeaderCell>

              <TableHeaderCell className="min-w-[150px]">
                <Body1Strong>Location</Body1Strong>
              </TableHeaderCell>

              <TableHeaderCell
                onClick={() => handleSortChange("status")}
                className="cursor-pointer min-w-[120px] group"
              >
                <div className="flex items-center gap-2">
                  <Body1Strong>Status</Body1Strong>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {sortConfig.key === "status" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                      ))}
                  </div>
                </div>
              </TableHeaderCell>

              <TableHeaderCell className="min-w-[180px]">
                <Body1Strong>Actions</Body1Strong>
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedInterviews.map((interview) => (
              <TableRow
                key={interview.ID}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => onSelectInterview(interview)}
              >
                {/* Applicant Cell */}
                <TableCell className="py-3">
                  <div
                    className="flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDetails(interview);
                    }}
                  >
                    <Avatar
                      name={interview.ApplicantName}
                      size={32}
                      className="flex-shrink-0"
                    />
                    <div>
                      <Text weight="semibold">{interview.ApplicantName}</Text>
                      <div className="text-xs text-gray-500">
                        {interview.ApplicantCode}
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Job Role Cell */}
                <TableCell className="py-3">
                  <div className="space-y-1">
                    <Text weight="semibold">{interview.InterviewTitle}</Text>
                    <div
                      className="flex items-center text-xs text-gray-600 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsJDPreviewOpen(true);
                        handleJobPosting(interview.JobPostingID);
                      }}
                    >
                      <BriefcaseRegular className="w-3 h-3 mr-1" />
                      <span>{interview.JobRole}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <BuildingRegular className="w-3 h-3 mr-1" />
                      <span>{interview.Department}</span>
                    </div>
                  </div>
                </TableCell>

                {/* Date & Time Cell */}
                <TableCell className="py-3">
                  <div className="space-y-1">
                    <div className="flex items-center">
                      <CalendarDateRegular className="w-4 h-4 mr-1" />
                      <Text>
                        {formatDateTime(interview.ScheduledDateTime).date} |{" "}
                        <Caption1>
                          {formatDateTime(interview.ScheduledDateTime).time}
                        </Caption1>
                      </Text>
                    </div>

                    <div className="flex items-center text-xs text-gray-600">
                      <Clock20Regular className="w-3 h-3 mr-1" />
                      <span>{interview.Duration} minutes</span>
                    </div>
                  </div>
                </TableCell>

                {/* Enhanced Interviewers Cell */}
                <TableCell className="py-3">
                  {interview.interviewers && interview.interviewers.length > 0 && (
                    <div className="flex items-center gap-3">
                      {(() => {
                        // Extract display names for avatars
                        const interviewerNames = interview.interviewers.map(
                          (i: {
                            id: string;
                            displayName: string;
                            email: string;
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
                          <AvatarGroup
                            size={24}
                            layout="stack"
                            key="interviewers"
                          >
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
                  )}
                </TableCell>

                {/* Location Cell */}
                <TableCell className="py-3">
                  <div className="space-y-1">
                    <div className="flex items-center text-xs text-gray-600">
                      <div
                        className={`mr-1 ${
                          getInterviewTypeIcon(interview.InterviewType)
                            ? "text-blue-500"
                            : ""
                        }`}
                      >
                        {getInterviewTypeIcon(interview.InterviewType)}
                      </div>
                      <span>{interview.InterviewType}</span>
                    </div>
                    {interview.Location && (
                      <div className="flex items-center text-xs text-gray-600">
                        <Location20Regular className="w-3 h-3 mr-1" />
                        <span>{interview.Location}</span>
                      </div>
                    )}
                    {interview.MeetingLink && (
                      <div
                        className="flex items-center text-xs text-blue-600 hover:underline cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoinMeeting(interview.MeetingLink || "");
                        }}
                      >
                        <Link20Regular className="w-3 h-3 mr-1" />
                        <span>Join Meeting</span>
                      </div>
                    )}
                  </div>
                </TableCell>

                {/* Status Cell */}
                <TableCell className="py-3">
                  {getWorkflowStatusBadge(interview)}
                </TableCell>

                {/* Actions Cell */}
                <TableCell className="py-3">
                  <div className="flex flex-row flex-wrap gap-2">
                    {shouldShowRescheduleButtons(interview) && (
                      <>
                        <Button
                          appearance="primary"
                          size="small"
                          icon={<ArrowCounterclockwise20Regular />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReschedule(interview);
                          }}
                          disabled={isRescheduling}
                        >
                          Reschedule
                        </Button>
                        <Button
                          appearance="outline"
                          size="small"
                          icon={<DismissCircle20Regular />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancel(interview);
                          }}
                          disabled={isCancelling}
                        >
                          Cancel
                        </Button>
                      </>
                    )}

                    {shouldShowFeedbackButton(interview) && (
                      <Button
                        appearance="primary"
                        size="small"
                        icon={<PersonFeedbackRegular />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddFeedback(interview);
                        }}
                      >
                        Add Feedback
                      </Button>
                    )}

                    {shouldShowPreviewFeedbackButton(interview) && (
                      <Button
                        appearance="primary"
                        size="small"
                        icon={<PersonFeedbackRegular />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreviewFeedback(interview);
                        }}
                      >
                        Preview
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Empty state */}
        {filteredInterviews.length === 0 && (
          <div className="text-center py-20 flex flex-col items-center bg-gradient-to-br from-gray-50 to-white">
            <div className="bg-gray-100 rounded-full p-6 mb-6">
              <PersonRegular className="w-16 h-16 text-gray-400" />
            </div>
            <Subtitle2 className="mb-3 text-gray-700 font-semibold">
              No Interviews or Applicant found
            </Subtitle2>
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-gray-500 max-w-md leading-relaxed mb-4">
                {filteredInterviews
                  ? "Try adjusting your filters or search terms to discover more details."
                  : "No Interviews Scheduled yet."}
              </div>
            </div>
            {filteredInterviews && (
              <Button
                appearance="outline"
                className="hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={handleClearFilters}
              >
                Clear all filters
              </Button>
            )}
          </div>
        )}

        {/* Pagination - Using CustomPagination component */}
        {filteredInterviews.length > 0 && (
          <div className="bg-gray-50 border-t border-gray-100 px-2">
            <div className="flex flex-row  items-center justify-between">
              <div className="flex items-center gap-6">
                <Caption1 className="text-gray-600 font-medium">
                  Showing {filteredInterviews.length} of {interviews.length}{" "}
                  requests
                </Caption1>
              </div>

              {/* Custom Pagination Component */}
              <CustomPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={pagination.pageSize}
                onItemsPerPageChange={handleItemsPerPageChange}
                // totalCount={filteredInterviews.length}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Feedback Form Modal */}
      {showFeedbackForm && selectedInterview && (
        <FeedbackForm
          interview={selectedInterview}
          onClose={handleCloseFeedback}
          onSubmit={handleFeedbackSubmit}
        />
      )}

      {/* Feedback Preview Dialog */}
      {showPreviewDialog && previewInterview && (
        <FeedbackPreviewDialog
          interview={previewInterview}
          isOpen={showPreviewDialog}
          onClose={handleClosePreview}
        />
      )}

      {/* Reschedule Interview Dialog */}
      {isRescheduleOpen && selectedInterviewForReschedule && (
        <FluentProvider>
          <RescheduleDialog
            isOpen={isRescheduleOpen}
            onOpenChange={setIsRescheduleOpen}
            interview={rescheduleInterviewData}
            applicant={rescheduleApplicantData}
            onRescheduleSuccess={handleRescheduleSuccess}
            stages={stages}
          />
        </FluentProvider>
      )}

      {/* Cancel Interview Dialog */}
      {isCancelOpen && selectedInterviewForCancel && (
        <CancelInterviewDialog
          isOpen={isCancelOpen}
          onOpenChange={setIsCancelOpen}
          interview={{
            interviewId: selectedInterviewForCancel.ID,
            title: selectedInterviewForCancel.InterviewTitle,
            scheduledDateTime: selectedInterviewForCancel.ScheduledDateTime,
          }}
          applicant={{
            ID: selectedInterviewForCancel.ApplicantID,
            firstName:
              selectedInterviewForCancel.ApplicantName.split(" ")[0] || "",
            lastName:
              selectedInterviewForCancel.ApplicantName.split(" ")
                .slice(1)
                .join(" ") || "",
            email: selectedInterviewForCancel.ApplicantEmail,
          }}
          onCancelSuccess={handleCancelSuccess}
          isLoading={isCancelling}
        />
      )}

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
              <span>
                {selectedApplicant?.ApplicantName} (
                {selectedApplicant?.ApplicantCode})
              </span>
            </DrawerHeaderTitle>
          </DrawerHeader>

          <DrawerBody>
            {selectedApplicant && (
              <ApplicantDrawer applicant={selectedApplicant} jobId="" />
            )}
          </DrawerBody>
        </OverlayDrawer>

        <OverlayDrawer
          open={isJDPreviewOpen}
          onOpenChange={(_, { open }) => setIsJDPreviewOpen(open)}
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
                  onClick={() => setIsJDPreviewOpen(false)}
                />
              }
            >
              Job Description
            </DrawerHeaderTitle>
          </DrawerHeader>

          <DrawerBody>
            {jdData && <PreviewJDForm id={jdData} isNeedControls={false} />}
          </DrawerBody>
        </OverlayDrawer>
      </FluentProvider>
    </FluentProvider>
  );
}
