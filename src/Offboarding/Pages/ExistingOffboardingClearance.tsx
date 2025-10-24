import React, { useState, useEffect, FC } from "react";
import {
  Button,
  Input,
  Combobox,
  ComboboxProps,
  useComboboxFilter,
  Field,
  Spinner,
  Text,
  useId,
  useToastController,
  Toaster,
  Toast,
  ToastTitle,
  Subtitle2,
  Body1,
  FluentProvider,
  Option,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Checkbox,
  Body1Strong,
  Persona,
} from "@fluentui/react-components";
import {
  CalendarLtr24Regular,
  PersonAdd24Regular,
  Mail24Regular,
  Phone24Regular,
  ArrowExportRtlRegular,
  Delete24Regular,
} from "@fluentui/react-icons";
import { useNavigate, useParams } from "react-router-dom";

// Import your API functions
import {
  searchUsersWithDetails,
  updateEmployeeExit,
  UserDetails,
  EmployeeExitUpdate,
  uploadMultipleFiles,
  getExitFiles,
  deleteFile,
  downloadFile,
  FileAttachment,
  getEmployeeExitByID,
  updateDepartmentApproval,
  sendHRKTValidatedNotification,
} from "../../Services/Offboarding";
import { FileUpload } from "../Component/FileUpload";
import { getCombinedDepartments } from "../../Services/Department";
import { getCombinedLocations } from "../../Services/Location";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { useAuth } from "../../Auth/AuthProvider";
import HorizontalCustomStepper from "../Component/HorizontalCustomStepper";

interface FormData {
  name: string;
  email: string;
  phone: string;
  designation: string;
  workLocation: string;
  groupName: string;
  managerUserID: string;
  joiningDate: string;
  resignationDate: string;
  relievingDate: string;
  noticePeriod: string;
  personalMailID: string;
  status: string;
  hrStatus: string;
  headStatus: string;
  iTStatus: string;
  adminStatus: string;
  financeStatus: string;
}

interface ValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
  designation?: string;
  workLocation?: string;
  groupName?: string;
  managerUserID?: string;
  joiningDate?: string;
  resignationDate?: string;
  relievingDate?: string;
  personalMailID?: string;
}

interface UserComboboxProps {
  label: string;
  placeholder: string;
  value: string;
  onUserSelect: (user: UserDetails | null) => void;
  required?: boolean;
  disabled?: boolean;
  validationState?: "error" | "warning" | "success" | "none";
  validationMessage?: string;
}

interface FilterComboboxProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  disabled?: boolean;
  validationState?: "error" | "warning" | "success" | "none";
  validationMessage?: string;
}

export interface EmployeeExit {
  ID: string;
  ExitSequence: string;
  ExitID: string;
  Name: string;
  Email: string;
  Phone: string;
  Designation: string;
  WorkLocation: string;
  GroupName: string;
  ManagerUserID: string;
  JoiningDate: string;
  ResignationDate: string;
  RelievingDate: string;
  NoticePeriod: number;
  PersonalMailID?: string;
  Status: string;
  IsCompleted: boolean;
  HeadStatus: string;
  HeadUserID?: string;
  HeadDate?: string | null;
  HeadRemainder?: string | null;
  HRStatus: string;
  HRUserID?: string | null;
  HRDate?: string | null;
  ITStatus: string;
  ITUserID?: string | null;
  ITDate?: string | null;
  ITRemainder?: string | null;
  AdminStatus: string;
  AdminUserID?: string | null;
  AdminDate?: string | null;
  AdminRemarks?: string | null;
  AdminDraftStatus?: string | null;
  AdminRemainder?: string | null;
  AddDeduction?: string | null;
  DeductionAmount?: number | null;
  FinanceStatus: string;
  FinanceUserID?: string | null;
  FinanceDate?: string | null;
  FinanceRemarks?: string | null;
  FinanceDraftStatus?: string | null;
  FinanceRemainder?: string | null;
  CreatedByUserID: string;
  ModifiedByUserID?: string;
  CreatedAt: string;
  ModifiedAt?: string;
  IsDeleted?: boolean;
  DeletedAt?: string | null;
  DeletedByUserID?: string | null;
  ROWVERSION?: {
    type: string;
    data: number[];
  };
  ManagerUserIDDetails?: UserDetailsmain;
  CreatedByUserIDDetails?: UserDetailsmain;
  HeadUserIDDetails?: UserDetailsmain;
  ITUserIDDetails?: UserDetailsmain;
  AdminUserIDDetails?: UserDetailsmain;
  HrUserIDDetails?: UserDetailsmain;
  FinanceUserIDDetails?: UserDetailsmain;
  ActivitiesCount?: number;
}

