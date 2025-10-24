import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogBody,
  Button,
  Text,
  Badge,
  Card,
  CardHeader,
  CardPreview,
  Divider,
  Spinner,
  Field,
  Label,
  Textarea,
  Rating,
  Avatar,
  Body1Strong,
} from "@fluentui/react-components";
import {
  DismissRegular,
  PersonFeedbackRegular,
  StarRegular,
  CalendarDateRegular,
  BriefcaseRegular,
  PersonRegular,
  ClockRegular,
} from "@fluentui/react-icons";
import { getInterviewFeedback } from "../../Services/InterviewScheduling";

// TypeScript interfaces
interface Interview {
  ID: string;
  ApplicantName: string;
  ApplicantEmail: string;
  JobRole: string;
  ScheduledDateTime: string;
  Duration: number;
  InterviewTitle?: string;
  Email?: string;
  InterviewType?: string;
}

interface FeedbackItem {
  id: string;
  feedbackSequence: number;
  interviewId: string;
  overallRating: number;
  technicalSkills: number;
  communicationSkills: number;
  problemSolving: number;
  culturalFit: number;
  recommendation: string;
  strengths: string;
  weaknesses: string;
  additionalComments: string;
  nextSteps: string;
  rejectionReason?: string;
  createdAt: string;
}

interface JobSkill {
  id: string;
  jobSkillId: string;
  rating: number;
  comments: string;
}

interface FeedbackData {
  feedback: FeedbackItem[];
  jobSkills: JobSkill[];
}

interface APIResponse {
  success: boolean;
  data?: FeedbackData;
  message?: string;
  error?: string;
  status?: number;
}

interface FeedbackPreviewDialogProps {
  interview: Interview;
  isOpen: boolean;
  onClose: () => void;
}

