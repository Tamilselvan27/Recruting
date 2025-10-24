import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Button,
  Input,
  Textarea,
  Checkbox,
  Field,
} from "@fluentui/react-components";

interface InterviewStage {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  order: number;
  show: boolean;
  isManual: boolean;
}

interface StageFormData {
  name: string;
  description: string;
  show: boolean;
  isManual: boolean;
}

interface StageFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: StageFormData) => void;
  stage?: InterviewStage | null;
  title: string;
  description: string;
}

interface FormErrors {
  name?: string;
  description?: string;
}

const getInitialFormState = (stage?: InterviewStage | null): StageFormData => {
  if (stage) {
    return {
      name: stage.name,
      description: stage.description,
      show: stage.show,
      isManual: stage.isManual,
    };
  }
  return {
    name: "",
    description: "",
    show: true,
    isManual: false,
  };
};

const StageForm: React.FC<StageFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  stage,
  title,
  description,
}) => {
  const [form, setForm] = useState<StageFormData>(getInitialFormState(stage));
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialFormState(stage));
      setErrors({});
      setIsSubmitting(false);
    }
  }, [stage, isOpen]);

  const handleChange = (
    field: keyof StageFormData,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    // Clear error for the field being edited
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Stage name is required";
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Stage name must be at least 2 characters";
    } else if (form.name.trim().length > 50) {
      newErrors.name = "Stage name must be less than 50 characters";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required";
    } else if (form.description.trim().length < 5) {
      newErrors.description = "Description must be at least 5 characters";
    } else if (form.description.trim().length > 200) {
      newErrors.description = "Description must be less than 200 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Trim whitespace from string fields
      const trimmedData = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
      };

      onSubmit(trimmedData);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return; // Prevent closing while submitting

    setForm(getInitialFormState(stage));
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  const handleDialogOpenChange = (event: any, data: { open: boolean }) => {
    if (!data.open && !isSubmitting) {
      handleClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      modalType="alert"
      onOpenChange={handleDialogOpenChange}
    >
      <DialogSurface className="max-w-md">
        <DialogBody>
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>
            <p className="text-sm text-gray-600 mb-6">{description}</p>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <Field
                label="Stage Name"
                validationMessage={errors.name}
                validationState={errors.name ? "error" : "none"}
                required
              >
                <Input
                  value={form.name}
                  onChange={(_, data) => handleChange("name", data.value)}
                  placeholder="Enter stage name (e.g., Phone Interview)"
                  disabled={isSubmitting}
                  maxLength={50}
                />
              </Field>

              <Field
                label="Description"
                validationMessage={errors.description}
                validationState={errors.description ? "error" : "none"}
                required
              >
                <Textarea
                  value={form.description}
                  onChange={(_, data) =>
                    handleChange("description", data.value)
                  }
                  placeholder="Enter stage description (e.g., Initial phone screening with HR)"
                  rows={3}
                  resize="vertical"
                  disabled={isSubmitting}
                  maxLength={200}
                />
              </Field>

              <div className="space-y-4">
                <Field label="Stage Options">
                  <div className="flex flex-col space-y-3">
                    <Field>
                      {" "}
                      <Checkbox
                        checked={form.show}
                        onChange={(_, data) =>
                          handleChange("show", data.checked === true)
                        }
                        label="Visible"
                        disabled={isSubmitting}
                      />
                      <div className="text-xs text-gray-500 ml-6 mt-1">
                        Show this stage in the interview pipeline
                      </div>
                    </Field>
                    <Field>
                      {" "}
                      <Checkbox
                        checked={form.isManual}
                        onChange={(_, data) =>
                          handleChange("isManual", data.checked === true)
                        }
                        label="Manual"
                        disabled={isSubmitting}
                      />
                      <div className="text-xs text-gray-500 ml-6 mt-1">
                        Requires manual progression to the next stage
                      </div>
                    </Field>
                  </div>
                </Field>
              </div>

              <DialogActions className="mt-8">
                <Button
                  appearance="secondary"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  appearance="primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : stage
                    ? "Update Stage"
                    : "Add Stage"}
                </Button>
              </DialogActions>
            </form>
          </DialogContent>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default StageForm;