export interface UserDetailsmain {
  id: string;
  displayName: string;
  email: string;
}

const UserCombobox: FC<UserComboboxProps> = ({
  label,
  placeholder,
  value,
  onUserSelect,
  required = false,
  disabled = false,
  validationState = "none",
  validationMessage,
}) => {
  const [query, setQuery] = useState<string>(value);
  const [users, setUsers] = useState<UserDetails[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const searchUsers = async () => {
      if (query.length < 2 || disabled) {
        setUsers([]);
        return;
      }

      setLoading(true);
      try {
        const results = await searchUsersWithDetails(query);
        setUsers(results);
        setIsOpen(true);
      } catch (error) {
        console.error("Error searching users:", error);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const onOptionSelect: ComboboxProps["onOptionSelect"] = (e, data) => {
    const selectedUser = users.find((u) => u.id === data.optionValue);
    if (selectedUser) {
      setQuery(selectedUser.displayName);
      onUserSelect(selectedUser);
      setIsOpen(false);
    }
  };

  const handleInputChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = ev.target.value;
    setQuery(newValue);

    if (!newValue) {
      onUserSelect(null);
      setUsers([]);
    }
  };

  const renderContent = () => {
    console.log("loading");
    if (loading) {
      return (
        <Option text="Searching..." disabled>
          <div className="flex items-center gap-2">
            <Spinner size="tiny" />
            Searching...
          </div>
        </Option>
      );
    }
    console.log("Field is disabled");
    if (disabled) {
      return (
        <Option text="Field is disabled" disabled>
          Field is disabled
        </Option>
      );
    }
    console.log("Type at least 2");
    if (query.length < 2) {
      return (
        <Option text="Type at least 2 characters to search" disabled>
          Type at least 2 characters to search
        </Option>
      );
    }

    if (users.length === 0 && query.length >= 2) {
      console.log(users);
      return (
        <Option text="No users found matching" disabled>
          No users found matching
        </Option>
      );
    }
    console.log("found");
    return users.map((user) => (
      <Option key={user.id} value={user.id} text={user.displayName}>
        <Persona
          avatar={{ color: "colorful", "aria-hidden": true }}
          name={user.displayName}
          secondaryText={user.email}
        />
      </Option>
    ));
  };

  return (
    <Field
      orientation="horizontal"
      label={label}
      required={required}
      className="flex-1 w-full"
      validationState={validationState}
      validationMessage={validationMessage}
    >
      <Combobox
        className="w-full min-w-[100px]"
        onOptionSelect={onOptionSelect}
        placeholder={placeholder}
        onChange={handleInputChange}
        value={query}
        disabled={disabled}
        open={
          isOpen &&
          (users.length > 0 ||
            loading ||
            query.length < 2 ||
            (users.length === 0 && query.length >= 2))
        }
        onOpenChange={(e, data) => setIsOpen(data.open)}
      >
        {renderContent()}
      </Combobox>
    </Field>
  );
};

const FilterCombobox: FC<FilterComboboxProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  validationState = "none",
  validationMessage,
}) => {
  const [query, setQuery] = useState<string>(value || "");

  const comboOptions = options.map((opt) => ({
    children: opt,
    value: opt,
  }));

  const children = useComboboxFilter(query, comboOptions, {
    noOptionsMessage: "No options found",
  });

  const onOptionSelect: ComboboxProps["onOptionSelect"] = (e, data) => {
    const selectedValue = data.optionText ?? "";
    setQuery(selectedValue);
    onChange(selectedValue);
  };

  const handleInputChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = ev.target.value;
    setQuery(newValue);

    if (!newValue) {
      onChange("");
    }
  };

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  return (
    <Field
      orientation="horizontal"
      label={label}
      required={required}
      className="flex-1 w-full"
      validationState={validationState}
      validationMessage={validationMessage}
    >
      <Combobox
        className="w-full min-w-[100px]"
        onOptionSelect={onOptionSelect}
        placeholder={placeholder}
        onChange={handleInputChange}
        value={query}
        disabled={disabled}
      >
        {children}
      </Combobox>
    </Field>
  );
};

