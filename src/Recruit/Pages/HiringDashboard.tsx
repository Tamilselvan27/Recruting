import { useState, useEffect } from "react";
import {
  Card,
  Text,
  Button,
  Caption1,
  Subtitle2,
  CardPreview,
  MessageBar,
  MessageBarBody,
  Spinner,
  Drawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
  FluentProvider,
} from "@fluentui/react-components";
import {
  Clock20Regular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  ArrowCounterclockwise20Regular,
  CalendarLtr20Regular,
  CalendarEmptyRegular,
  AddRegular,
  Dismiss24Regular,
} from "@fluentui/react-icons";
import InterviewSchedule from "../Components/InterviewSchedule";
import CalendarView from "../Components/CalendarView";
import { useNavigate } from "react-router-dom";
import {
  cancelInterview,
  getAllInterviewDetails,
  getInterviewDetailsById,
  getInterviewDetailsByInterviewer,
  getInterviewDetailsByTeam,
  rescheduleInterview,
} from "../../Services/InterviewScheduling";
import { useAuth } from "../../Auth/AuthProvider";

interface InterviewData {
  InterviewID: string;
  InterviewTitle: string;
  InterviewType: string;
  ScheduledDateTime: string;
  Duration: number;
  InterviewStatus: string;
  Location?: string;
  MeetingLink?: string;
  InterviewNotes: string;
  ApplicantID: string;
  ApplicantCode: string;
  FirstName: string;
  LastName: string;
  Email: string;
  Phone: string;
  JobPostingID: string;
  JobRole: string;
  Department: string;
  JobLocation: string;
  PipelineStageName: string;
  JobSkills: string;
  ApplicantPipelineID: string;
}

interface TransformedInterview {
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
}

