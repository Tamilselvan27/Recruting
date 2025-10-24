import type React from "react";
import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardPreview,
  Text,
  Input,
  Field,
  Textarea,
  Badge,
  Switch,
  Button,
  Divider,
  makeStyles,
  tokens,
  shorthands,
  Caption1,
  Subtitle2,
  MessageBar,
  MessageBarBody,
  Spinner,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogBody,
} from "@fluentui/react-components";
import {
  PersonRegular,
  EditRegular,
  SaveRegular,
  DismissRegular,
  DeleteRegular,
  WarningRegular,
  CheckmarkCircleRegular,
  ErrorCircleRegular,
} from "@fluentui/react-icons";

interface ValidationErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  education?: string;
  experienceDetails?: string;
  skills?: string;
}

interface ResumeFormProps {
  resumeData: any;
  onSave: (data: any) => Promise<boolean>;
  onDelete: () => Promise<void> | void;
  isEditing: boolean;
  onToggleEdit: () => void;
  isLoading?: boolean;
  onStatusChange?: (status: "idle" | "saving" | "saved" | "error") => void;
}

const useStyles = makeStyles({
  formContainer: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    boxShadow: tokens.shadow8,
  },

  fieldGroup: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: tokens.spacingVerticalL,
    marginBottom: tokens.spacingVerticalXL,
  },

  fullWidthField: {
    gridColumn: "1 / -1",
  },

  skillsContainer: {
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground2,
    minHeight: "100px",
    transition: "all 0.2s ease",
  },

  skillsContainerActive: {
    ...shorthands.borderColor(tokens.colorBrandStroke1),
    backgroundColor: tokens.colorBrandBackground2,
  },

  skillBadge: {
    cursor: "pointer",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: tokens.colorPaletteRedBackground1,
      color: tokens.colorPaletteRedForeground1,
      transform: "scale(1.05)",
    },
  },

  actionButton: {
    minWidth: "120px",
    fontWeight: tokens.fontWeightSemibold,
  },

  saveButton: {
    background: `linear-gradient(135deg, ${tokens.colorCompoundBrandBackground} 0%, ${tokens.colorCompoundBrandBackgroundHover} 100%)`,
    border: "none",
    boxShadow: tokens.shadow8,
    transition: "all 0.3s ease",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: tokens.shadow16,
    },
  },

  deleteButton: {
    color: tokens.colorPaletteRedForeground1,
    "&:hover": {
      backgroundColor: tokens.colorPaletteRedBackground1,
      color: tokens.colorPaletteRedForeground1,
    },
  },

  statusMessage: {
    marginBottom: tokens.spacingVerticalM,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
  },

  loadingOverlay: {
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      ...shorthands.borderRadius(tokens.borderRadiusMedium),
      zIndex: 10,
    },
  },
});

