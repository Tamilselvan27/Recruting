import React, { FC, useEffect } from "react";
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
} from "@fluentui/react-icons";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import AdvancedEditor from "../Components/AdvancedEditor";
import axios from "axios";
import AIGenerateDialog from "../Components/AIGenerateDialog";
import {
  searchUsersWithDetails,
  UserDetails,
} from "../../Services/Offboarding";
import {
  createSuggestions,
  getAllJobPostings,
} from "../../Services/JobPosting";
import {
  createHiringPipeline,
  createJDRequest,
  sendCreatedJDNotification,
  sendSuggestNewJDNotification,
} from "../../Services/JDRequests";
import { useAuth } from "../../Auth/AuthProvider";
import PeoplePicker, { Person } from "../Components/PeoplePicker";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

// Define interface for job postings API response
interface JobPostingsResponse {
  success: boolean;
  data: JobPosting[];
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
  // salaryRange: number;
  MinSalaryRange: number; // Changed from salaryRange
  MaxSalaryRange: number;
  jobLocation: string;
  skills: Array<{ name: string; rating: number }>;
  jobDescription: string;
  reportingManager: Person | null; // Added reporting manager to form data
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
  MinSalaryRange: string; // Changed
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

export default function NewJDForm() {
  // Generate unique IDs for form fields
  const jobRoleId = useId("job-role");
  const jobNatureId = useId("job-nature");
  const departmentId = useId("department");
  const targetDateId = useId("target-date");
  const positionsId = useId("positions");
  const experienceId = useId("experience");
  const salaryId = useId("salary");
  const locationId = useId("location");
  const [tempGeneratedContent, setTempGeneratedContent] = React.useState("");
  const navigate = useNavigate();
  // Initialize form data with reportingManager included
  const [formData, setFormData] = React.useState<FormData>({
    jobRole: "",
    jobNature: "",
    jobId: "",
    department: "",
    targetDate: null,
    numPositions: 1,
    workExperience: 0,
    // salaryRange: 10,
    MinSalaryRange: 0, // Changed
    MaxSalaryRange: 1,
    jobLocation: "",
    skills: [],
    jobDescription: "",
    reportingManager: null, // Initialize as null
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
    MinSalaryRange: "", // Changed
    MaxSalaryRange: "",
    jobLocation: "",
    skills: "",
    jobDescription: "",
    reportingManager: "",
  });

  const { currentUser, accessToken, refreshToken }: any = useAuth();
  // Initialize form submission state
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isAIDialogOpen, setIsAIDialogOpen] = React.useState(false);
  // New skill state
  const [newSkill, setNewSkill] = React.useState("");
  const [newRating, setNewRating] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  // Job postings state
  const [jobPostings, setJobPostings] = React.useState<JobPosting[]>([]);
  const [isLoadingJobPostings, setIsLoadingJobPostings] = React.useState(true);

  // Dynamic data states
  const [locationOptions, setLocationOptions] = React.useState<
    DropdownItemLocation[]
  >([]);
  const [departmentOptions, setDepartmentOptions] = React.useState<
    DropdownItemDepartment[]
  >([]);
  const [isLoadingLocations, setIsLoadingLocations] = React.useState(true);
  const [isLoadingDepartments, setIsLoadingDepartments] = React.useState(true);
  const [currentTone, setCurrentTone] = useState("");
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  // Generated content state
  const [
    generatedContent,
    setGeneratedContent,
  ] = React.useState<GeneratedDescription | null>(null);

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
      // Create skills array with rating 3 as default
      const skillsWithRating = selectedJobPosting.skills.map((skill) => ({
        name: skill,
        rating: 3,
      }));

      // Update form data with skills and description
      setFormData((prevData) => ({
        ...prevData,
        jobRole: selectedJobRole,
        jobId: selectedJobPosting.id,
        skills: skillsWithRating,
        jobDescription: selectedJobPosting.description,
      }));

      // Clear any existing errors for skills and job description
      setErrors((prevErrors) => ({
        ...prevErrors,
        jobRole: "",
        skills: "",
        jobDescription: "",
      }));