const NoInterviewsState = ({
  statusFilter,
  onCreateNewJob,
}: {
  statusFilter: string;
  onCreateNewJob: () => void;
}) => {
  const getMessageForFilter = (filter: string) => {
    switch (filter) {
      case "scheduled":
        return "No scheduled interviews found";
      case "completed":
        return "No completed interviews found";
      case "cancelled":
        return "No cancelled interviews found";
      case "rescheduled":
        return "No rescheduled interviews found";
      default:
        return "No interviews available";
    }
  };

  const getSubMessageForFilter = (filter: string) => {
    switch (filter) {
      case "scheduled":
        return "You don't have any upcoming scheduled interviews at the moment.";
      case "completed":
        return "You haven't completed any interviews yet.";
      case "cancelled":
        return "No interviews have been cancelled.";
      case "rescheduled":
        return "No interviews have been rescheduled.";
      default:
        return "Start by creating a new job posting to begin scheduling interviews.";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4">
      <div className="text-gray-400">
        <CalendarEmptyRegular style={{ fontSize: "64px" }} />
      </div>
      <div className="text-center space-y-2">
        <div>
          <Text size={500} weight="semibold" className="text-gray-700">
            {getMessageForFilter(statusFilter)}
          </Text>
        </div>

        <Text size={300} className="text-gray-500 max-w-md">
          {getSubMessageForFilter(statusFilter)}
        </Text>
      </div>
      {statusFilter === "all" && (
        <Button
          appearance="primary"
          size="medium"
          onClick={onCreateNewJob}
          icon={<AddRegular />}
        >
          Create New Job Posting
        </Button>
      )}
    </div>
  );
};

export default function HiringDashboard() {
  const [
    selectedInterview,
    setSelectedInterview,
  ] = useState<TransformedInterview | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [interviews, setInterviews] = useState<TransformedInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { currentUser, accessToken, refreshToken }: any = useAuth();
  const canCreateJD =
    currentUser?.permissions?.recruiting?.canManageJD === true;
  const hiringDashboardPermission =
    currentUser?.permissions?.dashboards?.hiringDashboard;

  const transformInterviewData = (
    apiData: InterviewData[]
  ): TransformedInterview[] => {
    return apiData.map((item: any) => {
      console.log(item);
      let interviewers = [];

      if (item.interviewers && Array.isArray(item.interviewers)) {
        interviewers = item.interviewers;
      } else if (item.Interviewers && Array.isArray(item.Interviewers)) {
        interviewers = item.Interviewers;
      } else if (item.InterviewersJson) {
        try {
          const parsed = JSON.parse(item.InterviewersJson);
          interviewers = Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          console.warn("Error parsing InterviewersJson:", error);
          interviewers = [];
        }
      }

      const normalizedInterviewers = interviewers.map((interviewer: any) => ({
        id: interviewer.id || interviewer.interviewerId || interviewer.ID,
        displayName:
          interviewer.displayName ||
          interviewer.name ||
          interviewer.DisplayName ||
          "Unknown User",
        email: interviewer.email || interviewer.Email || "unknown@email.com",
        role: interviewer.role || interviewer.Role || "Interviewer",
        isPrimary:
          interviewer.isPrimary === true ||
          interviewer.isPrimary === "true" ||
          interviewer.IsPrimary === true,
      }));

      console.log(
        "Transformed interview interviewers:",
        normalizedInterviewers
      );

      return {
        ID: item.InterviewID,
        InterviewTitle: item.InterviewTitle,
        InterviewType: item.InterviewType,
        ScheduledDateTime: item.ScheduledDateTime,
        Duration: item.Duration,
        Status: item.InterviewStatus,
        Location: item.Location || undefined,
        MeetingLink: item.MeetingLink || undefined,
        ApplicantName: `${item.FirstName} ${item.LastName}`,
        JobRole: item.JobRole,
        Notes: item.InterviewNotes || "",
        Department: item.Department,
        JobLocation: item.JobLocation,
        ApplicantCode: item.ApplicantCode,
        ApplicantEmail: item.Email,
        ApplicantPhone: item.Phone,
        PipelineStage: item.PipelineStageName,
        JobSkills: item.JobSkills
          ? item.JobSkills.replace(" ", "").split(",")
          : [],
        Email: item.Email,
        ApplicantID: item.ApplicantID,
        JobPostingID: item.JobPostingID,
        ApplicantPipelineID: item.CurrentPipelineID,
        interviewers: normalizedInterviewers,
        isTeamsmeeting: item.IsTeamsMeeting,
        OutlookEventID: item.OutlookEventID || item.outlookEventId,
      };
    });
  };

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        setLoading(true);
        setError(null);
        let response;

        switch (hiringDashboardPermission) {
          case "viewMy":
            response = await getInterviewDetailsByInterviewer(
              currentUser.userID,
              accessToken
            );
            break;

          case "viewTeam":
            if (currentUser.group?.groupId) {
              response = await getInterviewDetailsByTeam(
                currentUser.group.groupId,
                accessToken
              );
            }
            break;

          case "viewAll":
          default:
            response = await getAllInterviewDetails(accessToken);
            break;
        }

        if (response?.success) {
          const transformedData = transformInterviewData(response.data || []);
          setInterviews(transformedData);
        } else {
          setInterviews([]);
        }
      } catch (err) {
        console.error("Error fetching interviews:", err);
        setError("Error loading interviews. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (currentUser?.userID) {
      fetchInterviews();
    }
  }, [
    currentUser?.userID,
    hiringDashboardPermission,
    currentUser?.group?.groupId,
  ]);

  const refreshInterviewData = async () => {
    try {
      setLoading(true);
      setError(null);
      let response;

      switch (hiringDashboardPermission) {
        case "viewMy":
          response = await getInterviewDetailsByInterviewer(
            currentUser.userID,
            accessToken
          );
          break;

        case "viewTeam":
          if (currentUser.group?.groupId) {
            response = await getInterviewDetailsByTeam(
              currentUser.group.groupId,
              accessToken
            );
          }
          break;

        case "viewAll":
        default:
          response = await getAllInterviewDetails(accessToken);
          break;
      }

      if (response?.success) {
        const transformedData = transformInterviewData(response.data || []);
        setInterviews(transformedData);
      } else {
        setInterviews([]);
      }
    } catch (err) {
      console.error("Error fetching interviews:", err);
      setError("Error loading interviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const interviewStats = {
    total: interviews.length,
    scheduled: interviews.filter((i) => i.Status.toLowerCase() === "scheduled")
      .length,
    completed: interviews.filter((i) => i.Status.toLowerCase() === "completed")
      .length,
    cancelled: interviews.filter((i) => i.Status.toLowerCase() === "cancelled")
      .length,
    rescheduled: interviews.filter(
      (i) => i.Status.toLowerCase() === "rescheduled"
    ).length,
  };

  const handleCardClick = (status: string) => {
    setStatusFilter(status.toLowerCase());
  };

  const onCancelInterview = async (cancelRequest: any) => {
    try {
      return await refreshToken().then(async (aa: any) => {
        console.log(cancelRequest);
        const result = await cancelInterview(
          cancelRequest,
          accessToken,
          currentUser.calendarId
        );

        // if (result) {
        //   await refreshInterviewData();
        // }

        return result;
      });
    } catch (error) {
      console.error("Error cancelling interview:", error);
      throw error;
    }
  };

  const onRescheduleInterview = async (updatedInterview: any) => {
    try {
      return await refreshToken().then(async (aa: any) => {
        console.log(aa);
        const result = await rescheduleInterview(
          updatedInterview,
          accessToken,
          currentUser.calendarId
        );

        // if (result) {
        //   await refreshInterviewData();
        // }

        return result;
      });
    } catch (error) {
      console.error("Error cancelling interview:", error);
      throw error;
    }
  };

  const handleRefresh = () => {
    refreshInterviewData();
  };

  const handleCreateNewJob = () => {
    navigate("/recruit/newJDForm");
  };

  const filteredInterviews = interviews.filter((interview) => {
    if (statusFilter === "all") return true;
    return interview.Status.toLowerCase() === statusFilter;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Spinner />
        <Text className="mt-2">Loading contents...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto">
        <div className="flex flex-col justify-center items-center h-64 space-y-4">
          <Text size={400} className="text-red-600">
            {error}
          </Text>
          <Button appearance="primary" onClick={handleRefresh}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto">
      <div className="mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <Subtitle2 className="text-gray-800">
              Hiring Manager Dashboard
            </Subtitle2>
            <div>
              <Caption1 className="text-gray-600">
                Manage interviews, track applicants, and provide feedback
              </Caption1>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              appearance="outline"
              size="medium"
              shape="circular"
              onClick={() => setIsCalendarOpen(true)}
              icon={<CalendarLtr20Regular />}
            >
              Calendar View
            </Button>
            {canCreateJD && (
              <Button
                appearance="primary"
                size="medium"
                shape="circular"
                onClick={handleCreateNewJob}
                icon={<AddRegular />}
              >
                New Job Request
              </Button>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === "all" ? "ring-2 ring-purple-500 shadow-lg" : ""
            }`}
            onClick={() => handleCardClick("all")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      Total
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {interviewStats.total}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      All interviews
                    </Text>
                  </div>
                </div>
                <div className="text-purple-500">
                  <CalendarLtr20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === "scheduled"
                ? "ring-2 ring-blue-500 shadow-lg"
                : ""
            }`}
            onClick={() => handleCardClick("scheduled")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      Scheduled
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {interviewStats.scheduled}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Upcoming interviews
                    </Text>
                  </div>
                </div>
                <div className="text-blue-500">
                  <Clock20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === "completed"
                ? "ring-2 ring-green-500 shadow-lg"
                : ""
            }`}
            onClick={() => handleCardClick("completed")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      Completed
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {interviewStats.completed}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Finished interviews
                    </Text>
                  </div>
                </div>
                <div className="text-green-500">
                  <CheckmarkCircle20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === "rescheduled"
                ? "ring-2 ring-yellow-500 shadow-lg"
                : ""
            }`}
            onClick={() => handleCardClick("rescheduled")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      Re-Scheduled
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {interviewStats.rescheduled}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Rescheduled interviews
                    </Text>
                  </div>
                </div>
                <div className="text-yellow-500">
                  <ArrowCounterclockwise20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === "cancelled"
                ? "ring-2 ring-red-500 shadow-lg"
                : ""
            }`}
            onClick={() => handleCardClick("cancelled")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      Cancelled
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {interviewStats.cancelled}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Cancelled interviews
                    </Text>
                  </div>
                </div>
                <div className="text-red-500">
                  <DismissCircle20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>
        </div>

        {/* Filter indicator */}
        {statusFilter !== "all" && (
          <MessageBar key={"info"} intent={"info"}>
            <MessageBarBody>
              <div className="flex items-center gap-2 p-2 rounded-lg">
                <Caption1 className="text-blue-800">
                  Showing {statusFilter} interviews only. Click "Total" card to
                  view all interviews.
                </Caption1>
              </div>
            </MessageBarBody>
          </MessageBar>
        )}

        {/* Main Content - Interview Schedule */}
        <div className="space-y-4">
          {filteredInterviews.length === 0 ? (
            <Card className="p-6">
              <NoInterviewsState
                statusFilter={statusFilter}
                onCreateNewJob={handleCreateNewJob}
              />
            </Card>
          ) : (
            <InterviewSchedule
              interviews={interviews}
              onSelectInterview={setSelectedInterview}
              statusFilter={statusFilter}
              onRefresh={handleRefresh}
              onCancelInterview={onCancelInterview}
              onRescheduleInterview={onRescheduleInterview}
            />
          )}
        </div>

        {/* Calendar Drawer */}
        <Drawer
          type="overlay"
          separator
          open={isCalendarOpen}
          onOpenChange={(_, { open }) => setIsCalendarOpen(open)}
          position="end"
          size="large"
        >
          <DrawerHeader>
            <DrawerHeaderTitle
              action={
                <Button
                  appearance="subtle"
                  aria-label="Close"
                  icon={<Dismiss24Regular />}
                  onClick={() => setIsCalendarOpen(false)}
                />
              }
            >
              Interview Calendar
            </DrawerHeaderTitle>
          </DrawerHeader>

          <DrawerBody>
            {interviews.length === 0 ? (
              <NoInterviewsState
                statusFilter="all"
                onCreateNewJob={handleCreateNewJob}
              />
            ) : (
              <CalendarView interviews={interviews} />
            )}
          </DrawerBody>
        </Drawer>
      </div>
    </div>
  );
}
