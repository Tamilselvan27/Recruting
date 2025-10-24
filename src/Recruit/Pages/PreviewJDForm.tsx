import * as React from "react";
import {
  Button,
  Field,
  FluentProvider,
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
  Title2,
  Body1,
  Caption1,
  Persona,
  Avatar,
  Subtitle1,
  Subtitle2,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  ArrowExportRtlRegular,
  CalendarRegular,
  PersonRegular,
  LocationRegular,
  MoneyRegular,
  BriefcaseRegular,
  TimerRegular,
  BuildingRegular,
  CheckmarkCircleRegular,
  DismissCircleRegular,
  GlobeRegular,
} from "@fluentui/react-icons";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getJDRequestById } from "../../Services/JDRequests";

// Define interface for job posting data
interface JobPosting {
  id: string;
  title: string;
  description: string;
  status: string;
  skills: string[];
  additionalResponsibilities: string[];
}

// Updated interface for form data
interface FormData {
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
  isActive?: boolean;
  isPublished?: boolean;
  inActiveReason?: string;
}

// Define interface for person
interface Person {
  id: string;
  displayName: string;
  email: string;
}

// Component props interface
interface JDPreviewPageProps {
  id?: string;
  isNeedControls?: boolean; // Optional prop for ID
}

// Skeleton components
const PreviewSkeleton = () => (
  <div className="flex flex-col items-center justify-center py-8">
    <Spinner />
    <Text className="mt-2">Loading contents...</Text>
  </div>
);

