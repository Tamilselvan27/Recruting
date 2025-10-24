import * as React from "react";
import {
  Input,
  Dropdown,
  Slider,
  Rating,
  Button,
  Field,
  FluentProvider,
  Option,
  Tooltip,
  useId,
  useToastController,
  Toaster,
  Toast,
  ToastTitle,
  Spinner,
  Skeleton,
  SkeletonItem,
  Radio,
  RadioGroup,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Text,
  Combobox,
  ComboboxProps,
  useComboboxFilter,
  Persona,
  SpinButton,
} from "@fluentui/react-components";
import {
  Delete24Regular,
  Add24Regular,
  Alert24Regular,
  ArrowExportRtlRegular,
  DeleteRegular,
} from "@fluentui/react-icons";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import AdvancedEditor from "../Components/AdvancedEditor";
import axios from "axios";
import AIGenerateDialog from "../Components/AIGenerateDialog";
import {
  createSuggestions,
  getAllJobPostings,
} from "../../Services/JobPosting";
import {
  getJDRequestById,
  updateJDRequest,
  deleteJDRequest,
  sendSuggestEditJDNotification,
} from "../../Services/JDRequests";
import { useAuth } from "../../Auth/AuthProvider";
import { Person } from "../Components/PeoplePicker";
import {
  searchUsersWithDetails,
  UserDetails,
} from "../../Services/Offboarding";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getActiveJobPrompt } from "../../Services/JobPrompt";
import { getCombinedLocations } from "../../Services/Location";
import { getCombinedDepartments } from "../../Services/Department";

// Define interface for job posting data
interface JobPosting {
  id: string;
  title: string;
  description: string;
  status: string;
  skills: string[];
  additionalResponsibilities: string[];
}

// Define interface for form data
interface FormData {
  jobId: string;
  jobRole: string;
  jobNature: string;
  department: string;
  targetDate: Date | null | undefined;
  numPositions: number;
  workExperience: number;
  MinSalaryRange?: number;
  MaxSalaryRange?: number;
  jobLocation: string;
  status: string;
  skills: Array<{ name: string; rating: number }>;
  jobDescription: string;
  reportingManager: Person | null;
  createdByUserID?: string;
  isActive: boolean;
  isPublished: boolean;
  inActiveReason: string;
}

// Define interface for form errors
interface FormErrors {
  jobRole: string;
  jobNature: string;
  department: string;
  targetDate: string;
  numPositions: string;
  workExperience: string;
  // salaryRange: string;
  MinSalaryRange: string;
  MaxSalaryRange: string;
  jobLocation: string;
  skills: string;
  jobDescription: string;
  reportingManager: string;
}

// Define interface for API response
interface GeneratedDescription {
  content: string;
}

// Define interface for dropdown data
interface DropdownItem {
  title: string;
}

interface DropdownItemLocation {
  Name: string;
}

