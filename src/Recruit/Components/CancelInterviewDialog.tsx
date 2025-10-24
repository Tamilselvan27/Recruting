import React, { useState } from "react";
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogBody,
  Button,
  Field,
  Textarea,
  Spinner,
  Text,
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
  partitionAvatarGroupItems,
} from "@fluentui/react-components";
import { Warning24Regular, Dismiss24Regular } from "@fluentui/react-icons";

interface CancelInterviewDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  interview: any;
  applicant: any;
  onCancelSuccess: (cancelData: CancelInterviewData) => void;
  isLoading?: boolean;
}

interface CancelInterviewData {
  interviewId: string;
  reason: string;
  applicantId: string;
  interviewers?: any[]; // Add interviewers to the interface
}

export const CancelInterviewDialog: React.FC<CancelInterviewDialogProps> = ({
  isOpen,
  onOpenChange,
  interview,
  applicant,
  onCancelSuccess,
  isLoading = false,
}) => {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCancel = () => {
    setReason("");
    onOpenChange(false);
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      alert("Please provide a reason for cancellation");
      return;
    }

    setIsSubmitting(true);

    try {
      const cancelData: CancelInterviewData = {
        interviewId: interview.interviewId,
        reason: reason.trim(),
        applicantId: applicant.ID,
        // Pass the interviewers data from the interview object
        interviewers: interview.interviewers || [],
      };

      await onCancelSuccess(cancelData);
      setReason("");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to cancel interview:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return {
        date: date.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        time: date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      };
    } catch (error) {
      return { date: "Invalid Date", time: "" };
    }
  };

  if (!interview || !applicant) return null;

  const dateTime = formatDateTime(interview.scheduledDateTime);
  const interviewers = interview.interviewers || [];

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(event, data) => onOpenChange(data.open)}
    >
      <DialogSurface className="max-w-lg">
        <DialogBody>
          <DialogTitle className="flex items-center gap-2">
            <Warning24Regular className="text-red-600" />
            Cancel Interview
          </DialogTitle>

          <DialogContent className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <Text className="text-red-800 font-medium">
                Are you sure you want to cancel this interview? This action
                cannot be undone. The applicant and interviewers will be
                notified.
              </Text>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <Text className="font-medium text-gray-700">Applicant:</Text>
                <Text className="text-gray-900">
                  {applicant.firstName} {applicant.lastName}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text className="font-medium text-gray-700">Interview:</Text>
                <Text className="text-gray-900">{interview.title}</Text>
              </div>
              <div className="flex justify-between">
                <Text className="font-medium text-gray-700">Date:</Text>
                <Text className="text-gray-900">{dateTime.date}</Text>
              </div>
              <div className="flex justify-between">
                <Text className="font-medium text-gray-700">Time:</Text>
                <Text className="text-gray-900">{dateTime.time}</Text>
              </div>
              <div className="flex justify-between">
                <Text className="font-medium text-gray-700">Interviewers:</Text>
                <Text className="text-gray-900">
                  {interviewers && interviewers.length > 0 && (
                    <div className="flex items-center gap-3 ml-7">
                      {(() => {
                        // Extract display names for avatars
                        const interviewerNames = interviewers.map(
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
                          <AvatarGroup
                            size={28}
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
                </Text>
              </div>
            </div>

            <Field label="Reason for Cancellation" required>
              <Textarea
                placeholder="Please provide a reason for cancelling this interview..."
                value={reason}
                onChange={(e, data) => setReason(data.value)}
                resize="vertical"
                rows={4}
                disabled={isSubmitting || isLoading}
              />
            </Field>

            {/* {interviewers.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <Text className="text-blue-800 text-sm">
                  <strong>Note:</strong> All {interviewers.length}{" "}
                  interviewer(s) and the applicant will receive a cancellation
                  notification email.
                </Text>
              </div>
            )} */}
          </DialogContent>

          <DialogActions>
            <Button
              appearance="secondary"
              onClick={handleCancel}
              disabled={isSubmitting || isLoading}
            >
              Keep Interview
            </Button>
            <Button
              appearance="primary"
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading || !reason.trim()}
              icon={
                isSubmitting || isLoading ? (
                  <Spinner size="tiny" />
                ) : (
                  <Dismiss24Regular />
                )
              }
            >
              {isSubmitting || isLoading ? "Cancelling..." : "Cancel Interview"}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default CancelInterviewDialog;
