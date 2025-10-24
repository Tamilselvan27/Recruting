import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Button,
  Field,
  Input,
  Textarea,
  Spinner,
  Card,
  CardHeader,
  CardPreview,
  Text,
  Accordion,
  FluentProvider,
} from "@fluentui/react-components";

import { InterviewStage } from "../../../Types/interview";
import { Calendar20Regular, Settings20Regular } from "@fluentui/react-icons";

import ApplicantSummary from "./ApplicantSummary";
import GlobalSettings from "./GlobalSettings";
import InterviewForm from "./InterviewForm";
import { Applicant, Person, InterviewSlot } from "../../../Types/interview";

interface ScheduleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedApplicants: Set<string>;
  applicants: any[];
  stages: InterviewStage[];
  onScheduleSuccess?: (value: any) => void;
  isLoading: boolean;
}

// API service function to fetch applicant details
const fetchApplicantDetails = async (
  applicantIds: string[]
): Promise<Applicant[]> => {
  try {
    const promises = applicantIds.map(async (id) => {
      const response = await fetch(
        `http://localhost:5000/applicant/getApplicantPipelineSteps/${id}`
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch applicant ${id}`);
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || `Failed to fetch applicant ${id}`);
      }
      return result.data;
    });

    const results = await Promise.allSettled(promises);
    const successfulResults: Applicant[] = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        successfulResults.push(result.value);
      } else {
        console.error(
          `Failed to fetch applicant ${applicantIds[index]}:`,
          result.reason
        );
      }
    });

    return successfulResults;
  } catch (error) {
    console.error("Error fetching applicant details:", error);
    throw error;
  }
};

// Main Schedule Dialog Component
const ScheduleDialog: React.FC<ScheduleDialogProps> = ({
  isOpen,
  onOpenChange,
  selectedApplicants,
  applicants: initialApplicants,
  stages,
  onScheduleSuccess,
  isLoading,
}) => {
  // Form state
  const [interviewTitle, setInterviewTitle] = useState<string>("");
  const [interviewDescription, setInterviewDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState<boolean>(
    false
  );
  const [applicants, setApplicants] = useState<Applicant[]>(initialApplicants);

  // Validation state
  const [titleError, setTitleError] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string;
  }>({});

  // Global settings state (only for multiple applicants)
  const showGlobalSettings = selectedApplicants.size > 1;
  const [useGlobalSettings, setUseGlobalSettings] = useState<boolean>(
    showGlobalSettings
  );
  const [globalSettings, setGlobalSettings] = useState<any>({
    date: "",
    time: "",
    duration: 60,
    interviewType: "",
    stage: "",
    stageId: "",
    interviewers: [],
    location: "",
    meetingLink: "",
    isTeamsMeeting: false,
    timeZone: "Asia/Kolkata",
  });
  const [globalSettingsErrors, setGlobalSettingsErrors] = useState<{
    [key: string]: string;
  }>({});

  // Interview slots state
  const [interviewSlots, setInterviewSlots] = useState<InterviewSlot[]>([]);

  // Fetch applicant details when dialog opens
  useEffect(() => {
    const fetchMissingApplicants = async () => {
      if (!isOpen || selectedApplicants.size === 0) return;

      const applicantIds = Array.from(selectedApplicants);
      const missingIds = applicantIds.filter(
        (id) => !applicants.find((a) => a.ID === id)
      );

      if (missingIds.length > 0) {
        setIsLoadingApplicants(true);
        try {
          const fetchedApplicants = await fetchApplicantDetails(missingIds);
          setApplicants((prev) => [...prev, ...fetchedApplicants]);
        } catch (error) {
          console.error("Failed to fetch applicant details:", error);
        } finally {
          setIsLoadingApplicants(false);
        }
      }
    };

    fetchMissingApplicants();
  }, [isOpen, selectedApplicants]);

  // Initialize form when dialog opens
  useEffect(() => {
    if (isOpen && selectedApplicants.size > 0) {
      setInterviewTitle(
        `Interview Schedule - ${selectedApplicants.size} Candidate${
          selectedApplicants.size > 1 ? "s" : ""
        }`
      );
      setInterviewDescription("");

      // Reset validation errors
      setTitleError("");
      setValidationErrors({});
      setGlobalSettingsErrors({});

      // Set global settings usage based on applicant count
      setUseGlobalSettings(showGlobalSettings);

      // Initialize interview slots
      const slots: InterviewSlot[] = Array.from(selectedApplicants).map(
        (applicantId) => ({
          id: `slot-${applicantId}`,
          applicantId,
          date: "",
          time: "",
          duration: 60,
          interviewType: "",
          stage: "",
          interviewers: [],
          location: "",
          meetingLink: "",
          isTeamsMeeting: false,
          notes: "",
          timeZone: "Asia/Kolkata",
        })
      );
      setInterviewSlots(slots);
    }
  }, [isOpen, selectedApplicants, showGlobalSettings]);

  // Handle slot updates
  const handleUpdateSlot = (id: string, updates: Partial<InterviewSlot>) => {
    setInterviewSlots((slots) =>
      slots.map((slot) => (slot.id === id ? { ...slot, ...updates } : slot))
    );

    // Clear validation errors for updated fields
    const newErrors = { ...validationErrors };
    Object.keys(updates).forEach((field) => {
      delete newErrors[`${id}-${field}`];
    });
    setValidationErrors(newErrors);
  };

  // Handle global settings change
  const handleGlobalSettingsChange = (updates: any) => {
    setGlobalSettings((prev: any) => ({ ...prev, ...updates }));

    // Clear validation errors for updated fields
    const newErrors = { ...globalSettingsErrors };
    Object.keys(updates).forEach((field) => {
      delete newErrors[field];
    });
    setGlobalSettingsErrors(newErrors);
  };

  // Validation functions
  const validateTitle = (title: string): string => {
    if (!title.trim()) {
      return "Interview title is required";
    }
    if (title.trim().length < 3) {
      return "Interview title must be at least 3 characters long";
    }
    return "";
  };

  const validateGlobalSettings = (): boolean => {
    if (!useGlobalSettings) return true;

    const errors: { [key: string]: string } = {};

    if (!globalSettings.date) {
      errors.date = "Date is required";
    }
    if (!globalSettings.time) {
      errors.time = "Time is required";
    }
    if (!globalSettings.interviewType) {
      errors.interviewType = "Interview type is required";
    }
    if (!globalSettings.stage) {
      errors.stage = "Interview stage is required";
    }
    if (globalSettings.interviewers.length === 0) {
      errors.interviewers = "At least one interviewer is required";
    }
    if (globalSettings.duration < 15 || globalSettings.duration > 480) {
      errors.duration = "Duration must be between 15 and 480 minutes";
    }

    setGlobalSettingsErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateIndividualSlots = (): boolean => {
    if (useGlobalSettings) return true;

    const errors: { [key: string]: string } = {};

    interviewSlots.forEach((slot) => {
      if (!slot.date) {
        errors[`${slot.id}-date`] = "Date is required";
      }
      if (!slot.time) {
        errors[`${slot.id}-time`] = "Time is required";
      }
      if (!slot.interviewType) {
        errors[`${slot.id}-interviewType`] = "Interview type is required";
      }
      if (!slot.stage) {
        errors[`${slot.id}-stage`] = "Interview stage is required";
      }
      if (slot.interviewers.length === 0) {
        errors[`${slot.id}-interviewers`] =
          "At least one interviewer is required";
      }
      if (slot.duration < 15 || slot.duration > 480) {
        errors[`${slot.id}-duration`] =
          "Duration must be between 15 and 480 minutes";
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Form validation
  const isFormValid = (): boolean => {
    const titleErr = validateTitle(interviewTitle);
    setTitleError(titleErr);

    const isGlobalValid = validateGlobalSettings();
    const areSlotsValid = validateIndividualSlots();

    return !titleErr && isGlobalValid && areSlotsValid;
  };

  // Handle interview scheduling
  const handleScheduleSubmit = async () => {
    console.log(interviewSlots);
    if (!isFormValid()) {
      return;
    }

    setIsSubmitting(true);
    console.log(interviewSlots);
    try {
      const scheduleData = {
        title: interviewTitle,
        description: interviewDescription,
        interviews: interviewSlots.map((slot) => {
          const currentSlot = useGlobalSettings
            ? { ...slot, ...globalSettings }
            : slot;

          const combinedDateTime = new Date(
            `${currentSlot.date}T${currentSlot.time}`
          );

          // Add IST offset (5 hours 30 minutes = 330 minutes = 19800000 milliseconds)
          const istOffsetMs = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
          const adjustedDateTime = new Date(
            combinedDateTime.getTime() + istOffsetMs
          );

          return {
            applicantId: currentSlot.applicantId,
            dateTime: adjustedDateTime.toISOString(),
            duration: currentSlot.duration,
            type: currentSlot.interviewType,
            stage: currentSlot.stage,
            stageId: currentSlot.stageId,
            interviewers: currentSlot.interviewers,
            location: currentSlot.location,
            meetingLink: currentSlot.meetingLink,
            isTeamsMeeting: currentSlot.isTeamsMeeting,
            notes: currentSlot.notes,
            timeZone: currentSlot.timeZone,
          };
        }),
      };

      console.log("Scheduling bulk interviews:", scheduleData);

      // Here you would make the API call to schedule the interviews
      // await scheduleBulkInterviews(scheduleData);

      //  alert("Interviews scheduled successfully!");
      onScheduleSuccess?.(scheduleData);
      onOpenChange(false);
    } catch (error) {
      console.error("Error scheduling interviews:", error);
      alert(
        "An error occurred while scheduling the interviews. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTitleChange = (value: string) => {
    setInterviewTitle(value);
    const error = validateTitle(value);
    setTitleError(error);
  };

  if (selectedApplicants.size === 0) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(_, data) => onOpenChange(data.open)}>
      <DialogSurface className="max-w-6xl w-full max-h-[90vh] overflow-auto">
        <DialogBody>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <Calendar20Regular />
              Schedule Interviews
            </div>
          </DialogTitle>
          <DialogContent className="space-y-4">
            {/* Applicant Summary */}
            <ApplicantSummary
              selectedApplicants={selectedApplicants}
              applicants={applicants}
              isLoadingApplicants={isLoadingApplicants}
            />

            {/* Interview Details */}
            <Card className="w-full">
              <CardHeader
                header={<Text weight="semibold">Interview Details</Text>}
              />
              <CardPreview>
                <div className="p-4 space-y-4">
                  <Field
                    label="Interview Title"
                    required
                    validationState={titleError ? "error" : "none"}
                    validationMessage={titleError}
                  >
                    <Input
                      value={interviewTitle}
                      onChange={(_, data) => handleTitleChange(data.value)}
                      placeholder="Enter interview title"
                    />
                  </Field>
                  <Field label="Interview Description">
                    <Textarea
                      value={interviewDescription}
                      onChange={(_, data) =>
                        setInterviewDescription(data.value)
                      }
                      placeholder="Enter interview description (optional)"
                      rows={3}
                    />
                  </Field>
                </div>
              </CardPreview>
            </Card>

            {/* Global Settings - Only show for multiple applicants */}
            {showGlobalSettings && (
              <GlobalSettings
                useGlobalSettings={useGlobalSettings}
                setUseGlobalSettings={setUseGlobalSettings}
                globalSettings={globalSettings}
                onGlobalSettingsChange={handleGlobalSettingsChange}
                stages={stages}
                validationErrors={globalSettingsErrors}
              />
            )}

            {/* Individual Interview Forms */}
            <FluentProvider>
              <div className="space-y-4">
                <Text weight="semibold" className="block">
                  Interview Settings
                </Text>
                <Accordion multiple collapsible>
                  {interviewSlots.map((slot) => {
                    const applicant = applicants.find(
                      (a) => a.ID === slot.applicantId
                    );
                    if (!applicant) return null;

                    return (
                      <InterviewForm
                        key={slot.id}
                        applicant={applicant}
                        slot={slot}
                        onUpdateSlot={(updates: any) => {
                          console.log(updates);
                          handleUpdateSlot(slot.id, updates);
                        }}
                        stages={stages}
                        globalSettings={globalSettings}
                        useGlobalSettings={useGlobalSettings}
                        validationErrors={validationErrors}
                        slotId={slot.id}
                      />
                    );
                  })}
                </Accordion>
              </div>
            </FluentProvider>
          </DialogContent>
        </DialogBody>

        <DialogActions>
          <Button
            appearance="secondary"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            appearance="primary"
            onClick={handleScheduleSubmit}
            disabled={isSubmitting}
            icon={
              isSubmitting ? <Spinner size="tiny" /> : <Calendar20Regular />
            }
          >
            {isSubmitting ? "Scheduling..." : "Schedule Interviews"}
          </Button>
        </DialogActions>
      </DialogSurface>
    </Dialog>
  );
};

export default ScheduleDialog;
