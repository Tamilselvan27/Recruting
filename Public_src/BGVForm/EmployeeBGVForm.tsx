import React, { useEffect, useId, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  Input,
  Dropdown,
  Checkbox,
  Button,
  Field,
  Divider,
  makeStyles,
  Subtitle2,
  Option,
  CheckboxOnChangeData,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Body1Strong,
  Spinner,
  tokens,
  Toast,
  ToastTitle,
  useToastController,
  Toaster,
  Body1,
  Persona,
  Tab,
  TabList,
  Text,
  ToastBody,
  Label,
  Dialog,
  DialogActions,
  DialogBody,
  DialogSurface,
  DialogTitle,
  Card,
  Caption1,
  Badge,
  ProgressBar,
  Textarea,
  FluentProvider,
  CardPreview,
  DialogContent,
} from "@fluentui/react-components";
import {
  AddCircle20Regular,
  BookRegular,
  DocumentRegular,
  DeleteRegular,
  CloudAddRegular,
  DocumentPdfRegular,
  ImageRegular,
  DocumentTextRegular,
  Person24Regular,
  Building24Regular,
  CheckmarkCircle24Regular,
  Document24Regular,
  Location24Regular,
  Edit24Regular,
  ErrorCircle24Regular,
} from "@fluentui/react-icons";
import { v4 as uuidv4 } from "uuid";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
// Import API functions and types
import {
  addUpdateEmploymentHistory,
  submitBGVRequest,
  getBGVRequestDetails,
  uploadDocument,
  deleteEmploymentHistory,
  getEmploymentHistory,
  getBGVDocuments,
  deleteDocument,
  createBGVRequest,
  saveAsDraftBGVRequest,
  updateBGVRequest,
} from "../Services/BGVServices";
import type {
  EmploymentHistoryData,
  BGVRequestDetails,
} from "../Services/BGVServices";

import { getDocuments } from "../Services/DocumentManagement";
import axios from "axios";

// Interfaces
interface ExperienceData {
  id: string;
  companyName: string;
  position: string;
  headOfficeAddress: string;
  headOfficePhone: string;
  branchOfficeAddress: string;
  branchOfficePhone: string;
  employmentFrom: Date | undefined;
  employmentTo: Date | undefined;
  employeeCode: string;
  employmentNature: string;
  agencyDetails: string;
  responsibilities: string;
  lastCTC: string;
  reasonForLeaving: string;
  hrName: string;
  hrPosition: string;
  hrLandline: string;
  hrMobile: string;
  hrEmail: string;
  reportingAuthorityName: string;
  reportingAuthorityPosition: string;
  reportingAuthorityLandline: string;
  reportingAuthorityMobile: string;
  reportingAuthorityEmail: string;
  isNew: boolean;
}

interface DocumentManagementProps {
  currentID: string | null;
  onFileUpload: (folderName: string, files: FileData[]) => void;
  onFileRemove: (folderName: string, fileId: string) => void;
  uploadedFiles: { [key: string]: FileData[] };
  documentCategories: DocumentCategory[];
  isReadOnly?: boolean;
}

export interface DocumentCategory {
  name: string;
  required: boolean;
  icon?: string;
}

interface FileData {
  id: string;
  name: string;
  size: number;
  type: string;
  file: File;
  uploadedAt: string;
  uploaded?: boolean;
  documentId?: string;
  uploadError?: boolean;
  blobStoragePath?: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  emailID: string;
  fatherName: string;
  gender: string;
  maritalStatus: string;
  dateOfBirth: Date | undefined;
  nationality: string;
  employeeCode: string;
  experienceLevel: string;
  gmailAddress: string;
  criminalCheckCurrentAddress: string;
  currentFromDate: Date | undefined;
  currentToDate: Date | undefined;
  currentTelephone: string;
  currentMobile: string;
  permanentAddressSame: boolean;
  criminalCheckPermanentAddress: string;
  permanentFromDate: Date | undefined;
  permanentToDate: Date | undefined;
  permanentTelephone: string;
  permanentMobile: string;
  currentGmail: string;
  permanentGmail: string;
  year: string;
}

// Component Props Interface
interface EmployeeBGVFormProps {
  initialData?: Partial<FormData>;
  onSubmit?: (formData: any) => Promise<void>;
  isSubmitting?: boolean;
  isTokenBased?: boolean;
  bgvRequestId?: string;
}

// Employment History Dialog Component
interface EmploymentHistoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (experience: ExperienceData) => void;
  experience?: ExperienceData | null;
  isEditMode?: boolean;
  readOnly?: boolean;
}

interface Errors {
  [key: string]: string;
}

