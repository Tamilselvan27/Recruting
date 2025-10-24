import * as React from "react";
import {
  Button,
  Spinner,
  Skeleton,
  SkeletonItem,
  useId,
  useToastController,
  Toaster,
  Toast,
  ToastTitle,
  Badge,
  Divider,
  Text,
  Subtitle2Stronger,
  Body1,
  CardHeader,
  Subtitle1,
  Subtitle2,
  Card,
  CardPreview,
  CardFooter,
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  OverlayDrawer,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
  FluentProvider,
  Persona,
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  SelectTabData,
  SelectTabEvent,
  Tab,
  TabList,
  TabValue,
  Caption1,
  Tooltip,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  ArrowExportRtlRegular,
  bundleIcon,
  BuildingRegular,
  InfoRegular,
  InfoFilled,
  DeleteRegular,
  DeleteFilled,
  EditRegular,
  EditFilled,
  DismissRegular,
  LocationRegular,
  BriefcaseRegular,
  CalendarLtrRegular,
  ArrowUploadRegular,
  PeopleAudienceRegular,
  PipelineRegular,
  MailAttachRegular,
  PlanetColor,
  Planet24Color,
  Bookmark24Color,
  GlobeRegular,
  CheckmarkCircleRegular,
  DismissCircleRegular,
} from "@fluentui/react-icons";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getJDRequestById, deleteJDRequest } from "../../Services/JDRequests";
import { useAuth } from "../../Auth/AuthProvider";

import PreviewJDForm from "./PreviewJDForm";
import { EnhancedResumeUpload } from "./EnhancedResumeUpload";
import ApplicantsTable from "../Components/ApplicantsTable";
import DynamicInterviewPipeline from "./DynamicInterviewPipeline";
import Applications from "./Applications";

// Updated interface for form data
interface FormData {
  id: string;
  jobId: string;
  jobSequence: string;
  jobRole: string;
  jobNature: string;
  department: string;
  targetDate: Date | null | undefined;
  numPositions: number;
  workExperience: number;
  MinSalaryRange?: number;
  MaxSalaryRange?: number;
  salaryRange?: number;
  jobLocation: string;
  status: string;
  skills: Array<{ name: string; rating: number }>;
  jobDescription: string;
  reportingManager: {
    id: string;
    displayName: string;
    email: string;
  } | null;
  createdBy: any;
  createdByUserID?: string;
  isActive?: boolean;
  isPublished?: boolean;
  inActiveReason?: string;
}

// Skeleton components
const PreviewSkeleton = () => (
  <div className="flex flex-col items-center justify-center py-8">
    <Spinner />
    <Text className="mt-2">Loading contents...</Text>
  </div>
);

const Preview = bundleIcon(InfoFilled, InfoRegular);
const Edit = bundleIcon(EditFilled, EditRegular);
const Delete = bundleIcon(DeleteFilled, DeleteRegular);

