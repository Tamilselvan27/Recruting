import React, { useState } from "react";
import {
  Dialog,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  Button,
  Field,
  Textarea,
  Dropdown,
  Option,
  Card,
  CardHeader,
  Text,
  Rating,
  Body1Strong,
  CardPreview,
  FluentProvider,
  Toast,
  ToastTitle,
  ToastBody,
  Toaster,
  useToastController,
  useId,
} from "@fluentui/react-components";
import { DismissRegular } from "@fluentui/react-icons";
import {
  submitInterviewFeedback,
  submitInterviewFeedbackNotification,
} from "../../Services/InterviewScheduling"; // Adjust path as needed
import { useAuth } from "../../Auth/AuthProvider";

interface FeedbackFormProps {
  interview?: any;
  onClose: () => void;
  onSubmit?: (feedbackData: any) => void;
}

interface ValidationErrors {
  overallRating?: string;
  technicalSkills?: string;
  communicationSkills?: string;
  problemSolving?: string;
  culturalFit?: string;
  recommendation?: string;
  strengths?: string;
  additionalComments?: string;
  rejectionReason?: string;
  jobSkillsRating?: Record<string, string>;
}

export default function FeedbackForm({
  interview,
  onClose,
  onSubmit,
}: FeedbackFormProps) {
  const [feedback, setFeedback] = useState({
    overallRating: 0,
    technicalSkills: 0,
    communicationSkills: 0,
    problemSolving: 0,
    culturalFit: 0,
    recommendation: "",
    strengths: "",
    weaknesses: "",
    additionalComments: "",
    nextSteps: "",
    rejectionReason: "",
    jobSkillsRating: {} as Record<string, number>,
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { currentUser, accessToken, refreshToken }: any = useAuth();
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    // Validate ratings (must be > 0)
    if (!feedback.overallRating || feedback.overallRating === 0) {
      errors.overallRating = "Overall rating is required";
    }
    if (!feedback.technicalSkills || feedback.technicalSkills === 0) {
      errors.technicalSkills = "Technical skills rating is required";
    }
    if (!feedback.communicationSkills || feedback.communicationSkills === 0) {
      errors.communicationSkills = "Communication skills rating is required";
    }
    if (!feedback.problemSolving || feedback.problemSolving === 0) {
      errors.problemSolving = "Problem solving rating is required";
    }
    if (!feedback.culturalFit || feedback.culturalFit === 0) {
      errors.culturalFit = "Cultural fit rating is required";
    }

    // Validate recommendation
    if (!feedback.recommendation.trim()) {
      errors.recommendation = "Recommendation is required";
    }

    // Validate strengths
    if (!feedback.strengths.trim()) {
      errors.strengths = "Strengths field is required";
    }

    // Validate additional comments
    if (!feedback.additionalComments.trim()) {
      errors.additionalComments = "Additional comments are required";
    }

    // Validate rejection reason if not recommending hire
    if (
      feedback.recommendation === "Not Recommend Hire" &&
      !feedback.rejectionReason.trim()
    ) {
      errors.rejectionReason =
        "Rejection reason is required when not recommending hire";
    }

    // Validate job skills ratings if they exist
    if (interview?.JobSkills && interview.JobSkills.length > 0) {
      const jobSkillsErrors: Record<string, string> = {};
      interview.JobSkills.forEach((skill: string) => {
        if (
          !feedback.jobSkillsRating[skill] ||
          feedback.jobSkillsRating[skill] === 0
        ) {
          jobSkillsErrors[skill] = `${skill} rating is required`;
        }
      });
      if (Object.keys(jobSkillsErrors).length > 0) {
        errors.jobSkillsRating = jobSkillsErrors;
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleJobSkillRating = (skill: string, rating: number) => {
    setFeedback((prev) => ({
      ...prev,
      jobSkillsRating: {
        ...prev.jobSkillsRating,
        [skill]: rating,
      },
    }));

    // Clear validation error for this skill
    if (validationErrors.jobSkillsRating?.[skill]) {
      setValidationErrors((prev: any) => ({
        ...prev,
        jobSkillsRating: {
          ...prev.jobSkillsRating,
          [skill]: undefined,
        },
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      dispatchToast(
        <Toast>
          <ToastTitle>Validation Error</ToastTitle>
          <ToastBody>
            Please fill in all required fields before submitting.
          </ToastBody>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the API payload according to your backend schema
      const apiPayload = {
        interviewId: interview?.ID,
        applicantId: interview?.ApplicantID, // Make sure this field exists in your interview object
        jobPostingId: interview?.JobPostingID, // Make sure this field exists
        applicantPipelineId: interview?.ApplicantPipelineID, // Make sure this field exists
        overallRating: feedback.overallRating,
        technicalSkills: feedback.technicalSkills,
        communicationSkills: feedback.communicationSkills,
        problemSolving: feedback.problemSolving,
        culturalFit: feedback.culturalFit,
        recommendation: feedback.recommendation,
        strengths: feedback.strengths,
        weaknesses: feedback.weaknesses,
        additionalComments: feedback.additionalComments,
        nextSteps: feedback.nextSteps,
        jobSkillsRating: feedback.jobSkillsRating,
        rejectionReason: feedback.rejectionReason,
        createdByUserId: currentUser.userID, // Replace with actual user ID
      };

      console.log("Submitting feedback:", interview);
      console.log("Submitting feedback:", apiPayload);
      await refreshToken().then(async (val: any) => {
        await submitInterviewFeedbackNotification(
          interview,
          apiPayload,
          accessToken,
          currentUser
        );
        const result = await submitInterviewFeedback(apiPayload);

        if (result.success) {
          // Show success toast
          dispatchToast(
            <Toast>
              <ToastTitle>Success!</ToastTitle>
              <ToastBody>
                Interview feedback has been submitted successfully.
              </ToastBody>
            </Toast>,
            { intent: "success" }
          );

          // Call the onSubmit callback if provided
          if (onSubmit) {
            onSubmit({
              ...feedback,
              interviewId: interview?.ID,
              submittedAt: new Date().toISOString(),
              apiResponse: result.data,
            });
          } else {
            // Fallback to just closing the form
            onClose();
          }
        } else {
          throw new Error(result.error || "Failed to submit feedback");
        }
      });
    } catch (error) {
      console.error("Error submitting feedback:", error);

      // Show error toast
      dispatchToast(
        <Toast>
          <ToastTitle>Error</ToastTitle>
          <ToastBody>
            {error instanceof Error
              ? error.message
              : "Failed to submit feedback. Please try again."}
          </ToastBody>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFieldChange = (fieldName: string, value: any) => {
    setFeedback((prev) => ({ ...prev, [fieldName]: value }));

    // Clear validation error for this field
    if (validationErrors[fieldName as keyof ValidationErrors]) {
      setValidationErrors((prev) => ({
        ...prev,
        [fieldName]: undefined,
      }));
    }
  };

  const RatingField = ({
    value,
    onChange,
    label,
    fieldName,
    required = false,
  }: {
    value: number;
    onChange: (value: number) => void;
    label: string;
    fieldName: string;
    required?: boolean;
  }) => (
    <Field
      label={label}
      required={required}
      validationState={
        validationErrors[fieldName as keyof ValidationErrors] ? "error" : "none"
      }
      validationMessage={
        validationErrors[fieldName as keyof ValidationErrors] || ""
      }
    >
      <Rating
        color="marigold"
        value={value}
        onChange={(_, data) => onChange(data.value)}
      />
    </Field>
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

  const getSubmitButtonConfig = () => {
    switch (feedback.recommendation) {
      case "Recommend Hire":
        return {
          text: "Submit Feedback & Proceed to Next Level",
          appearance: "primary" as const,
        };
      case "Not Recommend Hire":
        return {
          text: "Submit Feedback & Mark as Rejected",
          appearance: "secondary" as const,
        };
      default:
        return {
          text: "Submit Feedback & Mark Complete",
          appearance: "primary" as const,
        };
    }
  };

  const submitButtonConfig = getSubmitButtonConfig();

  return (
    <>
      <FluentProvider>
        <Toaster toasterId={toasterId} />
      </FluentProvider>

      <Dialog open onOpenChange={onClose} modalType="modal">
        <DialogSurface className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogBody>
            <DialogTitle className="flex items-center justify-between">
              <div>
                <Text size={600} weight="semibold">
                  Interview Feedback
                </Text>
                <div>
                  <Text size={300} className="text-gray-600 mt-1 block">
                    {interview
                      ? `Provide feedback for ${interview.InterviewTitle}`
                      : "Provide interview feedback"}
                  </Text>
                </div>
              </div>
              <Button
                appearance="subtle"
                icon={<DismissRegular />}
                onClick={onClose}
                className="ml-4"
              />
            </DialogTitle>

            <DialogContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Interview Details */}
                {interview && (
                  <Card className="bg-gray-50">
                    <CardPreview>
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Applicant:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.ApplicantName}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Email:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.Email}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Interview:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.InterviewTitle}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Date:
                          </Text>
                          <Text className="text-gray-900">
                            {formatDateTime(interview.ScheduledDateTime).date}{" "}
                            at{" "}
                            {formatDateTime(interview.ScheduledDateTime).time}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Type:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.InterviewType}
                          </Text>
                        </div>
                      </div>
                    </CardPreview>
                  </Card>
                )}

                {/* Rating Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <RatingField
                    value={feedback.overallRating}
                    onChange={(value) =>
                      handleFieldChange("overallRating", value)
                    }
                    label="Overall Rating"
                    fieldName="overallRating"
                    required
                  />

                  <RatingField
                    value={feedback.technicalSkills}
                    onChange={(value) =>
                      handleFieldChange("technicalSkills", value)
                    }
                    label="Technical Skills"
                    fieldName="technicalSkills"
                    required
                  />

                  <RatingField
                    value={feedback.communicationSkills}
                    onChange={(value) =>
                      handleFieldChange("communicationSkills", value)
                    }
                    label="Communication Skills"
                    fieldName="communicationSkills"
                    required
                  />

                  <RatingField
                    value={feedback.problemSolving}
                    onChange={(value) =>
                      handleFieldChange("problemSolving", value)
                    }
                    label="Problem Solving"
                    fieldName="problemSolving"
                    required
                  />

                  <RatingField
                    value={feedback.culturalFit}
                    onChange={(value) =>
                      handleFieldChange("culturalFit", value)
                    }
                    label="Cultural Fit"
                    fieldName="culturalFit"
                    required
                  />
                </div>

                {/* Job Skills Rating */}
                {interview?.JobSkills && interview.JobSkills.length > 0 && (
                  <div>
                    <Body1Strong className="mb-4">
                      Job-Specific Skills Assessment
                    </Body1Strong>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {interview.JobSkills.map((skill: string) => (
                        <Field
                          key={skill}
                          label={skill}
                          required
                          validationState={
                            validationErrors.jobSkillsRating?.[skill]
                              ? "error"
                              : "none"
                          }
                          validationMessage={
                            validationErrors.jobSkillsRating?.[skill] || ""
                          }
                        >
                          <Rating
                            color="marigold"
                            value={feedback.jobSkillsRating[skill] || 0}
                            onChange={(_, data) =>
                              handleJobSkillRating(skill, data.value)
                            }
                          />
                        </Field>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendation */}
                <Field
                  label="Recommendation"
                  required
                  validationState={
                    validationErrors.recommendation ? "error" : "none"
                  }
                  validationMessage={validationErrors.recommendation || ""}
                >
                  <FluentProvider>
                    <Dropdown
                      placeholder="Select recommendation"
                      value={feedback.recommendation}
                      onOptionSelect={(_, data) => {
                        handleFieldChange(
                          "recommendation",
                          data.optionValue || ""
                        );
                      }}
                      className="w-full"
                    >
                      <Option value="Recommend Hire">Recommend Hire</Option>
                      <Option value="Not Recommend Hire">
                        Not Recommend Hire
                      </Option>
                    </Dropdown>
                  </FluentProvider>
                </Field>

                {/* Rejection Reason - Only show if not recommending hire */}
                {feedback.recommendation === "Not Recommend Hire" && (
                  <Field
                    label="Rejection Reason"
                    required
                    validationState={
                      validationErrors.rejectionReason ? "error" : "none"
                    }
                    validationMessage={validationErrors.rejectionReason || ""}
                  >
                    <Textarea
                      placeholder="Please provide a reason for not recommending this candidate..."
                      value={feedback.rejectionReason}
                      onChange={(e) =>
                        handleFieldChange("rejectionReason", e.target.value)
                      }
                      rows={3}
                      resize="vertical"
                    />
                  </Field>
                )}

                {/* Text Areas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field
                    label="Strengths"
                    required
                    validationState={
                      validationErrors.strengths ? "error" : "none"
                    }
                    validationMessage={validationErrors.strengths || ""}
                  >
                    <Textarea
                      placeholder="What are the candidate's key strengths?"
                      value={feedback.strengths}
                      onChange={(e) =>
                        handleFieldChange("strengths", e.target.value)
                      }
                      rows={4}
                      resize="vertical"
                    />
                  </Field>

                  <Field label="Areas for Improvement">
                    <Textarea
                      placeholder="What areas need improvement?"
                      value={feedback.weaknesses}
                      onChange={(e) =>
                        handleFieldChange("weaknesses", e.target.value)
                      }
                      rows={4}
                      resize="vertical"
                    />
                  </Field>
                </div>

                <Field
                  label="Additional Comments"
                  required
                  validationState={
                    validationErrors.additionalComments ? "error" : "none"
                  }
                  validationMessage={validationErrors.additionalComments || ""}
                >
                  <Textarea
                    placeholder="Any additional observations or comments..."
                    value={feedback.additionalComments}
                    onChange={(e) =>
                      handleFieldChange("additionalComments", e.target.value)
                    }
                    rows={3}
                    resize="vertical"
                  />
                </Field>

                <Field label="Next Steps">
                  <Textarea
                    placeholder="What are the recommended next steps for this candidate?"
                    value={feedback.nextSteps}
                    onChange={(e) =>
                      handleFieldChange("nextSteps", e.target.value)
                    }
                    rows={3}
                    resize="vertical"
                  />
                </Field>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    appearance="secondary"
                    onClick={onClose}
                    type="button"
                  >
                    Cancel
                  </Button>
                  <Button
                    appearance={submitButtonConfig.appearance}
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : submitButtonConfig.text}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </>
  );
}