const EmploymentHistoryDialog: React.FC<EmploymentHistoryDialogProps> = ({
  isOpen,
  onClose,
  onAdd,
  experience = null,
  isEditMode = false,
  readOnly = false,
}) => {
  const [formData, setFormData] = useState<ExperienceData>({
    id: uuidv4(),
    companyName: "",
    position: "",
    headOfficeAddress: "",
    headOfficePhone: "",
    branchOfficeAddress: "",
    branchOfficePhone: "",
    employmentFrom: undefined,
    employmentTo: undefined,
    employeeCode: "",
    employmentNature: "",
    agencyDetails: "",
    responsibilities: "",
    lastCTC: "",
    reasonForLeaving: "",
    hrName: "",
    hrPosition: "",
    hrLandline: "",
    hrMobile: "",
    hrEmail: "",
    reportingAuthorityName: "",
    reportingAuthorityPosition: "",
    reportingAuthorityLandline: "",
    reportingAuthorityMobile: "",
    reportingAuthorityEmail: "",
    isNew: true,
  });
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (experience) {
      setFormData(experience);
    } else {
      setFormData({
        id: uuidv4(),
        companyName: "",
        position: "",
        headOfficeAddress: "",
        headOfficePhone: "",
        branchOfficeAddress: "",
        branchOfficePhone: "",
        employmentFrom: undefined,
        employmentTo: undefined,
        employeeCode: "",
        employmentNature: "",
        agencyDetails: "",
        responsibilities: "",
        lastCTC: "",
        reasonForLeaving: "",
        hrName: "",
        hrPosition: "",
        hrLandline: "",
        hrMobile: "",
        hrEmail: "",
        reportingAuthorityName: "",
        reportingAuthorityPosition: "",
        reportingAuthorityLandline: "",
        reportingAuthorityMobile: "",
        reportingAuthorityEmail: "",
        isNew: true,
      });
    }
  }, [experience, isOpen]);

  const clearError = (name: keyof ExperienceData) => {
    if (readOnly) return;
    setErrors((prev: any) => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (readOnly) return;
    const { name, value } = event.target;
    setFormData((prevData: any) => ({ ...prevData, [name]: value }));
    clearError(name as keyof ExperienceData);
  };

  const handleDateChange = (
    date: Date | null | undefined,
    name: keyof ExperienceData
  ) => {
    if (readOnly) return;
    setFormData((prevData: any) => ({
      ...prevData,
      [name]: date || undefined,
    }));
    clearError(name);
  };

  const handleDropdownChange = (
    event: React.SyntheticEvent<HTMLElement>,
    data: { name?: string; optionValue?: string }
  ) => {
    if (readOnly) return;
    const { name, optionValue } = data;
    if (name && optionValue) {
      setFormData((prevData: any) => ({
        ...prevData,
        [name]: optionValue,
      }));
      clearError(name as keyof ExperienceData);
    }
  };

  const validate = (): boolean => {
    if (readOnly) return true;
    const newErrors: Errors = {};
    if (!formData.companyName)
      newErrors.companyName = "Company Name is required";
    if (!formData.position) newErrors.position = "Position is required";
    if (!formData.headOfficeAddress)
      newErrors.headOfficeAddress = "Head Office Address is required";
    if (!formData.headOfficePhone)
      newErrors.headOfficePhone = "Head Office Phone is required";
    if (!formData.employmentFrom)
      newErrors.employmentFrom = "Employment From date is required";
    if (!formData.employmentTo)
      newErrors.employmentTo = "Employment To date is required";
    if (!formData.employmentNature)
      newErrors.employmentNature = "Employment Nature is required";
    if (!formData.lastCTC || isNaN(Number(formData.lastCTC)))
      newErrors.lastCTC = "Valid Last CTC is required";

    if (formData.employmentFrom && formData.employmentTo) {
      if (formData.employmentTo <= formData.employmentFrom) {
        newErrors.employmentTo =
          "Employment To date must be greater than Employment From date";
      }
    }

    if (formData.employmentNature === "Temporary" && !formData.agencyDetails) {
      newErrors.agencyDetails =
        "Agency details are required for temporary employment";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (readOnly) return;
    if (validate()) {
      onAdd(formData);
      handleCancel();
    }
  };

  const handleCancel = () => {
    if (!readOnly) {
      setFormData({
        id: uuidv4(),
        companyName: "",
        position: "",
        headOfficeAddress: "",
        headOfficePhone: "",
        branchOfficeAddress: "",
        branchOfficePhone: "",
        employmentFrom: undefined,
        employmentTo: undefined,
        employeeCode: "",
        employmentNature: "",
        agencyDetails: "",
        responsibilities: "",
        lastCTC: "",
        reasonForLeaving: "",
        hrName: "",
        hrPosition: "",
        hrLandline: "",
        hrMobile: "",
        hrEmail: "",
        reportingAuthorityName: "",
        reportingAuthorityPosition: "",
        reportingAuthorityLandline: "",
        reportingAuthorityMobile: "",
        reportingAuthorityEmail: "",
        isNew: true,
      });
      setErrors({});
    }
    onClose();
  };

  if (!isOpen) return null;

  const dialogTitle = readOnly
    ? "View Employment History"
    : isEditMode
    ? "Edit Employment History"
    : "Add Employment History";

  const submitButtonText = isEditMode
    ? "Update Employment History"
    : "Add Employment History";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(event, data) => !data.open && onClose()}
      modalType="alert"
    >
      <DialogSurface style={{ maxWidth: "800px", width: "90vw" }}>
        <DialogBody>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {/* Company Details Section */}
              <Card className="mb-8 p-6 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-300">
                  <Building24Regular className="text-blue-600" />
                  <Subtitle2>Company Details</Subtitle2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                  <Field
                    label="Company Name"
                    required={!readOnly}
                    validationState={errors.companyName ? "error" : undefined}
                    validationMessage={errors.companyName}
                  >
                    <Input
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      placeholder="Enter Company Name"
                      disabled={readOnly}
                    />
                  </Field>

                  <Field
                    label="Position Held & Department"
                    required={!readOnly}
                    validationState={errors.position ? "error" : undefined}
                    validationMessage={errors.position}
                  >
                    <Input
                      name="position"
                      placeholder="Enter Designation"
                      value={formData.position}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field
                    label="Employment From"
                    required={!readOnly}
                    validationState={
                      errors.employmentFrom ? "error" : undefined
                    }
                    validationMessage={errors.employmentFrom}
                  >
                    <FluentProvider>
                      <DatePicker
                        style={{ width: "100%" }}
                        placeholder="Select From Date"
                        value={formData.employmentFrom}
                        onSelectDate={(date) =>
                          handleDateChange(date, "employmentFrom")
                        }
                        disabled={readOnly}
                      />
                    </FluentProvider>
                  </Field>

                  <Field
                    label="Employment To"
                    required={!readOnly}
                    validationState={errors.employmentTo ? "error" : undefined}
                    validationMessage={errors.employmentTo}
                  >
                    <FluentProvider>
                      <DatePicker
                        style={{ width: "100%" }}
                        placeholder="Select To Date"
                        value={formData.employmentTo}
                        onSelectDate={(date) =>
                          handleDateChange(date, "employmentTo")
                        }
                        disabled={readOnly}
                      />
                    </FluentProvider>
                  </Field>

                  <Field
                    label="Head Office Address"
                    required={!readOnly}
                    validationState={
                      errors.headOfficeAddress ? "error" : undefined
                    }
                    validationMessage={errors.headOfficeAddress}
                    className="col-span-full"
                  >
                    <Input
                      name="headOfficeAddress"
                      placeholder="Enter Head Office Address"
                      value={formData.headOfficeAddress}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field
                    label="Head Office Phone"
                    required={!readOnly}
                    validationState={
                      errors.headOfficePhone ? "error" : undefined
                    }
                    validationMessage={errors.headOfficePhone}
                  >
                    <Input
                      name="headOfficePhone"
                      placeholder="Enter Phone Number"
                      value={formData.headOfficePhone}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Branch Office Address">
                    <Input
                      name="branchOfficeAddress"
                      placeholder="Enter Branch Office Address"
                      value={formData.branchOfficeAddress}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field
                    label="Employment Nature"
                    required={!readOnly}
                    validationState={
                      errors.employmentNature ? "error" : undefined
                    }
                    validationMessage={errors.employmentNature}
                  >
                    <FluentProvider>
                      <Dropdown
                        style={{ width: "100%" }}
                        placeholder="Select Employment Nature"
                        value={formData.employmentNature}
                        onOptionSelect={(event, data) =>
                          handleDropdownChange(event, {
                            ...data,
                            name: "employmentNature",
                          })
                        }
                        disabled={readOnly}
                      >
                        <Option value="Temporary">Temporary</Option>
                        <Option value="Permanent">Permanent</Option>
                      </Dropdown>
                    </FluentProvider>
                  </Field>

                  <Field
                    label="Last CTC Per Annum"
                    required={!readOnly}
                    validationState={errors.lastCTC ? "error" : undefined}
                    validationMessage={errors.lastCTC}
                  >
                    <Input
                      name="lastCTC"
                      value={formData.lastCTC}
                      placeholder="Enter CTC (in numbers)"
                      onChange={handleInputChange}
                      type="number"
                      disabled={readOnly}
                    />
                  </Field>

                  {formData.employmentNature === "Temporary" && (
                    <Field
                      label="Agency Details"
                      required={!readOnly}
                      validationState={
                        errors.agencyDetails ? "error" : undefined
                      }
                      validationMessage={errors.agencyDetails}
                    >
                      <Input
                        name="agencyDetails"
                        placeholder="Enter Agency Details"
                        value={formData.agencyDetails}
                        onChange={handleInputChange}
                        disabled={readOnly}
                      />
                    </Field>
                  )}

                  <Field label="Reason for Leaving" className="col-span-full">
                    <Input
                      name="reasonForLeaving"
                      placeholder="Enter Reason for Leaving"
                      value={formData.reasonForLeaving}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Responsibilities" className="col-span-full">
                    <Textarea
                      name="responsibilities"
                      placeholder="Enter your key responsibilities..."
                      value={formData.responsibilities}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>
                </div>
              </Card>

              {/* HR Contact Details */}
              <Card className="mb-8 p-6 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-300">
                  <Person24Regular className="text-blue-600" />
                  <Subtitle2>HR Contact Details</Subtitle2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                  <Field label="HR Name">
                    <Input
                      name="hrName"
                      placeholder="Enter HR Name"
                      value={formData.hrName}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="HR Position">
                    <Input
                      name="hrPosition"
                      placeholder="Enter HR Position"
                      value={formData.hrPosition}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="HR Landline">
                    <Input
                      name="hrLandline"
                      placeholder="Enter HR Landline"
                      value={formData.hrLandline}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="HR Mobile">
                    <Input
                      name="hrMobile"
                      placeholder="Enter HR Mobile"
                      value={formData.hrMobile}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="HR Email">
                    <Input
                      name="hrEmail"
                      placeholder="Enter HR Email"
                      value={formData.hrEmail}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>
                </div>
              </Card>

              {/* Reporting Authority Details */}
              <Card className="mb-8 p-6 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-300">
                  <Person24Regular className="text-blue-600" />
                  <Subtitle2>Reporting Authority Details</Subtitle2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                  <Field label="Reporting Authority Name">
                    <Input
                      name="reportingAuthorityName"
                      placeholder="Enter Reporting Authority Name"
                      value={formData.reportingAuthorityName}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Reporting Authority Position">
                    <Input
                      name="reportingAuthorityPosition"
                      placeholder="Enter Reporting Authority Position"
                      value={formData.reportingAuthorityPosition}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Reporting Authority Landline">
                    <Input
                      name="reportingAuthorityLandline"
                      placeholder="Enter Landline Number"
                      value={formData.reportingAuthorityLandline}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Reporting Authority Mobile">
                    <Input
                      name="reportingAuthorityMobile"
                      placeholder="Enter Mobile Number"
                      value={formData.reportingAuthorityMobile}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>

                  <Field label="Reporting Authority Email">
                    <Input
                      name="reportingAuthorityEmail"
                      placeholder="Enter Email ID"
                      value={formData.reportingAuthorityEmail}
                      onChange={handleInputChange}
                      disabled={readOnly}
                    />
                  </Field>
                </div>
              </Card>
            </div>
          </DialogContent>
        </DialogBody>

        <DialogActions>
          <Button onClick={handleCancel}>
            {readOnly ? "Close" : "Cancel"}
          </Button>
          {!readOnly && (
            <Button appearance="primary" onClick={handleSubmit}>
              {submitButtonText}
            </Button>
          )}
        </DialogActions>
      </DialogSurface>
    </Dialog>
  );
};

const useStyles = makeStyles({
  container: {
    backgroundColor: tokens.colorNeutralBackground1,
    minHeight: "100vh",
  },
  sectionCard: {
    marginBottom: "32px",
    padding: "18px",
    borderRadius: "10px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "baseline",
    gap: "12px",
    justifyContent: "space-between",
    marginBottom: "0px",
    paddingBottom: "8px",
    borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "24px",
    alignItems: "start",
  },
  fullWidthField: {
    gridColumn: "1 / -1",
  },
  addressSection: {
    background: tokens.colorNeutralBackground1,
    borderRadius: "12px",
    padding: "4px",
  },
  addressHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "4px",
  },
  addressTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: tokens.colorBrandForeground1,
  },
  documentGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  documentCategory: {
    background: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: "4px",
    padding: "20px",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: tokens.shadow8,
      transform: "translateY(-2px)",
    },
  },
  uploadArea: {
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
    borderRadius: "8px",
    padding: "5px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.3s ease",
    minHeight: "100px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    "&:hover": {
      backgroundColor: tokens.colorBrandBackground2,
    },
  },
  uploadAreaActive: {
    backgroundColor: tokens.colorBrandBackground2,
  },
  fileList: {
    width: "100%",
    marginTop: "16px",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: "8px",
    justifyContent: "start",
  },
  fileItem: {
    display: "flex",
    alignItems: "center",
    minWidth: "250px",
    maxWidth: "250px",
    justifyContent: "space-between",
    padding: "12px",
    background: tokens.colorNeutralBackground2,
    borderRadius: "8px",
    border: `1px solid ${tokens.colorNeutralStroke3}`,
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  },
  fileInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: 1,
    minWidth: 0,
  },
  fileName: {
    fontSize: "13px",
    fontWeight: "500",
    color: tokens.colorNeutralForeground1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  fileSize: {
    fontSize: "12px",
    color: tokens.colorNeutralForeground3,
  },
  categoryHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "16px",
  },
  categoryTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  requiredBadge: {
    background: tokens.colorPaletteRedBackground2,
    color: tokens.colorPaletteRedForeground2,
  },
  optionalBadge: {
    background: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
  },
  uploadProgress: {
    marginTop: "12px",
    padding: "8px",
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: "6px",
  },
  emptyState: {
    textAlign: "center",
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    background: tokens.colorNeutralBackground2,
    borderRadius: "12px",
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
  },
  experienceCard: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: "12px",
    overflow: "hidden",
    marginTop: "10px",
  },
  experienceItem: {
    padding: "16px",
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: "8px",
    backgroundColor: tokens.colorNeutralBackground1,
  },
  loadingOverlay: {
    background: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(8px)",
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "16px",
    marginTop: "32px",
    paddingTop: "24px",
    borderTop: `1px solid ${tokens.colorNeutralStroke3}`,
  },
  iconColor: {
    color: tokens.colorBrandForeground1,
  },
  dialogContent: {
    minWidth: "500px",
  },
  uploadAreaWithFiles: {
    padding: "12px",
    minHeight: "80px",
  },
  statusBadge: {
    marginBottom: "16px",
  },
});

const genderOptions = [
  { text: "Male", value: "Male" },
  { text: "Female", value: "Female" },
  { text: "Other", value: "Other" },
];

const maritalStatusOptions = [
  { text: "Single", value: "Single" },
  { text: "Married", value: "Married" },
  { text: "Divorced", value: "Divorced" },
  { text: "Widowed", value: "Widowed" },
];

const experienceOptions = [
  { text: "Experienced", value: "Experienced" },
  { text: "Fresher", value: "Fresher" },
];

