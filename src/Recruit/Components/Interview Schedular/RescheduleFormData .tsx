import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Button,
  Field,
  Input,
  Textarea,
  Dropdown,
  Option,
  Checkbox,
  Badge,
  Card,
  CardHeader,
  Divider,
  Spinner,
  Text,
} from "@fluentui/react-components";
import {
  Calendar24Regular,
  Clock24Regular,
  Video24Regular,
  Phone24Regular,
  Building24Regular,
  Person24Regular,
  Save24Regular,
  Dismiss24Regular,
  Warning16Regular,
  People20Regular,
  Video20Regular,
} from "@fluentui/react-icons";
import { InterviewStage } from "../../../Types/interview";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import MultiSelectPeoplePicker from "./MultiSelectPeoplePicker";
import { fetchUsers, fetchUsersByID } from "../../../Services/GraphAPI"; // Import the fetchUsers function

interface Person {
  id: string;
  displayName: string;
  email: string;
  avatar?: string;
  role?: string; // Add this
  isPrimary?: boolean; // Add this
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
  isTeamsMeeting: boolean;
  status: "Scheduled" | "Completed" | "Cancelled" | "Rescheduled";
  notes: string;
  timeZone?: string;
  stageId?: string;
  interviewers?: Person[];
  outlookEventId?: string;
  originalDateTime?: string;
  rescheduleCount?: number;
  rescheduleReason?: string;
  lastRescheduledAt?: string;
  stage?: string;
  interviewerId?: string; // Add this property
}

interface RescheduleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  interview: ScheduledInterview | null;
  applicant: any | null;
  onRescheduleSuccess: (updatedInterview: ScheduledInterview) => Promise<void>;
  stages?: InterviewStage[];
}