const ExistingOffboardingClearance: FC = () => {
  const { Id }: any = useParams();
  const navigate = useNavigate();
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    designation: "",
    workLocation: "",
    groupName: "",
    managerUserID: "",
    joiningDate: "",
    resignationDate: "",
    relievingDate: "",
    noticePeriod: "",
    personalMailID: "",
    status: "Pending",
    hrStatus: "Pending",
    headStatus: "Pending",
    iTStatus: "Pending",
    adminStatus: "Pending",
    financeStatus: "Pending",
  });

  const [managerDetails, setManagerDetails] = useState<UserDetails | null>(
    null
  );
  const [departments, setDepartments] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState<boolean>(
    true
  );
  const [Exits, setExits] = useState<EmployeeExit>();
  const [isLoadingLocations, setIsLoadingLocations] = useState<boolean>(true);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  let { currentUser, accessToken, refreshToken }: any = useAuth();
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isUploadingFiles, setIsUploadingFiles] = useState<boolean>(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isKTDialogOpen, setIsKTDialogOpen] = useState(false);

  // Load existing data
  useEffect(() => {
    const loadExistingData = async () => {
      if (!Id) return;

      setIsLoadingData(true);
      try {
        const response = await getEmployeeExitByID(Id);
        const exitData = response.data || response; // Handle both response formats

        console.log("Loaded exit data:", exitData); // Debug log
        setExits(exitData);
        setFormData({
          name: exitData.Name || "",
          email: exitData.Email || "",
          phone: exitData.Phone || "",
          designation: exitData.Designation || "",
          workLocation: exitData.WorkLocation || "",
          groupName: exitData.GroupName || "",
          managerUserID: exitData.ManagerUserID || "",
          joiningDate: exitData.JoiningDate
            ? exitData.JoiningDate.split("T")[0]
            : "",
          resignationDate: exitData.ResignationDate
            ? exitData.ResignationDate.split("T")[0]
            : "",
          relievingDate: exitData.RelievingDate
            ? exitData.RelievingDate.split("T")[0]
            : "",
          noticePeriod: exitData.NoticePeriod?.toString() || "",
          personalMailID: exitData.PersonalMailID || "",
          status: exitData.Status || "Pending",
          hrStatus: exitData.HRStatus || "Pending",
          headStatus: exitData.HeadStatus || "Pending",
          iTStatus: exitData.ITStatus || "Pending",
          adminStatus: exitData.AdminStatus || "Pending",
          financeStatus: exitData.FinanceStatus || "Pending",
        });

        // Load manager details if available
        if (exitData.ManagerUserIDDetails) {
          setManagerDetails({
            id: exitData.ManagerUserIDDetails.id,
            displayName: exitData.ManagerUserIDDetails.displayName || "",
            email: exitData.ManagerUserIDDetails.email || "",
          });
        } else if (exitData.ManagerUserID) {
          // Fallback: set manager ID only
          setManagerDetails({
            id: exitData.ManagerUserID,
            displayName: "",
            email: "",
          });
        }

        dispatchToast(
          <Toast>
            <ToastTitle>Exit record loaded successfully</ToastTitle>
          </Toast>,
          { intent: "success" }
        );
      } catch (error) {
        console.error("Error loading exit data:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load exit record</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoadingData(false);
      }
    };

    loadExistingData();
  }, [Id]);

  // Load departments and locations on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [depts, locs] = await Promise.all([
          getCombinedDepartments(),
          getCombinedLocations(),
        ]);
        setDepartments(depts.map((d: any) => d.Name));
        setLocations(locs.map((l: any) => l.Name));
      } catch (error) {
        console.error("Error loading data:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load departments and locations</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoadingDepartments(false);
        setIsLoadingLocations(false);
      }
    };
    loadData();
  }, []);

  // Load existing files when Id is set
  useEffect(() => {
    const loadExistingFiles = async () => {
      if (Id) {
        try {
          setIsUploadingFiles(true);
          const files = await getExitFiles(Id);
          setAttachments(files);
        } catch (error) {
          console.error("Error loading existing files:", error);
        } finally {
          setIsUploadingFiles(false);
        }
      }
    };
    loadExistingFiles();
  }, [Id]);

  const handleUserSelect = (user: UserDetails | null) => {
    if (!user) {
      setFormData({
        ...formData,
        name: "",
        email: "",
        phone: "",
        designation: "",
        workLocation: "",
        groupName: "",
        managerUserID: "",
        joiningDate: "",
      });
      setManagerDetails(null);
      return;
    }

    setFormData({
      ...formData,
      name: user.displayName,
      email: user.email,
      phone: user.phone || "",
      designation: user.designation || "",
      workLocation: user.location || "",
      groupName: user.department || "",
      managerUserID: user.managerUserID || "",
      joiningDate: user.joiningDate ? user.joiningDate.split("T")[0] : "",
    });
    setManagerDetails(user.managerDetails || null);

    if (isSubmitted) {
      const newErrors = { ...errors };
      if (user.displayName) delete newErrors.name;
      if (user.email) delete newErrors.email;
      if (user.designation) delete newErrors.designation;
      if (user.location) delete newErrors.workLocation;
      if (user.department) delete newErrors.groupName;
      if (user.managerUserID) delete newErrors.managerUserID;
      if (user.joiningDate) delete newErrors.joiningDate;
      setErrors(newErrors);
    }

    dispatchToast(
      <Toast>
        <ToastTitle>Employee details loaded successfully</ToastTitle>
      </Toast>,
      { intent: "success" }
    );
  };

  const handleManagerSelect = (manager: UserDetails | null) => {
    if (!manager) {
      setFormData({
        ...formData,
        managerUserID: "",
      });
      setManagerDetails(null);
      return;
    }

    setFormData({
      ...formData,
      managerUserID: manager.id,
    });
    setManagerDetails(manager);

    if (isSubmitted && errors.managerUserID) {
      setErrors({
        ...errors,
        managerUserID: undefined,
      });
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData({
      ...formData,
      [field]: value,
    });

    if (isSubmitted) {
      setErrors({
        ...errors,
        [field]: undefined,
      });
    }
  };

  useEffect(() => {
    if (formData.resignationDate && formData.relievingDate) {
      const resign = new Date(formData.resignationDate);
      const relieve = new Date(formData.relievingDate);
      const diffTime = Math.abs(relieve.getTime() - resign.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setFormData((prev) => ({ ...prev, noticePeriod: diffDays.toString() }));
    }
  }, [formData.resignationDate, formData.relievingDate]);

  const handleFileDelete = async (blobPath: string) => {
    if (!Id) return;

    try {
      await deleteFile(Id, blobPath);

      // Refresh file list
      const updatedFiles = await getExitFiles(Id);
      setAttachments(updatedFiles);

      dispatchToast(
        <Toast>
          <ToastTitle>File deleted successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    } catch (error) {
      console.error("Error deleting file:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to delete file</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    }
  };

  const handleFileDownload = async (blobPath: string, filename: string) => {
    try {
      const blob = await downloadFile(blobPath);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatchToast(
        <Toast>
          <ToastTitle>File downloaded successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    } catch (error) {
      console.error("Error downloading file:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to download file</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Employee name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Employee email is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    if (!formData.designation.trim()) {
      newErrors.designation = "Designation is required";
    }

    if (!formData.workLocation.trim()) {
      newErrors.workLocation = "Work location is required";
    }

    if (!formData.groupName.trim()) {
      newErrors.groupName = "Department is required";
    }

    if (!formData.managerUserID.trim()) {
      newErrors.managerUserID = "Reporting manager is required";
    }

    if (!formData.joiningDate) {
      newErrors.joiningDate = "Date of joining is required";
    }

    if (!formData.resignationDate) {
      newErrors.resignationDate = "Resignation date is required";
    }

    if (!formData.relievingDate) {
      newErrors.relievingDate = "Relieving date is required";
    } else if (formData.resignationDate && formData.relievingDate) {
      const resign = new Date(formData.resignationDate);
      const relieve = new Date(formData.relievingDate);
      if (relieve < resign) {
        newErrors.relievingDate =
          "Relieving date must be after resignation date";
      }
    }

    if (formData.personalMailID) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.personalMailID)) {
        newErrors.personalMailID =
          "Please enter a valid personal email address";
      }
    }

    setErrors(newErrors);
    setIsSubmitted(true);

    if (Object.keys(newErrors).length > 0) {
      dispatchToast(
        <Toast>
          <ToastTitle>Please fill in all required fields correctly</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      return false;
    }

    return true;
  };

  const handleFileSelect = (files: File[]) => {
    setPendingFiles((prev) => [...prev, ...files]);

    dispatchToast(
      <Toast>
        <ToastTitle>{files.length} file(s) selected for upload</ToastTitle>
      </Toast>,
      { intent: "success" }
    );
  };

  const handleRemovePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (!Id) {
      dispatchToast(
        <Toast>
          <ToastTitle>Exit ID not found</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Update exit record
      const payload: EmployeeExitUpdate = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        designation: formData.designation || undefined,
        workLocation: formData.workLocation || undefined,
        groupName: formData.groupName || undefined,
        managerUserID: formData.managerUserID || undefined,
        joiningDate: formData.joiningDate || undefined,
        resignationDate: formData.resignationDate || undefined,
        relievingDate: formData.relievingDate || undefined,
        noticePeriod: formData.noticePeriod
          ? parseInt(formData.noticePeriod)
          : undefined,
        personalMailID: formData.personalMailID || undefined,
        modifiedByUserID: currentUser.userID,
      };

      const response = await updateEmployeeExit(Id, payload);

      dispatchToast(
        <Toast>
          <ToastTitle>Employee exit record updated successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );

      // Step 2: Upload files if any
      if (pendingFiles.length > 0) {
        dispatchToast(
          <Toast>
            <ToastTitle>Uploading {pendingFiles.length} file(s)...</ToastTitle>
          </Toast>,
          { intent: "info" }
        );

        try {
          const uploadResult = await uploadMultipleFiles(
            Id,
            pendingFiles,
            currentUser.userID
          );

          if (uploadResult.success) {
            dispatchToast(
              <Toast>
                <ToastTitle>All files uploaded successfully!</ToastTitle>
              </Toast>,
              { intent: "success" }
            );

            // Refresh file list
            const updatedFiles = await getExitFiles(Id);
            setAttachments(updatedFiles);
            setPendingFiles([]);
          }
        } catch (uploadError) {
          console.error("Error uploading files:", uploadError);
          dispatchToast(
            <Toast>
              <ToastTitle>
                Exit record updated but some files failed to upload
              </ToastTitle>
            </Toast>,
            { intent: "warning" }
          );
        }
      }

      dispatchToast(
        <Toast>
          <ToastTitle>Update completed successfully!</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    } catch (error) {
      console.error("Error updating employee exit:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to update employee exit record</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    // Reload the original data
    if (Id) {
      window.location.reload();
    }
  };

  const handleDelete = async () => {
    setIsDeleteDialogOpen(false);
    // Implement delete logic here if needed
    dispatchToast(
      <Toast>
        <ToastTitle>Delete functionality not yet implemented</ToastTitle>
      </Toast>,
      { intent: "info" }
    );
  };

  const handleHRKTConfirm = async () => {
    if (attachments.length === 0 && pendingFiles.length === 0) {
      dispatchToast(
        <Toast>
          <ToastTitle>Please attach KT documents before confirming</ToastTitle>
        </Toast>,
        { intent: "warning" }
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload pending files first if any
      if (pendingFiles.length > 0 && Id) {
        await uploadMultipleFiles(Id, pendingFiles, currentUser.userID);
        setPendingFiles([]);
        const updatedFiles = await getExitFiles(Id);
        setAttachments(updatedFiles);
      }

      // Update HR status with approval
      await updateDepartmentApproval(Id, "HR", {
        approverUserID: currentUser.userID,
        remarks: "Knowledge Transfer documents verified and approved",
      });

      await refreshToken().then(async (result: any) => {
        await sendHRKTValidatedNotification(Exits, currentUser, accessToken);
      });

      dispatchToast(
        <Toast>
          <ToastTitle>HR clearance confirmed successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );

      setIsKTDialogOpen(false);

      // Reload the form data to reflect the updated  status
      const response = await getEmployeeExitByID(Id);
      const exitData = response.data || response;
      setExits(exitData);
      setFormData({
        name: exitData.Name || "",
        email: exitData.Email || "",
        phone: exitData.Phone || "",
        designation: exitData.Designation || "",
        workLocation: exitData.WorkLocation || "",
        groupName: exitData.GroupName || "",
        managerUserID: exitData.ManagerUserID || "",
        joiningDate: exitData.JoiningDate
          ? exitData.JoiningDate.split("T")[0]
          : "",
        resignationDate: exitData.ResignationDate
          ? exitData.ResignationDate.split("T")[0]
          : "",
        relievingDate: exitData.RelievingDate
          ? exitData.RelievingDate.split("T")[0]
          : "",
        noticePeriod: exitData.NoticePeriod?.toString() || "",
        personalMailID: exitData.PersonalMailID || "",
        status: exitData.Status || "Pending",
        hrStatus: exitData.HRStatus || "Pending",
        headStatus: exitData.HeadStatus || "Pending",
        iTStatus: exitData.ITStatus || "Pending",
        adminStatus: exitData.AdminStatus || "Pending",
        financeStatus: exitData.FinanceStatus || "Pending",
      });
    } catch (error) {
      console.error("Error confirming HR status:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to confirm HR clearance</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getValidationState = (
    field: keyof ValidationErrors
  ): "error" | "none" => {
    return errors[field] ? "error" : "none";
  };

  const isEditingDisabled =
    formData.status === "Completed" || formData.status === "Locked";
  const isHRSectionDisabled =
    formData.adminStatus !== "Completed" || formData.hrStatus === "Completed";

  // Combine attachments and pending files for display
  const allFiles: FileAttachment[] = [
    ...attachments,
    ...pendingFiles.map((file, index) => ({
      id: `pending-${index}`,
      filename: file.name,
      size: file.size,
      mimeType: file.type,
      uploadedAt: new Date().toISOString(),
      blobPath: `pending-${index}`,
      url: "",
    })),
  ];

  if (isLoadingData) {
    return (
      <FluentProvider className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Spinner />
          <Text weight="semibold">Loading exit record...</Text>
        </div>
      </FluentProvider>
    );
  }

  return (
    <FluentProvider className="flex flex-col gap-5">
      {isSubmitting && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex justify-center items-center z-[1]">
          <div className="flex flex-col items-center gap-4">
            <Spinner />
            <Text weight="semibold">
              {pendingFiles.length > 0
                ? "Updating exit record and uploading files..."
                : "Updating form..."}
            </Text>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-2">
        <Subtitle2>Update Employee Exit Clearance Form</Subtitle2>
        <br />
        <Body1 className="text-gray-600">
          Update employee exit details for the offboarding process
        </Body1>
      </div>
      <div>
        <HorizontalCustomStepper data={Exits} />
      </div>
      <div className="flex flex-col gap-5">
        {/* Employee Basic Information */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <UserCombobox
              label="Employee"
              placeholder="Type name or email to search"
              value={formData.name}
              onUserSelect={handleUserSelect}
              required
              disabled={loading || isEditingDisabled}
              validationState={getValidationState("name")}
              validationMessage={errors.name}
            />

            {/* <Field
              orientation="horizontal"
              label="Employee Email"
              required
              className="flex-1 w-full"
              validationState={getValidationState("email")}
              validationMessage={errors.email}
            >
              <Input
                className="w-full min-w-[100px]"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="employee@company.com"
                contentBefore={<Mail24Regular />}
                disabled={loading || isEditingDisabled}
              />
            </Field> */}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <Field
              orientation="horizontal"
              label="Phone Number"
              required
              className="flex-1 w-full"
              validationState={getValidationState("phone")}
              validationMessage={errors.phone}
            >
              <Input
                className="w-full min-w-[100px]"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+1234567890"
                contentBefore={<Phone24Regular />}
                disabled={loading || isEditingDisabled}
              />
            </Field>

            <Field
              orientation="horizontal"
              label="Designation"
              required
              className="flex-1 w-full"
              validationState={getValidationState("designation")}
              validationMessage={errors.designation}
            >
              <Input
                className="w-full min-w-[100px]"
                value={formData.designation}
                onChange={(e) =>
                  handleInputChange("designation", e.target.value)
                }
                placeholder="Enter designation"
                disabled={loading || isEditingDisabled}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <FilterCombobox
              label="Department"
              options={departments}
              value={formData.groupName}
              onChange={(value) => handleInputChange("groupName", value)}
              placeholder={
                isLoadingDepartments ? "Loading..." : "Select department"
              }
              required
              disabled={loading || isLoadingDepartments || isEditingDisabled}
              validationState={getValidationState("groupName")}
              validationMessage={errors.groupName}
            />

            <FilterCombobox
              label="Work Location"
              options={locations}
              value={formData.workLocation}
              onChange={(value) => handleInputChange("workLocation", value)}
              placeholder={
                isLoadingLocations ? "Loading..." : "Select location"
              }
              required
              disabled={loading || isLoadingLocations || isEditingDisabled}
              validationState={getValidationState("workLocation")}
              validationMessage={errors.workLocation}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <div>
              <UserCombobox
                label="Reporting Manager"
                placeholder="Search and select manager"
                value={managerDetails?.displayName || ""}
                onUserSelect={handleManagerSelect}
                required
                disabled={loading || isEditingDisabled}
                validationState={getValidationState("managerUserID")}
                validationMessage={errors.managerUserID}
              />
            </div>

            <Field
              orientation="horizontal"
              label="Personal Email ID"
              className="flex-1 w-full"
              validationState={getValidationState("personalMailID")}
              validationMessage={errors.personalMailID}
            >
              <Input
                className="w-full min-w-[100px]"
                type="email"
                value={formData.personalMailID}
                onChange={(e) =>
                  handleInputChange("personalMailID", e.target.value)
                }
                placeholder="personal@email.com"
                contentBefore={<Mail24Regular />}
                disabled={loading || isEditingDisabled}
              />
            </Field>
          </div>
        </div>

        {/* Exit Details Section */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field
              orientation="horizontal"
              label="Date of Joining"
              required
              className="flex-1 w-full"
              validationState={getValidationState("joiningDate")}
              validationMessage={errors.joiningDate}
            >
              <DatePicker
                className="w-full min-w-[100px]"
                placeholder="Select joining date"
                value={
                  formData.joiningDate ? new Date(formData.joiningDate) : null
                }
                onSelectDate={(date: any) => {
                  const dateStr = date ? date.toISOString().split("T")[0] : "";
                  handleInputChange("joiningDate", dateStr);
                }}
                disabled={loading || isEditingDisabled}
              />
            </Field>

            <Field
              orientation="horizontal"
              label="Resignation Date"
              required
              className="flex-1 w-full"
              validationState={getValidationState("resignationDate")}
              validationMessage={errors.resignationDate}
            >
              <DatePicker
                className="w-full min-w-[100px]"
                placeholder="Select resignation date"
                value={
                  formData.resignationDate
                    ? new Date(formData.resignationDate)
                    : null
                }
                onSelectDate={(date: any) => {
                  const dateStr = date ? date.toISOString().split("T")[0] : "";
                  handleInputChange("resignationDate", dateStr);
                }}
                disabled={loading || isEditingDisabled}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <Field
              orientation="horizontal"
              label="Relieving Date"
              required
              className="flex-1 w-full"
              validationState={getValidationState("relievingDate")}
              validationMessage={errors.relievingDate}
            >
              <DatePicker
                className="w-full min-w-[100px]"
                placeholder="Select relieving date"
                value={
                  formData.relievingDate
                    ? new Date(formData.relievingDate)
                    : null
                }
                onSelectDate={(date: any) => {
                  const dateStr = date ? date.toISOString().split("T")[0] : "";
                  handleInputChange("relievingDate", dateStr);
                }}
                minDate={
                  formData.resignationDate
                    ? new Date(formData.resignationDate)
                    : undefined
                }
                disabled={loading || isEditingDisabled}
              />
            </Field>

            <Field
              orientation="horizontal"
              label="Notice Period (Days)"
              className="flex-1 w-full"
              validationState="none"
              validationMessage="Automatically calculated from resignation and relieving dates"
            >
              <Input
                className="w-full min-w-[100px]"
                type="number"
                value={formData.noticePeriod}
                placeholder="Calculated automatically"
                disabled
              />
            </Field>
          </div>
        </div>

        {/* File Upload Section */}
        <div id="file-upload-section">
          <Field
            label="Knowledge Transfer Documents"
            required
            validationMessage={
              isHRSectionDisabled
                ? "Complete Admin clearance to enable file uploads"
                : undefined
            }
            validationState={isHRSectionDisabled ? "warning" : "none"}
          >
            <FileUpload
              onFilesSelected={handleFileSelect}
              attachments={allFiles}
              onDelete={(blobPath) => {
                if (blobPath.startsWith("pending-")) {
                  const index = parseInt(blobPath.replace("pending-", ""));
                  handleRemovePendingFile(index);
                } else {
                  handleFileDelete(blobPath);
                }
              }}
              onDownload={(blobPath, filename) => {
                if (blobPath.startsWith("pending-")) {
                  dispatchToast(
                    <Toast>
                      <ToastTitle>Files not uploaded yet</ToastTitle>
                    </Toast>,
                    { intent: "info" }
                  );
                } else {
                  handleFileDownload(blobPath, filename);
                }
              }}
              disabled={isSubmitting || isHRSectionDisabled}
              maxFiles={10}
              maxFileSize={10 * 1024 * 1024}
              acceptedFileTypes={[
                ".pdf",
                ".doc",
                ".docx",
                ".xls",
                ".xlsx",
                ".png",
                ".jpg",
                ".jpeg",
              ]}
            />
          </Field>

          {pendingFiles.length > 0 && (
            <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <Text className="text-blue-800">
                ℹ️ {pendingFiles.length} file(s) pending upload. Click "Update
                Exit Form" to save changes and upload files.
              </Text>
            </div>
          )}
        </div>

        {/* HR Knowledge Transfer Confirmation */}
        <>
          {formData.adminStatus == "Completed" && (
            <FluentProvider>
              <Checkbox
                label={
                  <Body1Strong>
                    I hereby confirm that I have validated the knowledge
                    documents and proceed with the approval for Finance.
                  </Body1Strong>
                }
                onChange={() => setIsKTDialogOpen(true)}
                checked={formData.hrStatus === "Completed"}
                labelPosition="before"
                disabled={isHRSectionDisabled}
              />
            </FluentProvider>
          )}
        </>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2.5 mt-5">
          <Button
            appearance="subtle"
            onClick={() => navigate(-1)}
            disabled={loading || isUploadingFiles || isSubmitting}
            icon={<ArrowExportRtlRegular />}
            type="button"
          >
            Back
          </Button>
          <Button
            onClick={handleReset}
            disabled={
              loading || isUploadingFiles || isSubmitting || isEditingDisabled
            }
            type="button"
          >
            Reset
          </Button>
          <Button
            appearance="secondary"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={
              loading || isUploadingFiles || isSubmitting || isEditingDisabled
            }
            icon={<Delete24Regular />}
            type="button"
          >
            Delete
          </Button>
          <Button
            appearance="primary"
            type="submit"
            onClick={(e) => handleSubmit()}
            disabled={
              loading || isUploadingFiles || isSubmitting || isEditingDisabled
            }
          >
            {isSubmitting ? "Updating..." : "Update Exit Form"}
          </Button>
        </div>
      </div>

      <Toaster toasterId={toasterId} />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(event, data) => setIsDeleteDialogOpen(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              Are you sure you want to delete this clearance request? This
              action cannot be undone.
            </DialogContent>
            <DialogActions>
              <DialogTrigger disableButtonEnhancement>
                <Button appearance="secondary">Cancel</Button>
              </DialogTrigger>
              <Button appearance="primary" onClick={handleDelete}>
                Delete
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      {/* HR KT Confirmation Dialog */}
      <Dialog
        open={isKTDialogOpen}
        onOpenChange={(event, data) => setIsKTDialogOpen(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Confirm KT Documents</DialogTitle>
            <DialogContent>
              Are you sure you want to submit this clearance request? This
              action cannot be undone. Please ensure all knowledge transfer
              documents have been uploaded.
            </DialogContent>
            <DialogActions>
              <DialogTrigger disableButtonEnhancement>
                <Button appearance="secondary">Cancel</Button>
              </DialogTrigger>
              <Button appearance="primary" onClick={handleHRKTConfirm}>
                Confirm
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </FluentProvider>
  );
};

export default ExistingOffboardingClearance;