      // Show success toast
      dispatchToast(
        <Toast>
          <ToastTitle>Job role data populated successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    }
  };

  // Fetch job postings and other dynamic data on component mount
  React.useEffect(() => {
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
        console.log(data);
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
            (res: any) => res.data.Prompt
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

  React.useEffect(() => {
    setFormData((prevData) => ({
      ...prevData,
      reportingManager: {
        id: currentUser.userID,
        displayName: currentUser.displayName,
        email: currentUser.email,
      }, // Set initial reporting manager from current user
    }));
  }, [currentUser]);

  // Enhanced handler for job role dropdown changes
  const handleJobRoleChange = (value: string) => {
    // First update the job role
    setFormData((prevData) => ({
      ...prevData,
      jobRole: value,
    }));

    // Clear job role error
    setErrors((prev) => ({
      ...prev,
      jobRole: "",
    }));

    // If a valid job role is selected, populate skills and description
    if (value) {
      populateJobRoleData(value);
    } else {
      // Clear skills and description if no job role is selected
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
    // Validate the field after updating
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
    // Validate the field after updating
    const errorMessage = validateField("targetDate", date);
    setErrors((prev) => ({
      ...prev,
      targetDate: errorMessage,
    }));
  };

  // Handler for slider changes
  const handleSliderChange = (field: keyof FormData, value: number) => {
    // Update form data
    const updatedFormData = {
      ...formData,
      [field]: value,
    };

    setFormData(updatedFormData);

    // For salary fields, validate both min and max together
    if (field === "MinSalaryRange" || field === "MaxSalaryRange") {
      const minValue =
        field === "MinSalaryRange" ? value : formData.MinSalaryRange;
      const maxValue =
        field === "MaxSalaryRange" ? value : formData.MaxSalaryRange;

      // Validate MinSalaryRange
      let minError = "";
      if (minValue < 1) {
        minError = "Minimum salary must be at least 1 LPA";
      } else if (maxValue && minValue >= maxValue) {
        minError = "Minimum salary cannot be greater than maximum salary";
      }

      // Validate MaxSalaryRange
      let maxError = "";
      if (maxValue < 1) {
        maxError = "Maximum salary must be at least 1 LPA";
      } else if (minValue && maxValue <= minValue) {
        maxError =
          "Maximum salary cannot be less than or equal to minimum salary";
      }

      setErrors((prev) => ({
        ...prev,
        MinSalaryRange: minError,
        MaxSalaryRange: maxError,
      }));
    } else {
      // For other fields, validate normally
      const errorMessage = validateField(field, value);
      setErrors((prev) => ({
        ...prev,
        [field]: errorMessage,
      }));
    }
  };

  // Handler for rich text editor changes
  const handleEditorChange = (value: string) => {
    // Only allow changes if job description is enabled
    if (!isJobDescriptionEnabled) {
      return;
    }

    setFormData({
      ...formData,
      jobDescription: value,
    });
    console.log(value);
    // Validate the field after updating
    const errorMessage = validateField("jobDescription", value);
    setErrors((prev) => ({
      ...prev,
      jobDescription: errorMessage,
    }));
  };

  // Handler for reporting manager selection change
  const handleReportingManagerChange = (person: Person | null) => {
    setFormData({
      ...formData,
      reportingManager: person,
    });

    // Validate the field after updating
    const errorMessage = validateField("reportingManager", person);
    setErrors((prev) => ({
      ...prev,
      reportingManager: errorMessage,
    }));
  };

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

      // Validate skills after adding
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

    // Validate skills after removing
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

    // Validate skills after updating
    const errorMessage = validateField("skills", updatedSkills);
    setErrors((prev) => ({
      ...prev,
      skills: errorMessage,
    }));
  };

  // Field validation function - Returns the error message rather than setting state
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
          currentDate.setHours(0, 0, 0, 0); // Reset time part for proper comparison

          const selectedDate = value instanceof Date ? value : new Date(value);
          selectedDate.setHours(0, 0, 0, 0); // Reset time part for proper comparison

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
        // No validation needed, can be 0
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
    // Create a new errors object
    const newErrors: FormErrors = {
      jobRole: "",
      jobNature: "",
      department: "",
      targetDate: "",
      numPositions: "",
      workExperience: "",
      // salaryRange: "",
      MinSalaryRange: "", // Changed
      MaxSalaryRange: "",
      jobLocation: "",
      skills: "",
      jobDescription: "",
      reportingManager: "",
    };

    // Validate each field and store the error message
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

    // Update the errors state after validating all fields
    setErrors(newErrors);
    return isValid;
  };

  const generateDescription = async (): Promise<string> => {
    // Don't generate if required fields are not filled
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

      // Parse the output into different formats
      const { content } = output;

      // Store the generated content temporarily - don't update formData yet
      setTempGeneratedContent(content);

      // Also store in generatedContent for completeness
      setGeneratedContent({
        content,
      });

      setLoading(false);
      return content;
    } catch (err) {
      console.error("Error generating description:", err);
      setTempGeneratedContent("");
      setLoading(false);

      // Show error toast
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
    const content = await generateDescription();
    // No need to do anything with content here as it's stored in tempGeneratedContent
  };

  // Add handleUseGeneratedContent function to handle when user accepts
  const handleUseGeneratedContent = () => {
    if (tempGeneratedContent) {
      // Only now update the actual form data
      setFormData({
        ...formData,
        jobDescription: tempGeneratedContent,
      });

      // Validate the field after updating
      const errorMessage = validateField(
        "jobDescription",
        tempGeneratedContent
      );
      setErrors((prev) => ({
        ...prev,
        jobDescription: errorMessage,
      }));
      setIsAIDialogOpen(false); // Close the dialog
      // Clear temporary content
      setTempGeneratedContent("");

      // Show success notification
      dispatchToast(
        <Toast>
          <ToastTitle>Content applied successfully</ToastTitle>
        </Toast>,
        { intent: "success" }
      );
    }
  };

  // Form submission handler
  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission behavior
    setIsSubmitting(true);

    // // Validate all fields before submission
    // const isValid = validateForm();

    // if (isValid) {
    try {
      // Here you would typically send the form data to your API
      console.log("Form submitted successfully", formData);
      if (!formData.reportingManager) {
        setErrors((prev) => ({
          ...prev,
          reportingManager: "Reporting manager is required",
        }));
        setIsSubmitting(false);
        return;
      }
      createJDRequest({
        ...formData,
        status: "Draft",
        createdByUserId: currentUser.userID,
        reportingManager: formData.reportingManager, // guaranteed non-null here
      });
      // Simulate API call with a timeout

      await new Promise((resolve) => setTimeout(resolve, 1000));
      navigate("/recruit/Dashboard");
      notify();
      // Optionally reset form or redirect
    } catch (error) {
      console.error("Error submitting form:", error);
    }
    // } else {
    //   console.log("Form validation failed", errors);
    //  }

    // setIsSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const isValid = validateForm();

    if (isValid) {
      try {
        console.log("Form submitted successfully", formData);

        // Validate reporting manager
        if (!formData.reportingManager) {
          setErrors((prev) => ({
            ...prev,
            reportingManager: "Reporting manager is required",
          }));
          setIsSubmitting(false);
          return;
        }

        // Step 1: Create JD Request
        const JDResponse = await createJDRequest({
          ...formData,
          status: "Active",
          createdByUserId: currentUser.userID,
          reportingManager: formData.reportingManager,
        });

        console.log("JD Response:", JDResponse);

        // Step 2: Check if creation was successful
        if (!JDResponse.success || !JDResponse.data) {
          throw new Error(
            "Failed to create JD request. Please check the backend logs."
          );
        }

        console.log("JD created successfully", JDResponse.data);

        // Step 3: Extract the created JD data
        const createdJD = JDResponse.data; // This is the actual JD object with ID

        // Step 4: Send notification (with simplified payload)
        try {
          const notificationPayload = {
            ID: createdJD.ID,
            JDCode: createdJD.JDCode,
            JobRole: createdJD.JobRole,
            Department: createdJD.Department,
            JobLocation: createdJD.JobLocation,
            JobNature: createdJD.JobNature,
            NumPositions: createdJD.NumPositions,
            WorkExperience: createdJD.WorkExperience,
            MinSalaryRange: createdJD.MinSalaryRange,
            MaxSalaryRange: createdJD.MaxSalaryRange,
            TargetDate: createdJD.TargetDate,
            Status: createdJD.Status,
            Skills: createdJD.Skills,
          };

          await sendCreatedJDNotification(
            notificationPayload,
            {
              userID: currentUser.userID,
              displayName: currentUser.displayName,
              email: currentUser.email,
            },
            accessToken
          );
        } catch (notificationError) {
          console.warn(
            "Notification failed but JD was created:",
            notificationError
          );
          // Don't fail the whole operation if notification fails
        }

        // Step 5: Create hiring pipeline
        try {
          await createHiringPipeline(createdJD.ID, currentUser.userID);
        } catch (pipelineError) {
          console.warn(
            "Pipeline creation failed but JD was created:",
            pipelineError
          );
          // Don't fail the whole operation if pipeline fails
        }

        // Step 6: Success - navigate away
        await new Promise((resolve) => setTimeout(resolve, 1000));
        navigate("/recruit/dashboard");
        notify();
      } catch (error) {
        console.error("Error submitting form:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>{"Failed to create JD request"}</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      }
    } else {
      console.log("Form validation failed", errors);
    }

    setIsSubmitting(false);
  };

  // Handle rating change for a new skill
  const handleNewRatingChange = (event: any, data: { value?: number }) => {
    if (data.value !== undefined) {
      setNewRating(data.value);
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

  const notify = () =>
    dispatchToast(
      <Toast>
        <ToastTitle>Form Saved Successfully</ToastTitle>
      </Toast>,
      { intent: "success" }
    );

  const handleUpdateJD = async (content: string) => {
    try {
      console.log(content);
      // You can modify this to pass the actual content and other required data
      const result = await createSuggestions({
        jobPostingId: formData.jobId,
        suggestedDescription: content,
        suggestedByUserId: currentUser.userID,
      });
      await refreshToken();
      await sendSuggestNewJDNotification(
        {
          ...formData,
          status: "Active",
          createdByUserId: currentUser.userID,
          reportingManager: formData.reportingManager, // guaranteed non-null here
        },
        currentUser,
        content,
        accessToken
      );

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

  return (
    <div className="mx-auto space-y-4">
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
            disabled={isLoadingJobPostings} // Add isFormDisabled() check only for EditJDForm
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
            disabled={isLoadingDepartments} // Add isFormDisabled() check only for EditJDForm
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
            {/* <Slider
              min={1}
              max={100}
              value={formData.numPositions}
              onChange={(_, data) =>
                handleSliderChange("numPositions", data.value)
              }
              aria-labelledby={positionsId}
            /> */}
            <SpinButton
              value={formData.numPositions}
              onChange={(e, data) => {
                if (data.value !== undefined && data.value !== null) {
                  handleSliderChange("numPositions", data.value);
                }
              }}
              min={1}
              // max={100}
              id={positionsId}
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
              // max={30}
              id={experienceId}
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
              onInput={(e: React.FormEvent<HTMLInputElement>) => {
                const inputValue = parseFloat(
                  (e.target as HTMLInputElement).value
                );
                if (!isNaN(inputValue) && inputValue >= 1) {
                  handleSliderChange("MinSalaryRange", inputValue);
                }
              }}
              onBlur={(e) => {
                const inputValue = parseFloat(e.target.value);
                if (!isNaN(inputValue) && inputValue >= 1) {
                  handleSliderChange("MinSalaryRange", inputValue);
                }
              }}
              min={1}
              step={1}
              id={useId("min-salary")}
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
              onInput={(e: React.FormEvent<HTMLInputElement>) => {
                const inputValue = parseFloat(
                  (e.target as HTMLInputElement).value
                );
                if (!isNaN(inputValue) && inputValue >= 1) {
                  handleSliderChange("MaxSalaryRange", inputValue);
                }
              }}
              onBlur={(e) => {
                const inputValue = parseFloat(e.target.value);
                if (!isNaN(inputValue) && inputValue >= 1) {
                  handleSliderChange("MaxSalaryRange", inputValue);
                }
              }}
              min={1}
              step={1}
              id={useId("max-salary")}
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
            disabled={isLoadingLocations} // Add isFormDisabled() check only for EditJDForm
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
            disabled={false}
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
          />
          <div className="flex items-center">
            <Rating
              color="marigold"
              max={5}
              value={newRating}
              onChange={handleNewRatingChange}
            />
            <span className="ml-2">{newRating}/5</span>
          </div>
          <FluentProvider>
            <Tooltip content="Add Skill" relationship="label">
              <Button icon={<Add24Regular />} onClick={addSkill} />
            </Tooltip>
          </FluentProvider>
        </div>

        {formData.skills.map((skill, index) => (
          <div key={index} className="flex gap-4 items-center">
            <Input
              value={skill.name}
              onChange={(e) => updateSkill(index, "name", e.target.value)}
              className="flex-1"
            />
            <div className="flex items-center">
              <Rating
                color="marigold"
                value={skill.rating}
                onChange={(e: any, data) =>
                  handleSkillRatingChange(index, e, data)
                }
              />
              <span className="ml-2">{skill.rating}/5</span>
            </div>
            <FluentProvider>
              <Tooltip content="Remove Skill" relationship="label">
                <Button
                  icon={<Delete24Regular />}
                  appearance="subtle"
                  onClick={() => removeSkill(index)}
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
          disabled={!!isJobDescriptionEnabled}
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
        {/* <Button
          appearance="secondary"
          type="submit"
          disabled={isSubmitting}
          onClick={handleDraft}
        >
          Save as Draft
        </Button> */}
        <Button
          appearance="primary"
          type="submit"
          disabled={isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </Button>
      </div>
      <Toaster toasterId={toasterId} />
    </div>
  );
}
