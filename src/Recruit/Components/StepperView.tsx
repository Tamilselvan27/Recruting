import React, { useRef, useEffect } from "react";
import {
  Checkbox,
  Button,
  Badge,
  Subtitle2,
  Caption1,
} from "@fluentui/react-components";
import {
  Dismiss24Regular,
  CheckmarkCircle24Regular,
  DismissCircle24Regular,
  CalendarLtr24Regular,
} from "@fluentui/react-icons";
import ApplicantCard from "./ApplicantCard";
import { Applicant, InterviewStage } from "../../Types/interview";

interface StepperViewProps {
  jobId: string;
  stages: InterviewStage[];
  selectedApplicants: Set<string>;
  onApplicantSelect: (applicantId: string, checked: boolean) => void;
  onSelectAllInStage: (stageId: string) => void;
  onDeselectAllInStage: (stageId: string) => void;
  onRemoveStage: (stageId: string) => void;
  onScheduleApplicant: (applicantId: string) => void;
  onNavigateToApplicant: (applicantId: string) => void;
  getApplicantsByStage: (stageId: string) => Applicant[];
  onRescheduleInterview?: (applicantId: string, interviewId: string) => void;
  onCancelInterview?: (applicantId: string, interviewId: string) => void;
  onApprove?: (applicant: Applicant) => void;
  onReject?: (applicant: Applicant, reason: string) => void;
  onBulkApprove?: () => void;
  onBulkReject?: () => void;
  isProcessing: boolean;
}

export const StepperView: React.FC<StepperViewProps> = ({
  jobId,
  stages,
  selectedApplicants,
  onApplicantSelect,
  onSelectAllInStage,
  onDeselectAllInStage,
  onRemoveStage,
  onScheduleApplicant,
  onNavigateToApplicant,
  getApplicantsByStage,
  onRescheduleInterview,
  onCancelInterview,
  onApprove,
  onReject,
  onBulkApprove,
  onBulkReject,
  isProcessing,
}) => {
  const sortedStages = [...stages].sort((a, b) => a.Order - b.Order);

  // Helper function to get checkbox state for a stage
  const getStageCheckboxState = (stageId: string) => {
    const stageApplicants = getApplicantsByStage(stageId);
    const selectedInStage = stageApplicants.filter((applicant) =>
      selectedApplicants.has(applicant.ID)
    );

    if (stageApplicants.length === 0) {
      return { checked: false, indeterminate: false };
    }

    const allSelected = selectedInStage.length === stageApplicants.length;
    const someSelected = selectedInStage.length > 0;

    return {
      checked: allSelected,
      indeterminate: someSelected && !allSelected,
    };
  };

  // Handle stage checkbox change
  const handleStageCheckboxChange = (stageId: string, checked: boolean) => {
    if (checked) {
      onSelectAllInStage(stageId);
    } else {
      onDeselectAllInStage(stageId);
    }
  };

  // Get selected applicants count for a specific stage
  const getSelectedInStageCount = (stageId: string) => {
    const stageApplicants = getApplicantsByStage(stageId);
    return stageApplicants.filter((applicant) =>
      selectedApplicants.has(applicant.ID)
    ).length;
  };

  // Component for stage checkbox with proper indeterminate handling
  const StageCheckbox: React.FC<{ stageId: string; stageName: string }> = ({
    stageId,
    stageName,
  }) => {
    const checkboxRef = useRef<HTMLInputElement>(null);
    const checkboxState = getStageCheckboxState(stageId);

    useEffect(() => {
      if (checkboxRef.current) {
        checkboxRef.current.indeterminate = checkboxState.indeterminate;
      }
    }, [checkboxState.indeterminate]);

    return (
      <>
        {stageName == "Hired" ? (
          <></>
        ) : (
          <>
            <Checkbox
              checked={checkboxState.checked}
              input={{ ref: checkboxRef }}
              onChange={(e, data) =>
                handleStageCheckboxChange(stageId, !!data.checked)
              }
              className="transition-transform hover:scale-110"
            />
          </>
        )}
      </>
    );
  };

  return (
    <div className="space-y-2">
      {sortedStages
        .filter((stage) => stage.Show)
        .map((stage, index) => {
          const stageApplicants = getApplicantsByStage(stage.ID);
          const canRemove = !stage.isDefault;
          const selectedInStageCount = getSelectedInStageCount(stage.ID);

          return (
            <div key={stage.ID} className="flex">
              {/* Step Indicator */}
              <div className="flex flex-col items-center mr-2">
                <div
                  className={`w-9 h-10 rounded-full flex items-center justify-center text-sm font-medium ${stage.color} border-2`}
                >
                  {index + 1}
                </div>
                {index < sortedStages.length - 1 && (
                  <div className="w-0.5 h-full bg-gray-300 mt-2" />
                )}
              </div>

              {/* Stage Content */}
              <div className="flex-1 min-w-0">
                <div className={`mb-2 ${stage.color} rounded-lg px-4 p-2`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Stage Checkbox */}
                      {stageApplicants.length > 0 && (
                        <StageCheckbox
                          stageId={stage.ID}
                          stageName={stage.InterviewName}
                        />
                      )}

                      <div className="flex flex-col">
                        <Subtitle2 className="text-lg font-semibold text-gray-900">
                          {stage.InterviewName}
                          {/* {stage.IsManual && (
                            <Badge
                              size="small"
                              color="important"
                              className="ml-2"
                            >
                              Manual
                            </Badge>
                          )} */}
                        </Subtitle2>
                        <Caption1 className="text-gray-600">
                          {stage.Description}
                        </Caption1>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge appearance="filled" color="informative">
                        {stageApplicants.length} applicants
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Applicants Grid */}
                <div className="h-96 overflow-y-auto">
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 mb-2 ">
                    {stageApplicants.map((applicant) => (
                      <div key={applicant.ID} className="h-full">
                        <ApplicantCard
                          jobId={jobId}
                          key={applicant.ID}
                          isManualStage={stage.IsManual}
                          applicant={applicant}
                          isSelected={selectedApplicants.has(applicant.ID)}
                          onSelect={(checked) =>
                            onApplicantSelect(applicant.ID, checked)
                          }
                          onCancelInterview={(interviewId) =>
                            onCancelInterview?.(applicant.ID, interviewId)
                          }
                          onReschedule={(interviewId) =>
                            onRescheduleInterview?.(applicant.ID, interviewId)
                          }
                          onSchedule={() => onScheduleApplicant(applicant.ID)}
                          onNavigate={() => onNavigateToApplicant(applicant.ID)}
                          isDraggable={false}
                          onApprove={onApprove}
                          onReject={onReject}
                        />
                      </div>
                    ))}
                  </div>

                  {stageApplicants.length === 0 && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6 text-center text-gray-500">
                      No applicants in this stage
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};
