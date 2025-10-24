import React from "react";
import { KanbanStage } from "./KanbanStage";
import { InterviewStage, Applicant } from "../../Types/interview";

interface KanbanViewProps {
  jobId: string;
  stages: InterviewStage[];
  selectedApplicants: Set<string>;
  onApplicantSelect: (applicantId: string, checked: boolean) => void;
  onSelectAllInStage: (stageId: string) => void;
  onDeselectAllInStage: (stageId: string) => void; // Add this prop
  onRemoveStage: (stageId: string) => void;
  onScheduleApplicant: (applicantId: string) => void;
  onNavigateToApplicant: (applicantId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, stageId: string) => void;
  onDragStart: (applicantId: string) => void;
  getApplicantsByStage: (stageId: string) => Applicant[];
  onRescheduleInterview?: (applicantId: string, interviewId: string) => void;
  onCancelInterview?: (applicantId: string, interviewId: string) => void;
  onApprove?: (applicant: Applicant) => void; // New prop for approve action
  onReject?: (applicant: Applicant, reason: string) => void;
  onBulkApprove?: () => void;
  onBulkReject?: () => void;
  isProcessing: boolean;
}

export const KanbanView: React.FC<KanbanViewProps> = ({
  jobId,
  stages,
  selectedApplicants,
  onApplicantSelect,
  onSelectAllInStage,
  onDeselectAllInStage,
  onRemoveStage,
  onScheduleApplicant,
  onNavigateToApplicant,
  onDragOver,
  onDrop,
  onDragStart,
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
      {sortedStages
        .filter((stage) => stage.Show)
        .map((stage) => (
          <KanbanStage
            jobId={jobId}
            key={stage.ID}
            isManualStage={stage.IsManual}
            stage={stage}
            applicants={getApplicantsByStage(stage.ID)}
            selectedApplicants={selectedApplicants}
            onApplicantSelect={onApplicantSelect}
            onSelectAllInStage={() => onSelectAllInStage(stage.ID)}
            onDeselectAllInStage={() => onDeselectAllInStage(stage.ID)}
            onRemoveStage={() => onRemoveStage(stage.ID)}
            onScheduleApplicant={onScheduleApplicant}
            onNavigateToApplicant={onNavigateToApplicant}
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, stage.ID)}
            onDragStart={onDragStart}
            onRescheduleInterview={onRescheduleInterview}
            onCancelInterview={onCancelInterview}
            onApprove={onApprove}
            onReject={onReject}
            isDefault={stage.isDefault}
            onBulkApprove={onBulkApprove}
            onBulkReject={onBulkReject}
            isProcessing={isProcessing}
          />
        ))}
    </div>
  );
};