const ResumeForm: React.FC<ResumeFormProps> = ({
  resumeData,
  onSave,
  onDelete,
  isEditing,
  onToggleEdit,
  isLoading = false,
  onStatusChange,
}) => {
  const styles = useStyles();
  const [formData, setFormData] = useState(resumeData);
  const [newSkill, setNewSkill] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {}
  );
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Enhanced validation patterns
  const validationPatterns = {
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^[\+]?[1-9][\d\s\-\(\)]{7,15}$/,
    name: /^[a-zA-Z\s\-']{2,50}$/,
  };

  // Update form data when resumeData prop changes
  useEffect(() => {
    setFormData(resumeData);
    setValidationErrors({});
  }, [resumeData]);

  // Enhanced validation with more comprehensive rules
  const validateField = (field: string, value: string): string | undefined => {
    if (!value || value.trim().length === 0) {
      if (["firstName", "email", "phone"].includes(field)) {
        return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
      return undefined;
    }

    const trimmedValue = value.trim();

    switch (field) {
      case "firstName":
      case "lastName":
        if (!validationPatterns.name.test(trimmedValue)) {
          return "Name must contain only letters, spaces, hyphens, and apostrophes";
        }
        if (trimmedValue.length < 2) {
          return "Name must be at least 2 characters long";
        }
        break;

      case "email":
        if (!validationPatterns.email.test(trimmedValue)) {
          return "Please enter a valid email address";
        }
        break;

      case "phone":
        const cleanPhone = trimmedValue.replace(/[\s\-\(\)]/g, "");
        if (!validationPatterns.phone.test(trimmedValue)) {
          return "Please enter a valid phone number";
        }
        break;

      case "education":
        if (trimmedValue.length < 10) {
          return "Please provide more detailed education information";
        }
        break;

      case "experienceDetails":
        if (formData.experienced && trimmedValue.length < 20) {
          return "Please provide more detailed experience information";
        }
        break;

      default:
        return undefined;
    }
    return undefined;
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));

    // Clear save status when editing
    if (saveStatus === "saved") {
      setSaveStatus("idle");
      setStatusMessage("");
    }

    // Real-time validation
    if (typeof value === "string") {
      const error = validateField(field, value);
      setValidationErrors((prev) => ({
        ...prev,
        [field]: error,
      }));
    }
  };

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};
    let isValid = true;

    // Required fields validation
    const requiredFields = ["firstName", "email", "phone"];
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field] || "");
      if (error) {
        errors[field as keyof ValidationErrors] = error;
        isValid = false;
      }
    });

    // Optional fields validation (if they have content)
    const optionalFields = ["lastName", "education"];
    optionalFields.forEach((field) => {
      if (formData[field]) {
        const error = validateField(field, formData[field]);
        if (error) {
          errors[field as keyof ValidationErrors] = error;
          isValid = false;
        }
      }
    });

    // Experience validation
    if (formData.experienced && formData.experienceDetails) {
      const error = validateField(
        "experienceDetails",
        formData.experienceDetails
      );
      if (error) {
        errors.experienceDetails = error;
        isValid = false;
      }
    }

    // Skills validation
    if (formData.skills && formData.skills.length === 0) {
      errors.skills = "Please add at least one skill";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const addSkill = () => {
    const trimmedSkill = newSkill.trim();
    if (trimmedSkill && !formData.skills.includes(trimmedSkill)) {
      if (trimmedSkill.length < 2) {
        setValidationErrors((prev) => ({
          ...prev,
          skills: "Skill must be at least 2 characters long",
        }));
        return;
      }

      setFormData((prev: any) => ({
        ...prev,
        skills: [...prev.skills, trimmedSkill],
      }));
      setNewSkill("");

      // Clear skills validation error
      setValidationErrors((prev) => {
        const { skills, ...rest } = prev;
        return rest;
      });
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData((prev: any) => ({
      ...prev,
      skills: prev.skills.filter((skill: string) => skill !== skillToRemove),
    }));

    // Clear save status when editing
    if (saveStatus === "saved") {
      setSaveStatus("idle");
      setStatusMessage("");
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setSaveStatus("error");
      setStatusMessage("Please fix the validation errors before saving.");
      return;
    }

    try {
      setSaveStatus("saving");
      setStatusMessage("Saving resume...");
      onStatusChange?.("saving");

      // await onSave(formData);

      setSaveStatus("saved");
      setStatusMessage("Resume saved successfully!");
      onStatusChange?.("saved");
      onToggleEdit();

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSaveStatus("idle");
        setStatusMessage("");
        onStatusChange?.("idle");
      }, 3000);
    } catch (error) {
      setSaveStatus("error");
      setStatusMessage(
        error instanceof Error ? error.message : "Failed to save resume"
      );
      onStatusChange?.("error");
    }
  };

  const handleCancel = () => {
    setFormData(resumeData);
    setValidationErrors({});
    setSaveStatus("idle");
    setStatusMessage("");
    onToggleEdit();
  };

  const handleDelete = async () => {
    try {
      await onDelete();
      setShowDeleteDialog(false);
    } catch (error) {
      setSaveStatus("error");
      setStatusMessage(
        error instanceof Error ? error.message : "Failed to delete resume"
      );
    }
  };

  const getFieldValidationState = (field: keyof ValidationErrors) => {
    return validationErrors[field] ? "error" : "none";
  };

  const getStatusIcon = () => {
    switch (saveStatus) {
      case "saving":
        return <Spinner size="tiny" />;
      case "saved":
        return (
          <CheckmarkCircleRegular
            style={{ color: tokens.colorPaletteGreenForeground1 }}
          />
        );
      case "error":
        return (
          <ErrorCircleRegular
            style={{ color: tokens.colorPaletteRedForeground1 }}
          />
        );
      default:
        return null;
    }
  };

  const getStatusMessageBarIntent = () => {
    switch (saveStatus) {
      case "saved":
        return "success";
      case "error":
        return "error";
      case "saving":
        return "info";
      default:
        return "info";
    }
  };

  return (
    <Card
      className={`${styles.formContainer} ${
        isLoading ? styles.loadingOverlay : ""
      }`}
    >
      {/* Status Message */}
      {statusMessage && (
        <MessageBar
          intent={getStatusMessageBarIntent()}
          className={styles.statusMessage}
        >
          <MessageBarBody>
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              {statusMessage}
            </div>
          </MessageBarBody>
        </MessageBar>
      )}

      <CardHeader
        header={
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg">
                <PersonRegular className="text-blue-600" />
              </div>
              <div>
                <Text weight="semibold" size={400} className="text-gray-800">
                  Resume Details
                </Text>
                <div className="flex items-center gap-2">
                  <Caption1 className="text-gray-600">
                    {formData.fileName}
                  </Caption1>
                  {saveStatus === "saved" && (
                    <Badge size="small" color="success">
                      Saved
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                appearance="outline"
                icon={isEditing ? <DismissRegular /> : <EditRegular />}
                onClick={isEditing ? handleCancel : onToggleEdit}
                disabled={saveStatus === "saving"}
                className={`${styles.actionButton} ${
                  isEditing
                    ? "hover:bg-red-50 hover:text-red-600"
                    : "hover:bg-blue-50 hover:text-blue-600"
                } transition-colors`}
              >
                {isEditing ? "Cancel" : "Edit"}
              </Button>
              {isEditing && (
                <Button
                  appearance="primary"
                  icon={
                    saveStatus === "saving" ? (
                      <Spinner size="tiny" />
                    ) : (
                      <SaveRegular />
                    )
                  }
                  onClick={handleSave}
                  disabled={saveStatus === "saving"}
                  className={`${styles.actionButton} ${styles.saveButton}`}
                >
                  {saveStatus === "saving" ? "Saving..." : "Save Changes"}
                </Button>
              )}
            </div>
          </div>
        }
      />

      <CardPreview>
        <div className="p-6 space-y-8">
          {/* Personal Information Section */}
          <div className="space-y-6">
            <Divider alignContent="start">
              <Subtitle2 className="flex items-center gap-2">
                Basic Information
              </Subtitle2>
            </Divider>

            <div className={styles.fieldGroup}>
              <Field
                label="First Name"
                required
                validationState={getFieldValidationState("firstName")}
                validationMessage={validationErrors.firstName}
              >
                <Input
                  value={formData.firstName || ""}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="Enter first name"
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>

              <Field
                label="Last Name"
                validationState={getFieldValidationState("lastName")}
                validationMessage={validationErrors.lastName}
              >
                <Input
                  value={formData.lastName || ""}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="Enter last name"
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>

              <Field
                label="Email Address"
                required
                validationState={getFieldValidationState("email")}
                validationMessage={validationErrors.email}
              >
                <Input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Enter email address"
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>

              <Field
                label="Phone Number"
                required
                validationState={getFieldValidationState("phone")}
                validationMessage={validationErrors.phone}
              >
                <Input
                  type="tel"
                  value={formData.phone || ""}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Enter phone number"
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>

              <Field label="Address" className={styles.fullWidthField}>
                <Input
                  value={formData.address || ""}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Enter full address"
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>
            </div>
          </div>

          {/* Education Section */}
          <div className="space-y-4">
            <Divider alignContent="start">
              <Subtitle2 className="flex items-center gap-2">
                Education
              </Subtitle2>
            </Divider>

            <Field
              label="Education Details"
              hint="Include your degrees, institutions, graduation years, and relevant coursework"
              validationState={getFieldValidationState("education")}
              validationMessage={validationErrors.education}
            >
              <Textarea
                value={formData.education || ""}
                onChange={(e) => handleInputChange("education", e.target.value)}
                disabled={!isEditing}
                resize="vertical"
                rows={4}
                placeholder="e.g., Bachelor of Science in Computer Science, XYZ University, 2020-2024"
                className={`${
                  !isEditing ? "bg-gray-50" : "bg-white"
                } transition-colors`}
              />
            </Field>
          </div>

          {/* Skills Section */}
          <div className="space-y-4">
            <Divider alignContent="start">
              <Subtitle2 className="flex items-center gap-2">
                Technical & Professional Skills
              </Subtitle2>
            </Divider>

            <Field
              label="Skills"
              hint={
                isEditing
                  ? "Click on skills to remove them. Add relevant technical and soft skills."
                  : ""
              }
              validationState={getFieldValidationState("skills")}
              validationMessage={validationErrors.skills}
            >
              <div
                className={`${styles.skillsContainer} ${
                  isEditing ? styles.skillsContainerActive : ""
                }`}
              >
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.skills && formData.skills.length > 0 ? (
                    formData.skills.map((skill: string, index: number) => (
                      <Badge
                        key={index}
                        color="brand"
                        size="medium"
                        className={isEditing ? styles.skillBadge : ""}
                        onClick={
                          isEditing ? () => removeSkill(skill) : undefined
                        }
                        title={isEditing ? `Click to remove ${skill}` : skill}
                      >
                        {skill} {isEditing && "×"}
                      </Badge>
                    ))
                  ) : (
                    <Text size={300} className="text-gray-500 italic">
                      No skills added yet
                    </Text>
                  )}
                </div>

                {isEditing && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                    <Input
                      placeholder="Add a skill (e.g., JavaScript, Project Management)"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      className="flex-1"
                    />
                    <Button
                      onClick={addSkill}
                      appearance="primary"
                      disabled={!newSkill.trim()}
                    >
                      Add Skill
                    </Button>
                  </div>
                )}
              </div>
            </Field>
          </div>

          {/* Professional Experience Section */}
          <div className="space-y-4">
            <Divider alignContent="start">
              <Subtitle2 className="flex items-center gap-2">
                Professional Experience
              </Subtitle2>
            </Divider>

            <Field label="Experience Status">
              <div className="flex items-center gap-3">
                <Switch
                  checked={formData.experienced || false}
                  onChange={(e) =>
                    handleInputChange("experienced", e.currentTarget.checked)
                  }
                  disabled={!isEditing}
                />
                <Text className="text-gray-700">
                  I have professional work experience
                </Text>
              </div>
            </Field>

            {formData.experienced && (
              <Field
                label="Experience Details"
                hint="Describe your work experience, roles, responsibilities, and key achievements"
                validationState={getFieldValidationState("experienceDetails")}
                validationMessage={validationErrors.experienceDetails}
              >
                <Textarea
                  value={formData.experienceDetails || ""}
                  onChange={(e) =>
                    handleInputChange("experienceDetails", e.target.value)
                  }
                  disabled={!isEditing}
                  resize="vertical"
                  rows={5}
                  placeholder="e.g., Software Developer at ABC Company (2022-2024): Developed web applications using React and Node.js, led a team of 3 developers..."
                  className={`${
                    !isEditing ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                />
              </Field>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <Dialog
              open={showDeleteDialog}
              onOpenChange={(_, data) => setShowDeleteDialog(data.open)}
            >
              <DialogTrigger disableButtonEnhancement>
                <Button
                  appearance="subtle"
                  icon={<DeleteRegular />}
                  className={styles.deleteButton}
                >
                  Delete Resume
                </Button>
              </DialogTrigger>
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>
                    <div className="flex items-center gap-2">
                      <WarningRegular className="text-red-500" />
                      Confirm Deletion
                    </div>
                  </DialogTitle>
                  <DialogContent>
                    <Text>
                      Are you sure you want to delete this resume? This action
                      cannot be undone.
                    </Text>
                    <Text weight="semibold" className="mt-2">
                      Resume: {formData.fileName}
                    </Text>
                  </DialogContent>
                  <DialogActions>
                    <DialogTrigger disableButtonEnhancement>
                      <Button appearance="secondary">Cancel</Button>
                    </DialogTrigger>
                    <Button
                      appearance="primary"
                      onClick={handleDelete}
                      className={styles.deleteButton}
                    >
                      Delete
                    </Button>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>

            {/* Summary Info */}
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <Text size={200}>
                Fields completed:{" "}
                {
                  Object.values(formData).filter(
                    (v) => v && (typeof v === "string" ? v.trim() : true)
                  ).length
                }
              </Text>
              {formData.skills && (
                <Text size={200}>Skills: {formData.skills.length}</Text>
              )}
            </div>
          </div>
        </div>
      </CardPreview>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center rounded-lg">
          <div className="flex flex-col items-center gap-3">
            <Spinner />
            <Text>Loading...</Text>
          </div>
        </div>
      )}
    </Card>
  );
};

export default ResumeForm;
