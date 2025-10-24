import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  Text,
  Button,
  Input,
  Field,
  Badge,
  Switch,
  Dropdown,
  Option,
  Textarea,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogBody,
  DialogActions,
  Spinner,
} from "@fluentui/react-components";
import {
  Add20Regular,
  Edit20Regular,
  Delete20Regular,
  Location20Regular,
  Building20Regular,
  Search20Regular,
  ArrowSync20Regular,
  Info20Regular,
  CloudSync20Regular,
  Settings20Regular,
} from "@fluentui/react-icons";

// Types
interface LocationFormData {
  Name: string;
  Country: string;
  Type: string;
  Description: string;
  Status: string;
}

interface FormErrors {
  Name?: string;
  Country?: string;
  Type?: string;
  Description?: string;
  Status?: string;
}

interface LocationFormProps {
  isOpen: boolean;
  onClose: () => void;
  location?: LocationFormData | null;
  onSave?: (data: LocationFormData) => void;
  isLoading?: boolean; // Added isLoading prop
}

// LocationForm Component
const LocationForm: React.FC<LocationFormProps> = ({
  isOpen,
  onClose,
  location,
  onSave,
  isLoading = false, // Default to false if not provided
}) => {
  const [formData, setFormData] = useState<LocationFormData>({
    Name: "",
    Country: "",
    Type: "Office",
    Description: "",
    Status: "active",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (location) {
      setFormData({
        Name: location.Name || "",
        Country: location.Country || "",
        Type: location.Type || "Office",
        Description: location.Description || "",
        Status: location.Status || "active",
      });
    } else {
      setFormData({
        Name: "",
        Country: "",
        Type: "Office",
        Description: "",
        Status: "active",
      });
    }
    setErrors({});
  }, [location, isOpen]);

  const handleInputChange = (
    field: keyof LocationFormData,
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

    if (!formData.Name.trim()) {
      newErrors.Name = "Location Name is required";
    }

    if (!formData.Country.trim()) {
      newErrors.Country = "Country is required";
    }

    if (!formData.Type.trim()) {
      newErrors.Type = "Location Type is required";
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

  const countries: string[] = ["India"];

  const locationTypes: string[] = ["Office", "Remote", "Temporary"];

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
            {location ? "Edit Location" : "Add New Location"}
          </DialogTitle>
          <DialogContent>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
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
                      <Location20Regular style={{ color: "#2563eb" }} />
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
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "16px",
                    }}
                  >
                    <Field
                      label="Location Name"
                      required
                      validationState={errors.Name ? "error" : "none"}
                      validationMessage={errors.Name}
                    >
                      <Input
                        value={formData.Name}
                        onChange={(e) =>
                          handleInputChange("Name", e.target.value)
                        }
                        placeholder="e.g., New York Office"
                        disabled={isLoading}
                      />
                    </Field>

                    <Field
                      label="Country"
                      required
                      validationState={errors.Country ? "error" : "none"}
                      validationMessage={errors.Country}
                    >
                      <Dropdown
                        placeholder="Select Country"
                        value={formData.Country}
                        selectedOptions={
                          formData.Country ? [formData.Country] : []
                        }
                        onOptionSelect={(event, data) => {
                          if (data.optionValue) {
                            handleInputChange("Country", data.optionValue);
                          }
                        }}
                        disabled={isLoading}
                      >
                        {countries.map((Country) => (
                          <Option key={Country} value={Country}>
                            {Country}
                          </Option>
                        ))}
                      </Dropdown>
                    </Field>
                  </div>

                  <Field
                    label="Location Type"
                    validationState={errors.Type ? "error" : "none"}
                    validationMessage={errors.Type}
                  >
                    <Dropdown
                      placeholder="Select location Type"
                      value={formData.Type}
                      selectedOptions={[formData.Type]}
                      onOptionSelect={(event, data) => {
                        if (data.optionValue) {
                          handleInputChange("Type", data.optionValue);
                        }
                      }}
                      disabled={isLoading}
                    >
                      {locationTypes.map((Type) => (
                        <Option key={Type} value={Type}>
                          {Type}
                        </Option>
                      ))}
                    </Dropdown>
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
                    validationState={errors.Status ? "error" : "none"}
                    validationMessage={errors.Status}
                  >
                    <Dropdown
                      placeholder="Select Status"
                      value={formData.Status}
                      selectedOptions={[formData.Status]}
                      onOptionSelect={(event, data) => {
                        if (data.optionValue) {
                          handleInputChange("Status", data.optionValue);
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
                    validationState={errors.Description ? "error" : "none"}
                    validationMessage={errors.Description}
                  >
                    <Textarea
                      value={formData.Description}
                      onChange={(e) =>
                        handleInputChange("Description", e.target.value)
                      }
                      placeholder="Optional Description of the location..."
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
                ? location
                  ? "Updating..."
                  : "Creating..."
                : location
                ? "Update Location"
                : "Create Location"}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default LocationForm;