const RescheduleDialog: React.FC<RescheduleDialogProps> = ({
  isOpen,
  onOpenChange,
  interview,
  applicant,
  onRescheduleSuccess,
  stages = [],
}) => {
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    duration: 60,
    interviewType: "video" as "phone" | "video" | "in-person",
    stage: "",
    stageId: "",
    interviewers: [] as Person[],
    location: "",
    meetingLink: "",
    isTeamsMeeting: true,
    notes: "",
  });
  console.log(interview);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingInterviewer, setIsLoadingInterviewer] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  // Sort stages like in InterviewForm
  const sortedStages = [...stages]
    .sort((a, b) => a.Order - b.Order)
    .filter((s) => !["hired"].includes(s.ID.toLowerCase()));

  // Function to format date in DD/MM/YYYY format
  const formatDateDisplay = (date?: Date): string => {
    if (!date || isNaN(date.getTime())) return "";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  // Initialize form data when interview changes
  useEffect(() => {
    const initializeFormData = async () => {
      if (interview && applicant) {
        console.log("Initializing form with interview:", interview);
        console.log("Interview interviewers:", interview.interviewers);

        // Set basic form data first
        const basicFormData: any = {
          date: formatDateForStorage(new Date(interview.scheduledDateTime)),
          time: interview.scheduledDateTime.slice(11, 16),
          duration: interview.duration || 60,
          interviewType: interview.type,
          stage: interview.stage || "",
          stageId: interview.stageId || "",
          interviewers: [], // Initialize as empty first
          location: interview.location || "",
          meetingLink: interview.meetingLink || "",
          isTeamsMeeting: Boolean(interview.isTeamsMeeting), // Ensure boolean
          notes: interview.notes || "",
        };

        // Handle interviewers data - try multiple approaches
        let finalInterviewers: Person[] = [];

        // If interviewers array exists and has data
        if (
          interview.interviewers &&
          Array.isArray(interview.interviewers) &&
          interview.interviewers.length > 0
        ) {
          finalInterviewers = interview.interviewers.map(
            (interviewer: any) => ({
              id: interviewer.id || interviewer.interviewerId,
              displayName: interviewer.displayName || interviewer.name,
              email: interviewer.email,
              role: interviewer.role || "Interviewer",
              isPrimary:
                interviewer.isPrimary === true ||
                interviewer.isPrimary === "true",
            })
          );
          console.log("Using existing interviewers:", finalInterviewers);
        }
        // If there's an interviewerId but no interviewers array, fetch the interviewer
        else if (interview.interviewerId) {
          try {
            setIsLoadingInterviewer(true);
            console.log("Fetching interviewer by ID:", interview.interviewerId);
            const fetchedInterviewer = await fetchUsersByID(
              interview.interviewerId
            );
            console.log("Fetched interviewer:", fetchedInterviewer);

            if (fetchedInterviewer && Array.isArray(fetchedInterviewer)) {
              finalInterviewers = fetchedInterviewer;
            } else if (fetchedInterviewer) {
              finalInterviewers = [fetchedInterviewer];
            }
          } catch (error) {
            console.error("Error fetching interviewer:", error);
          } finally {
            setIsLoadingInterviewer(false);
          }
        }

        // Set the final form data with interviewers
        basicFormData.interviewers = finalInterviewers;

        console.log("Final form data:", basicFormData);
        console.log("Final interviewers count:", finalInterviewers.length);
        console.log("isTeamsMeeting value:", basicFormData.isTeamsMeeting);

        setFormData(basicFormData);
      }
    };

    initializeFormData();
  }, [interview, applicant]);

  // Handle field updates like in InterviewForm
  const handleFieldUpdate = (updates: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));

    // Clear validation errors for updated fields
    const updatedFields = Object.keys(updates);
    if (updatedFields.some((field) => validationErrors[field])) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        updatedFields.forEach((field) => {
          delete newErrors[field];
        });
        return newErrors;
      });
    }
  };

  const handleInterviewersChange = (people: Person | Person[] | null) => {
    let normalized: Person[] = [];
    if (!people) {
      normalized = [];
    } else if (Array.isArray(people)) {
      normalized = people;
    } else {
      normalized = [people];
    }
    handleFieldUpdate({ interviewers: normalized });
  };

  const handleTeamsMeetingToggle = (checked: boolean) => {
    handleFieldUpdate({
      isTeamsMeeting: checked,
      meetingLink: checked ? "Teams meeting will be generated" : "",
      location: checked ? "" : formData.location,
    });
  };

  // Convert string date to Date object for DatePicker
  const getDateValue = (dateString: string): Date | null => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date;
    } catch {
      return null;
    }
  };

  // Convert Date object to string for storage
  const formatDateForStorage = (date: Date | null): string => {
    if (!date) return "";
    // Use local timezone values to avoid UTC conversion issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Handle date change from DatePicker
  const handleDateChange = (date: Date | null | undefined) => {
    const formattedDate = formatDateForStorage(date || null);
    handleFieldUpdate({ date: formattedDate });
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.date) {
      errors.date = "Interview date is required";
    }

    if (!formData.time) {
      errors.time = "Interview time is required";
    }

    if (formData.duration <= 0) {
      errors.duration = "Duration must be greater than 0";
    }

    if (!formData.interviewType) {
      errors.interviewType = "Interview type is required";
    }

    if (formData.interviewers.length === 0) {
      errors.interviewers = "At least one interviewer is required";
    }

    if (
      formData.interviewType === "in-person" &&
      !formData.location.trim() &&
      !formData.isTeamsMeeting
    ) {
      errors.location = "Location is required for in-person interviews";
    }

    // Check if the new date/time is in the past
    if (formData.date && formData.time) {
      const combinedDateTime = new Date(`${formData.date}T${formData.time}`);
      if (combinedDateTime <= new Date()) {
        errors.date = "Interview must be scheduled for a future date and time";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !interview || !applicant) return;

    setIsLoading(true);

    try {
      const combinedDateTime = new Date(`${formData.date}T${formData.time}`);

      // Add IST offset (5 hours 30 minutes = 330 minutes = 19800000 milliseconds)
      const istOffsetMs = 5.5 * 60 * 60 * 1000;
      const adjustedDateTime = new Date(
        combinedDateTime.getTime() + istOffsetMs
      );

      // Enhanced interviewer processing - ensure all interviewer data is preserved
      const processedInterviewers = formData.interviewers.map(
        (interviewer, index) => ({
          id: interviewer.id,
          displayName: interviewer.displayName,
          email: interviewer.email,
          role: interviewer.role || "Interviewer",
          isPrimary: interviewer.isPrimary || index === 0,
        })
      );

      console.log(
        "Submitting reschedule with interviewers:",
        processedInterviewers
      );
      console.log("isTeamsMeeting value:", formData.isTeamsMeeting);

      const updatedInterview: ScheduledInterview = {
        ...interview,
        scheduledDateTime: adjustedDateTime.toISOString(),
        duration: formData.duration,
        type: formData.interviewType,
        stage: formData.stage,
        stageId: formData.stageId,
        interviewers: processedInterviewers,
        location: formData.location,
        meetingLink: formData.meetingLink,
        isTeamsMeeting: Boolean(formData.isTeamsMeeting), // Ensure boolean
        notes: formData.notes,
        timeZone: "Asia/Kolkata",
        // Preserve original outlook event ID
        outlookEventId: interview.outlookEventId,
      };

      console.log("Final updated interview object:", updatedInterview);
      await onRescheduleSuccess(updatedInterview);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to reschedule interview:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInterviewTypeIcon = (type: string) => {
    switch (type) {
      case "phone":
        return <Phone24Regular className="w-5 h-5" />;
      case "video":
        return <Video24Regular className="w-5 h-5" />;
      case "in-person":
        return <Building24Regular className="w-5 h-5" />;
      default:
        return <Calendar24Regular className="w-5 h-5" />;
    }
  };

  const formatOriginalDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (!interview || !applicant) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(_, data) => onOpenChange(data.open)}>
      <DialogSurface className="max-w-4xl">
        <DialogBody>
          <DialogTitle className="flex items-center gap-2">
            <Calendar24Regular className="w-6 h-6" />
            Reschedule Interview
          </DialogTitle>
          <DialogContent className="space-y-6">
            {/* Current Interview Info */}
            <Card>
              <CardHeader
                header={
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Text weight="semibold">
                        {applicant.firstName} {applicant.lastName}
                      </Text>
                      <Badge appearance="outline" size="small">
                        {applicant.ApplicantCode}
                      </Badge>
                    </div>
                    &nbsp;
                    <Badge
                      appearance="outline"
                      color="warning"
                      icon={<Warning16Regular />}
                    >
                      Current Schedule
                    </Badge>
                  </div>
                }
              />
              <div className="px-4 pb-4 space-y-2">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  {getInterviewTypeIcon(interview.type)}
                  <span className="capitalize">{interview.type} Interview</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock24Regular className="w-4 h-4" />
                  <span>
                    {formatOriginalDateTime(interview.scheduledDateTime)}
                  </span>
                </div>
                {interview.location && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Building24Regular className="w-4 h-4" />
                    <span>{interview.location}</span>
                  </div>
                )}
              </div>
            </Card>

            <Divider />

            {/* Reschedule Form - Following InterviewForm structure */}
            <div className="space-y-4">
              <Text weight="semibold" size={300}>
                New Interview Details
              </Text>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Date and Time */}
                <Field
                  label="Interview Date"
                  required
                  validationState={validationErrors.date ? "error" : "none"}
                  validationMessage={validationErrors.date}
                >
                  <DatePicker
                    value={getDateValue(formData.date)}
                    onSelectDate={handleDateChange}
                    placeholder="Select date (DD/MM/YYYY)"
                    formatDate={formatDateDisplay}
                  />
                </Field>

                <Field
                  label="Interview Time"
                  required
                  validationState={validationErrors.time ? "error" : "none"}
                  validationMessage={validationErrors.time}
                >
                  <Input
                    type="time"
                    value={formData.time}
                    onChange={(_, data) =>
                      handleFieldUpdate({ time: data.value })
                    }
                  />
                </Field>

                {/* Duration and Type */}
                <Field
                  label="Duration (minutes)"
                  required
                  validationState={validationErrors.duration ? "error" : "none"}
                  validationMessage={validationErrors.duration}
                >
                  <Input
                    type="number"
                    value={formData.duration.toString()}
                    onChange={(_, data) =>
                      handleFieldUpdate({
                        duration: parseInt(data.value) || 60,
                      })
                    }
                    min={15}
                    max={480}
                  />
                </Field>

                <Field
                  label="Interview Type"
                  required
                  validationState={
                    validationErrors.interviewType ? "error" : "none"
                  }
                  validationMessage={validationErrors.interviewType}
                >
                  <Dropdown
                    value={formData.interviewType}
                    onOptionSelect={(_, data) =>
                      handleFieldUpdate({
                        interviewType: data.optionValue as any,
                      })
                    }
                    placeholder="Select interview type"
                  >
                    <Option value="phone">📞 Phone Interview</Option>
                    <Option value="video">📹 Video Interview</Option>
                    <Option value="in-person">🏢 In-Person Interview</Option>
                  </Dropdown>
                </Field>

                {/* Stage */}
                {sortedStages.length > 0 && (
                  <Field
                    label="Interview Stage"
                    required
                    validationState={validationErrors.stage ? "error" : "none"}
                    validationMessage={validationErrors.stage}
                  >
                    <Dropdown
                      value={formData.stage}
                      onOptionSelect={(_, data) => {
                        handleFieldUpdate({
                          stage: data.optionText || "",
                          stageId: data.optionValue || "",
                        });
                      }}
                      placeholder="Select stage"
                    >
                      {sortedStages.map((stage) => (
                        <Option key={stage.ID} value={stage.ID}>
                          {stage.InterviewName}
                        </Option>
                      ))}
                    </Dropdown>
                  </Field>
                )}
              </div>

              {/* Interviewers */}
              <Field
                label="Interviewers"
                required
                validationState={
                  validationErrors.interviewers ? "error" : "none"
                }
                validationMessage={validationErrors.interviewers}
              >
                {isLoadingInterviewer && (
                  <div className="flex items-center gap-2 mb-2">
                    <Spinner size="tiny" />
                    <Text size={200}>Loading interviewer...</Text>
                  </div>
                )}
                <MultiSelectPeoplePicker
                  label=""
                  multiple={true}
                  placeholder="Search and select interviewers..."
                  selectedPeople={formData.interviewers}
                  onSelectionChanged={handleInterviewersChange}
                />
                {/* {formData.interviewers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.interviewers.map((interviewer: Person) => (
                      <Badge
                        key={interviewer.id}
                        appearance="outline"
                        size="medium"
                        icon={<People20Regular />}
                      >
                        {interviewer.displayName}
                      </Badge>
                    ))}
                  </div>
                )} */}
              </Field>

              {/* Location and Meeting Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={formData.isTeamsMeeting}
                    onChange={(_, data: any) =>
                      handleTeamsMeetingToggle(data.checked || false)
                    }
                    label="Generate Teams Meeting"
                  />
                </div>

                {!formData.isTeamsMeeting && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Location"
                      validationState={
                        validationErrors.location ? "error" : "none"
                      }
                      validationMessage={validationErrors.location}
                    >
                      <Input
                        value={formData.location}
                        onChange={(_, data) =>
                          handleFieldUpdate({ location: data.value })
                        }
                        placeholder="e.g., Conference Room A, Building 1"
                      />
                    </Field>

                    <Field
                      label="Meeting Link"
                      validationState={
                        validationErrors.meetingLink ? "error" : "none"
                      }
                      validationMessage={validationErrors.meetingLink}
                    >
                      <Input
                        type="url"
                        value={formData.meetingLink}
                        onChange={(_, data) =>
                          handleFieldUpdate({ meetingLink: data.value })
                        }
                        placeholder="https://meet.google.com/..."
                      />
                    </Field>
                  </div>
                )}

                {formData.isTeamsMeeting && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Video20Regular className="text-blue-600" />
                      <Text size={200} className="text-blue-800">
                        Teams meeting will be automatically generated and
                        invitation sent to all participants
                      </Text>
                    </div>
                  </div>
                )}
              </div>

              {/* Notes */}
              <Field label="Additional Notes">
                <Textarea
                  value={formData.notes}
                  onChange={(_, data) =>
                    handleFieldUpdate({ notes: data.value })
                  }
                  placeholder="Any additional notes for this interview..."
                  rows={3}
                />
              </Field>
            </div>
          </DialogContent>
        </DialogBody>
        <DialogActions>
          <Button
            appearance="secondary"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            icon={<Dismiss24Regular />}
          >
            Cancel
          </Button>
          <Button
            appearance="primary"
            onClick={handleSubmit}
            disabled={isLoading}
            icon={isLoading ? <Spinner size="tiny" /> : <Save24Regular />}
          >
            {isLoading ? "Rescheduling..." : "Reschedule Interview"}
          </Button>
        </DialogActions>
      </DialogSurface>
    </Dialog>
  );
};

export default RescheduleDialog;