const FeedbackPreviewDialog: React.FC<FeedbackPreviewDialogProps> = ({
  interview,
  isOpen,
  onClose,
}) => {
  const [feedbackData, setFeedbackData] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // API call to fetch feedback data
  const fetchFeedbackData = async (interviewId: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const result: APIResponse = await getInterviewFeedback(interviewId);

      if (result.success && result.data) {
        setFeedbackData(result.data);
      } else {
        setError(result.error || "Failed to load feedback data");
      }
    } catch (err) {
      setError("Failed to load feedback data");
      console.error("Error fetching feedback:", err);
    } finally {
      setLoading(false);
    }
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setFeedbackData(null);
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && interview?.ID) {
      fetchFeedbackData(interview.ID);
    }
  }, [isOpen, interview?.ID]);

  const formatDateTime = (dateString: string) => {
    if (!dateString) return { date: "N/A", time: "N/A" };

    try {
      // Parse the date string directly without modifying it
      const date = new Date(dateString);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        throw new Error("Invalid date");
      }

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

      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, "0");

      return {
        date: dateDisplay,
        time: `${displayHours}:${displayMinutes} ${ampm}`,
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

  const getRecommendationColor = (
    recommendation: string
  ): "success" | "danger" | "warning" | "brand" => {
    if (!recommendation) return "brand";

    const rec = recommendation.toLowerCase();
    if (rec.includes("recommend hire") || rec.includes("hire")) {
      return "success";
    } else if (rec.includes("not recommend") || rec.includes("no hire")) {
      return "danger";
    } else if (rec.includes("maybe")) {
      return "warning";
    }
    return "brand";
  };

  const RatingDisplay = ({
    label,
    value,
    maxValue = 5,
  }: {
    label: string;
    value: number;
    maxValue?: number;
  }) => (
    <Field label={label}>
      <Rating color="marigold" value={value || 0} max={maxValue} />
    </Field>
  );

  if (!isOpen) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(event, data) => !data.open && onClose()}
      modalType="modal"
    >
      <DialogSurface className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogBody>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <Text size={600} weight="semibold">
                Interview Feedback Preview
              </Text>
              <div>
                <Text size={300} className="text-gray-600 mt-1 block">
                  {interview
                    ? `Feedback for ${interview.InterviewTitle || "Interview"}`
                    : "Interview feedback details"}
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
            <div className="space-y-6">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <Spinner />
                  <Text className="ml-2">Loading feedback...</Text>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <Text size={400} className="text-red-600">
                    {error}
                  </Text>
                  <Button
                    onClick={() => fetchFeedbackData(interview.ID)}
                    appearance="outline"
                    className="mt-4"
                  >
                    Retry
                  </Button>
                </div>
              )}

              {feedbackData && !loading && !error && (
                <div className="space-y-6">
                  {/* Interview Details - Matching FeedbackForm style */}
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
                            {interview.ApplicantEmail || interview.Email}
                          </Text>
                        </div>
                        <div className="flex justify-between">
                          <Text className="font-medium text-gray-700">
                            Job Role:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.JobRole}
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
                            Duration:
                          </Text>
                          <Text className="text-gray-900">
                            {interview.Duration} minutes
                          </Text>
                        </div>
                      </div>
                    </CardPreview>
                  </Card>

                  {/* Feedback Details */}
                  {feedbackData.feedback && feedbackData.feedback.length > 0 ? (
                    feedbackData.feedback.map((feedback, index) => (
                      <div key={feedback.id || index} className="space-y-6">
                        {/* Recommendation Badge */}
                        <div className="flex items-center justify-between">
                          <Text size={500} weight="semibold">
                            Feedback Details
                          </Text>
                          <Badge
                            appearance="filled"
                            color={getRecommendationColor(
                              feedback.recommendation
                            )}
                          >
                            {feedback.recommendation || "No Recommendation"}
                          </Badge>
                        </div>

                        {/* Ratings Section - Matching FeedbackForm grid layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <RatingDisplay
                            label="Overall Rating"
                            value={feedback.overallRating}
                          />
                          <RatingDisplay
                            label="Technical Skills"
                            value={feedback.technicalSkills}
                          />
                          <RatingDisplay
                            label="Communication Skills"
                            value={feedback.communicationSkills}
                          />
                          <RatingDisplay
                            label="Problem Solving"
                            value={feedback.problemSolving}
                          />
                          <RatingDisplay
                            label="Cultural Fit"
                            value={feedback.culturalFit}
                          />
                        </div>

                        {/* Job Skills Assessment */}
                        {feedbackData.jobSkills &&
                          feedbackData.jobSkills.length > 0 && (
                            <div>
                              <Body1Strong className="mb-4">
                                Job-Specific Skills Assessment
                              </Body1Strong>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {feedbackData.jobSkills.map(
                                  (skill, skillIndex) => (
                                    <Field
                                      key={skill.id || skillIndex}
                                      label={
                                        skill.jobSkillId ||
                                        `Skill ${skillIndex + 1}`
                                      }
                                    >
                                      <Rating
                                        color="marigold"
                                        value={skill.rating || 0}
                                        max={5}
                                      />
                                      {skill.comments && (
                                        <Text
                                          size={200}
                                          className="text-gray-600 mt-1"
                                        >
                                          {skill.comments}
                                        </Text>
                                      )}
                                    </Field>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {/* Rejection Reason - Only show if not recommending hire */}
                        {feedback.recommendation === "Not Recommend Hire" &&
                          feedback.rejectionReason && (
                            <Field label="Rejection Reason">
                              <Textarea
                                value={feedback.rejectionReason}
                                readOnly
                                resize="vertical"
                                className="min-h-[80px]"
                              />
                            </Field>
                          )}

                        {/* Text Feedback - Matching FeedbackForm grid layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Field label="Strengths">
                            <Textarea
                              value={feedback.strengths || ""}
                              readOnly
                              resize="vertical"
                              className="min-h-[100px]"
                            />
                          </Field>

                          <Field label="Areas for Improvement">
                            <Textarea
                              value={feedback.weaknesses || ""}
                              readOnly
                              resize="vertical"
                              className="min-h-[100px]"
                            />
                          </Field>
                        </div>

                        <Field label="Additional Comments">
                          <Textarea
                            value={feedback.additionalComments || ""}
                            readOnly
                            resize="vertical"
                            className="min-h-[80px]"
                          />
                        </Field>

                        <Field label="Next Steps">
                          <Textarea
                            value={feedback.nextSteps || ""}
                            readOnly
                            resize="vertical"
                            className="min-h-[60px]"
                          />
                        </Field>

                        {/* Feedback Metadata */}
                        <div className="text-sm text-gray-500 pt-4 border-t">
                          <Text>
                            Feedback submitted on{" "}
                            {formatDateTime(feedback.createdAt).date} at{" "}
                            {formatDateTime(feedback.createdAt).time}
                          </Text>
                        </div>
                      </div>
                    ))
                  ) : (
                    <Card>
                      <CardPreview className="text-center py-8">
                        <Text size={300} className="text-gray-600">
                          No feedback available for this interview.
                        </Text>
                      </CardPreview>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </DialogContent>

          <DialogActions>
            <div className="flex justify-end gap-3 pt-4">
              <Button onClick={onClose} appearance="primary">
                Close
              </Button>
            </div>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default FeedbackPreviewDialog;
