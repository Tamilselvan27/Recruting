import React, { useState, useEffect } from "react";
import {
  Drawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
  Button,
  Card,
  Text,
  Caption1,
  Subtitle2,
  Spinner,
  Badge,
  Toaster,
  useToastController,
  Toast,
  ToastTitle,
  ToastBody,
} from "@fluentui/react-components";
import {
  Add24Regular,
  Edit24Regular,
  Delete24Regular,
  ReOrderDotsVertical24Regular,
  Settings24Regular,
  Dismiss24Regular,
} from "@fluentui/react-icons";
import {
  HiringPipelineStage,
  useHiringPipelineApi,
  CreatePipelineStageData,
  UpdatePipelineStageData,
  DeletePipelineStageData,
  ReorderPipelineStageData,
} from "../../Services/HiringPipeline";
import PipelineStageForm from "../../Management/Components/StageTemplates/PipelineStageForm";
import { useAuth } from "../../Auth/AuthProvider";

interface PipelineManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  onPipelineUpdate?: () => void;
}

const PipelineManagerDrawer: React.FC<PipelineManagerDrawerProps> = ({
  isOpen,
  onClose,
  jobId,
  onPipelineUpdate,
}) => {
  const { currentUser, accessToken }: any = useAuth();
  const { dispatchToast } = useToastController();
  const api = useHiringPipelineApi(accessToken);

  // State management
  const [stages, setStages] = useState<HiringPipelineStage[]>([]);
  const [editingStage, setEditingStage] = useState<HiringPipelineStage | null>(
    null
  );
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [draggedStage, setDraggedStage] = useState<HiringPipelineStage | null>(
    null
  );
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOperationLoading, setIsOperationLoading] = useState(false);

  const showToast = (
    message: string,
    type: "success" | "error" | "warning" = "success",
    title?: string
  ) => {
    const intent =
      type === "error" ? "error" : type === "warning" ? "warning" : "success";
    dispatchToast(
      <Toast>
        {title && <ToastTitle>{title}</ToastTitle>}
        <ToastBody>{message}</ToastBody>
      </Toast>,
      { intent }
    );
  };

  // Load pipeline stages
  const loadStages = async () => {
    if (!jobId) return;

    try {
      setIsLoading(true);
      const result = await api.fetchPipelineByJobId(jobId);

      if (result.error) {
        showToast(result.error, "error", "Failed to Load Pipeline");
        setStages([]);
      } else if (result.data) {
        setStages(result.data);
      }
    } catch (error) {
      showToast("Failed to load pipeline stages", "error", "Error");
      console.error("Error loading pipeline stages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load stages when drawer opens or jobId changes
  useEffect(() => {
    if (isOpen && jobId) {
      loadStages();
    }
  }, [isOpen, jobId]);

  // Drag and drop handlers
  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    stage: HiringPipelineStage
  ) => {
    if (isProtectedStage(stage)) {
      e.preventDefault();
      return;
    }
    setDraggedStage(stage);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number
  ) => {
    e.preventDefault();
    if (isProtectedIndex(index)) {
      e.dataTransfer.dropEffect = "none";
      return;
    }
    e.dataTransfer.dropEffect = "move";
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = async (
    e: React.DragEvent<HTMLDivElement>,
    targetIndex: number
  ) => {
    e.preventDefault();
    setDragOverIndex(null);

    if (!draggedStage || isProtectedIndex(targetIndex)) {
      showToast(
        "Protected stages cannot be reordered",
        "warning",
        "Reorder Restricted"
      );
      return;
    }

    const sourceIndex = stages.findIndex((s) => s.ID === draggedStage.ID);
    if (sourceIndex === targetIndex) return;

    try {
      setIsOperationLoading(true);

      // Create new order array
      const newStages = [...stages];
      const [movedStage] = newStages.splice(sourceIndex, 1);
      newStages.splice(targetIndex, 0, movedStage);

      const updatedStages = newStages.map((stage, index) => ({
        ...stage,
        Order: index + 1,
      }));

      // Prepare reorder data
      const reorderData: ReorderPipelineStageData = {
        stages: updatedStages.map((stage) => ({
          id: stage.ID,
          order: stage.Order,
        })),
        modifiedByUserId: currentUser.userID,
      };

      const result = await api.reorderPipelineStages(jobId, reorderData);

      if (result.error) {
        showToast(result.error, "error", "Reorder Failed");
        await loadStages(); // Revert by reloading
      } else {
        setStages(updatedStages);
        showToast("Pipeline stages reordered successfully", "success");
        onPipelineUpdate?.();
      }
    } catch (error) {
      showToast("Failed to reorder stages", "error", "Error");
      console.error("Error reordering stages:", error);
      await loadStages(); // Revert by reloading
    } finally {
      setIsOperationLoading(false);
      setDraggedStage(null);
    }
  };

  // CRUD operations
  const handleAddStage = async (data: any) => {
    try {
      setIsOperationLoading(true);

      const createData: CreatePipelineStageData = {
        ...data,
        jobPostingId: jobId,
        createdByUserId: currentUser.userID,
      };

      const result = await api.createPipelineStage(createData);

      if (result.error) {
        showToast(result.error, "error", "Create Failed");
      } else if (result.data) {
        await loadStages(); // Reload to get updated data
        setIsAddFormOpen(false);
        showToast("New stage added successfully", "success");
        onPipelineUpdate?.();
      }
    } catch (error) {
      showToast("Failed to add stage", "error", "Error");
      console.error("Error adding stage:", error);
    } finally {
      setIsOperationLoading(false);
    }
  };

  const handleEditStage = (stage: HiringPipelineStage) => {
    if (isProtectedStage(stage)) {
      showToast(
        "Default stages cannot be edited",
        "warning",
        "Edit Restricted"
      );
      return;
    }

    if (stage.ApplicantCount > 0) {
      showToast(
        "Cannot edit stage with existing applicants",
        "warning",
        "Edit Restricted"
      );
      return;
    }

    setEditingStage(stage);
    setIsEditFormOpen(true);
  };

  const handleUpdateStage = async (data: any) => {
    if (!editingStage) return;

    try {
      setIsOperationLoading(true);

      const updateData: UpdatePipelineStageData = {
        ...data,
        modifiedByUserId: currentUser.userID,
      };

      const result = await api.updatePipelineStage(editingStage.ID, updateData);

      if (result.error) {
        showToast(result.error, "error", "Update Failed");
      } else {
        await loadStages(); // Reload to get updated data
        setEditingStage(null);
        setIsEditFormOpen(false);
        showToast("Stage updated successfully", "success");
        onPipelineUpdate?.();
      }
    } catch (error) {
      showToast("Failed to update stage", "error", "Error");
      console.error("Error updating stage:", error);
    } finally {
      setIsOperationLoading(false);
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    const stage = stages.find((s) => s.ID === stageId);

    if (!stage) return;

    if (isProtectedStage(stage)) {
      showToast(
        "Default stages cannot be deleted",
        "warning",
        "Delete Restricted"
      );
      return;
    }

    if (stage.ApplicantCount > 0) {
      showToast(
        "Cannot delete stage with existing applicants",
        "warning",
        "Delete Restricted"
      );
      return;
    }

    if (
      !confirm(
        `Are you sure you want to delete "${stage.InterviewName}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setIsOperationLoading(true);

      const deleteData: DeletePipelineStageData = {
        modifiedByUserId: currentUser.userID,
      };

      const result = await api.deletePipelineStage(stageId, deleteData);

      if (result.error) {
        showToast(result.error, "error", "Delete Failed");
      } else {
        await loadStages(); // Reload to get updated data
        showToast("Stage deleted successfully", "success");
        onPipelineUpdate?.();
      }
    } catch (error) {
      showToast("Failed to delete stage", "error", "Error");
      console.error("Error deleting stage:", error);
    } finally {
      setIsOperationLoading(false);
    }
  };

  // Helper functions
  const isProtectedStage = (stage: HiringPipelineStage): boolean => {
    return stage.isDefault;
  };

  const isProtectedIndex = (index: number): boolean => {
    const stage = stages[index];
    return stage ? stage.isDefault : false;
  };

  const canEditOrDelete = (stage: HiringPipelineStage): boolean => {
    return !isProtectedStage(stage) && stage.ApplicantCount === 0;
  };

  return (
    <>
      <Drawer
        type="overlay"
        separator
        open={isOpen}
        position="end"
        onOpenChange={(_, { open }) => !open && onClose()}
        size="medium"
      >
        <DrawerHeader>
          <DrawerHeaderTitle
            action={
              <Button
                appearance="subtle"
                aria-label="Close"
                icon={<Dismiss24Regular />}
                onClick={onClose}
              />
            }
          >
            <div className="flex items-center space-x-2">
              <Settings24Regular className="h-5 w-5" />
              <span>Pipeline Manager</span>
            </div>
          </DrawerHeaderTitle>
        </DrawerHeader>

        <DrawerBody>
          <div className="space-y-4">
            {/* Operation loading overlay */}
            {isOperationLoading && (
              <div className="">
                <div className="flex items-center justify-center space-x-3 h-[100vh]">
                  <Spinner />
                  <span>Processing...</span>
                </div>
              </div>
            )}

            {!isOperationLoading && (
              <>
                {" "}
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div></div>
                  <Button
                    appearance="primary"
                    onClick={() => setIsAddFormOpen(true)}
                    disabled={isOperationLoading}
                    icon={<Add24Regular />}
                  >
                    Add Stage
                  </Button>
                </div>
                {/* Loading state */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <Spinner />
                      <Text className="mt-4 text-gray-600">
                        Loading pipeline stages...
                      </Text>
                    </div>
                  </div>
                ) : (
                  /* Stages list */
                  <div className="space-y-2">
                    {stages.length === 0 ? (
                      <div className="text-center py-8">
                        <Text className="text-gray-500 mb-4">
                          No pipeline stages found
                        </Text>
                        <Button onClick={loadStages}>Retry Loading</Button>
                      </div>
                    ) : (
                      stages.map((stage, index) => (
                        <Card
                          key={stage.ID}
                          draggable={
                            !isProtectedStage(stage) && !isOperationLoading
                          }
                          onDragStart={(e) => handleDragStart(e, stage)}
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, index)}
                          className={`p-4 transition-all duration-200 ${
                            isProtectedStage(stage)
                              ? "opacity-75"
                              : "cursor-move"
                          } ${
                            dragOverIndex === index
                              ? "border-blue-400 bg-blue-50"
                              : ""
                          } ${
                            isOperationLoading
                              ? "pointer-events-none opacity-50"
                              : ""
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div
                                className={`p-2 rounded-md ${
                                  isProtectedStage(stage) || isOperationLoading
                                    ? "cursor-not-allowed opacity-50"
                                    : "cursor-grab active:cursor-grabbing hover:bg-gray-100"
                                }`}
                              >
                                <ReOrderDotsVertical24Regular className="h-5 w-5 text-gray-400" />
                              </div>

                              <div className="flex items-center space-x-3">
                                <span className="bg-gray-100 text-gray-700 font-medium px-2 py-1 rounded border">
                                  {stage.Order}
                                </span>

                                <div>
                                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                                    <span>{stage.InterviewName}</span>
                                    {stage.isDefault && (
                                      <Badge
                                        appearance="tint"
                                        color="important"
                                      >
                                        Protected
                                      </Badge>
                                    )}
                                    {stage.ApplicantCount > 0 && (
                                      <Badge appearance="tint" color="warning">
                                        {stage.ApplicantCount} applicants
                                      </Badge>
                                    )}
                                  </div>
                                  <Text size={200} className="text-gray-600">
                                    {stage.Description}
                                  </Text>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-2">
                                {stage.Show && (
                                  <Badge appearance="tint" color="success">
                                    Visible
                                  </Badge>
                                )}
                                {stage.IsManual && (
                                  <Badge appearance="tint" color="informative">
                                    Manual
                                  </Badge>
                                )}
                                {stage.isDefault && (
                                  <Badge appearance="tint" color="severe">
                                    Default
                                  </Badge>
                                )}
                              </div>

                              <div className="flex space-x-1">
                                <Button
                                  appearance="subtle"
                                  icon={<Edit24Regular />}
                                  onClick={() => handleEditStage(stage)}
                                  disabled={
                                    !canEditOrDelete(stage) ||
                                    isOperationLoading
                                  }
                                  size="small"
                                />

                                <Button
                                  appearance="subtle"
                                  icon={<Delete24Regular />}
                                  onClick={() => handleDeleteStage(stage.ID)}
                                  disabled={
                                    !canEditOrDelete(stage) ||
                                    isOperationLoading
                                  }
                                  size="small"
                                />
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </DrawerBody>
      </Drawer>

      {/* Forms */}
      <PipelineStageForm
        isOpen={isAddFormOpen}
        onClose={() => setIsAddFormOpen(false)}
        onSubmit={handleAddStage}
        title="Add New Pipeline Stage"
        description="Create a new stage for your hiring pipeline."
      />

      <PipelineStageForm
        isOpen={isEditFormOpen}
        onClose={() => {
          setIsEditFormOpen(false);
          setEditingStage(null);
        }}
        onSubmit={handleUpdateStage}
        stage={editingStage}
        title="Edit Pipeline Stage"
        description="Update the details of this pipeline stage."
      />

      <Toaster />
    </>
  );
};

export default PipelineManagerDrawer;