export default function JDOverview() {
  const [JDData, setJDData] = React.useState<FormData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string>("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  // Delete functionality states
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  // Preview drawer state
  const [isJDPreviewOpen, setIsJDPreviewOpen] = React.useState(false);
  const [isResumeUploadOpen, setIsResumeUploadOpen] = React.useState(false);

  const { Id } = useParams();
  const navigate = useNavigate();
  const { currentUser }: any = useAuth();

  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);

  const [selectedValue, setSelectedValue] = React.useState<TabValue>(
    "SubmittedResumes"
  );

  const onTabSelect = (event: SelectTabEvent, data: SelectTabData) => {
    setSelectedValue(data.value);
  };

  const handleResumeUploaded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  // Helper function to determine actual status
  const determineActualStatus = (data: any): string => {
    if (data.isActive === false) return "Inactive";
    if (data.isPublished === true) return "Published";
    return "Active";
  };

  // Permission checking functions
  const canAddResume = () => {
    return (
      currentUser?.permissions?.recruiting?.canApproveCandidate === true &&
      JDData?.isPublished === true // Only allow resume upload when published
    );
  };

  const canEditOrDelete = () => {
    // return (
    //   JDData?.createdByUserID?.toLowerCase === currentUser?.userID?.toLowerCase
    // );
    return true;
  };

  const canDelete = () => {
    // Can only delete when status is Inactive
    return canEditOrDelete() && JDData?.status === "Inactive";
  };

  const canViewLeadSubmission = () => {
    return (
      currentUser?.permissions?.recruiting?.canApproveCandidate === true ||
      currentUser?.permissions?.recruiting?.canManageInterviews === true
    );
  };

  const canViewInterviewPipeline = () => {
    return (
      currentUser?.permissions?.recruiting?.canApproveCandidate === true ||
      currentUser?.permissions?.recruiting?.canManageInterviews === true
    );
  };

  React.useEffect(() => {
    const loadJDRequestData = async () => {
      if (!Id) {
        setError("No JD Request ID provided");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await getJDRequestById(Id);

        if (result.success && result.data) {
          const data = result.data;

          // Determine the actual status based on flags
          const actualStatus = determineActualStatus(data);

          const formattedData = {
            id: data.ID,
            jobId: data.JobID || "",
            jobSequence: data.JDCode || "",
            jobRole: data.JobRole || "",
            jobNature: data.JobNature || "",
            department: data.Department || "",
            targetDate: data.TargetDate ? new Date(data.TargetDate) : null,
            numPositions: data.NumPositions || 1,
            workExperience: data.WorkExperience || 0,
            MinSalaryRange: data.MinSalaryRange || 10,
            MaxSalaryRange: data.MaxSalaryRange || 20,
            salaryRange: data.SalaryRange || 10,
            jobLocation: data.JobLocation || "",
            jobDescription: data.JobDescription || "",
            status: actualStatus,
            skills: Array.isArray(data.Skills)
              ? data.Skills.map((skill: any) => ({
                  name: skill.Name || "",
                  rating: skill.Rating || 0,
                }))
              : [],
            reportingManager: data.reportingManager
              ? {
                  id: data.reportingManager.id,
                  displayName: data.reportingManager.displayName,
                  email: data.reportingManager.email,
                }
              : null,
            createdBy: data.createdBy,
            createdByUserID: data.CreatedByUserID || data.createdBy?.userID,
            isActive: data.isActive ?? true,
            isPublished: data.isPublished ?? false,
            inActiveReason: data.InActiveReason || "",
          };

          setJDData(formattedData);
        } else {
          setError("Failed to load JD request data");
        }
      } catch (error) {
        console.error("Error loading JD request:", error);
        setError("Failed to load JD request data");
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load JD request data</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadJDRequestData();
  }, [Id, dispatchToast]);

  // Delete JD request function
  const handleDelete = async () => {
    if (!Id || !currentUser) return;

    // Check if status is Inactive
    if (JDData?.status !== "Inactive") {
      dispatchToast(
        <Toast>
          <ToastTitle>JD request must be inactive before deletion</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);

    try {
      console.log("Deleting JD request", Id);
      await deleteJDRequest(Id, true, currentUser.userID);

      dispatchToast(
        <Toast>
          <ToastTitle>JD Request deleted successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );

      setShowDeleteDialog(false);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (error) {
      console.error("Error deleting JD request:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to delete JD request</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    }

    setIsDeleting(false);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    setShowDeleteDialog(true);
  };

  // Handle preview
  const handlePreview = () => {
    setIsJDPreviewOpen(true);
  };

  const formatDate = (date: Date | null | undefined): string => {
    if (!date) return "Not specified";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Updated helper function to get status badge appearance
  const getStatusBadgeAppearance = (status: string) => {
    switch (status) {
      case "Active":
        return { appearance: "filled" as const, color: "success" as const };
      case "Inactive":
        return { appearance: "filled" as const, color: "warning" as const };
      case "Published":
        return { appearance: "filled" as const, color: "brand" as const };
      default:
        return {
          appearance: "outline" as const,
          color: "informative" as const,
        };
    }
  };

  if (isLoading) {
    return (
      <div className="p-2">
        <PreviewSkeleton />
      </div>
    );
  }

  const handleSaveComplete = (savedResumes: any[]) => {
    console.log("Saved resumes:", savedResumes);

    // Close the resume upload drawer
    setIsResumeUploadOpen(false);
    handleResumeUploaded();
    // Show success toast
    dispatchToast(
      <Toast>
        <ToastTitle>
          {savedResumes.length === 1
            ? "Resume uploaded successfully"
            : `${savedResumes.length} resumes uploaded successfully`}
        </ToastTitle>
      </Toast>,
      { intent: "success" }
    );
  };

  if (error || !JDData) {
    return (
      <div className="mx-auto max-w-2xl">
        <Divider alignContent="start">Error</Divider>
        <div className="p-4 text-center">
          <Subtitle2Stronger className="text-red-600 mb-2">
            Error
          </Subtitle2Stronger>
          <Body1>{error || "JD Request not found"}</Body1>
          <div className="mt-4">
            <Button
              appearance="primary"
              onClick={() => navigate("/dashboard")}
              icon={<ArrowExportRtlRegular />}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadgeProps = getStatusBadgeAppearance(JDData.status);

  return (
    <div className="mx-auto space-y-2">
      {/* Header Section */}
      <div>
        {/* Header with Job Title and Actions */}
        <div className="flex items-center justify-between ">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                <Planet24Color />
              </span>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 first-letter:capitalize">
                {JDData.jobRole}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {Id && canEditOrDelete() && (
              <>
                <Button
                  appearance="secondary"
                  onClick={() => navigate(`/recruit/editJD/${Id}`)}
                  icon={<Edit className="w-4 h-4 text-green-600" />}
                />
                {canDelete() && (
                  <Tooltip
                    content="Can only delete when status is Inactive"
                    relationship="label"
                  >
                    <Button
                      appearance="secondary"
                      onClick={handleDeleteConfirm}
                      disabled={isDeleting || JDData.status !== "Inactive"}
                      icon={<Delete className="w-4 h-4 text-red-600" />}
                    />
                  </Tooltip>
                )}
              </>
            )}
            <Button
              appearance="primary"
              onClick={handlePreview}
              icon={<Preview className="w-4 h-4" />}
            />
            {canAddResume() && (
              <Tooltip
                content={
                  JDData.status !== "Published"
                    ? "Can only add resumes when job is published"
                    : "Add candidate resumes"
                }
                relationship="label"
              >
                <Button
                  appearance="primary"
                  shape="circular"
                  size="small"
                  className="h-8"
                  icon={<ArrowUploadRegular />}
                  onClick={() => setIsResumeUploadOpen(true)}
                  disabled={JDData.status !== "Published"}
                >
                  Add Resume
                </Button>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Status Alert/Banner */}
        {JDData.status === "Inactive" && JDData.inActiveReason && (
          <div className="my-4">
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>Job Request Inactive</MessageBarTitle>
                Reason: {JDData.inActiveReason}
              </MessageBarBody>
            </MessageBar>
          </div>
        )}

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 border-gray-300 divide-x-2 divide-dashed divide-gray-400">
          {/* Left Column - Status */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Status</h3>
            <div className="space-y-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Badge {...statusBadgeProps} size="large">
                    {JDData.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <CalendarLtrRegular className="w-4 h-4" />
                  <span>{formatDate(JDData.targetDate)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Column - Job Details */}
          <div className="pl-8">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Job Details
            </h3>
            <div className="space-y-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <BuildingRegular className="w-4 h-4" />
                  <span>{JDData.department}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <LocationRegular className="w-4 h-4" />
                  <span>{JDData.jobLocation}</span>
                </div>
                {/* <div className="flex items-center gap-1 text-sm text-gray-600">
                  <BriefcaseRegular className="w-4 h-4" />
                  <span>{JDData.jobNature}</span>
                </div> */}
              </div>
            </div>
          </div>

          {/* Right Column - Created By */}
          <div className="pl-8">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Created By
            </h3>
            <div className="text-sm text-gray-600">
              <div className="text-xs text-gray-500">
                <Persona
                  name={JDData.createdBy?.displayName || "Unknown"}
                  secondaryText={JDData.createdBy?.email || ""}
                  avatar={{
                    name: JDData.createdBy?.displayName || "Unknown",
                    color: "brand",
                  }}
                  size="small"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section - Only show if job is published */}
      {JDData.status === "Published" && (
        <div className="my-4 space-y-4">
          <div className="flex justify-between items-center border-b border-b-gray-200">
            <div>
              <TabList selectedValue={selectedValue} onTabSelect={onTabSelect}>
                <Tab
                  id="SubmittedResumes"
                  value="SubmittedResumes"
                  icon={<MailAttachRegular />}
                >
                  Candidate Submission
                </Tab>
                {canViewLeadSubmission() && (
                  <Tab
                    id="Applicant"
                    value="Applicant"
                    icon={<PeopleAudienceRegular />}
                  >
                    Lead Submission
                  </Tab>
                )}
                {canViewInterviewPipeline() && (
                  <Tab
                    id="InterviewPipeline"
                    value="InterviewPipeline"
                    icon={<PipelineRegular />}
                  >
                    Interview Pipeline
                  </Tab>
                )}
              </TabList>
            </div>
          </div>

          {selectedValue === "Applicant" && canViewLeadSubmission() && (
            <ApplicantsTable
              jobId={JDData.id}
              key={`applicants-${JDData.id}`}
              refreshTrigger={refreshTrigger}
            />
          )}
          {selectedValue === "SubmittedResumes" && (
            <Applications jobId={JDData.id} refreshTrigger={refreshTrigger} />
          )}
          {selectedValue === "InterviewPipeline" &&
            canViewInterviewPipeline() && (
              <DynamicInterviewPipeline
                jobId={JDData.id}
                refreshTrigger={refreshTrigger}
              />
            )}
        </div>
      )}

      {/* Show message when job is not published */}
      {JDData.status !== "Published" && (
        <div className="my-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center justify-center flex-col gap-3">
            {JDData.status === "Active" ? (
              <>
                <CheckmarkCircleRegular className="w-12 h-12 text-green-600" />
                <Text className="text-gray-700 font-semibold">
                  Job Request is Active
                </Text>
                <Caption1 className="text-gray-600 text-center max-w-md">
                  This job request is active but not yet published. To start
                  accepting applications, please publish the job request from
                  the edit page.
                </Caption1>
              </>
            ) : (
              <>
                <DismissCircleRegular className="w-12 h-12 text-yellow-600" />
                <Text className="text-gray-700 font-semibold">
                  Job Request is Inactive
                </Text>
                <Caption1 className="text-gray-600 text-center max-w-md">
                  This job request is currently inactive and not accepting
                  applications.
                  {JDData.inActiveReason && (
                    <div className="mt-2">
                      <strong>Reason:</strong> {JDData.inActiveReason}
                    </div>
                  )}
                </Caption1>
              </>
            )}
            {canEditOrDelete() && (
              <Button
                appearance="primary"
                onClick={() => navigate(`/recruit/editJD/${Id}`)}
                icon={<EditRegular />}
                className="mt-3"
              >
                Go to Edit Page
              </Button>
            )}
          </div>
        </div>
      )}

      <FluentProvider>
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
            {JDData && <PreviewJDForm id={JDData.id} isNeedControls={false} />}
          </DrawerBody>
        </OverlayDrawer>

        {canAddResume() && JDData.status === "Published" && (
          <OverlayDrawer
            open={isResumeUploadOpen}
            onOpenChange={(_, { open }) => setIsResumeUploadOpen(open)}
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
                    onClick={() => setIsResumeUploadOpen(false)}
                  />
                }
              >
                <Subtitle2>Upload Resume for '{JDData.jobRole}' Role</Subtitle2>
              </DrawerHeaderTitle>
            </DrawerHeader>

            <DrawerBody className="!p-0">
              {JDData && (
                <EnhancedResumeUpload
                  jobPosting={JDData}
                  onSaveComplete={handleSaveComplete}
                />
              )}
            </DrawerBody>
          </OverlayDrawer>
        )}
      </FluentProvider>

      <FluentProvider>
        <Dialog
          open={showDeleteDialog}
          onOpenChange={(event, data) => setShowDeleteDialog(data.open)}
        >
          <DialogSurface>
            <DialogBody>
              <DialogTitle>Confirm Delete</DialogTitle>
              <DialogContent>
                <div className="space-y-4">
                  <Text>
                    Are you sure you want to delete this JD request for{" "}
                    <strong>{JDData.jobRole}</strong>?
                  </Text>
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <Text className="text-red-800 text-sm">
                      This action will permanently delete the JD request. This
                      action cannot be undone.
                    </Text>
                  </div>
                  {JDData.inActiveReason && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <Text className="text-yellow-800 text-sm font-semibold">
                        Inactive Reason:
                      </Text>
                      <Text className="text-yellow-800 text-sm mt-1">
                        {JDData.inActiveReason}
                      </Text>
                    </div>
                  )}
                  {JDData.status !== "Inactive" && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <Text className="text-blue-800 text-sm">
                        Note: This JD request must be set to Inactive status
                        before it can be deleted.
                      </Text>
                    </div>
                  )}
                </div>
              </DialogContent>
              <DialogActions>
                <Button
                  appearance="secondary"
                  onClick={() => setShowDeleteDialog(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  appearance="primary"
                  onClick={handleDelete}
                  disabled={isDeleting || JDData.status !== "Inactive"}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </DialogActions>
            </DialogBody>
          </DialogSurface>
        </Dialog>
      </FluentProvider>

      <Toaster toasterId={toasterId} />
    </div>
  );
}
