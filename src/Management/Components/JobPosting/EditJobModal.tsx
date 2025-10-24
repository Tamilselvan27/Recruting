import { useState, useEffect, useContext } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Button,
  Input,
  Label,
  Textarea,
  Text,
  Option,
  Badge,
  Field,
  Tag,
  FluentProvider,
  Spinner,
  Tooltip,
  MessageBar,
  MessageBarTitle,
  MessageBarBody,Switch
} from "@fluentui/react-components";
import {
  Briefcase24Regular,
  People24Regular,
  Filter24Regular,
  Save24Regular,
  Dismiss24Regular,
  Add24Regular,
  CalendarCancel24Regular,
  Delete24Regular,
  Document24Regular,
  Edit24Regular,
  FlashSparkleFilled,
} from "@fluentui/react-icons";
import { toneContext, type JobPosting } from "../../Pages/JobPosting";
import axios from "axios";
import { updateJobPosting } from "../../../Services/JobPosting";
import { useAuth } from "../../../Auth/AuthProvider";


interface EditJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobPosting;
  onSubmit: (job: JobPosting) => void;
  onJobUpdated?: (job: JobPosting) => void; // Callback for successful API update
}

export const EditJobModal = ({
  isOpen,
  onClose,
  job,
  onSubmit,
  onJobUpdated,
}: EditJobModalProps) => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState(job);
  const [skillInput, setSkillInput] = useState("");
  const tone = useContext(toneContext);
  const [responsibilityInput, setResponsibilityInput] = useState("");
  const [editResponsibilityIdx, setEditResponsibilityIdx] = useState<
    number | null
  >(null);
  const [editResponsibilityValue, setEditResponsibilityValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Check if generate button should be enabled
  const canGenerate = formData.title.trim() !== "" && formData.skills.length > 0;
  
  // Check if form can be submitted
  const canSubmit = formData.title.trim() !== "" && 
                   formData.description.trim() !== "" && 
                   formData.skills.length > 0 &&
                   !isSubmitting;

  useEffect(() => {
    setFormData(job);
    setSubmitError(null); // Clear errors when job changes
  }, [job]);

  // Reset error when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSubmitError(null);
      setSkillInput("");
      setResponsibilityInput("");
      setEditResponsibilityIdx(null);
      setEditResponsibilityValue("");
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Call the API service to update the job posting
      const result = await updateJobPosting(
        job.id,
        {
          ...formData,
          modifiedByUserId: currentUser?.userID ?? job.createdByUserId,
          createdByUserId: job.createdByUserId ?? "", // Ensure this is always a string
        },
        "Job posting updated via edit modal"
      );

      if (result.success && result.data) {
        // Transform the API response to match the local interface
        const updatedJob: JobPosting = {
          ...formData,
          id: job.id,
          createdAt: job.createdAt,
          modifiedAt: new Date(),
          createdByUserId: job.createdByUserId,
          modifiedByUserId: currentUser?.userID ?? job.createdByUserId,
          // Handle potential API response structure differences
          skills: result.data.skills || formData.skills,
          additionalResponsibilities: result.data.responsibilities || 
                                    result.data.additionalResponsibilities || 
                                    formData.additionalResponsibilities,
        };

        // Call the callback to update the parent component
        if (onJobUpdated) {
          onJobUpdated(updatedJob);
        } else {
          // Fallback to the original onSubmit method
          onSubmit({
            ...formData,
            modifiedAt: new Date(),
          });
        }

        onClose();
      } else {
        setSubmitError(result.error || "Failed to update job posting");
      }
    } catch (error) {
      console.error("Error updating job posting:", error);

      // Handle different types of errors
      let errorMessage = "An unexpected error occurred. Please try again.";

      if (typeof error === "object" && error !== null) {
        if ("response" in error && (error as any).response?.data?.message) {
          errorMessage = (error as any).response.data.message;
        } else if ("message" in error && typeof (error as any).message === "string") {
          errorMessage = (error as any).message;
        }
      }

      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateClick = async () => {
    if (!canGenerate) return;
    
    setIsGenerating(true);
    setSubmitError(null); // Clear any previous errors
    
    try {
      const response = await axios.post(
        `http://localhost:5000/openai/generate-JD`,
        { ...formData, prompt: tone },
        {
          timeout: 30000, // 30 second timeout
        }
      );
      
      const content = response.data?.output?.content;
      
      if (content) {
        setFormData((prev) => ({
          ...prev,
          description: content,
        }));
        console.log("Generated description:", content);
      } else {
        throw new Error("No content received from generation service");
      }
    } catch (err) {
      console.error("Error generating description:", err);
      
      let errorMessage = "Failed to generate description. Please try again.";

      if (typeof err === "object" && err !== null) {
        if ("response" in err && (err as any).response?.data?.message) {
          errorMessage = (err as any).response.data.message;
        } else if ("message" in err && typeof (err as any).message === "string") {
          if ((err as any).message.includes("timeout")) {
            errorMessage = "Generation timed out. Please try again.";
          } else {
            errorMessage = `Generation failed: ${(err as any).message}`;
          }
        }
      }

      setSubmitError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const handleSaveResponsibility = (idx: number) => {
    if (
      editResponsibilityValue.trim() &&
      !formData.additionalResponsibilities.includes(
        editResponsibilityValue.trim()
      )
    ) {
      setFormData((prev) => ({
        ...prev,
        additionalResponsibilities: prev.additionalResponsibilities.map(
          (item, i) => (i === idx ? editResponsibilityValue.trim() : item)
        ),
      }));
      setEditResponsibilityIdx(null);
      setEditResponsibilityValue("");
    }
  };

  const addResponsibility = () => {
    if (
      responsibilityInput.trim() &&
      !formData.additionalResponsibilities.includes(responsibilityInput.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        additionalResponsibilities: [
          ...prev.additionalResponsibilities,
          responsibilityInput.trim(),
        ],
      }));
      setResponsibilityInput("");
    }
  };

  const removeResponsibility = (respToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      additionalResponsibilities: prev.additionalResponsibilities.filter(
        (resp) => resp !== respToRemove
      ),
    }));
  };

  const handleResponsibilityKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addResponsibility();
    }
  };

  const handleStatusChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      status: checked ? "active" : "draft",
    }));
  };

  return (
    <FluentProvider>
      <Dialog 
        open={isOpen} 
        onOpenChange={(_, data) => data.open || onClose()} 
        modalType="alert"
      >
        <DialogSurface className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DialogBody>
            <DialogContent>
              <div >
                
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  Edit Job Posting
                </DialogTitle>
                
                {/* Status Messages */}
                {submitError && (
                  <MessageBar intent="error" className="mb-4">
                    <MessageBarBody>
                      <MessageBarTitle>Error</MessageBarTitle>
                      {submitError}
                    </MessageBarBody>
                  </MessageBar>
                )}
              </div>

              <div className="space-y-8">
                <div className=" p-6 space-y-6">
                  <div className="space-y-3">
                    <Field
                    required
                      label={
                        <>
                          <Briefcase24Regular className="mr-2 text-[var(--colorPaletteSeafoamForeground2)]" />
                          <Text weight="semibold">Job Title</Text>
                        </>
                      }
                      validationState={formData.title.trim() === "" ? "error" : "none"}
                      validationMessage={formData.title.trim() === "" ? "Job title is required" : ""}
                    >
                      <Input
                        value={formData.title}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        placeholder="e.g., Senior Frontend Developer"
                        className="text-base"
                        disabled={isSubmitting}
                      />
                    </Field>
                  </div>

                  <div className="space-y-4">
                    <Field
                    required
                      label={
                        <>
                          <People24Regular className="mr-2 text-[var(--colorPaletteSeafoamForeground2)]" />
                          <Text weight="semibold">Required Skills</Text>
                        </>
                      }
                      validationState={formData.skills.length === 0 ? "error" : "none"}
                      validationMessage={formData.skills.length === 0 ? "Please add at least one required skill" : ""}
                    >
                      <div className="flex space-x-3">
                        <Input
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Type a skill (e.g., React, Python, etc.)"
                          className="text-base flex-1"
                          disabled={isSubmitting}
                        />
                        <Button
                          type="button"
                          onClick={addSkill}
                          appearance="outline"
                          className="px-6 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                          disabled={isSubmitting}
                        >
                          Add Skill
                        </Button>
                      </div>
                    </Field>

                    {formData.skills.length > 0 && (
                      <div className=" rounded-lg border p-4">
                        <div className="flex flex-wrap gap-2">
                          {formData.skills.map((skill) => (
                            <Tag
                              key={skill}
                              dismissible
                              dismissIcon={{
                                onClick: () => removeSkill(skill),
                              }}
                            >
                              {skill}
                            </Tag>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {formData.skills.length} skill
                          {formData.skills.length !== 1 ? "s" : ""} added
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <Label className="text-base font-semibold text-gray-700 flex items-center">
                      <Document24Regular className="mr-2 text-[var(--colorPaletteSeafoamForeground2)]" />
                      <Text weight="semibold">Additional Responsibilities</Text>
                    </Label>

                    <div className="flex space-x-3">
                      <Input
                        value={responsibilityInput}
                        onChange={(e) => setResponsibilityInput(e.target.value)}
                        onKeyPress={handleResponsibilityKeyPress}
                        placeholder="Type a responsibility (e.g., Mentor junior devs)"
                        className="text-base flex-1"
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        onClick={addResponsibility}
                        appearance="outline"
                        className="px-6 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                        disabled={isSubmitting}
                      >
                        Add Responsibility
                      </Button>
                    </div>

                    {formData.additionalResponsibilities.length > 0 && (
                      <div>
                        <div className="space-y-2">
                          {formData.additionalResponsibilities.map(
                            (resp, idx) => (
                              <div
                                key={resp}
                                className="flex items-center rounded-sm space-x-2 p-2 odd:bg-[var(--colorNeutralBackground1Hover)]"
                              >
                                {editResponsibilityIdx === idx ? (
                                  <>
                                    <Input
                                      value={editResponsibilityValue}
                                      onChange={(e) =>
                                        setEditResponsibilityValue(
                                          e.target.value
                                        )
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          handleSaveResponsibility(idx);
                                        } else if (e.key === "Escape") {
                                          setEditResponsibilityIdx(null);
                                        }
                                      }}
                                      className="flex-1"
                                      autoFocus
                                      disabled={isSubmitting}
                                    />
                                    <Button
                                      onClick={() =>
                                        handleSaveResponsibility(idx)
                                      }
                                      className="px-2"
                                      icon={<Save24Regular />}
                                      disabled={isSubmitting}
                                    />
                                    <Button
                                      appearance="subtle"
                                      onClick={() =>
                                        setEditResponsibilityIdx(null)
                                      }
                                      className="px-2"
                                      icon={<CalendarCancel24Regular />}
                                      disabled={isSubmitting}
                                    />
                                  </>
                                ) : (
                                  <>
                                    <Text className="flex-1">{resp}</Text>
                                    <Button
                                      appearance="subtle"
                                      onClick={() => {
                                        setEditResponsibilityIdx(idx);
                                        setEditResponsibilityValue(resp);
                                      }}
                                      className="p2"
                                      icon={<Edit24Regular />}
                                      disabled={isSubmitting}
                                    />
                                    <Button
                                      appearance="subtle"
                                      onClick={() => removeResponsibility(resp)}
                                      icon={<Delete24Regular />}
                                      className="p2 text-red-500"
                                      disabled={isSubmitting}
                                    />
                                  </>
                                )}
                              </div>
                            )
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {formData.additionalResponsibilities.length}{" "}
                          responsibilit
                          {formData.additionalResponsibilities.length !== 1
                            ? "ies"
                            : "y"}{" "}
                          added
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <Field
                     label={
                        <div className="flex items-center justify-between space-x-2">
                          <div>
                            <Briefcase24Regular className="mr-2 text-[var(--colorPaletteSeafoamForeground2)]" />
                            <Text weight="semibold">Description {" "}<span className="font-thin light text-[var(--colorPaletteRedForeground3)]">*</span></Text>
                          </div>
                          <Tooltip
                            content={
                              !canGenerate
                                ? "Please fill in job title and add at least one skill to generate description"
                                : "AI generate description"
                            }
                            relationship="label"
                          >
                            <Button
                              icon={
                                isGenerating ? null : <FlashSparkleFilled primaryFill={
                                  "#0066ff"
                                }/>
                              }
                              appearance="outline"
                              className=" !outline-gradient-to-r !from-[#0066ff] !to-[#ff0501]  "
                              onClick={handleGenerateClick}
                              disabled={!canGenerate || isGenerating || isSubmitting}
                            >
                              {isGenerating ? (
                                <Spinner size="tiny" />
                              ) : (
                                <div className="!bg-gradient-to-r !from-[#0066ff] !to-[#ff0501] !bg-clip-text !text-transparent !border-gradient-to-r ">
Generate
                                </div>
                                
                              )}
                            </Button>
                          </Tooltip>
                        </div>
                      }
                       validationState={
                        formData.description.trim() === "" ? "error" : "none"
                      }
                      validationMessage={
                        formData.description.trim() === ""
                          ? "Job description is required"
                          : ""
                      }
                    >
                      <Textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="We are looking for a passionate developer who will..."
                        rows={6}
                        className="text-base resize-none min-h-[150px]"
                        required
                        disabled={isSubmitting}
                      />
                    </Field>
                  </div>
                   <div className="space-y-3">
                                      <Label className="text-base font-semibold text-gray-700">
                                        <Text weight="semibold">Status</Text>
                                      </Label>
                                      <div className="flex items-center gap-3">
                                        <Switch
                                          checked={formData.status === "active"}
                                          onChange={(e:any, data:any) => handleStatusChange(data.checked)}
                                          disabled={isSubmitting}
                                        />
                                        <Text>
                                          {formData.status === "active" ? "Active" : "Draft"}
                                        </Text>
                                      </div>
                                    </div>
            </div>

            
          </div>
          </DialogContent><DialogActions className="flex w-max">
              <Button
                appearance="outline"
                onClick={onClose}
                className="px-8 text-base"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!canSubmit}
                appearance="primary"
                className="px-8 text-base bg-green-600 hover:bg-green-700 shadow-lg"
                icon={isSubmitting ? null : <Save24Regular />}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <>
                    <Spinner size="tiny" className="mr-2" />
                    Updating...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogActions>
        </DialogBody>
        
      </DialogSurface>
    </Dialog>
    </FluentProvider>
  );
};