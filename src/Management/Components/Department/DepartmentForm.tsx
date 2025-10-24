import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  Text,
  Button,
  Input,
  Field,
  Dropdown,
  Option,
  Textarea,
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Spinner,
} from "@fluentui/react-components";
import { Building20Regular, Settings20Regular } from "@fluentui/react-icons";

// Types
interface DepartmentFormData {
  name: string;
  description: string;
  status: string;
}

interface FormErrors {
  name?: string;
  description?: string;
  status?: string;
}

interface DepartmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  department?: DepartmentFormData | null;
  onSave?: (data: DepartmentFormData) => void;
  isLoading?: boolean; // Added isLoading prop
}

// DepartmentForm Component
const DepartmentForm: React.FC<DepartmentFormProps> = ({
  isOpen,
  onClose,
  department,
  onSave,
  isLoading = false, // Default to false if not provided
}) => {
  const [formData, setFormData] = useState<DepartmentFormData>({
    name: "",
    description: "",
    status: "active",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (department) {
      setFormData({
        name: department.name || "",
        description: department.description || "",
        status: department.status || "active",
      });
    } else {
      setFormData({
        name: "",
        description: "",
        status: "active",
      });
    }
    setErrors({});
  }, [department, isOpen]);

  const handleInputChange = (
    field: keyof DepartmentFormData,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Department name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (): void => {
    if (!validateForm()) {
      return;
    }

    if (onSave) {
      onSave(formData);
    }

    // Don't close immediately if loading - let parent handle closing after API call
    if (!isLoading) {
      onClose();
    }
  };

  const handleClose = (): void => {
    if (!isLoading) {
      onClose();
    }
  };

  const statusOptions = [
    { value: "active", text: "Active" },
    { value: "inactive", text: "Inactive" },
  ];

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(event, data) => !data.open && !isLoading && onClose()}
    >
      <DialogSurface style={{ maxWidth: "600px" }}>
        <DialogBody>
          <DialogTitle className="flex items-center gap-2 mb-4">
            <Building20Regular style={{ color: "#6B46C1" }} />
            {department ? "Edit Department" : "Add New Department"}
          </DialogTitle>
          <DialogContent>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              {/* Basic Information Section */}
              <Card
                style={{
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <CardHeader
                  header={
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Building20Regular style={{ color: "#2563eb" }} />
                      <Text weight="semibold">Basic Information</Text>
                    </div>
                  }
                />
                <div
                  style={{
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <Field
                    label="Department Name"
                    required
                    validationState={errors.name ? "error" : "none"}
                    validationMessage={errors.name}
                  >
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                      placeholder="e.g., Human Resources"
                      disabled={isLoading}
                    />
                  </Field>
                </div>
              </Card>

              {/* Additional Details Section */}
              <Card
                style={{
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <CardHeader
                  header={
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Settings20Regular style={{ color: "#16a34a" }} />
                      <Text weight="semibold">Additional Details</Text>
                    </div>
                  }
                />
                <div
                  style={{
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <Field
                    label="Status"
                    validationState={errors.status ? "error" : "none"}
                    validationMessage={errors.status}
                  >
                    <Dropdown
                      placeholder="Select status"
                      value={formData.status}
                      selectedOptions={[formData.status]}
                      onOptionSelect={(event, data) => {
                        if (data.optionValue) {
                          handleInputChange("status", data.optionValue);
                        }
                      }}
                      disabled={isLoading}
                    >
                      {statusOptions.map((option) => (
                        <Option key={option.value} value={option.value}>
                          {option.text}
                        </Option>
                      ))}
                    </Dropdown>
                  </Field>

                  <Field
                    label="Description"
                    validationState={errors.description ? "error" : "none"}
                    validationMessage={errors.description}
                  >
                    <Textarea
                      value={formData.description}
                      onChange={(e) =>
                        handleInputChange("description", e.target.value)
                      }
                      placeholder="Optional description of the department..."
                      rows={3}
                      style={{ width: "100%" }}
                      disabled={isLoading}
                    />
                  </Field>
                </div>
              </Card>
            </div>
          </DialogContent>
          <DialogActions>
            <Button
              appearance="secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              appearance="primary"
              onClick={handleSubmit}
              style={{ backgroundColor: "#6B46C1" }}
              disabled={isLoading}
              icon={isLoading ? <Spinner size="tiny" /> : undefined}
            >
              {isLoading
                ? department
                  ? "Updating..."
                  : "Creating..."
                : department
                ? "Update Department"
                : "Create Department"}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default DepartmentForm;