export default function JDPreviewPage({
  id: propId,
  isNeedControls = true,
}: JDPreviewPageProps) {
  const [formData, setFormData] = React.useState<FormData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string>("");

  const { Id: paramId } = useParams();
  const navigate = useNavigate();

  // Use prop ID if provided, otherwise fall back to URL param
  const effectiveId = propId || paramId;

  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);

  // Helper function to determine actual status
  const determineActualStatus = (data: any): string => {
    if (data.isActive === false) return "Inactive";
    if (data.isPublished === true) return "Published";
    return "Active";
  };

  React.useEffect(() => {
    const loadJDRequestData = async () => {
      if (!effectiveId) {
        setError("No JD Request ID provided");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await getJDRequestById(effectiveId);

        if (result.success && result.data) {
          const data = result.data;

          // Determine the actual status based on flags
          const actualStatus = determineActualStatus(data);

          setFormData({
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
            isActive: data.isActive ?? true,
            isPublished: data.isPublished ?? false,
            inActiveReason: data.InActiveReason || "",
          });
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
  }, [effectiveId, dispatchToast]);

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

  // Get status icon

  // Helper function to format date
  const formatDate = (date: Date | null | undefined): string => {
    if (!date) return "Not specified";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Helper function to render star rating
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-lg ${
              star <= rating ? "text-yellow-400" : "text-gray-300"
            }`}
          >
            ★
          </span>
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating}/5)</span>
      </div>
    );
  };

  // Helper function to strip HTML tags from job description
  const stripHtmlTags = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  // Helper function to format salary range
  const formatSalaryRange = (formData: FormData): string => {
    if (formData.MinSalaryRange && formData.MaxSalaryRange) {
      return `${formData.MinSalaryRange} - ${formData.MaxSalaryRange} LPA`;
    } else if (formData.salaryRange) {
      return `${formData.salaryRange} LPA`;
    }
    return "Not specified";
  };

  if (isLoading) {
    return (
      <div className="p-2">
        <PreviewSkeleton />
      </div>
    );
  }

  if (error || !formData) {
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

  const statusBadgeProps = getStatusBadgeAppearance(formData.status);

  return (
    <div className="mx-auto space-y-6">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col gap-1 px-4">
            <Subtitle1 className="mb-2">
              {formData.jobRole} &nbsp;
              <Body1>({formData.jobSequence})</Body1>
            </Subtitle1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <BuildingRegular className="w-4 h-4" />
                {formData.department}
              </span>
              <span className="flex items-center gap-1">
                <LocationRegular className="w-4 h-4" />
                {formData.jobLocation}
              </span>
              <span className="flex items-center gap-1">
                <BriefcaseRegular className="w-4 h-4" />
                {formData.jobNature}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end mb-2">
              <Badge {...statusBadgeProps} size="large">
                {formData.status}
              </Badge>
            </div>
            <div className="text-sm text-gray-500">
              Job ID: {formData.jobId}
            </div>
          </div>
        </div>

        {/* Status Reason Display for Inactive */}
        {formData.status === "Inactive" && formData.inActiveReason && (
          <div className="my-4">
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>Job Request Inactive</MessageBarTitle>
                Reason: {formData.inActiveReason}
              </MessageBarBody>
            </MessageBar>
          </div>
        )}

        {/* Published Status Indicator */}
        {formData.status === "Published" && (
          <MessageBar intent="success">
            <MessageBarBody>
              <MessageBarTitle>Published & Live</MessageBarTitle>
              This job posting is live and accepting applications from
              candidates.
            </MessageBarBody>
          </MessageBar>
        )}
      </div>

      {/* Basic Information */}
      <div className="space-y-4">
        <Divider alignContent="start">
          <Subtitle2>Basic Information</Subtitle2>
        </Divider>
        <div className="pl-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Caption1 className="text-gray-600 mb-1">
                Target Hire Date
              </Caption1>
              <div className="flex items-center gap-2">
                <CalendarRegular className="w-4 h-4 text-gray-500" />
                <Body1>{formatDate(formData.targetDate)}</Body1>
              </div>
            </div>
            <div>
              <Caption1 className="text-gray-600 mb-1">
                Number of Positions
              </Caption1>
              <div className="flex items-center gap-2">
                <PersonRegular className="w-4 h-4 text-gray-500" />
                <Body1>
                  {formData.numPositions}{" "}
                  {formData.numPositions === 1 ? "position" : "positions"}
                </Body1>
              </div>
            </div>
            <div>
              <Caption1 className="text-gray-600 mb-1">
                Required Experience
              </Caption1>
              <div className="flex items-center gap-2">
                <TimerRegular className="w-4 h-4 text-gray-500" />
                <Body1>
                  {formData.workExperience}{" "}
                  {formData.workExperience === 1 ? "year" : "years"}
                </Body1>
              </div>
            </div>
            <div>
              <Caption1 className="text-gray-600 mb-1">Salary Range</Caption1>
              <div className="flex items-center gap-2">
                <MoneyRegular className="w-4 h-4 text-gray-500" />
                <Body1>{formatSalaryRange(formData)}</Body1>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reporting Manager with Persona */}
      {formData.reportingManager && (
        <div className="space-y-4">
          <Divider alignContent="start">
            <Subtitle2>Reporting Manager</Subtitle2>
          </Divider>
          <div className="pl-4">
            <Persona
              name={formData.reportingManager.displayName}
              secondaryText={formData.reportingManager.email}
              avatar={{
                name: formData.reportingManager.displayName,
                color: "brand",
              }}
              size="large"
            />
          </div>
        </div>
      )}

      {/* Skills & Ratings */}
      <div className="space-y-4">
        <Divider alignContent="start">
          <Subtitle2>Required Skills & Ratings</Subtitle2>
        </Divider>
        <div className="pl-4">
          {formData.skills.length > 0 ? (
            <div className="space-y-4">
              {formData.skills.map((skill, index) => (
                <div key={index} className="flex items-center justify-between">
                  <Body1 className="font-medium">{skill.name}</Body1>
                  {renderStarRating(skill.rating)}
                </div>
              ))}
            </div>
          ) : (
            <Body1 className="text-gray-600">No skills specified</Body1>
          )}
        </div>
      </div>

      {/* Job Description with proper whitespace handling */}
      <div className="space-y-4">
        <Divider alignContent="start">
          <Subtitle2>Job Description</Subtitle2>
        </Divider>
        <div className="pl-4">
          {formData.jobDescription ? (
            <div className="prose max-w-none">
              <Body1
                className="text-gray-700 leading-relaxed whitespace-pre-wrap"
                style={{ whiteSpace: "pre-wrap" }}
              >
                {stripHtmlTags(formData.jobDescription)}
              </Body1>
            </div>
          ) : (
            <Body1 className="text-gray-600">No job description provided</Body1>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {isNeedControls && (
        <div className="flex gap-4 justify-center pt-4">
          <Button
            appearance="secondary"
            onClick={() => navigate("/recruit/Dashboard")}
            icon={<ArrowExportRtlRegular />}
          >
            Back to Dashboard
          </Button>
          {effectiveId && (
            <Button
              appearance="primary"
              onClick={() => navigate(`/recruit/editJD/${effectiveId}`)}
            >
              Edit JD Request
            </Button>
          )}
        </div>
      )}

      <Toaster toasterId={toasterId} />
    </div>
  );
}