// Document Management Component
// Document Management Component
const DocumentManagement: React.FC<DocumentManagementProps> = ({
  currentID,
  onFileUpload,
  onFileRemove,
  uploadedFiles = {},
  isReadOnly = false,
  documentCategories,
}) => {
  const styles = useStyles();
  const [draggedCategory, setDraggedCategory] = useState<string | null>(null);
  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);

  const handleDragOver = (e: React.DragEvent, category: string) => {
    if (isReadOnly) return;
    e.preventDefault();
    setDraggedCategory(category);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedCategory(null);
  };

  const handleDrop = (e: React.DragEvent, category: string) => {
    if (isReadOnly) return;
    e.preventDefault();
    setDraggedCategory(null);

    const files = Array.from(e.dataTransfer.files);
    processFiles(files, category);
  };

  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    category: string
  ) => {
    if (isReadOnly) return;

    if (e.target.files && e.target.files.length > 0) {
      const fileArray: File[] = Array.from(e.target.files);
      processFiles(fileArray, category);
      e.target.value = "";
    }
  };

  const processFiles = (files: File[], category: string) => {
    const validFiles: FileData[] = [];
    const errors: string[] = [];

    files.forEach((file) => {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        errors.push(`${file.name} exceeds 10MB size limit`);
        return;
      }

      // Check file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      const fileExtension = file.name.toLowerCase().split(".").pop();
      const allowedExtensions = ["jpg", "jpeg", "png", "pdf", "doc", "docx"];

      if (
        !allowedTypes.includes(file.type) &&
        !allowedExtensions.includes(fileExtension || "")
      ) {
        errors.push(`${file.name} is not a supported file type`);
        return;
      }

      // Create FileData object
      validFiles.push({
        id: uuidv4(),
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
        uploadedAt: new Date().toISOString(),
        uploaded: false,
        uploadError: false,
      });
    });

    // Show errors if any
    if (errors.length > 0) {
      dispatchToast(
        <Toast>
          <ToastTitle>File Validation Error</ToastTitle>
          <ToastBody>{errors.join(", ")}</ToastBody>
        </Toast>,
        { intent: "error" }
      );
    }

    // Pass valid files to parent component
    if (validFiles.length > 0) {
      onFileUpload(category, validFiles);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const getFileIcon = (fileName: string, fileType: string) => {
    if (
      fileType.includes("image") ||
      fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/)
    ) {
      return <ImageRegular style={{ color: "#0078d4", fontSize: "30px" }} />;
    } else if (
      fileType.includes("pdf") ||
      fileName.toLowerCase().endsWith(".pdf")
    ) {
      return (
        <DocumentPdfRegular style={{ color: "#d13438", fontSize: "30px" }} />
      );
    } else {
      return (
        <DocumentTextRegular style={{ color: "#107c10", fontSize: "30px" }} />
      );
    }
  };

  return (
    <>
      <Toaster toasterId={toasterId} />
      <div className={styles.documentGrid}>
        {documentCategories.map((category) => {
          const categoryFiles = uploadedFiles[category.name] || [];
          const isDragged = draggedCategory === category.name;
          const hasFiles = categoryFiles.length > 0;

          return (
            <Card key={category.name} className={styles.documentCategory}>
              <div className={styles.categoryHeader}>
                <div className={styles.categoryTitle}>
                  <DocumentRegular />
                  <Body1Strong>{category.name}</Body1Strong>
                </div>
                <Badge
                  className={
                    category.required
                      ? styles.requiredBadge
                      : styles.optionalBadge
                  }
                  size="small"
                >
                  {category.required ? "Required" : "Optional"}
                </Badge>
              </div>

              <div
                className={`${styles.uploadArea} ${
                  isDragged ? styles.uploadAreaActive : ""
                } ${hasFiles ? styles.uploadAreaWithFiles : ""}`}
                onDragOver={(e) => handleDragOver(e, category.name)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, category.name)}
                onClick={() =>
                  !isReadOnly &&
                  document.getElementById(`file-${category.name}`)?.click()
                }
                style={{ cursor: isReadOnly ? "default" : "pointer" }}
              >
                <input
                  id={`file-${category.name}`}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                  style={{ display: "none" }}
                  onChange={(e) => handleFileSelect(e, category.name)}
                  disabled={isReadOnly}
                />

                {!hasFiles && !isReadOnly && (
                  <div
                    style={{
                      textAlign: "center",
                      display: "flex",
                      alignItems: "center",
                      flexDirection: "column",
                    }}
                  >
                    <CloudAddRegular
                      style={{
                        fontSize: "32px",
                        color: "#0078d4",
                        marginBottom: "8px",
                      }}
                    />
                    <Body1Strong
                      style={{ display: "block", marginBottom: "4px" }}
                    >
                      Upload files
                    </Body1Strong>
                    <Caption1 style={{ color: "#605e5c" }}>
                      Drag and drop or click to browse
                    </Caption1>
                    <Caption1 style={{ color: "#8a8886", marginTop: "4px" }}>
                      Supports: JPG, PNG, PDF, DOC, DOCX (Max 10MB)
                    </Caption1>
                  </div>
                )}

                {!hasFiles && isReadOnly && (
                  <div style={{ textAlign: "center", padding: "20px" }}>
                    <Caption1 style={{ color: "#8a8886" }}>
                      No files uploaded
                    </Caption1>
                  </div>
                )}

                {hasFiles && !isReadOnly && (
                  <div
                    style={{
                      width: "100%",
                      textAlign: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <CloudAddRegular
                      style={{ fontSize: "24px", color: "#0078d4" }}
                    />
                    <Caption1 style={{ color: "#605e5c", marginLeft: "8px" }}>
                      Click to add more files
                    </Caption1>
                  </div>
                )}

                {hasFiles && (
                  <div className={styles.fileList}>
                    {categoryFiles.map((file: FileData) => (
                      <div key={file.id} className={styles.fileItem}>
                        <div className={styles.fileInfo}>
                          {getFileIcon(file.name, file.type)}
                          <div className="flex flex-col items-baseline justify-start">
                            {file.blobStoragePath ? (
                              <a
                                className={styles.fileName}
                                href={file.blobStoragePath}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {file.name?.length > 30
                                  ? file.name.slice(0, 29) + "..."
                                  : file.name}
                              </a>
                            ) : (
                              <span className={styles.fileName}>
                                {file.name?.length > 30
                                  ? file.name.slice(0, 29) + "..."
                                  : file.name}
                              </span>
                            )}
                            <div className={styles.fileSize}>
                              {formatFileSize(file.size)}
                            </div>
                            {file.uploaded && (
                              <Badge
                                size="small"
                                appearance="filled"
                                color="success"
                              >
                                Uploaded
                              </Badge>
                            )}
                            {file.uploadError && (
                              <Badge
                                size="small"
                                appearance="filled"
                                color="danger"
                              >
                                Failed
                              </Badge>
                            )}
                          </div>
                        </div>
                        {!isReadOnly && (
                          <Button
                            icon={<DeleteRegular />}
                            appearance="subtle"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onFileRemove(category.name, file.id);
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
};

// Main EmployeeBGVForm Component
const EmployeeBGVForm: React.FC<EmployeeBGVFormProps> = ({
  initialData = {},
  onSubmit,
  isSubmitting: externalIsSubmitting = false,
  isTokenBased = false,
  bgvRequestId,
}) => {
  const { Id } = useParams<{ Id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { executeRecaptcha } = useGoogleReCaptcha();
  // State declarations
  const [formData, setFormData] = useState<FormData>({
    firstName: initialData.firstName || "",
    lastName: initialData.lastName || "",
    emailID: initialData.emailID || "",
    fatherName: initialData.fatherName || "",
    gender: initialData.gender || "",
    maritalStatus: initialData.maritalStatus || "",
    dateOfBirth: initialData.dateOfBirth || undefined,
    nationality: initialData.nationality || "",
    employeeCode: initialData.employeeCode || "",
    experienceLevel: initialData.experienceLevel || "",
    gmailAddress: initialData.gmailAddress || "",
    criminalCheckCurrentAddress: initialData.criminalCheckCurrentAddress || "",
    currentFromDate: initialData.currentFromDate || undefined,
    currentToDate: initialData.currentToDate || undefined,
    currentTelephone: initialData.currentTelephone || "",
    currentMobile: initialData.currentMobile || "",
    permanentAddressSame: initialData.permanentAddressSame || false,
    criminalCheckPermanentAddress:
      initialData.criminalCheckPermanentAddress || "",
    permanentFromDate: initialData.permanentFromDate || undefined,
    permanentToDate: initialData.permanentToDate || undefined,
    permanentTelephone: initialData.permanentTelephone || "",
    permanentMobile: initialData.permanentMobile || "",
    currentGmail: initialData.currentGmail || "",
    permanentGmail: initialData.permanentGmail || "",
    year: String(new Date().getFullYear()),
  });

  const [
    isEmploymentHistoryDialogOpen,
    setIsEmploymentHistoryDialogOpen,
  ] = useState(false);

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);
  const [currentID, setCurrentID] = useState<string | null>(
    bgvRequestId || Id || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [employmentHistory, setEmploymentHistory] = useState<ExperienceData[]>(
    []
  );
  let { currentUser }: any = { userID: "00000000-0000-0000-0000-000000000000" };
  const [uploadedFiles, setUploadedFiles] = useState<{
    [key: string]: FileData[];
  }>({});
  const [requestStatus, setRequestStatus] = useState<string>("DRAFT");
  const [
    requestDetails,
    setRequestDetails,
  ] = useState<BGVRequestDetails | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [
    editingExperience,
    setEditingExperience,
  ] = useState<ExperienceData | null>(null);
  const [
    viewingExperience,
    setViewingExperience,
  ] = useState<ExperienceData | null>(null);
  const [isViewingExperienceOpen, setIsViewingExperienceOpen] = useState(false);
  const [documentCategories, setDocumentCategories] = useState<
    DocumentCategory[]
  >([]);

  // Handle query parameters
  const isPreviewMode = searchParams.get("preview") === "true";
  const isApprovalMode = searchParams.get("approve") === "true";

  const isReadOnly =
    isPreviewMode ||
    (!isApprovalMode &&
      (requestStatus === "Submitted" ||
        requestStatus === "Approved" ||
        requestStatus === "Rejected" ||
        requestStatus === "Completed"));

  const isEditMode = Boolean(Id);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response: any = await getDocuments({
          pageSize: 100,
          sortBy: "CreatedAt",
          sortDirection: "DESC",
        });

        if (response.data.documents) {
          setDocumentCategories(
            response.data.documents.map((doc: any) => ({
              name: doc.title,
              required: doc.isRequired,
              icon: <DocumentRegular />,
            }))
          );
        }
      } catch (error) {
        console.error("Error loading document categories:", error);
      } finally {
      }
    };
    loadCategories();
  }, []);

  // Function to render employment history
  const renderEmploymentHistory = () => {
    if (employmentHistory.length === 0) {
      return (
        <div className={styles.emptyState}>
          <BookRegular
            style={{
              fontSize: "48px",
              color: tokens.colorNeutralForeground3,
              marginBottom: "16px",
            }}
          />
          <Subtitle2
            style={{
              color: tokens.colorNeutralForeground2,
              marginBottom: "8px",
            }}
          >
            No Employment History
          </Subtitle2>
          <Body1 style={{ color: tokens.colorNeutralForeground3 }}>
            {formData.experienceLevel === "Experienced"
              ? "Add your work experience to continue"
              : "No employment history required for freshers"}
          </Body1>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Company Name</TableHeaderCell>
              <TableHeaderCell>Position</TableHeaderCell>
              <TableHeaderCell>Employment Period</TableHeaderCell>
              <TableHeaderCell>Employment Nature</TableHeaderCell>
              <TableHeaderCell>Last CTC</TableHeaderCell>
              <TableHeaderCell>Reason for Leaving</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employmentHistory.map((experience) => (
              <TableRow key={experience.id}>
                <TableCell>
                  <Body1Strong>{experience.companyName}</Body1Strong>
                </TableCell>
                <TableCell>{experience.position}</TableCell>
                <TableCell>
                  {formatDate(experience.employmentFrom)} -{" "}
                  {formatDate(experience.employmentTo)}
                </TableCell>
                <TableCell>
                  <Badge appearance="outline">
                    {experience.employmentNature}
                  </Badge>
                </TableCell>
                <TableCell>₹{experience.lastCTC}</TableCell>
                <TableCell>
                  {experience.reasonForLeaving || (
                    <span className="text-gray-400">–</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      appearance="subtle"
                      icon={<BookRegular />}
                      size="small"
                      onClick={() => {
                        setViewingExperience(experience);
                        setIsViewingExperienceOpen(true);
                      }}
                    >
                      View
                    </Button>
                    {isTokenBased && (
                      <>
                        <Button
                          icon={<Edit24Regular />}
                          appearance="subtle"
                          size="small"
                          onClick={() => handleEditExperience(experience)}
                        />
                        <Button
                          icon={<DeleteRegular />}
                          appearance="subtle"
                          size="small"
                          onClick={() => handleRemoveExperience(experience)}
                        />
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // Handle edit experience
  const handleEditExperience = (experience: ExperienceData) => {
    setEditingExperience(experience);
    setIsEmploymentHistoryDialogOpen(true);
  };

  // Updated function to handle both add and update
  const handleAddOrUpdateExperience = async (experience: ExperienceData) => {
    if (editingExperience) {
      setEmploymentHistory((prev) =>
        prev.map((exp) =>
          exp.id === editingExperience.id
            ? { ...experience, isNew: exp.isNew }
            : exp
        )
      );
    } else {
      const newExperience = {
        ...experience,
        isNew: true,
        id: uuidv4(),
      };
      setEmploymentHistory((prev) => [...prev, newExperience]);
    }

    if (currentID && currentID !== "BGVForm") {
      try {
        const empData: EmploymentHistoryData = {
          employmentHistoryId: editingExperience ? editingExperience.id : null,
          bgvRequestId: currentID,
          companyName: experience.companyName,
          position: experience.position,
          headOfficeAddress: experience.headOfficeAddress,
          headOfficePhone: experience.headOfficePhone,
          branchOfficeAddress: experience.branchOfficeAddress,
          branchOfficePhone: experience.branchOfficePhone,
          employmentFrom: experience.employmentFrom?.toISOString() || "",
          employmentTo: experience.employmentTo?.toISOString() || "",
          employeeCode: experience.employeeCode,
          employmentNature: experience.employmentNature,
          agencyDetails: experience.agencyDetails,
          responsibilities: experience.responsibilities,
          lastCTC: parseFloat(experience.lastCTC) || 0,
          reasonForLeaving: experience.reasonForLeaving,
          hrName: experience.hrName,
          hrPosition: experience.hrPosition,
          hrLandline: experience.hrLandline,
          hrMobile: experience.hrMobile,
          hrEmail: experience.hrEmail,
          reportingAuthorityName: experience.reportingAuthorityName,
          reportingAuthorityPosition: experience.reportingAuthorityPosition,
          reportingAuthorityLandline: experience.reportingAuthorityLandline,
          reportingAuthorityMobile: experience.reportingAuthorityMobile,
          reportingAuthorityEmail: experience.reportingAuthorityEmail,
        };

        // //const response = await addUpdateEmploymentHistory(empData);

        // if (!response.success) {
        //   throw new Error(
        //     response.message || "Failed to save employment history"
        //   );
        // }

        // // Update the ID if it's a new record
        // if (!editingExperience && response.data?.EmploymentHistoryID) {
        //   setEmploymentHistory((prev) =>
        //     prev.map((exp) =>
        //       exp.id === experience.id
        //         ? {
        //             ...exp,
        //             id: response.data.EmploymentHistoryID,
        //             isNew: false,
        //           }
        //         : exp
        //     )
        //   );
        // }

        dispatchToast(
          <Toast>
            <ToastTitle>
              {editingExperience ? "Experience Updated" : "Experience Added"}
            </ToastTitle>
            <ToastBody>
              Employment experience has been{" "}
              {editingExperience ? "updated" : "saved"} successfully
            </ToastBody>
          </Toast>,
          { intent: "success" }
        );
      } catch (error) {
        console.error("Error saving employment history:", error);
        // Handle error...
      }
    } else if (isTokenBased) {
      // In token-based mode, just show a message that it will be saved on submission
      dispatchToast(
        <Toast>
          <ToastTitle>Experience Added</ToastTitle>
          <ToastBody>
            Employment experience will be saved when you submit the form
          </ToastBody>
        </Toast>,
        { intent: "info" }
      );
    }

    setEditingExperience(null);
  };
  // Load existing data if ID is provided
  useEffect(() => {
    const loadExistingData = async () => {
      if ((Id && Id !== "BGVForm") || bgvRequestId) {
        const requestId = bgvRequestId || Id;
        try {
          const response: any = await getBGVRequestDetails(requestId!);
          if (response.success && response.data) {
            const data = response.data;
            const bgvData = data.bgvRequest || data;

            setRequestDetails(data);
            setRequestStatus(bgvData.Status || bgvData.status || "DRAFT");

            setFormData({
              firstName: bgvData.FirstName || "",
              lastName: bgvData.LastName || "",
              emailID: bgvData.EmailID || "",
              fatherName: bgvData.FatherName || "",
              gender: bgvData.Gender || "",
              maritalStatus: bgvData.MaritalStatus || "",
              dateOfBirth: bgvData.DateOfBirth
                ? new Date(bgvData.DateOfBirth)
                : undefined,
              nationality: bgvData.Nationality || "",
              employeeCode: bgvData.EmployeeCode,
              experienceLevel: bgvData.ExperienceLevel || "",
              gmailAddress: bgvData.PersonalEmail || "",
              criminalCheckCurrentAddress: bgvData.CurrentAddress || "",
              currentFromDate: bgvData.CurrentFromDate
                ? new Date(bgvData.CurrentFromDate)
                : undefined,
              currentToDate: bgvData.CurrentToDate
                ? new Date(bgvData.CurrentToDate)
                : undefined,
              currentTelephone: bgvData.CurrentTelephone || "",
              currentMobile: bgvData.CurrentMobile || "",
              permanentAddressSame: bgvData.PermanentAddressSame || false,
              criminalCheckPermanentAddress: bgvData.PermanentAddress || "",
              permanentFromDate: bgvData.PermanentFromDate
                ? new Date(bgvData.PermanentFromDate)
                : undefined,
              permanentToDate: bgvData.PermanentToDate
                ? new Date(bgvData.PermanentToDate)
                : undefined,
              permanentTelephone: bgvData.PermanentTelephone || "",
              permanentMobile: bgvData.PermanentMobile || "",
              currentGmail: bgvData.PersonalEmail || "",
              permanentGmail: bgvData.PersonalEmail || "",
              year: String(new Date().getFullYear()),
            });

            setCurrentID(bgvData.BGVRequestID || requestId);
          }

          // Load employment history
          const empHistoryResponse = await getEmploymentHistory(requestId!);
          if (empHistoryResponse.success && empHistoryResponse.data) {
            const empData = empHistoryResponse.data;
            if (Array.isArray(empData)) {
              const mappedHistory: ExperienceData[] = empData.map(
                (emp: any) => ({
                  id: emp.EmploymentHistoryID,
                  companyName: emp.CompanyName,
                  position: emp.Position,
                  headOfficeAddress: emp.HeadOfficeAddress || "",
                  headOfficePhone: emp.HeadOfficePhone || "",
                  branchOfficeAddress: emp.BranchOfficeAddress || "",
                  branchOfficePhone: emp.BranchOfficePhone || "",
                  employmentFrom: emp.EmploymentFrom
                    ? new Date(emp.EmploymentFrom)
                    : undefined,
                  employmentTo: emp.EmploymentTo
                    ? new Date(emp.EmploymentTo)
                    : undefined,
                  employeeCode: emp.EmployeeCode || "",
                  employmentNature: emp.EmploymentNature || "",
                  agencyDetails: emp.AgencyDetails || "",
                  responsibilities: emp.Responsibilities || "",
                  lastCTC: emp.LastCTC?.toString() || "",
                  reasonForLeaving: emp.ReasonForLeaving || "",
                  hrName: emp.HRName || "",
                  hrPosition: emp.HRPosition || "",
                  hrLandline: emp.HRLandline || "",
                  hrMobile: emp.HRMobile || "",
                  hrEmail: emp.HREmail || "",
                  reportingAuthorityName: emp.ReportingAuthorityName || "",
                  reportingAuthorityPosition:
                    emp.ReportingAuthorityPosition || "",
                  reportingAuthorityLandline:
                    emp.ReportingAuthorityLandline || "",
                  reportingAuthorityMobile: emp.ReportingAuthorityMobile || "",
                  reportingAuthorityEmail: emp.ReportingAuthorityEmail || "",
                  isNew: false,
                })
              );
              setEmploymentHistory(mappedHistory);
            }
          }

          // Load documents
          const documentsResponse = await getBGVDocuments(requestId!);
          if (documentsResponse.success && documentsResponse.data) {
            const docsData = documentsResponse.data;
            if (Array.isArray(docsData)) {
              const groupedFiles: { [key: string]: FileData[] } = {};
              docsData.forEach((doc: any) => {
                const category = doc.DocumentCategory;
                if (!groupedFiles[category]) {
                  groupedFiles[category] = [];
                }

                const fileBlob = new Blob([], {
                  type: doc.FileType || "application/octet-stream",
                });
                const file = new File([fileBlob], doc.FileName, {
                  type: doc.FileType,
                });

                groupedFiles[category].push({
                  id: doc.DocumentID,
                  name: doc.FileName,
                  size: parseInt(doc.FileSize) || 0,
                  type: doc.FileType || "",
                  file: file,
                  uploadedAt: doc.UploadedDate,
                  uploaded: true,
                  documentId: doc.DocumentID,
                  blobStoragePath: doc.BlobStoragePath,
                });
              });
              setUploadedFiles(groupedFiles);
            }
          }
        } catch (error) {
          console.error("Error loading existing data:", error);
          dispatchToast(
            <Toast>
              <ToastTitle>Error loading data</ToastTitle>
              <ToastBody>Failed to load existing BGV request data</ToastBody>
            </Toast>,
            { intent: "error" }
          );
        } finally {
          setIsInitialLoading(false);
        }
      } else {
        setIsInitialLoading(false);
      }
    };

    loadExistingData();
  }, [Id, bgvRequestId, isTokenBased, dispatchToast]);

  const validateDates = () => {
    const errors: { [key: string]: string } = {};
    if (formData.currentFromDate && formData.currentToDate) {
      if (formData.currentFromDate > formData.currentToDate) {
        errors.currentToDate = "To Date must be after From Date";
      }
    }
    if (!formData.permanentAddressSame) {
      if (formData.permanentFromDate && formData.permanentToDate) {
        if (formData.permanentFromDate > formData.permanentToDate) {
          errors.permanentToDate = "To Date must be after From Date";
        }
      }
    }
    return errors;
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    let newValue = value;
    let error = "";

    if (name === "fatherName" || name === "firstName" || name === "lastName") {
      newValue = value.replace(/[^a-zA-Z \.]/g, "");
      if (newValue !== value) {
        error = "Name should only contain alphabets, spaces, and periods";
      }
    }

    if (name === "nationality") {
      newValue = value.replace(/[^a-zA-Z]/g, "");
      if (newValue !== value) {
        error = "Nationality should only contain alphabets";
      }
    }

    setFormData((prevData) => {
      const newData = { ...prevData, [name]: newValue };

      if (prevData.permanentAddressSame) {
        if (name === "criminalCheckCurrentAddress")
          newData.criminalCheckPermanentAddress = value;
        if (name === "currentFromDate")
          newData.permanentFromDate = new Date(value);
        if (name === "currentToDate") newData.permanentToDate = new Date(value);
        if (name === "currentTelephone") newData.permanentTelephone = value;
        if (name === "currentMobile") newData.permanentMobile = value;
        if (name === "currentGmail") newData.permanentGmail = value;
      }

      return newData;
    });

    setFormErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (error) {
        newErrors[name] = error;
      } else {
        delete newErrors[name];
      }
      return newErrors;
    });
  };

  const handleDropdownChange = (event: any, data: any) => {
    const { name, optionValue } = data;
    setFormData((prevData) => ({
      ...prevData,
      [name]: optionValue,
    }));

    if (name === "experienceLevel" && optionValue === "Fresher") {
      setEmploymentHistory([]);
    }

    setFormErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      delete newErrors[name];
      return newErrors;
    });
  };

  const handleDateChange = (
    date: Date | null | undefined,
    name: keyof FormData
  ) => {
    setFormData((prevData) => ({
      ...prevData,
      [name]: date || undefined,
    }));

    const dateErrors = validateDates();
    setFormErrors((prevErrors: any) => ({
      ...prevErrors,
      ...dateErrors,
      [name]: undefined,
    }));
  };

  const handleCheckboxChange = (
    ev: React.ChangeEvent<HTMLInputElement>,
    data: CheckboxOnChangeData
  ) => {
    const { name } = ev.target;
    const { checked } = data;
    setFormData((prevData: any) => {
      if (name === "permanentAddressSame" && checked) {
        return {
          ...prevData,
          [name]: checked,
          criminalCheckPermanentAddress: prevData.criminalCheckCurrentAddress,
          permanentFromDate: prevData.currentFromDate,
          permanentToDate: prevData.currentToDate,
          permanentTelephone: prevData.currentTelephone,
          permanentMobile: prevData.currentMobile,
          permanentGmail: prevData.currentGmail,
        };
      } else if (name === "permanentAddressSame" && !checked) {
        return {
          ...prevData,
          [name]: checked,
          criminalCheckPermanentAddress: "",
          permanentFromDate: undefined,
          permanentToDate: undefined,
          permanentTelephone: "",
          permanentMobile: "",
          permanentGmail: "",
        };
      }
      return { ...prevData, [name]: checked };
    });
  };

  const validateEmail = (email: string): boolean => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  };

  const handleFileUpload = async (folderName: string, files: FileData[]) => {
    // Add files to state immediately
    setUploadedFiles((prevFiles) => ({
      ...prevFiles,
      [folderName]: [...(prevFiles[folderName] || []), ...files],
    }));

    // Only upload immediately if NOT in token-based mode
    if (!isTokenBased && currentID && currentID !== "BGVForm") {
      try {
        for (let i = 0; i < files.length; i++) {
          const fileData = files[i];

          try {
            // Show uploading progress
            dispatchToast(
              <Toast>
                <ToastTitle>Uploading {fileData.name}...</ToastTitle>
                <ToastBody>
                  Please wait while we scan the file for security.
                </ToastBody>
              </Toast>,
              { intent: "info", timeout: 3000 }
            );

            const response = await uploadDocument(
              currentID,
              folderName,
              currentUser?.userID || "00000000-0000-0000-0000-000000000000",
              fileData.file
            );

            if (response.success) {
              setUploadedFiles((prevFiles) => ({
                ...prevFiles,
                [folderName]: prevFiles[folderName].map((f) =>
                  f.id === fileData.id
                    ? {
                        ...f,
                        uploaded: true,
                        documentId:
                          response.data?.id || response.data?.documentId,
                        blobStoragePath: response.data?.blobStoragePath,
                      }
                    : f
                ),
              }));

              dispatchToast(
                <Toast>
                  <ToastTitle>File Uploaded Successfully</ToastTitle>
                  <ToastBody>
                    {fileData.name} has been uploaded and scanned.
                  </ToastBody>
                </Toast>,
                { intent: "success" }
              );
            } else {
              throw new Error(response.message || "Upload failed");
            }
          } catch (fileError) {
            console.error(`Error uploading file ${fileData.name}:`, fileError);

            // Remove the failed file from the list
            setUploadedFiles((prevFiles) => ({
              ...prevFiles,
              [folderName]: prevFiles[folderName].filter(
                (f) => f.id !== fileData.id
              ),
            }));

            // Type guard for axios error
            if (axios.isAxiosError(fileError)) {
              // Handle specific error types
              if (fileError.response?.data?.error === "MALWARE_DETECTED") {
                dispatchToast(
                  <Toast>
                    <ToastTitle>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <ErrorCircle24Regular style={{ color: "#d13438" }} />
                          <strong>Malware Detected in File</strong>
                        </div>
                        <div style={{ fontSize: "14px", marginTop: "4px" }}>
                          {fileError.response?.data?.message ||
                            "The file failed security scanning."}
                        </div>
                        {fileError.response?.data?.details?.reason && (
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#605e5c",
                              marginTop: "4px",
                            }}
                          >
                            Scan Result:{" "}
                            {fileError.response.data.details.reason}
                          </div>
                        )}
                        <div
                          style={{
                            fontSize: "13px",
                            marginTop: "8px",
                            fontWeight: "500",
                          }}
                        >
                          Please upload a safe file and try again.
                        </div>
                      </div>
                    </ToastTitle>
                  </Toast>,
                  { intent: "error", timeout: 8000 }
                );
              } else if (fileError.response?.data?.error === "SCAN_FAILED") {
                dispatchToast(
                  <Toast>
                    <ToastTitle>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <ErrorCircle24Regular style={{ color: "#d13438" }} />
                          <strong>File Security Scan Failed</strong>
                        </div>
                        <div style={{ fontSize: "14px", marginTop: "4px" }}>
                          {fileError.response?.data?.message ||
                            "Unable to verify file security."}
                        </div>
                        <div
                          style={{
                            fontSize: "13px",
                            marginTop: "8px",
                            fontWeight: "500",
                          }}
                        >
                          Please try uploading your file again.
                        </div>
                      </div>
                    </ToastTitle>
                  </Toast>,
                  { intent: "error", timeout: 7000 }
                );
              } else {
                // Generic upload error
                dispatchToast(
                  <Toast>
                    <ToastTitle>Upload Failed</ToastTitle>
                    <ToastBody>
                      Failed to upload {fileData.name}.{" "}
                      {fileError.response?.data?.message || fileError.message}
                    </ToastBody>
                  </Toast>,
                  { intent: "error", timeout: 5000 }
                );
              }
            } else {
              // Handle non-axios errors
              const errorMessage =
                fileError instanceof Error
                  ? fileError.message
                  : "Unknown error occurred";
              dispatchToast(
                <Toast>
                  <ToastTitle>Upload Failed</ToastTitle>
                  <ToastBody>
                    Failed to upload {fileData.name}. {errorMessage}
                  </ToastBody>
                </Toast>,
                { intent: "error", timeout: 5000 }
              );
            }
          }
        }
      } catch (error) {
        console.error("Error in file upload process:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Upload Error</ToastTitle>
            <ToastBody>
              An unexpected error occurred during file upload.
            </ToastBody>
          </Toast>,
          { intent: "error" }
        );
      }
    } else {
      // In token-based mode, just notify that files will be uploaded on submission
      dispatchToast(
        <Toast>
          <ToastTitle>Files Added</ToastTitle>
          <ToastBody>
            Files will be uploaded and scanned when you submit the form
          </ToastBody>
        </Toast>,
        { intent: "info" }
      );
    }
  };
  const handleFileRemove = async (folderName: string, fileId: string) => {
    const fileToRemove = uploadedFiles[folderName]?.find(
      (f) => f.id === fileId
    );

    setUploadedFiles((prevFiles) => ({
      ...prevFiles,
      [folderName]: prevFiles[folderName].filter(
        (file: FileData) => file.id !== fileId
      ),
    }));

    if (fileToRemove?.documentId && currentID) {
      try {
        await deleteDocument(fileToRemove.documentId);
      } catch (error) {
        console.error("Error deleting file from server:", error);
      }
    }
  };

  const handleRemoveExperience = async (experience: any) => {
    let experienceId = experience.id;
    const experienceToRemove = employmentHistory.find(
      (exp) => exp.id === experienceId
    );

    setEmploymentHistory((prev) =>
      prev.filter((exp) => exp.id !== experienceId)
    );

    if (experienceToRemove && !experienceToRemove.isNew && currentID) {
      try {
        await deleteEmploymentHistory(currentID, experienceId);
      } catch (error) {
        console.error("Error deleting employment history:", error);

        dispatchToast(
          <Toast>
            <ToastTitle>Error</ToastTitle>
            <ToastBody>Failed to delete employment history</ToastBody>
          </Toast>,
          { intent: "error" }
        );

        setEmploymentHistory((prev) => [...prev, experienceToRemove]);
      }
    }

    dispatchToast(
      <Toast>
        <ToastTitle>Experience Removed</ToastTitle>
        <ToastBody>Employment experience has been removed</ToastBody>
      </Toast>,
      { intent: "info" }
    );
  };

  const formatDate = (date: Date | undefined): string => {
    if (!date) return "";
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Updated saveOrUpdateRequest function
  const saveOrUpdateRequest = async (
    shouldSubmit: boolean = false,
    isDraft: boolean = false,
    recaptchaToken: string | null = null // Add this parameter
  ) => {
    try {
      let response: any;
      let returnedBgvRequestId: string;

      const requestData: any = {
        ...(currentID && currentID !== "BGVForm"
          ? { bgvRequestId: currentID }
          : {}),
        employeeId: formData.employeeCode || uuidv4(),
        firstName: formData.firstName,
        lastName: formData.lastName,
        emailId: formData.emailID,
        fatherName: formData.fatherName,
        gender: formData.gender,
        maritalStatus: formData.maritalStatus,
        dateOfBirth: formData.dateOfBirth
          ? formData.dateOfBirth.toISOString()
          : "",
        nationality: formData.nationality,
        employeeCode: formData.employeeCode,
        experienceLevel: formData.experienceLevel,
        personalEmail: formData.gmailAddress,
        currentAddress: formData.criminalCheckCurrentAddress,
        currentFromDate: formData.currentFromDate
          ? formData.currentFromDate.toISOString()
          : "",
        currentToDate: formData.currentToDate
          ? formData.currentToDate.toISOString()
          : "",
        currentTelephone: formData.currentTelephone,
        currentMobile: formData.currentMobile,
        permanentAddressSame: formData.permanentAddressSame,
        permanentAddress: formData.criminalCheckPermanentAddress,
        permanentFromDate: formData.permanentFromDate
          ? formData.permanentFromDate.toISOString()
          : "",
        permanentToDate: formData.permanentToDate
          ? formData.permanentToDate.toISOString()
          : "",
        permanentTelephone: formData.permanentTelephone,
        permanentMobile: formData.permanentMobile,
        status: shouldSubmit ? "Submitted" : "DRAFT",
        createdBy: currentUser?.userID || "",
        modifiedBy: currentUser?.userID || "",
        department: "",
        position: "",
        requestedBy: currentUser?.userID || "",
        recaptchaToken: recaptchaToken,
      };

      if (currentID && currentID !== "BGVForm") {
        response = await updateBGVRequest(requestData);
        returnedBgvRequestId = currentID;
      } else {
        if (isDraft) {
          response = await saveAsDraftBGVRequest(requestData);
        } else {
          response = await createBGVRequest(requestData);
        }

        returnedBgvRequestId =
          response.data?.BGVRequestID ||
          response.data?.bgvRequestId ||
          response.data?.id;
      }

      if (!response.success) {
        throw new Error(response.message || "Failed to save BGV request");
      }

      if (!returnedBgvRequestId) {
        throw new Error("No BGV request ID returned from server");
      }

      setCurrentID(returnedBgvRequestId);

      for (const experience of employmentHistory) {
        if (!isDraft || experience.isNew) {
          const empData: EmploymentHistoryData = {
            bgvRequestId: returnedBgvRequestId,
            employmentHistoryId: experience.isNew ? null : experience.id,
            companyName: experience.companyName,
            position: experience.position,
            headOfficeAddress: experience.headOfficeAddress,
            headOfficePhone: experience.headOfficePhone,
            branchOfficeAddress: experience.branchOfficeAddress,
            branchOfficePhone: experience.branchOfficePhone,
            employmentFrom: experience.employmentFrom
              ? experience.employmentFrom.toISOString()
              : "",
            employmentTo: experience.employmentTo
              ? experience.employmentTo.toISOString()
              : "",
            employeeCode: experience.employeeCode,
            employmentNature: experience.employmentNature,
            agencyDetails: experience.agencyDetails,
            responsibilities: experience.responsibilities,
            lastCTC: parseFloat(experience.lastCTC) || 0,
            reasonForLeaving: experience.reasonForLeaving,
            hrName: experience.hrName,
            hrPosition: experience.hrPosition,
            hrLandline: experience.hrLandline,
            hrMobile: experience.hrMobile,
            hrEmail: experience.hrEmail,
            reportingAuthorityName: experience.reportingAuthorityName,
            reportingAuthorityPosition: experience.reportingAuthorityPosition,
            reportingAuthorityLandline: experience.reportingAuthorityLandline,
            reportingAuthorityMobile: experience.reportingAuthorityMobile,
            reportingAuthorityEmail: experience.reportingAuthorityEmail,
          };

          await addUpdateEmploymentHistory(empData);
          experience.isNew = false;
        }
      }

      for (const [category, files] of Object.entries(uploadedFiles)) {
        for (const file of files) {
          if (!file.uploaded && file.file) {
            try {
              await uploadDocument(
                returnedBgvRequestId,
                category,
                currentUser?.userID,
                file.file
              );

              setUploadedFiles((prevFiles) => ({
                ...prevFiles,
                [category]: prevFiles[category].map((f) =>
                  f.id === file.id ? { ...f, uploaded: true } : f
                ),
              }));
            } catch (uploadError) {
              console.error(`Failed to upload file ${file.name}:`, uploadError);
            }
          }
        }
      }

      if (shouldSubmit) {
        await submitBGVRequest(returnedBgvRequestId, currentUser?.userID);
        setRequestStatus("Submitted");
      }

      return returnedBgvRequestId;
    } catch (error) {
      console.error("Error saving request:", error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    // Check if reCAPTCHA is ready
    if (!executeRecaptcha) {
      dispatchToast(
        <Toast>
          <ToastTitle>reCAPTCHA not ready</ToastTitle>
          <ToastBody>Please refresh the page and try again.</ToastBody>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    if (isTokenBased && onSubmit) {
      setIsSubmitting(true);

      try {
        // Execute reCAPTCHA
        console.log("Executing reCAPTCHA...");
        let recaptchaToken: string | null = null;

        try {
          recaptchaToken = await executeRecaptcha("submit_bgv_form");
        } catch (recaptchaError) {
          console.error("reCAPTCHA execution failed:", recaptchaError);
          // Retry once
          await new Promise((resolve) => setTimeout(resolve, 1000));
          recaptchaToken = await executeRecaptcha("submit_bgv_form");
        }

        if (!recaptchaToken || recaptchaToken.trim() === "") {
          dispatchToast(
            <Toast>
              <ToastTitle>Security verification failed</ToastTitle>
              <ToastBody>Please refresh the page and try again.</ToastBody>
            </Toast>,
            { intent: "error" }
          );
          setIsSubmitting(false);
          return;
        }

        console.log("reCAPTCHA token obtained successfully");

        const errors: { [key: string]: string } = {};

        const requiredFields = [
          "firstName",
          "lastName",
          "fatherName",
          "gender",
          "maritalStatus",
          "dateOfBirth",
          "nationality",
          "gmailAddress",
          "criminalCheckCurrentAddress",
          "currentFromDate",
          "currentToDate",
          "currentMobile",
          "criminalCheckPermanentAddress",
          "permanentMobile",
        ];

        requiredFields.forEach((field) => {
          if (!formData[field as keyof FormData]) {
            errors[field] = `${
              field.charAt(0).toUpperCase() + field.slice(1)
            } is required`;
          }
        });

        const requiredDocuments = documentCategories.filter(
          (cat) => cat.required
        );
        requiredDocuments.forEach((category) => {
          if (
            !uploadedFiles[category.name] ||
            uploadedFiles[category.name].length === 0
          ) {
            errors[
              `document_${category.name}`
            ] = `${category.name} is required`;
          }
        });

        if (formData.gmailAddress && !validateEmail(formData.gmailAddress)) {
          errors.gmailAddress = "Invalid email format";
        }

        const dateErrors = validateDates();
        Object.assign(errors, dateErrors);

        if (formData.experienceLevel === "") {
          errors.experienceLevel = "Please provide experience level";
        }

        if (
          formData.experienceLevel === "Experienced" &&
          employmentHistory.length === 0
        ) {
          errors.employmentHistory =
            "At least one employment experience is required for experienced candidates";
        }

        if (Object.keys(errors).length > 0) {
          setFormErrors(errors);
          dispatchToast(
            <Toast>
              <ToastTitle>Please validate fields</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
          setIsSubmitting(false);
          return;
        }

        const submissionData = {
          employeeId: formData.employeeCode || uuidv4(),
          firstName: formData.firstName,
          lastName: formData.lastName,
          emailId: formData.emailID,
          fatherName: formData.fatherName,
          gender: formData.gender,
          maritalStatus: formData.maritalStatus,
          dateOfBirth: formData.dateOfBirth?.toISOString(),
          nationality: formData.nationality,
          employeeCode: formData.employeeCode,
          experienceLevel: formData.experienceLevel,
          personalEmail: formData.gmailAddress,
          currentAddress: formData.criminalCheckCurrentAddress,
          currentFromDate: formData.currentFromDate?.toISOString(),
          currentToDate: formData.currentToDate?.toISOString(),
          currentTelephone: formData.currentTelephone,
          currentMobile: formData.currentMobile,
          permanentAddressSame: formData.permanentAddressSame,
          permanentAddress: formData.criminalCheckPermanentAddress,
          permanentFromDate: formData.permanentFromDate?.toISOString(),
          permanentToDate: formData.permanentToDate?.toISOString(),
          permanentTelephone: formData.permanentTelephone,
          permanentMobile: formData.permanentMobile,
          employmentHistory: employmentHistory,
          uploadedFiles: uploadedFiles,
          recaptchaToken: recaptchaToken, // Add reCAPTCHA token
        };

        await onSubmit(submissionData);
      } catch (error) {
        console.error("Error submitting form:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to submit request</ToastTitle>
            <ToastBody>
              {error instanceof Error ? error.message : "An error occurred"}
            </ToastBody>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Regular form submission (non-token based)
      setIsSubmitting(true);

      try {
        // Execute reCAPTCHA for regular submission too
        let recaptchaToken: string | null = null;
        if (executeRecaptcha) {
          try {
            recaptchaToken = await executeRecaptcha("submit_bgv_form");
          } catch (recaptchaError) {
            console.error("reCAPTCHA execution failed:", recaptchaError);
          }
        }

        const errors: { [key: string]: string } = {};

        const requiredFields = [
          "firstName",
          "lastName",
          "fatherName",
          "gender",
          "maritalStatus",
          "dateOfBirth",
          "nationality",
          "gmailAddress",
          "criminalCheckCurrentAddress",
          "currentFromDate",
          "currentToDate",
          "currentMobile",
          "criminalCheckPermanentAddress",
          "permanentMobile",
        ];

        requiredFields.forEach((field) => {
          if (!formData[field as keyof FormData]) {
            errors[field] = `${
              field.charAt(0).toUpperCase() + field.slice(1)
            } is required`;
          }
        });

        const requiredDocuments = documentCategories.filter(
          (cat) => cat.required
        );
        requiredDocuments.forEach((category) => {
          if (
            !uploadedFiles[category.name] ||
            uploadedFiles[category.name].length === 0
          ) {
            errors[
              `document_${category.name}`
            ] = `${category.name} is required`;
          }
        });

        if (formData.gmailAddress && !validateEmail(formData.gmailAddress)) {
          errors.gmailAddress = "Invalid email format";
        }

        const dateErrors = validateDates();
        Object.assign(errors, dateErrors);

        if (formData.experienceLevel === "") {
          errors.experienceLevel = "Please provide experience level";
        }

        if (
          formData.experienceLevel === "Experienced" &&
          employmentHistory.length === 0
        ) {
          errors.employmentHistory =
            "At least one employment experience is required for experienced candidates";
        }

        if (Object.keys(errors).length > 0) {
          dispatchToast(
            <Toast>
              <ToastTitle>Please validate fields</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
          setFormErrors(errors);
          setIsSubmitting(false);
        } else {
          try {
            await saveOrUpdateRequest(true, false, recaptchaToken);

            dispatchToast(
              <Toast>
                <ToastTitle>BGV Request submitted successfully</ToastTitle>
              </Toast>,
              { intent: "success", timeout: 5000 }
            );

            setIsSubmitted(true);

            setTimeout(() => {
              navigate("/BGV");
            }, 2000);
          } catch (error) {
            console.error("Error submitting form:", error);
            dispatchToast(
              <Toast>
                <ToastTitle>Failed to submit request</ToastTitle>
              </Toast>,
              { intent: "error" }
            );
          } finally {
            setIsSubmitting(false);
          }
        }
      } catch (error) {
        console.error("Error in form submission:", error);
        setIsSubmitting(false);
      }
    }
  };

  const handleSaveAsDraft = async () => {
    setIsUpdating(true);
    try {
      await saveOrUpdateRequest(false, true);

      dispatchToast(
        <Toast>
          <ToastTitle>BGV Request saved as draft</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
      setTimeout(() => {
        navigate("/BGV");
      }, 2000);
    } catch (error) {
      console.error("Error saving draft:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to save draft</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const styles = useStyles();

  const getStatusBadge = () => {
    switch (requestStatus) {
      case "DRAFT":
        return (
          <Badge appearance="outline" color="subtle">
            Draft
          </Badge>
        );
      case "Submitted":
        return (
          <Badge appearance="filled" color="informative">
            Submitted
          </Badge>
        );
      default:
        return null;
    }
  };

  const renderSubmitButton = () => {
    if (isTokenBased) {
      return (
        <Button
          appearance="primary"
          onClick={handleSubmit}
          disabled={isSubmitting || externalIsSubmitting}
          icon={
            isSubmitting || externalIsSubmitting ? (
              <Spinner size="tiny" />
            ) : (
              <CheckmarkCircle24Regular />
            )
          }
        >
          Submit BGV Request
        </Button>
      );
    }

    return (
      <div className="flex gap-4">
        <Button
          appearance="secondary"
          onClick={handleSaveAsDraft}
          disabled={isSubmitting || isUpdating}
        >
          Save as Draft
        </Button>
        <Button
          appearance="primary"
          onClick={handleSubmit}
          disabled={isSubmitting || isUpdating || isSubmitted}
          icon={
            isSubmitting ? (
              <Spinner size="tiny" />
            ) : (
              <CheckmarkCircle24Regular />
            )
          }
        >
          {isEditMode ? "Update & Submit" : "Submit Request"}
        </Button>
      </div>
    );
  };

  if (isInitialLoading) {
    return (
      <div className={`fixed inset-0 flex items-center justify-center`}>
        <div className="text-center">
          <Spinner />
          <Subtitle2 className="mt-4">Loading form data...</Subtitle2>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4">
      {!isInitialLoading && (
        <div>
          {(isSubmitting || isUpdating) && (
            <div className={`fixed inset-0 flex items-center justify-center`}>
              <div className="text-center">
                <Spinner />
                <Subtitle2 className="mt-4">
                  {isSubmitting ? "Submitting form..." : "Updating..."}
                </Subtitle2>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <Subtitle2>Employee Background Verification Form</Subtitle2>
              {getStatusBadge()}
            </div>
            <Body1 className="text-gray-600">
              Please fill in your personal and employment details accurately
            </Body1>
          </div>

          {/* Token-specific notice */}
          {/* {isTokenBased && (
            <div className="mb-6">
              <MessageBar intent="info" className="mb-4">
                <MessageBarBody>
                  <MessageBarTitle>One-Time Submission</MessageBarTitle>
                  This form can only be submitted once. Please review all
                  information carefully before submitting.
                </MessageBarBody>
              </MessageBar>
            </div>
          )} */}

          <div className="space-y-6">
            {/* Personal Details Section */}
            <Card className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div className="flex items-center">
                  <Person24Regular
                    className={styles.iconColor}
                    style={{ marginRight: "10px" }}
                  />
                  <div>
                    <Subtitle2>Personal Details</Subtitle2>
                    <div>
                      <Caption1>Please fill the personal details</Caption1>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.formGrid}>
                <Field
                  label="First Name"
                  required
                  validationState={formErrors.firstName ? "error" : undefined}
                  validationMessage={formErrors.firstName}
                >
                  <Input
                    name="firstName"
                    placeholder="Enter First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    disabled
                  />
                </Field>

                <Field
                  label="Last Name"
                  required
                  validationState={formErrors.lastName ? "error" : undefined}
                  validationMessage={formErrors.lastName}
                >
                  <Input
                    name="lastName"
                    placeholder="Enter Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    disabled
                  />
                </Field>

                <Field
                  label="Father's Name"
                  required
                  validationState={formErrors.fatherName ? "error" : undefined}
                  validationMessage={formErrors.fatherName}
                >
                  <Input
                    name="fatherName"
                    placeholder="Enter Father's Name"
                    value={formData.fatherName}
                    onChange={handleInputChange}
                  />
                </Field>

                <Field
                  label="Gender"
                  required
                  validationState={formErrors.gender ? "error" : undefined}
                  validationMessage={formErrors.gender}
                >
                  <FluentProvider>
                    <Dropdown
                      style={{ width: "100%" }}
                      placeholder="Select Gender"
                      value={formData.gender}
                      onOptionSelect={(event, data) =>
                        handleDropdownChange(event, {
                          ...data,
                          name: "gender",
                        })
                      }
                    >
                      {genderOptions.map((option) => (
                        <Option key={option.value} value={option.value}>
                          {option.text}
                        </Option>
                      ))}
                    </Dropdown>
                  </FluentProvider>
                </Field>

                <Field
                  label="Marital Status"
                  required
                  validationState={
                    formErrors.maritalStatus ? "error" : undefined
                  }
                  validationMessage={formErrors.maritalStatus}
                >
                  <FluentProvider>
                    <Dropdown
                      style={{ width: "100%" }}
                      placeholder="Select Marital Status"
                      value={formData.maritalStatus}
                      onOptionSelect={(event, data) =>
                        handleDropdownChange(event, {
                          ...data,
                          name: "maritalStatus",
                        })
                      }
                    >
                      {maritalStatusOptions.map((option) => (
                        <Option key={option.value} value={option.value}>
                          {option.text}
                        </Option>
                      ))}
                    </Dropdown>
                  </FluentProvider>
                </Field>

                <Field
                  label="Date of Birth"
                  required
                  validationState={formErrors.dateOfBirth ? "error" : undefined}
                  validationMessage={formErrors.dateOfBirth}
                >
                  <FluentProvider>
                    <DatePicker
                      style={{ width: "100%" }}
                      maxDate={new Date()}
                      placeholder="Select Date of Birth"
                      value={formData.dateOfBirth}
                      onSelectDate={(date) =>
                        handleDateChange(date, "dateOfBirth")
                      }
                    />
                  </FluentProvider>
                </Field>

                <Field
                  label="Nationality"
                  required
                  validationState={formErrors.nationality ? "error" : undefined}
                  validationMessage={formErrors.nationality}
                >
                  <Input
                    name="nationality"
                    placeholder="Enter Nationality"
                    value={formData.nationality}
                    onChange={handleInputChange}
                  />
                </Field>

                <Field
                  label="Employee Code"
                  validationState={
                    formErrors.employeeCode ? "error" : undefined
                  }
                  validationMessage={formErrors.employeeCode}
                >
                  <Input
                    name="employeeCode"
                    placeholder="Enter Employee Code"
                    value={formData.employeeCode}
                    onChange={handleInputChange}
                  />
                </Field>

                <Field
                  label="Email Address"
                  required
                  validationState={
                    formErrors.gmailAddress ? "error" : undefined
                  }
                  validationMessage={formErrors.gmailAddress}
                >
                  <Input
                    type="email"
                    disabled
                    name="gmailAddress"
                    placeholder="Enter Personal Email Address"
                    value={formData.gmailAddress}
                    onChange={handleInputChange}
                  />
                </Field>
              </div>
            </Card>

            {/* Current Address Section */}
            <Card className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div className="flex items-center">
                  <Location24Regular
                    className={styles.iconColor}
                    style={{ marginRight: "10px" }}
                  />

                  <div>
                    <Subtitle2>Current Address</Subtitle2>
                    <div>
                      <Caption1>
                        Please fill the Current address details
                      </Caption1>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.addressSection}>
                <div className="space-y-4">
                  <Field
                    label="Criminal Check Current Address"
                    required
                    validationState={
                      formErrors.criminalCheckCurrentAddress
                        ? "error"
                        : undefined
                    }
                    validationMessage={formErrors.criminalCheckCurrentAddress}
                    className={styles.fullWidthField}
                  >
                    <Textarea
                      placeholder="Enter Current Address"
                      name="criminalCheckCurrentAddress"
                      value={formData.criminalCheckCurrentAddress}
                      onChange={handleInputChange}
                      resize="vertical"
                    />
                  </Field>

                  <div className={styles.formGrid}>
                    <Field
                      label="From Date"
                      required
                      validationState={
                        formErrors.currentFromDate ? "error" : undefined
                      }
                      validationMessage={formErrors.currentFromDate}
                    >
                      <FluentProvider>
                        <DatePicker
                          style={{ width: "100%" }}
                          placeholder="Select From Date"
                          value={formData.currentFromDate}
                          onSelectDate={(date) =>
                            handleDateChange(date, "currentFromDate")
                          }
                        />
                      </FluentProvider>
                    </Field>

                    <Field
                      label="To Date"
                      required
                      validationState={
                        formErrors.currentToDate ? "error" : undefined
                      }
                      validationMessage={formErrors.currentToDate}
                    >
                      <FluentProvider>
                        <DatePicker
                          style={{ width: "100%" }}
                          placeholder="Select To Date"
                          value={formData.currentToDate}
                          onSelectDate={(date) =>
                            handleDateChange(date, "currentToDate")
                          }
                        />
                      </FluentProvider>
                    </Field>

                    <Field
                      label="Telephone (Optional)"
                      validationState={
                        formErrors.currentTelephone ? "error" : undefined
                      }
                      validationMessage={formErrors.currentTelephone}
                    >
                      <Input
                        type="tel"
                        placeholder="Enter Telephone Number"
                        name="currentTelephone"
                        value={formData.currentTelephone}
                        onChange={handleInputChange}
                      />
                    </Field>

                    <Field
                      label="Mobile"
                      required
                      validationState={
                        formErrors.currentMobile ? "error" : undefined
                      }
                      validationMessage={formErrors.currentMobile}
                    >
                      <Input
                        name="currentMobile"
                        placeholder="Enter Mobile Number"
                        value={formData.currentMobile}
                        onChange={handleInputChange}
                        type="tel"
                      />
                    </Field>
                  </div>
                </div>
              </div>
            </Card>

            {/* Permanent Address Section */}
            <Card className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div className={styles.addressHeader}>
                  <div className="flex items-center">
                    <Location24Regular
                      className={styles.iconColor}
                      style={{ marginRight: "10px" }}
                    />
                    <div>
                      <Subtitle2>Permanent Address</Subtitle2>
                      <div>
                        <Caption1>
                          Please fill the Permanent address details
                        </Caption1>
                      </div>
                    </div>
                  </div>
                </div>
                <Checkbox
                  label="Same as current address"
                  name="permanentAddressSame"
                  checked={formData.permanentAddressSame}
                  onChange={(ev, data) => handleCheckboxChange(ev, data)}
                />
              </div>

              <div className={styles.addressSection}>
                <div className="space-y-4">
                  <Field
                    label="Criminal Check Permanent Address"
                    required
                    validationState={
                      formErrors.criminalCheckPermanentAddress
                        ? "error"
                        : undefined
                    }
                    validationMessage={formErrors.criminalCheckPermanentAddress}
                    className={styles.fullWidthField}
                  >
                    <Textarea
                      placeholder="Enter Permanent Address"
                      name="criminalCheckPermanentAddress"
                      value={formData.criminalCheckPermanentAddress}
                      onChange={handleInputChange}
                      disabled={formData.permanentAddressSame}
                      resize="vertical"
                    />
                  </Field>

                  <div className={styles.formGrid}>
                    <Field
                      label="From Date"
                      validationState={
                        formErrors.permanentFromDate ? "error" : undefined
                      }
                      validationMessage={formErrors.permanentFromDate}
                    >
                      <FluentProvider>
                        <DatePicker
                          style={{ width: "100%" }}
                          placeholder="Select From Date"
                          value={formData.permanentFromDate}
                          onSelectDate={(date) =>
                            handleDateChange(date, "permanentFromDate")
                          }
                          disabled={formData.permanentAddressSame}
                        />
                      </FluentProvider>
                    </Field>

                    <Field
                      label="To Date"
                      validationState={
                        formErrors.permanentToDate ? "error" : undefined
                      }
                      validationMessage={formErrors.permanentToDate}
                    >
                      <FluentProvider>
                        <DatePicker
                          style={{ width: "100%" }}
                          placeholder="Select To Date"
                          value={formData.permanentToDate}
                          onSelectDate={(date) =>
                            handleDateChange(date, "permanentToDate")
                          }
                          disabled={formData.permanentAddressSame}
                        />
                      </FluentProvider>
                    </Field>

                    <Field
                      label="Telephone (Optional)"
                      validationState={
                        formErrors.permanentTelephone ? "error" : undefined
                      }
                      validationMessage={formErrors.permanentTelephone}
                    >
                      <Input
                        type="tel"
                        placeholder="Enter Telephone Number"
                        name="permanentTelephone"
                        value={formData.permanentTelephone}
                        onChange={handleInputChange}
                        disabled={formData.permanentAddressSame}
                      />
                    </Field>

                    <Field
                      label="Mobile"
                      required
                      validationState={
                        formErrors.permanentMobile ? "error" : undefined
                      }
                      validationMessage={formErrors.permanentMobile}
                    >
                      <Input
                        type="tel"
                        placeholder="Enter Mobile Number"
                        name="permanentMobile"
                        value={formData.permanentMobile}
                        onChange={handleInputChange}
                        disabled={formData.permanentAddressSame}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            </Card>

            {/* Employment Details Section */}
            <Card className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div className="flex items-center">
                  <Building24Regular
                    className={styles.iconColor}
                    style={{ marginRight: "10px" }}
                  />
                  <div>
                    <Subtitle2>Employment Details</Subtitle2>
                    <div>
                      <Caption1>Please fill the employment details</Caption1>
                    </div>
                  </div>
                </div>
              </div>

              <Field
                label="Experience Level"
                required
                validationState={
                  formErrors.experienceLevel ? "error" : undefined
                }
                validationMessage={formErrors.experienceLevel}
                className="mb-2"
              >
                <FluentProvider>
                  <Dropdown
                    style={{ width: "100%" }}
                    placeholder="Select Experience Level"
                    value={formData.experienceLevel}
                    onOptionSelect={(event, data) =>
                      handleDropdownChange(event, {
                        ...data,
                        name: "experienceLevel",
                      })
                    }
                  >
                    {experienceOptions.map((option) => (
                      <Option key={option.value} value={option.value}>
                        {option.text}
                      </Option>
                    ))}
                  </Dropdown>
                </FluentProvider>
              </Field>

              {formErrors.employmentHistory && (
                <div className="mb-1 p-2 bg-red-50 border border-red-200 rounded-lg">
                  <Body1Strong className="text-red-700">
                    {formErrors.employmentHistory}
                  </Body1Strong>
                </div>
              )}

              {/* Employment History Section - Only show for Experienced */}
              {formData.experienceLevel === "Experienced" && !isReadOnly && (
                <div>
                  <div className="flex items-center justify-between w-full m-1">
                    <div></div>
                    <Button
                      icon={<AddCircle20Regular />}
                      appearance="primary"
                      onClick={() => {
                        setEditingExperience(null);
                        setIsEmploymentHistoryDialogOpen(true);
                      }}
                    >
                      Add Employment History
                    </Button>
                  </div>
                  {renderEmploymentHistory()}
                </div>
              )}
            </Card>

            {/* Documents Section */}
            <Card className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div className="flex items-center">
                  <Document24Regular
                    className={styles.iconColor}
                    style={{ marginRight: "10px" }}
                  />
                  <div>
                    <Subtitle2>Documents</Subtitle2>
                    <div>
                      <Caption1>Please attach documents</Caption1>
                    </div>
                  </div>
                </div>
              </div>

              {Object.keys(formErrors).some((key) =>
                key.startsWith("document_")
              ) && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <Body1Strong className="text-red-700">
                    Missing Required Documents:
                  </Body1Strong>
                  <ul className="mt-2 text-red-600">
                    {Object.entries(formErrors)
                      .filter(([key]) => key.startsWith("document_"))
                      .map(([key, message]) => (
                        <li key={key} className="ml-4">
                          • {message}
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              <DocumentManagement
                currentID={currentID}
                onFileUpload={handleFileUpload}
                onFileRemove={handleFileRemove}
                uploadedFiles={uploadedFiles}
                isReadOnly={false}
                documentCategories={documentCategories}
              />
            </Card>

            {/* reCAPTCHA Notice */}
            <div className="text-center text-xs text-gray-600 mt-4">
              This site is protected by reCAPTCHA and the Google{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#0078d4", textDecoration: "underline" }}
              >
                Privacy Policy
              </a>{" "}
              and{" "}
              <a
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#0078d4", textDecoration: "underline" }}
              >
                Terms of Service
              </a>{" "}
              apply.
            </div>

            {/* Action Buttons */}
            <div className={styles.buttonContainer}>
              <div className="flex flex-wrap justify-end gap-4">
                {!isTokenBased && (
                  <Button onClick={handleCancel}>Cancel</Button>
                )}
                {renderSubmitButton()}
              </div>
            </div>
          </div>

          {/* View Employment History Dialog */}
          <EmploymentHistoryDialog
            isOpen={isViewingExperienceOpen}
            onClose={() => {
              setIsViewingExperienceOpen(false);
              setViewingExperience(null);
            }}
            onAdd={() => {}} // Empty function since this is read-only
            experience={viewingExperience}
            isEditMode={false}
            readOnly={true}
          />

          {/* Add/Edit Employment History Dialog */}
          <EmploymentHistoryDialog
            isOpen={isEmploymentHistoryDialogOpen}
            onClose={() => {
              setIsEmploymentHistoryDialogOpen(false);
              setEditingExperience(null);
            }}
            onAdd={handleAddOrUpdateExperience}
            experience={editingExperience}
            isEditMode={!!editingExperience}
            readOnly={false}
          />

          <Toaster toasterId={toastId} />
        </div>
      )}
    </div>
  );
};

export default EmployeeBGVForm;