interface DropdownItemDepartment {
  Name: string;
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

const FilterCombobox: React.FC<FilterComboboxProps> = ({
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

  React.useEffect(() => {
    setQuery(value || "");
  }, [value]);

  return (
    <Field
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

const UserCombobox: React.FC<UserComboboxProps> = ({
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

  React.useEffect(() => {
    setQuery(value);
  }, [value]);

  React.useEffect(() => {
    const searchUsers = async () => {
      if (query.length < 2 || disabled) {
        setUsers([]);
        setIsOpen(false);
        return;
      }

      setLoading(true);
      setIsOpen(true);
      try {
        const results = await searchUsersWithDetails(query);
        setUsers(results);
        setIsOpen(true);
      } catch (error) {
        console.error("Error searching users:", error);
        setUsers([]);
        setIsOpen(true);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounce);
  }, [query, disabled]);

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

    if (disabled) {
      return (
        <Option text="Field is disabled" disabled>
          Field is disabled
        </Option>
      );
    }

    if (query.length < 2) {
      return (
        <Option text="Type at least 2 characters to search" disabled>
          Type at least 2 characters to search
        </Option>
      );
    }

    if (users.length === 0 && query.length >= 2) {
      return (
        <Option text={`No users found matching "${query}"`} disabled>
          No users found matching "{query}"
        </Option>
      );
    }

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
        open={isOpen}
        onOpenChange={(e, data) => setIsOpen(data.open)}
      >
        {renderContent()}
      </Combobox>
    </Field>
  );
};

export default function EditJDForm() {
  // Generate unique IDs for form fields

  const jobNatureId = useId("job-nature");
  const targetDateId = useId("target-date");
  const positionsId = useId("positions");
  const experienceId = useId("experience");
  const minsalaryId = useId("minsalary");
  const maxsalaryId = useId("maxsalary");
  const [tempGeneratedContent, setTempGeneratedContent] = React.useState("");
  const [initialDataLoaded, setInitialDataLoaded] = React.useState(false);
  const [pageLoading, setPageLoading] = React.useState(false);

  // Initialize form data with reportingManager included
  const [formData, setFormData] = React.useState<FormData>({
    jobRole: "",
    jobNature: "",
    jobId: "",
    department: "",
    targetDate: null,
    numPositions: 1,
    workExperience: 0,
    MinSalaryRange: 10,
    MaxSalaryRange: 20,
    jobLocation: "",
    skills: [],
    status: "Active",
    jobDescription: "",
    reportingManager: null,
    createdByUserID: "",
    isActive: true,
    isPublished: false,
    inActiveReason: "",
  });
  // Initialize form errors
  const [errors, setErrors] = React.useState<FormErrors>({
    jobRole: "",
    jobNature: "",
    department: "",
    targetDate: "",
    numPositions: "",
    workExperience: "",
    // salaryRange: "",
    MinSalaryRange: "",
    MaxSalaryRange: "",
    jobLocation: "",
    skills: "",
    jobDescription: "",
    reportingManager: "",
  });

  const { Id } = useParams();
  const navigate = useNavigate();
  const { currentUser, accessToken, refreshToken }: any = useAuth();

  // Initialize form submission state
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isAIDialogOpen, setIsAIDialogOpen] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [currentTone, setCurrentTone] = useState("");
  // Status management states
  const [jobStatus, setJobStatus] = React.useState("Active");
  const [statusReason, setStatusReason] = React.useState("");

  // New skill state
  const [newSkill, setNewSkill] = React.useState("");
  const [newRating, setNewRating] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  // Job postings state
  const [jobPostings, setJobPostings] = React.useState<JobPosting[]>([]);
  const [isLoadingJobPostings, setIsLoadingJobPostings] = React.useState(true);
  const [isActive, setIsActive] = React.useState(true);
  const [isPublished, setIsPublished] = React.useState(false);
  const [inActiveReason, setInActiveReason] = React.useState("");
  // Dynamic data states
  const [locationOptions, setLocationOptions] = React.useState<
    DropdownItemLocation[]
  >([]);
  const [departmentOptions, setDepartmentOptions] = React.useState<
    DropdownItemDepartment[]
  >([]);
  const [isLoadingLocations, setIsLoadingLocations] = React.useState(true);
  const [isLoadingDepartments, setIsLoadingDepartments] = React.useState(true);

  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);

  // Generated content state
  const [
    generatedContent,
    setGeneratedContent,
  ] = React.useState<GeneratedDescription | null>(null);

  // Permission checking functions
  const canEditOrDelete = () => {
    // return (
    //   formData?.createdByUserID?.toLowerCase() ===
    //   currentUser?.userID?.toLowerCase()
    // );
    return true;
  };

  // Form disabled state logic
  const isFormDisabled = () => {
    if (!canEditOrDelete()) return true;
    // Disable form fields when inactive (except for the status control itself)
    if (!isActive) return true;
    return false;
  };

  // Check if required fields for job description are filled
  const isJobDescriptionEnabled = React.useMemo(() => {
    return (
      formData.jobRole &&
      formData.jobNature &&
      formData.department &&
      formData.targetDate &&
      formData.jobLocation &&
      formData.skills.length > 0
    );
  }, [
    formData.jobRole,
    formData.jobNature,
    formData.department,
    formData.targetDate,
    formData.jobLocation,
    formData.skills.length,
  ]);

  // Check if we're in edit mode
  const isEditMode = Boolean(Id);

  React.useEffect(() => {
    console.log(formData);
  }, [formData]);

  React.useEffect(() => {
    // Only set initial reporting manager if:
    // 1. We're not editing an existing JD request (no Id)
    // 2. No reporting manager is already set
    // 3. We have currentUser data
    // 4. Initial data is not being loaded
    if (
      !Id &&
      !formData.reportingManager &&
      currentUser &&
      !initialDataLoaded
    ) {
      setFormData((prevData) => ({
        ...prevData,
        reportingManager: {
          id: currentUser.userID,
          displayName: currentUser.displayName,
          email: currentUser.email,
        },
      }));
    }
  }, [currentUser, Id, initialDataLoaded]);

  React.useEffect(() => {
    const loadJDRequestData = async () => {
      if (
        Id &&
        !isLoadingJobPostings &&
        !isLoadingDepartments &&
        !isLoadingLocations &&
        !initialDataLoaded
      ) {
        try {
          const result = await getJDRequestById(Id);

          if (result.success && result.data) {
            setFormData({
              jobId: result.data.JobID || "",
              jobRole: result.data.JobRole || "",
              jobNature: result.data.JobNature || "",
              department: result.data.Department || "",
              targetDate: result.data.TargetDate
                ? new Date(result.data.TargetDate)
                : null,
              numPositions: result.data.NumPositions || 1,
              workExperience: result.data.WorkExperience || 0,
              MinSalaryRange: result.data.MinSalaryRange || 10,
              MaxSalaryRange: result.data.MaxSalaryRange || 20,
              jobLocation: result.data.JobLocation || "",
              jobDescription: result.data.JobDescription || "",
              status: result.data.Status || "Active",
              skills: Array.isArray(result.data.Skills)
                ? result.data.Skills.map((skill: any) => ({
                    name: skill.Name || "",
                    rating: skill.Rating || 0,
                  }))
                : [],
              reportingManager: result.data.reportingManager
                ? {
                    id: result.data.reportingManager.id,
                    displayName: result.data.reportingManager.displayName,
                    email: result.data.reportingManager.email,
                  }
                : null,
              createdByUserID:
                result.data.CreatedByUserID || result.data.createdBy?.userID,
              isActive: result.data.isActive ?? true,
              isPublished: result.data.isPublished ?? false,
              inActiveReason: result.data.InActiveReason || "",
            });

            setIsActive(result.data.isActive ?? true);
            setIsPublished(result.data.isPublished ?? false);
            setInActiveReason(result.data.InActiveReason || "");
            setInitialDataLoaded(true);
          }
        } catch (error) {
          console.error("Error loading JD request:", error);
          dispatchToast(
            <Toast>
              <ToastTitle>Failed to load JD request data</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
        } finally {
          setPageLoading(false);
        }
      }
    };

    loadJDRequestData();
  }, [
    Id,
    isLoadingJobPostings,
    isLoadingDepartments,
    isLoadingLocations,
    initialDataLoaded,
    dispatchToast,
  ]);

  // Static dropdown options for job nature
  const jobNatureOptions = [
    "Full-time",
    "Part-time",
    "Contract",
    "Freelance",
    "Internship",
    "Remote",
    "Hybrid",
  ];

  // Function to populate skills and description based on selected job role
  const populateJobRoleData = (selectedJobRole: string) => {
    const selectedJobPosting = jobPostings.find(
      (posting) => posting.title === selectedJobRole
    );
    console.log("Selected job posting:", selectedJobPosting);
    if (selectedJobPosting) {
      const skillsWithRating = selectedJobPosting.skills.map((skill) => ({
        name: skill,
        rating: 3,
      }));

      setFormData((prevData) => ({
        ...prevData,
        jobRole: selectedJobRole,
        jobId: selectedJobPosting.id,
        skills: skillsWithRating,
        jobDescription: selectedJobPosting.description,
      }));

      setErrors((prevErrors) => ({
        ...prevErrors,
        jobRole: "",
        skills: "",
        jobDescription: "",
      }));

      dispatchToast(
        <Toast>
          <ToastTitle>Job role data populated successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    }
  };

  const validateInActiveReason = (active: boolean, reason: string): string => {
    if (!active && (!reason || reason.trim().length < 10)) {
      return "Please provide a reason for making this JD request inactive (minimum 10 characters)";
    }
    return "";
  };

  // Fetch job postings and other dynamic data on component mount
  React.useEffect(() => {
    setPageLoading(true);
    const loadJobPostings = async () => {
      try {
        setIsLoadingJobPostings(true);
        const response = await getAllJobPostings();
        if (response.success && Array.isArray(response.data)) {
          setJobPostings(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch job postings:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load job roles</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoadingJobPostings(false);
      }
    };

    const loadLocationData = async () => {
      try {
        setIsLoadingLocations(true);
        const data = await getCombinedLocations();
        if (data) {
          setLocationOptions(data);
        }
      } catch (error) {
        console.error("Failed to fetch locations:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load locations</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoadingLocations(false);
      }
    };

    const loadDepartmentData = async () => {
      try {
        setIsLoadingDepartments(true);
        const data = await getCombinedDepartments();
        if (data) {
          setDepartmentOptions(data);
        }
      } catch (error) {
        console.error("Failed to fetch departments:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load departments</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoadingDepartments(false);
      }
    };

    const loadTone = async () => {
      try {
        if (!currentTone) {
          const storedTone = await getActiveJobPrompt().then(
            (res: any) => res.data.Prompt || ""
          );
          if (storedTone) {
            setCurrentTone(storedTone);
          }
        }
      } catch (err) {
        console.error("Error loading tone:", err);
      }
    };

    loadJobPostings();
    loadLocationData();
    loadDepartmentData();
    loadTone();
  }, [dispatchToast]);

  // Enhanced handler for job role dropdown changes
  const handleJobRoleChange = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      jobRole: value,
    }));

    setErrors((prev) => ({
      ...prev,
      jobRole: "",
    }));

    if (value) {
      populateJobRoleData(value);
    } else {
      setFormData((prevData) => ({
        ...prevData,
        skills: [],
        jobDescription: "",
      }));
    }
  };

  // Handler for dropdown changes (except job role)
  const handleDropdownChange = (field: keyof FormData, value: string) => {
    setFormData({
      ...formData,
      [field]: value,
    });
    const errorMessage = validateField(field, value);
    setErrors((prev) => ({
      ...prev,
      [field]: errorMessage,
    }));
  };

  // Handler for date picker change
  const handleDateChange = (date: Date | null | undefined) => {
    setFormData({
      ...formData,
      targetDate: date ?? null,
    });
    const errorMessage = validateField("targetDate", date);
    setErrors((prev) => ({
      ...prev,
      targetDate: errorMessage,
    }));
  };

  // Handler for slider changes
  const handleSliderChange = (field: keyof FormData, value: number) => {
    setFormData({
      ...formData,
      [field]: value,
    });
    const errorMessage = validateField(field, value);
    setErrors((prev) => ({
      ...prev,
      [field]: errorMessage,
    }));

    // Also validate the other salary field if both are set
    if (field === "MinSalaryRange" && formData.MaxSalaryRange) {
      const maxSalaryError = validateField(
        "MaxSalaryRange",
        formData.MaxSalaryRange
      );
      setErrors((prev) => ({
        ...prev,
        MaxSalaryRange: maxSalaryError,
      }));
    } else if (field === "MaxSalaryRange" && formData.MinSalaryRange) {
      const minSalaryError = validateField(
        "MinSalaryRange",
        formData.MinSalaryRange
      );
      setErrors((prev) => ({
        ...prev,
        MinSalaryRange: minSalaryError,
      }));
    }
  };

  // Handler for rich text editor changes
  const handleEditorChange = (value: string) => {
    if (!isJobDescriptionEnabled) {
      return;
    }

    setFormData({
      ...formData,
      jobDescription: value,
    });
    console.log(value);
    const errorMessage = validateField("jobDescription", value);
    setErrors((prev) => ({
      ...prev,
      jobDescription: errorMessage,
    }));
  };

  // Handler for reporting manager selection change
  const handleReportingManagerChange = React.useCallback(
    (person: Person | null) => {
      setFormData((prevData) => ({
        ...prevData,
        reportingManager: person,
      }));

      const errorMessage = validateField("reportingManager", person);
      setErrors((prev) => ({
        ...prev,
        reportingManager: errorMessage,
      }));
    },
    []
  );

  const reportingManagerPickerProps = React.useMemo(
    () => ({
      label: "Reporting Manager",
      placeholder: "Search for Reporting Manager...",
      selectedPerson: formData.reportingManager,
      onSelectionChanged: handleReportingManagerChange,
      required: true,
      errorMessage: errors.reportingManager,
      minSearchLength: 1,
      disabled: isFormDisabled(),
    }),
    [
      formData.reportingManager,
      errors.reportingManager,
      handleReportingManagerChange,
      isFormDisabled,
    ]
  );

  // Add skill handler
  const addSkill = () => {
    if (newSkill && newRating > 0) {
      const updatedSkills = [
        ...formData.skills,
        { name: newSkill, rating: newRating },
      ];
      setFormData({
        ...formData,
        skills: updatedSkills,
      });
      setNewSkill("");
      setNewRating(0);

      const errorMessage = validateField("skills", updatedSkills);
      setErrors((prev) => ({
        ...prev,
        skills: errorMessage,
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        skills: "Both skill name and rating are required",
      }));
    }
  };

  // Remove skill handler
  const removeSkill = (index: number) => {
    const updatedSkills = [...formData.skills];
    updatedSkills.splice(index, 1);
    setFormData({
      ...formData,
      skills: updatedSkills,
    });

    const errorMessage = validateField("skills", updatedSkills);
    setErrors((prev) => ({
      ...prev,
      skills: errorMessage,
    }));
  };

  // Update skill handler
  const updateSkill = (
    index: number,
    field: "name" | "rating",
    value: string | number
  ) => {
    const updatedSkills = [...formData.skills];
    updatedSkills[index] = {
      ...updatedSkills[index],
      [field]: field === "name" ? value : Number(value),
    };

    setFormData({
      ...formData,
      skills: updatedSkills,
    });

    const errorMessage = validateField("skills", updatedSkills);
    setErrors((prev) => ({
      ...prev,
      skills: errorMessage,
    }));
  };

  // Field validation function
  const validateField = (field: keyof FormData, value: any): string => {
    let error = "";

    switch (field) {
      case "jobRole":
        if (!value) {
          error = "Job role is required";
        }
        break;

      case "jobNature":
        if (!value) {
          error = "Nature of job is required";
        }
        break;

      case "department":
        if (!value) {
          error = "Department is required";
        }
        break;

      case "targetDate":
        if (!value) {
          error = "Target date is required";
        } else {
          const currentDate = new Date();
          currentDate.setHours(0, 0, 0, 0);

          const selectedDate = value instanceof Date ? value : new Date(value);
          selectedDate.setHours(0, 0, 0, 0);

          if (selectedDate < currentDate) {
            error = "Target date cannot be in the past";
          }
        }
        break;

      case "numPositions":
        if (value < 1) {
          error = "At least one position is required";
        }
        break;

      case "workExperience":
        break;

      // case "salaryRange":
      //   if (value < 1) {
      //     error = "Salary range must be at least 1 LPA";
      //   }
      //   break;

      case "MinSalaryRange":
        if (value < 1) {
          error = "Minimum salary must be at least 1 LPA";
        } else if (formData.MaxSalaryRange && value > formData.MaxSalaryRange) {
          error = "Minimum salary cannot be greater than maximum salary";
        }
        break;

      case "MaxSalaryRange":
        if (value < 1) {
          error = "Maximum salary must be at least 1 LPA";
        } else if (formData.MinSalaryRange && value < formData.MinSalaryRange) {
          error = "Maximum salary cannot be less than minimum salary";
        }
        break;

      case "jobLocation":
        if (!value) {
          error = "Job location is required";
        }
        break;

      case "skills":
        if (!Array.isArray(value) || value.length === 0) {
          error = "At least one skill is required";
        }
        break;

      case "jobDescription":
        if (!value || value.trim().length < 50) {
          error = "Job description must be at least 50 characters";
        }
        break;

      case "reportingManager":
        if (!value) {
          error = "Reporting manager is required";
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Validate all fields
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      jobRole: "",
      jobNature: "",
      department: "",
      targetDate: "",
      numPositions: "",
      workExperience: "",
      // salaryRange: "",
      MinSalaryRange: "",
      MaxSalaryRange: "",
      jobLocation: "",
      skills: "",
      jobDescription: "",
      reportingManager: "",
    };

    let isValid = true;
    for (const field in formData) {
      const errorMessage = validateField(
        field as keyof FormData,
        formData[field as keyof FormData]
      );
      newErrors[field as keyof FormErrors] = errorMessage;
      if (errorMessage) {
        isValid = false;
      }
    }
    const statusReasonError = validateStatusReason(jobStatus, statusReason);
    if (statusReasonError) {
      isValid = false;
      dispatchToast(
        <Toast>
          <ToastTitle>{statusReasonError}</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    }

    setErrors(newErrors);
    return isValid;
  };

  const generateDescription = async (): Promise<string> => {
    if (!isJobDescriptionEnabled) {
      dispatchToast(
        <Toast>
          <ToastTitle>
            Please fill all required fields before generating job description
          </ToastTitle>
        </Toast>,
        { intent: "warning" }
      );
      return "";
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `http://localhost:5000/openai/generate-description`,
        { ...formData, prompt: currentTone }
      );
      const output = res.data.output;
      console.log("Generated output:", output);

      const { content } = output;
      setTempGeneratedContent(content);
      setGeneratedContent({ content });
      setLoading(false);
      return content;
    } catch (err) {
      console.error("Error generating description:", err);
      setTempGeneratedContent("");
      setLoading(false);

      dispatchToast(
        <Toast>
          <ToastTitle>Failed to generate job description</ToastTitle>
        </Toast>,
        { intent: "error" }
      );

      return "";
    }
  };

  const handleGenerateClick = async () => {
    if (!isJobDescriptionEnabled) {
      dispatchToast(
        <Toast>
          <ToastTitle>
            Please fill all required fields before generating job description
          </ToastTitle>
        </Toast>,
        { intent: "warning" }
      );
      return;
    }

    setIsAIDialogOpen(true);
    await generateDescription();
  };

  const handleUseGeneratedContent = () => {
    if (tempGeneratedContent) {
      setFormData({
        ...formData,
        jobDescription: tempGeneratedContent,
      });

      const errorMessage = validateField(
        "jobDescription",
        tempGeneratedContent
      );
      setErrors((prev) => ({
        ...prev,
        jobDescription: errorMessage,
      }));
      setIsAIDialogOpen(false);
      setTempGeneratedContent("");

      dispatchToast(
        <Toast>
          <ToastTitle>Content applied successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    }
  };

  const handleStatusChange = (value: string) => {
    setJobStatus(value);
    setStatusReason(""); // Clear reason when status changes

    // Update form data status
    setFormData((prev) => ({
      ...prev,
      status: value,
    }));
  };

  const validateStatusReason = (status: string, reason: string): string => {
    if (status === "InActive" && (!reason || reason.trim().length < 10)) {
      return `Please provide a reason for ${status.toLowerCase()} this JD request (minimum 10 characters)`;
    }
    return "";
  };

  // Update the initial data loading useEffect
  React.useEffect(() => {
    const loadJDRequestData = async () => {
      if (
        Id &&
        !isLoadingJobPostings &&
        !isLoadingDepartments &&
        !isLoadingLocations &&
        !initialDataLoaded
      ) {
        try {
          const result = await getJDRequestById(Id);

          if (result.success && result.data) {
            // Determine the status based on isActive and isPublished
            const determinedStatus = result.data.isActive
              ? result.data.isPublished
                ? "Published"
                : "Active"
              : "InActive";

            setFormData({
              jobId: result.data.JobID || "",
              jobRole: result.data.JobRole || "",
              jobNature: result.data.JobNature || "",
              department: result.data.Department || "",
              targetDate: result.data.TargetDate
                ? new Date(result.data.TargetDate)
                : null,
              numPositions: result.data.NumPositions || 1,
              workExperience: result.data.WorkExperience || 0,
              MinSalaryRange: result.data.MinSalaryRange || 10,
              MaxSalaryRange: result.data.MaxSalaryRange || 20,
              jobLocation: result.data.JobLocation || "",
              jobDescription: result.data.JobDescription || "",
              status: determinedStatus, // Use determined status
              skills: Array.isArray(result.data.Skills)
                ? result.data.Skills.map((skill: any) => ({
                    name: skill.Name || "",
                    rating: skill.Rating || 0,
                  }))
                : [],
              reportingManager: result.data.reportingManager
                ? {
                    id: result.data.reportingManager.id,
                    displayName: result.data.reportingManager.displayName,
                    email: result.data.reportingManager.email,
                  }
                : null,
              createdByUserID:
                result.data.CreatedByUserID || result.data.createdBy?.userID,
              isActive: result.data.isActive ?? true,
              isPublished: result.data.isPublished ?? false,
              inActiveReason: result.data.InActiveReason || "",
            });

            setIsActive(result.data.isActive ?? true);
            setIsPublished(result.data.isPublished ?? false);
            setInActiveReason(result.data.InActiveReason || "");
            setInitialDataLoaded(true);
          }
        } catch (error) {
          console.error("Error loading JD request:", error);
          dispatchToast(
            <Toast>
              <ToastTitle>Failed to load JD request data</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
        } finally {
          setPageLoading(false);
        }
      }
    };

    loadJDRequestData();
  }, [
    Id,
    isLoadingJobPostings,
    isLoadingDepartments,
    isLoadingLocations,
    initialDataLoaded,
    dispatchToast,
  ]);
  const handleDeleteConfirm = () => {
    setShowDeleteDialog(true);
  };

  // Update the handleUpdate function
  const handleUpdate = async (e: React.FormEvent) => {
    try {
      e.preventDefault();
      setIsUpdating(true);

      let isValid = false;
      if (isActive) {
        isValid = validateForm();
      } else {
        // For inactive state, only validate the inactive reason
        isValid = true;
      }

      const inActiveReasonError = validateInActiveReason(
        isActive,
        inActiveReason
      );
      if (inActiveReasonError) {
        isValid = false;
        dispatchToast(
          <Toast>
            <ToastTitle>{inActiveReasonError}</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      }

      if (isValid && Id && formData.reportingManager) {
        try {
          // Determine the status based on isActive and isPublished
          let currentStatus = "Active";
          if (!isActive) {
            currentStatus = "Inactive";
          } else if (isPublished) {
            currentStatus = "Published";
          }

          await updateJDRequest(Id, {
            jobId: formData.jobId,
            jobRole: formData.jobRole,
            jobNature: formData.jobNature,
            department: formData.department,
            targetDate: formData.targetDate?.toISOString(),
            numPositions: formData.numPositions,
            workExperience: formData.workExperience,
            MinSalaryRange: formData.MinSalaryRange,
            MaxSalaryRange: formData.MaxSalaryRange,
            jobLocation: formData.jobLocation,
            jobDescription: formData.jobDescription,
            modifiedByUserId: currentUser.userID,
            skills: formData.skills,
            updateSkills: true,
            reportingManager: formData.reportingManager,
            status: currentStatus,
            isActive: isActive,
            isPublished: isPublished,
            inActiveReason: !isActive ? inActiveReason : null,
          });

          await refreshToken();

          // Updated status message logic
          let statusMessage = "updated";
          if (!isActive) {
            statusMessage = "set to inactive";
          } else if (isPublished) {
            statusMessage = "published";
          } else {
            statusMessage = "set to active";
          }

          dispatchToast(
            <Toast>
              <ToastTitle>JD Request {statusMessage} successfully</ToastTitle>
            </Toast>,
            { intent: "success" }
          );

          setTimeout(() => {
            navigate("/recruit/Dashboard");
          }, 1500);
        } catch (error) {
          console.error("Error updating JD request:", error);
          dispatchToast(
            <Toast>
              <ToastTitle>Failed to update JD request</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
        }
      }

      setIsUpdating(false);
    } catch (err) {
      console.log(err);
      setIsUpdating(false);
    }
  };

  // Update the useEffect for loading JD data
  React.useEffect(() => {
    const loadJDRequestData = async () => {
      if (
        Id &&
        !isLoadingJobPostings &&
        !isLoadingDepartments &&
        !isLoadingLocations &&
        !initialDataLoaded
      ) {
        try {
          const result = await getJDRequestById(Id);

          if (result.success && result.data) {
            // Determine the status and set the state flags
            let determinedStatus = result.data.Status || "Active";
            let determinedIsActive = result.data.isActive ?? true;
            let determinedIsPublished = result.data.isPublished ?? false;

            // If we have a Status field, use it to determine the flags
            if (result.data.Status === "Inactive") {
              determinedIsActive = false;
              determinedIsPublished = false;
            } else if (result.data.Status === "Published") {
              determinedIsActive = true;
              determinedIsPublished = true;
            } else if (result.data.Status === "Active") {
              determinedIsActive = true;
              determinedIsPublished = false;
            }

            setFormData({
              jobId: result.data.JobID || "",
              jobRole: result.data.JobRole || "",
              jobNature: result.data.JobNature || "",
              department: result.data.Department || "",
              targetDate: result.data.TargetDate
                ? new Date(result.data.TargetDate)
                : null,
              numPositions: result.data.NumPositions || 1,
              workExperience: result.data.WorkExperience || 0,
              MinSalaryRange: result.data.MinSalaryRange || 10,
              MaxSalaryRange: result.data.MaxSalaryRange || 20,
              jobLocation: result.data.JobLocation || "",
              jobDescription: result.data.JobDescription || "",
              status: determinedStatus,
              skills: Array.isArray(result.data.Skills)
                ? result.data.Skills.map((skill: any) => ({
                    name: skill.Name || "",
                    rating: skill.Rating || 0,
                  }))
                : [],
              reportingManager: result.data.reportingManager
                ? {
                    id: result.data.reportingManager.id,
                    displayName: result.data.reportingManager.displayName,
                    email: result.data.reportingManager.email,
                  }
                : null,
              createdByUserID:
                result.data.CreatedByUserID || result.data.createdBy?.userID,
              isActive: determinedIsActive,
              isPublished: determinedIsPublished,
              inActiveReason: result.data.InActiveReason || "",
            });

            setIsActive(determinedIsActive);
            setIsPublished(determinedIsPublished);
            setInActiveReason(result.data.InActiveReason || "");
            setInitialDataLoaded(true);
          }
        } catch (error) {
          console.error("Error loading JD request:", error);
          dispatchToast(
            <Toast>
              <ToastTitle>Failed to load JD request data</ToastTitle>
            </Toast>,
            { intent: "error" }
          );
        } finally {
          setPageLoading(false);
        }
      }
    };

    loadJDRequestData();
  }, [
    Id,
    isLoadingJobPostings,
    isLoadingDepartments,
    isLoadingLocations,
    initialDataLoaded,
    dispatchToast,
  ]);

  // Update the handleDelete function to check for Inactive status
  const handleDelete = async () => {
    if (!Id) return;

    // Check if JD status is Inactive before allowing deletion
    const currentStatus = !isActive
      ? "Inactive"
      : isPublished
      ? "Published"
      : "Active";

    if (currentStatus !== "Inactive") {
      dispatchToast(
        <Toast>
          <ToastTitle>
            JD request must be set to Inactive status before deletion
          </ToastTitle>
        </Toast>,
        { intent: "error" }
      );
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);

    try {
      await refreshToken();
      await deleteJDRequest(Id, true, currentUser.userID);

      dispatchToast(
        <Toast>
          <ToastTitle>JD Request deleted successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );

      setShowDeleteDialog(false);

      setTimeout(() => {
        navigate("/recruit/Dashboard");
      }, 1500);
    } catch (error) {
      console.error("Error deleting JD request:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Failed to delete JD request</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    }

    setIsDeleting(false);
  };

  // Handle rating change for a new skill
  const handleNewRatingChange = (event: any, data: { value?: number }) => {
    if (data.value !== undefined) {
      setNewRating(data.value);
    }
  };

  const handleUpdateJD = async (content: string) => {
    try {
      console.log(content);
      console.log(formData);
      await refreshToken();
      await sendSuggestEditJDNotification(
        {
          jobId: formData.jobId,
          jobRole: formData.jobRole,
          jobNature: formData.jobNature,
          department: formData.department,
          targetDate: formData.targetDate?.toISOString(),
          numPositions: formData.numPositions,
          workExperience: formData.workExperience,
          // salaryRange: formData.salaryRange,
          MinSalaryRange: formData.MinSalaryRange,
          MaxSalaryRange: formData.MaxSalaryRange,
          jobLocation: formData.jobLocation,
          jobDescription: formData.jobDescription,
          modifiedByUserId: currentUser.userID,
          skills: formData.skills,
          updateSkills: true,
          reportingManager: formData.reportingManager,
          status: jobStatus,
          isActive: isActive,
          isPublished: isPublished,
          inActiveReason: inActiveReason,
        },
        currentUser,
        content,
        accessToken
      );
      // You can modify this to pass the actual content and other required data
      const result = await createSuggestions({
        jobPostingId: formData.jobId,
        suggestedDescription: content,
        suggestedByUserId: currentUser.userID,
      });

      if (!result.success) {
        throw new Error("Failed to update job description");
      }

      // Handle success - maybe update your local state, show success message, etc.
      console.log("Job description updated successfully", result.data);
    } catch (error) {
      // Error will be handled by the AdvancedEditor component
      throw error;
    }
  };

  // Handle rating change for existing skills
  const handleSkillRatingChange = (
    index: number,
    event: React.SyntheticEvent,
    data: { value?: number }
  ) => {
    if (data.value !== undefined) {
      updateSkill(index, "rating", data.value);
    }
  };

  // Show loading skeleton while page is loading
  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Spinner />
        <Text className="mt-2">Loading contents...</Text>
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-4">
      {/* Permission Notice */}
      {!canEditOrDelete() && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md mb-6">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
            <span className="text-sm text-blue-800">
              You don't have permission to edit this JD request. Only the
              creator can make changes.
            </span>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FluentProvider>
          <FilterCombobox
            label="Job Role"
            options={jobPostings.map((posting) => posting.title)}
            value={formData.jobRole}
            onChange={(value) => handleJobRoleChange(value)}
            placeholder={
              isLoadingJobPostings ? "Loading..." : "Select or type job role"
            }
            required
            disabled={
              isLoadingJobPostings || (isFormDisabled && isFormDisabled())
            } // Add isFormDisabled() check only for EditJDForm
            validationState={errors.jobRole ? "error" : "none"}
            validationMessage={errors.jobRole || ""}
          />
        </FluentProvider>
        <FluentProvider>
          <Field
            label="Nature of Job"
            validationState={errors.jobNature ? "error" : "none"}
            validationMessage={errors.jobNature || ""}
            required
          >
            <Dropdown
              placeholder="Select job nature"
              id={jobNatureId}
              value={formData.jobNature}
              onOptionSelect={(_, data) =>
                handleDropdownChange("jobNature", data.optionValue || "")
              }
              disabled={isFormDisabled()}
            >
              {jobNatureOptions.map((option) => (
                <Option key={option} value={option}>
                  {option}
                </Option>
              ))}
            </Dropdown>
          </Field>
        </FluentProvider>
        <FluentProvider>
          <FilterCombobox
            label="Department"
            options={departmentOptions.map((opt) => opt.Name)}
            value={formData.department}
            onChange={(value) => handleDropdownChange("department", value)}
            placeholder={
              isLoadingDepartments ? "Loading..." : "Select or type department"
            }
            required
            disabled={
              isLoadingDepartments || (isFormDisabled && isFormDisabled())
            } // Add isFormDisabled() check only for EditJDForm
            validationState={errors.department ? "error" : "none"}
            validationMessage={errors.department || ""}
          />
        </FluentProvider>
        <FluentProvider>
          <Field
            label="Target Date to Hire"
            validationState={errors.targetDate ? "error" : "none"}
            validationMessage={errors.targetDate || ""}
            required
          >
            <DatePicker
              placeholder="dd-mm-yyyy"
              id={targetDateId}
              value={formData.targetDate}
              onSelectDate={handleDateChange}
              minDate={new Date()}
              disabled={isFormDisabled()}
            />
          </Field>
        </FluentProvider>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Field
            label="Number of Positions"
            validationState={errors.numPositions ? "error" : "none"}
            validationMessage={errors.numPositions}
            required
          >
            <label id={positionsId} className="block mb-2 font-bold">
              {formData.numPositions}{" "}
              {formData.numPositions === 1 ? "position" : "positions"}
            </label>
            <SpinButton
              value={formData.numPositions}
              onChange={(e, data) => {
                if (data.value !== undefined && data.value !== null) {
                  handleSliderChange("numPositions", data.value);
                }
              }}
              min={1}
              max={100}
              id={positionsId}
              disabled={isFormDisabled()}
            />
          </Field>
        </div>
        <div>
          <Field
            label="Work Experience (Years)"
            validationState={errors.workExperience ? "error" : "none"}
            validationMessage={errors.workExperience}
            required
          >
            <label id={experienceId} className="block mb-2 font-bold">
              {formData.workExperience}{" "}
              {formData.workExperience === 1 ? "year" : "years"}
            </label>
            <SpinButton
              value={formData.workExperience}
              onChange={(e, data) => {
                if (data.value !== undefined && data.value !== null) {
                  handleSliderChange("workExperience", data.value);
                }
              }}
              min={0}
              max={30}
              id={experienceId}
              disabled={isFormDisabled()}
            />
          </Field>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Field
            label="Min Salary Range (LPA)"
            validationState={errors.MinSalaryRange ? "error" : "none"}
            validationMessage={errors.MinSalaryRange}
            required
          >
            <SpinButton
              value={formData.MinSalaryRange}
              onChange={(e, data) => {
                if (data.value !== undefined && data.value !== null) {
                  handleSliderChange("MinSalaryRange", data.value);
                }
              }}
              min={1}
              max={80}
              id={minsalaryId}
              disabled={isFormDisabled()}
            />
          </Field>
        </div>
        <div>
          <Field
            label="Max Salary Range (LPA)"
            validationState={errors.MaxSalaryRange ? "error" : "none"}
            validationMessage={errors.MaxSalaryRange}
            required
          >
            <SpinButton
              value={formData.MaxSalaryRange}
              onChange={(e, data) => {
                if (data.value !== undefined && data.value !== null) {
                  handleSliderChange("MaxSalaryRange", data.value);
                }
              }}
              min={1}
              max={80}
              id={maxsalaryId}
              disabled={isFormDisabled()}
            />
          </Field>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FluentProvider>
          <FilterCombobox
            label="Job Location"
            options={locationOptions.map((opt) => opt.Name)}
            value={formData.jobLocation}
            onChange={(value) => handleDropdownChange("jobLocation", value)}
            placeholder={
              isLoadingLocations ? "Loading..." : "Select or type location"
            }
            required
            disabled={
              isLoadingLocations || (isFormDisabled && isFormDisabled())
            } // Add isFormDisabled() check only for EditJDForm
            validationState={errors.jobLocation ? "error" : "none"}
            validationMessage={errors.jobLocation || ""}
          />
        </FluentProvider>
        <FluentProvider>
          <UserCombobox
            label="Reporting Manager"
            placeholder="Search for Reporting Manager..."
            value={formData.reportingManager?.displayName || ""}
            onUserSelect={(user) => {
              if (user) {
                handleReportingManagerChange({
                  id: user.id,
                  displayName: user.displayName,
                  email: user.email,
                });
              } else {
                handleReportingManagerChange(null);
              }
            }}
            required={true}
            disabled={isFormDisabled()}
            validationState={errors.reportingManager ? "error" : "none"}
            validationMessage={errors.reportingManager}
          />
        </FluentProvider>
      </div>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Required Skills & Weightage</h3>
          {errors.skills && (
            <div className="text-[var(--colorPaletteRedForeground1)] flex items-center text-[12px]">
              <Alert24Regular className="mr-1" />
              {errors.skills}
            </div>
          )}
        </div>

        <div className="flex gap-4 items-center">
          <Input
            placeholder="Skill Name"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            className="flex-1"
            disabled={isFormDisabled()}
          />
          <div className="flex items-center">
            <Rating
              color="marigold"
              max={5}
              value={newRating}
              onChange={handleNewRatingChange}
              // disabled={isFormDisabled()}
            />
            <span className="ml-2">{newRating}/5</span>
          </div>
          <FluentProvider>
            <Tooltip content="Add Skill" relationship="label">
              <Button
                icon={<Add24Regular />}
                onClick={addSkill}
                disabled={isFormDisabled()}
              />
            </Tooltip>
          </FluentProvider>
        </div>

        {formData.skills.map((skill, index) => (
          <div key={index} className="flex gap-4 items-center">
            <Input
              value={skill.name}
              onChange={(e) => updateSkill(index, "name", e.target.value)}
              className="flex-1"
              disabled={isFormDisabled()}
            />
            <div className="flex items-center">
              <Rating
                color="marigold"
                value={skill.rating}
                onChange={(e: any, data) =>
                  handleSkillRatingChange(index, e, data)
                }
                // disabled={isFormDisabled()}
              />
              <span className="ml-2">{skill.rating}/5</span>
            </div>
            <FluentProvider>
              <Tooltip content="Remove Skill" relationship="label">
                <Button
                  icon={<Delete24Regular />}
                  appearance="subtle"
                  onClick={() => removeSkill(index)}
                  disabled={isFormDisabled()}
                />
              </Tooltip>
            </FluentProvider>
          </div>
        ))}
      </div>
      <Field
        label="Job Description"
        validationState={errors.jobDescription ? "error" : "none"}
        validationMessage={errors.jobDescription || ""}
        required
      >
        <AdvancedEditor
          value={formData.jobDescription}
          onChange={handleEditorChange}
          placeholder={"Write your Job Description here..."}
          generateDescription={handleGenerateClick}
          loading={loading}
          formdata={formData}
          disabled={isFormDisabled() || !isJobDescriptionEnabled}
          onUpdateJD={handleUpdateJD}
        />

        {/* Add AI Dialog component directly in the form */}
        <AIGenerateDialog
          isOpen={isAIDialogOpen}
          onOpenChange={setIsAIDialogOpen}
          content={tempGeneratedContent}
          isLoading={loading}
          onRegenerate={async () => {
            await generateDescription();
          }}
          onUseContent={handleUseGeneratedContent}
        />
      </Field>
      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Job Status Control
              </h3>
            </div>

            {/* Combined Status Control */}
            <Field label="Status" required>
              <RadioGroup
                value={
                  isPublished ? "published" : isActive ? "active" : "inactive"
                }
                onChange={(_, data) => {
                  const value = data.value;
                  if (value === "active") {
                    setIsActive(true);
                    setIsPublished(false);
                  } else if (value === "inactive") {
                    setIsActive(false);
                    setIsPublished(false);
                  } else if (value === "published") {
                    setIsActive(true);
                    setIsPublished(true);
                  }
                }}
                layout="horizontal"
                disabled={!canEditOrDelete()}
              >
                <Radio value="active" label="Active" />
                <Radio value="inactive" label="Inactive" />
                <Radio value="published" label="Published" />
              </RadioGroup>
            </Field>

            {/* Inactive Reason */}
            {!isActive && (
              <Field
                label="Reason for Inactive Status"
                validationState={
                  validateInActiveReason(isActive, inActiveReason)
                    ? "error"
                    : "none"
                }
                validationMessage={validateInActiveReason(
                  isActive,
                  inActiveReason
                )}
                required
              >
                <Input
                  value={inActiveReason}
                  onChange={(e) => setInActiveReason(e.target.value)}
                  placeholder="Please provide a detailed reason for marking this JD request as inactive..."
                  className="w-full"
                  disabled={!canEditOrDelete()}
                />
              </Field>
            )}

            {/* Status Messages */}
            {isActive && !isPublished && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  <span className="text-sm text-blue-800">
                    This job request is active but not yet published. Select
                    "Published" to make it available for applications.
                  </span>
                </div>
              </div>
            )}

            {isActive && isPublished && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-sm text-green-800">
                    This job request is published and available for
                    applications.
                  </span>
                </div>
              </div>
            )}

            {!isActive && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                  <span className="text-sm text-yellow-800">
                    This job request is inactive and not accepting applications.
                    It can be deleted if needed.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-4 justify-end">
        <Button
          appearance="subtle"
          onClick={() => window.history.back()}
          disabled={isSubmitting}
          icon={<ArrowExportRtlRegular />}
          type="button"
        >
          Back to Dashboard
        </Button>

        {canEditOrDelete() && (
          <>
            {/* Only show delete button when inactive */}
            {!isActive && (
              <Button
                appearance="secondary"
                onClick={handleDeleteConfirm}
                disabled={isDeleting || isUpdating}
                icon={<DeleteRegular />}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            )}
            <Button
              appearance="primary"
              type="submit"
              disabled={isUpdating}
              onClick={handleUpdate}
            >
              {isUpdating ? "Updating..." : "Update"}
            </Button>
          </>
        )}
      </div>
      <Dialog
        open={showDeleteDialog}
        onOpenChange={(event, data) => setShowDeleteDialog(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>
              <div className="space-y-4">
                <Text>
                  Are you sure you want to delete this JD request for{" "}
                  <strong>{formData.jobRole || "this position"}</strong>?
                </Text>
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <Text className="text-red-800 text-sm">
                    This action will permanently delete the JD request. This
                    action cannot be undone.
                  </Text>
                </div>
                {inActiveReason && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <Text className="text-yellow-800 text-sm font-semibold">
                      Inactive Reason:
                    </Text>
                    <Text className="text-yellow-800 text-sm mt-1">
                      {inActiveReason}
                    </Text>
                  </div>
                )}
              </div>
            </DialogContent>
            <DialogActions>
              <Button
                appearance="secondary"
                onClick={() => setShowDeleteDialog(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                appearance="primary"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
      <Toaster toasterId={toasterId} />
    </div>
  );
}
