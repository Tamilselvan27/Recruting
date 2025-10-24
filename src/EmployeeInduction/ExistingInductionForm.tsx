import React, { useState, useEffect, useId, useRef, useMemo } from "react";
import {
  makeStyles,
  Input,
  Dropdown,
  Option,
  Button,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Checkbox,
  tokens,
  Field,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Textarea,
  Subtitle2,
  Body1,
  Body1Strong,
  SpinButton,
  Toast,
  ToastBody,
  ToastTitle,
  useToastController,
  Toaster,
  Avatar,
  Tag,
  Spinner,
  mergeClasses,
  FluentProvider,
  Caption1,
} from "@fluentui/react-components";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { useNavigate, useParams } from "react-router-dom";
import { Home20Regular } from "@fluentui/react-icons";
import { useAuth } from "../Auth/AuthProvider";
import inductionAPI, { InductionTask } from "../Services/EmployeeInduction";
import { getCombinedDepartments } from "../Services/Department";
import { fetchDesignation } from "../Services/GraphAPI";
import { getCombinedLocations } from "../Services/Location";

const useStyles = makeStyles({
  truncatedText: {
    overflowX: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  formContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  table: {
    width: "100%",
    minWidth: "600px",
  },
  formRow: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    "@media (min-width: 768px)": {
      flexDirection: "row",
    },
  },
  cell: {
    padding: "8px",
    verticalAlign: "top",
  },
  formField: {
    flex: 1,
    width: "100%",
    "@media (min-width: 768px)": {
      minWidth: "0",
    },
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
  },
  input: {
    width: "100%",
    minWidth: "100px",
  },
  mobileRow: {
    display: "flex",
    flexDirection: "column",
    borderBottom: "1px solid #ccc",
    padding: "10px 0",
  },
  mobileCell: {
    display: "flex",
    padding: "5px 0",
  },
  mobileLabel: {
    fontWeight: "bold",
    marginRight: "10px",
    minWidth: "40%",
  },
  mobileContent: {
    flex: 1,
  },
  mobileButtonContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "1rem",
  },
  error: {
    color: tokens.colorPaletteRedForeground1,
    fontSize: tokens.fontSizeBase200,
    marginTop: "4px",
  },
  loadingOverlay: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    backdropFilter: "blur(2px)",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "400px",
    flexDirection: "column",
    gap: "16px",
  },
});

interface FormData {
  employeeName: string;
  group: string;
  designation: string;
  location: string;
  mailId: string;
  doj: string;
  status: string;
}

interface TaskDetail extends InductionTask {
  taskDetailId?: string;
  completedAt?: Date | null;
}

// Loading skeleton component
const ExistingInductionSkeleton = () => {
  const styles = useStyles();
  return (
    <div className={styles.loadingContainer}>
      <Spinner label="Loading induction details..." labelPosition="below" />
    </div>
  );
};

import {
  Combobox,
  ComboboxProps,
  useComboboxFilter,
} from "@fluentui/react-components";
import { FC } from "react";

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
    <FluentProvider>
      {" "}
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
    </FluentProvider>
  );
};

const ExistingInductionForm = () => {
  const styles = useStyles();
  const formRef = useRef<HTMLFormElement>(null);
  const { Id } = useParams();
  const navigate = useNavigate();
  const { accessToken, currentUser }: any = useAuth();
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);

  const [formData, setFormData] = useState<FormData>({
    employeeName: "",
    group: "",
    designation: "",
    location: "",
    mailId: "",
    doj: "",
    status: "Yet to Onboard",
  });

  const [tasks, setTasks] = useState<TaskDetail[]>([]);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [departmentsContext, setDepartmentsContext] = useState<any[]>([]);
  const [locationsContext, setLocationsContext] = useState<any[]>([]);
  const [designationsContext, setDesignationsContext] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [inductionId, setInductionId] = useState<string>("");
  const [inductionCode, setInductionCode] = useState<string>("");
  const [initialStatus, setInitialStatus] = useState<string>("Yet to Onboard");
  const [statusChanged, setStatusChanged] = useState<boolean>(false);
  const [savedStatus, setSavedStatus] = useState<string>("Yet to Onboard");

  // Create a safe user info accessor function
  const getUserInfo = () => {
    console.log(currentUser);
    if (!currentUser) {
      return {
        userID: "",
        userName: "Unknown User",
        userEmailID: "",
        permissions: {
          dashboards: {
            inductionDashboard: "none", // Include both cases
          },
        },
        induction: {
          canManageInduction: false,
        },
      };
    }

    return {
      userID: currentUser.userID || currentUser.id || "",
      userName: currentUser.displayName || currentUser.name || "Unknown User",
      userEmailID: currentUser.email || currentUser.mail || "",
      permissions: {
        dashboards: {
          inductionDashboard:
            currentUser.permissions?.dashboards?.inductionDashboard || "none",
        },
      },
      induction: {
        canManageInduction:
          currentUser.induction?.canManageInduction ||
          currentUser.permissions?.induction?.canManageInduction ||
          false,
      },
    };
  };

  // Check if user can edit induction details
  const canEditInduction = useMemo(() => {
    const user = getUserInfo();

    console.log(savedStatus);
    console.log(user.induction.canManageInduction);
    return (
      user.induction.canManageInduction &&
      !["Cancelled", "Onboarded"].includes(savedStatus)
    );
  }, [currentUser, savedStatus]);

  // Check if tasks should be disabled
  const isTasksDisabled = useMemo(() => {
    return ["Cancelled", "Onboarded"].includes(savedStatus);
  }, [savedStatus]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      if (!Id || !accessToken) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // Load induction details first
        await loadInductionDetails();

        // Load dropdown data in parallel
        const [departments, locations, designations] = await Promise.all([
          getCombinedDepartments(),
          getCombinedLocations(),
          fetchDesignation(),
        ]);

        setDepartmentsContext(departments);
        setLocationsContext(locations);
        setDesignationsContext(designations);
      } catch (error) {
        console.error("Error loading data:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Error</ToastTitle>
            <ToastBody>Failed to load data</ToastBody>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [Id, accessToken]);

  const loadInductionDetails = async () => {
    if (!Id) return;

    try {
      const response = await inductionAPI.getInductionById(Id, accessToken);

      if (response.success && response.data) {
        const { induction, tasks: taskDetails } = response.data;

        // Set form data
        setFormData({
          employeeName: induction.EmployeeName || "",
          group: induction.Department || "",
          designation: induction.Designation || "",
          location: induction.Location || "",
          mailId: induction.EmployeeEmail || "",
          doj: induction.DateOfJoining || "",
          status: induction.Status || "Yet to Onboard",
        });

        setInductionId(induction.ID);
        setInductionCode(induction.InductionCode);
        setInitialStatus(induction.Status);
        setSavedStatus(induction.Status); // Set the saved status

        // Set tasks with proper mapping
        if (taskDetails && Array.isArray(taskDetails)) {
          // In the loadInductionDetails function, update the task mapping:
          const mappedTasks: TaskDetail[] = taskDetails.map((task: any) => {
            let assignedUsers = [];

            // Handle AssignedUsers field (capital A) from the API
            const assignedUsersData = task.AssignedUsers || task.assignedUsers;

            if (assignedUsersData) {
              if (typeof assignedUsersData === "string") {
                try {
                  assignedUsers = JSON.parse(assignedUsersData);
                } catch (e) {
                  console.error("Error parsing assignedUsers:", e);
                  assignedUsers = [];
                }
              } else if (Array.isArray(assignedUsersData)) {
                assignedUsers = assignedUsersData;
              } else if (typeof assignedUsersData === "object") {
                assignedUsers = [assignedUsersData];
              }
            }

            return {
              id: task.InductionTaskID,
              taskDetailId: task.ID,
              taskDescription: task.TaskDescription,
              isQuantity: task.Quantity > 0,
              quantity: task.Quantity || 0,
              isRequired: task.IsRequired,
              completed: task.IsCompleted,
              remarks: task.Remarks || "",
              assignedTo: task.AssignedTo || "",
              emailID: task.EmailID || "",
              assignedUsers,
              remainderDate: task.ReminderDate
                ? new Date(task.ReminderDate)
                : null,
              remainderCount: task.ReminderCount || 0,
              completedByName: task.CompletedByName || "",
              completedByEmailID: task.CompletedByEmail || "",
              completedAt: task.CompletedAt,
            };
          });

          console.log("Mapped tasks:", mappedTasks);
          setTasks(mappedTasks);
        } else {
          console.warn("No tasks found or taskDetails is not an array");
          setTasks([]);
        }
      }
    } catch (error) {
      console.error("Error loading induction details:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Error</ToastTitle>
          <ToastBody>Failed to load induction details</ToastBody>
        </Toast>,
        { intent: "error" }
      );
    }
  };

  const calculateRemainderDate = (doj: Date, remainderCount: number) => {
    const remainderDate = new Date(doj);
    remainderDate.setDate(remainderDate.getDate() + remainderCount);
    return remainderDate;
  };

  const handleInputChange = (
    field: keyof FormData,
    value: string | Date | null
  ) => {
    if (field === "employeeName" && typeof value === "string") {
      if (isValidName(value) || value === "") {
        setFormData((prevData) => ({ ...prevData, [field]: value }));
        setErrors((prevErrors) => ({ ...prevErrors, [field]: "" }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [field]: "Please enter only alphabets",
        }));
      }
    } else {
      setFormData((prevData) => ({ ...prevData, [field]: value }));
      setErrors((prevErrors) => ({ ...prevErrors, [field]: "" }));
    }

    if (field === "status") {
      setStatusChanged(true);
    }

    if (field === "doj" && value) {
      const dojDate = new Date(value);
      setTasks((prevTasks) =>
        prevTasks.map((task) => ({
          ...task,
          remainderDate: calculateRemainderDate(dojDate, task.remainderCount),
        }))
      );
    }
  };

  // Add this helper function after getUserInfo
  const isTaskAssignedToUser = (task: TaskDetail) => {
    const user = getUserInfo();

    // Check assignedUsers array
    if (task.assignedUsers && Array.isArray(task.assignedUsers)) {
      return task.assignedUsers.some((assignedUser: any) => {
        if (!assignedUser) return false;

        const assignedUserId = (
          assignedUser.id ||
          assignedUser.userID ||
          ""
        ).toLowerCase();
        const currentUserId = user.userID.toLowerCase();

        const assignedUserEmail = (assignedUser.email || "").toLowerCase();
        const currentUserEmail = user.userEmailID.toLowerCase();

        return (
          (assignedUserId &&
            currentUserId &&
            assignedUserId === currentUserId) ||
          (assignedUserEmail &&
            currentUserEmail &&
            assignedUserEmail === currentUserEmail)
        );
      });
    }

    // Check emailID field
    if (task.emailID && user.userEmailID) {
      const emails = task.emailID
        .toLowerCase()
        .split(";")
        .map((e) => e.trim());
      return emails.includes(user.userEmailID.toLowerCase());
    }

    // Check assignedTo field by name
    if (task.assignedTo && user.userName) {
      const assignedNames = task.assignedTo
        .split(";")
        .map((name) => name.trim().toLowerCase());
      const userName = user.userName.toLowerCase();
      return assignedNames.some(
        (name) =>
          name === userName ||
          name.includes(userName) ||
          userName.includes(name)
      );
    }

    return false;
  };

  // Add this helper function to check if user can edit a specific task
  const canEditTask = (task: TaskDetail) => {
    const user = getUserInfo();
    const permissions =
      user.permissions?.dashboards?.inductionDashboard || "none";

    // If task is already completed, no one can edit it
    if (task.completed) return false;

    // If tasks are disabled due to status, no one can edit
    if (isTasksDisabled) return false;

    // Check if task is assigned to user
    const isAssigned = isTaskAssignedToUser(task);

    // If task is assigned to user, they can edit it
    if (isAssigned) return true;

    // If task is not assigned but user has viewAll permission AND canManageInduction
    if (
      (permissions === "viewAll" || permissions === "ViewAll") &&
      user.induction.canManageInduction
    ) {
      return true;
    }

    return false;
  };

  const handleTaskChange = async (
    index: number,
    field: keyof TaskDetail,
    value: string | number | boolean
  ) => {
    // Prevent changes during submission
    if (isSubmitting) return;

    const task = tasks[index];
    if (!task.taskDetailId) return;

    const user = getUserInfo();

    // Update local state immediately
    setTasks((prevTasks) => {
      const updatedTasks = [...prevTasks];
      const updatedTask = { ...updatedTasks[index] };

      if (field === "quantity") {
        updatedTask.quantity = Math.max(0, Number(value));
      } else if (field === "completed") {
        updatedTask.completed = value as boolean;
        if (updatedTask.completed) {
          updatedTask.completedByName = user.userName;
          updatedTask.completedByEmailID = user.userEmailID;
          updatedTask.completedAt = new Date();

          // If status is "Yet to Onboard" and a task is completed, change to "In Progress"
          if (formData.status === "Yet to Onboard") {
            setFormData((prev) => ({ ...prev, status: "In Progress" }));
            setStatusChanged(true);
          }
        } else {
          updatedTask.completedByName = "";
          updatedTask.completedByEmailID = "";
          updatedTask.completedAt = undefined;
        }
      } else if (field === "remarks") {
        updatedTask.remarks = value as string;
      } else {
        (updatedTask[field] as any) = value;
      }

      updatedTasks[index] = updatedTask;
      return updatedTasks;
    });

    // If task is being marked as completed, update in backend
    if (field === "completed" && value === true) {
      try {
        await inductionAPI.updateTaskStatus(
          task.taskDetailId,
          {
            isCompleted: true,
            completedByUserID: user.userID,
            completedByName: user.userName,
            completedByEmail: user.userEmailID,
            remarks: task.remarks,
          },
          accessToken
        );

        // Check if all required tasks are completed
        const allRequiredTasksCompleted = tasks
          .filter((t) => t.isRequired)
          .every((t) => t.completed || (t === task && value === true));

        if (allRequiredTasksCompleted) {
          // Reload to get updated status
          await loadInductionDetails();
        }

        dispatchToast(
          <Toast>
            <ToastTitle>Success</ToastTitle>
            <ToastBody>Task updated successfully</ToastBody>
          </Toast>,
          { intent: "success" }
        );
      } catch (error) {
        console.error("Error updating task:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Error</ToastTitle>
            <ToastBody>Failed to update task</ToastBody>
          </Toast>,
          { intent: "error" }
        );
        // Revert the change
        await loadInductionDetails();
      }
    }
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidName = (name: string): boolean => {
    const nameRegex = /^[A-Za-z\s]+$/;
    return nameRegex.test(name);
  };

  const validateForm = () => {
    const newErrors: Partial<FormData> = {};
    if (!formData.employeeName.trim()) {
      newErrors.employeeName = "Employee name is required";
    } else if (!isValidName(formData.employeeName)) {
      newErrors.employeeName = "Please enter only alphabets";
    }
    if (!formData.group) newErrors.group = "Group is required";
    if (!formData.designation)
      newErrors.designation = "Designation is required";
    if (!formData.location) newErrors.location = "Location is required";
    if (!formData.mailId) {
      newErrors.mailId = "Email ID is required";
    } else if (!isValidEmail(formData.mailId)) {
      newErrors.mailId = "Please enter a valid email address";
    }
    if (!formData.doj) newErrors.doj = "Date of Joining is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    // Prevent double submission
    if (isSubmitting) return;

    if (!validateForm() || !inductionId) return;

    setIsSubmitting(true);
    try {
      const user = getUserInfo();

      // Update induction details
      const updateData = {
        employeeName: formData.employeeName,
        department: formData.group,
        designation: formData.designation,
        location: formData.location,
        dateOfJoining: formData.doj,
        status: formData.status,
        modifiedByUserId: user.userID,
      };

      await inductionAPI.updateInduction(inductionId, updateData, accessToken);

      // If status is being changed to "Onboarded", mark all tasks as completed
      if (formData.status === "Onboarded" && initialStatus !== "Onboarded") {
        const updatePromises = tasks
          .filter((task) => !task.completed && task.taskDetailId)
          .map((task) =>
            inductionAPI.updateTaskStatus(
              task.taskDetailId!,
              {
                isCompleted: true,
                completedByUserID: user.userID,
                completedByName: user.userName,
                completedByEmail: user.userEmailID,
                remarks:
                  task.remarks ||
                  "Marked as completed when status changed to Onboarded",
              },
              accessToken
            )
          );

        await Promise.all(updatePromises);
      }

      dispatchToast(
        <Toast>
          <ToastTitle>Success</ToastTitle>
          <ToastBody>Induction updated successfully</ToastBody>
        </Toast>,
        { intent: "success", timeout: 3000 }
      );

      // Reload the data to get the latest state
      await loadInductionDetails();
      setStatusChanged(false);
      setSavedStatus(formData.status); // Update saved status after successful save
    } catch (error) {
      console.error("Error updating induction:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Error</ToastTitle>
          <ToastBody>Failed to update induction</ToastBody>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter tasks based on user permissions
  // Filter tasks based on user permissions
  const filteredTasks = useMemo(() => {
    const user = getUserInfo();

    // Get the permission value, checking both lowercase and uppercase versions
    const permissions =
      user.permissions?.dashboards?.inductionDashboard || "none";

    console.log("Current user:", {
      userID: user.userID,
      userName: user.userName,
      userEmailID: user.userEmailID,
      permissions: permissions,
      canManageInduction: user.induction.canManageInduction,
    });
    console.log("All tasks:", tasks);

    // If user has viewAll permission or can manage induction, show all tasks
    if (permissions === "viewAll" || permissions === "ViewAll") {
      console.log("User has viewAll permission - showing all tasks");
      return tasks;
    }

    // If user has viewMy permission, filter tasks assigned to the user
    if (permissions === "viewMy" || permissions === "ViewMy") {
      const filteredTasksList = tasks.filter((task) => {
        // First, try to parse assignedUsers if it exists
        let assignedUsersList = [];

        // Handle the assignedUsers field which might be an array or need parsing
        if (task.assignedUsers) {
          if (Array.isArray(task.assignedUsers)) {
            assignedUsersList = task.assignedUsers;
          } else if (typeof task.assignedUsers === "string") {
            try {
              assignedUsersList = JSON.parse(task.assignedUsers);
            } catch (e) {
              console.error("Error parsing assignedUsers:", e);
            }
          }
        }

        // Check if current user is in the assigned users list
        const isUserAssigned = assignedUsersList.some((assignedUser: any) => {
          if (!assignedUser) return false;

          // Check by user ID (case-insensitive)
          const assignedUserId = (
            assignedUser.id ||
            assignedUser.userID ||
            ""
          ).toLowerCase();
          const currentUserId = user.userID.toLowerCase();

          if (
            assignedUserId &&
            currentUserId &&
            assignedUserId === currentUserId
          ) {
            return true;
          }

          // Check by email (case-insensitive)
          const assignedUserEmail = (assignedUser.email || "").toLowerCase();
          const currentUserEmail = user.userEmailID.toLowerCase();

          if (
            assignedUserEmail &&
            currentUserEmail &&
            assignedUserEmail === currentUserEmail
          ) {
            return true;
          }

          return false;
        });

        if (isUserAssigned) {
          console.log(
            `Task "${task.taskDescription}" is assigned to current user`
          );
          return true;
        }

        // Fallback: Check the emailID field if it exists
        if (task.emailID && user.userEmailID) {
          const emails = task.emailID
            .toLowerCase()
            .split(";")
            .map((e) => e.trim());
          const userEmail = user.userEmailID.toLowerCase();
          const isAssignedByEmail = emails.includes(userEmail);

          if (isAssignedByEmail) {
            console.log(
              `Task "${task.taskDescription}" is assigned to user by email`
            );
            return true;
          }
        }

        // Fallback: Check assignedTo field by name
        if (task.assignedTo && user.userName) {
          const assignedNames = task.assignedTo
            .split(";")
            .map((name) => name.trim().toLowerCase());
          const userName = user.userName.toLowerCase();

          const isAssignedByName = assignedNames.some(
            (name) =>
              name === userName ||
              name.includes(userName) ||
              userName.includes(name)
          );

          if (isAssignedByName) {
            console.log(
              `Task "${task.taskDescription}" is assigned to user by name`
            );
            return true;
          }
        }

        return false;
      });

      console.log(
        `Filtered ${filteredTasksList.length} tasks for viewMy permission`
      );
      return filteredTasksList;
    }

    // If no specific permission or permission is 'none', return empty array
    console.log("No matching permission, returning empty array");
    return [];
  }, [tasks, currentUser]);

  // Show loading skeleton while data is being fetched
  if (isLoading) {
    return <ExistingInductionSkeleton />;
  }

  // Show error if no ID provided
  if (!Id) {
    return (
      <div className={styles.loadingContainer}>
        <Body1>Invalid induction ID</Body1>
        <Button appearance="primary" onClick={() => navigate("/inductions")}>
          Back to Inductions
        </Button>
      </div>
    );
  }

  return (
    <div>
      {isSubmitting && (
        <div className={styles.loadingOverlay}>
          <Spinner label="Updating induction..." labelPosition="below" />
        </div>
      )}

      <div className="mb-6">
        <div>
          <Subtitle2>Employee Induction Details</Subtitle2>
          <br />
          <Body1 className="text-gray-600">
            View and update employee induction information
          </Body1>
          {/* {inductionCode && (
            <Body1 className="text-gray-500">
              Induction Code: {inductionCode}
            </Body1>
          )} */}
        </div>
      </div>

      <form ref={formRef}>
        <div className={styles.formContainer}>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <Field
              key={`employeeName-${resetKey}`}
              orientation="horizontal"
              label="Employee Name"
              required
              className={styles.formField}
              validationState={errors.employeeName ? "error" : "none"}
              validationMessage={errors.employeeName}
            >
              <Input
                placeholder="Enter Employee Name"
                value={formData.employeeName}
                onChange={(e) =>
                  handleInputChange("employeeName", e.target.value)
                }
                disabled={!canEditInduction || isSubmitting}
              />
            </Field>

            <FilterCombobox
              key={`group-${resetKey}`}
              label="Group"
              options={departmentsContext.map((group: any) => group.Name)}
              value={formData.group}
              onChange={(value) => handleInputChange("group", value)}
              placeholder="Select or type group"
              required
              disabled={!canEditInduction || isSubmitting}
              validationState={errors.group ? "error" : "none"}
              validationMessage={errors.group}
            />
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <FilterCombobox
              key={`designation-${resetKey}`}
              label="Designation"
              options={designationsContext.map(
                (designation: any) => designation.title
              )}
              value={formData.designation}
              onChange={(value) => handleInputChange("designation", value)}
              placeholder="Select or type designation"
              required
              disabled={!canEditInduction || isSubmitting}
              validationState={errors.designation ? "error" : "none"}
              validationMessage={errors.designation}
            />
            <FilterCombobox
              key={`location-${resetKey}`}
              label="Location"
              options={locationsContext.map((location: any) => location.Name)}
              value={formData.location}
              onChange={(value) => handleInputChange("location", value)}
              placeholder="Select or type location"
              required
              disabled={!canEditInduction || isSubmitting}
              validationState={errors.location ? "error" : "none"}
              validationMessage={errors.location}
            />
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <Field
              key={`mailId-${resetKey}`}
              orientation="horizontal"
              label="Email ID"
              required
              className={styles.formField}
              validationState={errors.mailId ? "error" : "none"}
              validationMessage={errors.mailId}
            >
              <Input
                placeholder="Enter Personal Email ID"
                value={formData.mailId}
                onChange={(e) => handleInputChange("mailId", e.target.value)}
                disabled={true} // Email should not be editable
              />
            </Field>
            <Field
              key={`doj-${resetKey}`}
              orientation="horizontal"
              label="Date of Joining"
              required
              className={styles.formField}
              validationState={errors.doj ? "error" : "none"}
              validationMessage={errors.doj}
            >
              <FluentProvider>
                <DatePicker
                  className="w-full"
                  placeholder="Select Date of Joining"
                  onSelectDate={(date) =>
                    handleInputChange("doj", date ? new Date(date) : "")
                  }
                  value={formData.doj ? new Date(formData.doj) : null}
                  disabled={!canEditInduction || isSubmitting}
                />
              </FluentProvider>
            </Field>
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <Field
              key={`status-${resetKey}`}
              orientation="horizontal"
              label="Status"
              className={styles.formField}
              validationState={errors.status ? "error" : "none"}
              validationMessage={errors.status}
            >
              <FluentProvider>
                <Dropdown
                  className="w-full"
                  value={formData.status}
                  selectedOptions={[formData.status]}
                  onOptionSelect={(e, data) =>
                    handleInputChange("status", data.optionValue || "")
                  }
                  disabled={!canEditInduction || isSubmitting}
                >
                  <Option key="Yet to Onboard" value="Yet to Onboard">
                    Yet to Onboard
                  </Option>
                  <Option key="In Progress" value="In Progress">
                    In Progress
                  </Option>
                  <Option key="Onboarded" value="Onboarded">
                    Onboarded
                  </Option>
                  <Option key="Cancelled" value="Cancelled">
                    Cancelled
                  </Option>
                </Dropdown>
              </FluentProvider>
            </Field>
            <div></div>
          </div>
        </div>
      </form>

      <div className="space-y-2 py-6">
        <div>
          <Subtitle2>Task Status ({filteredTasks.length} tasks)</Subtitle2>

          {filteredTasks.length === 0 && (
            <Caption1 className="text-gray-500 !block">
              {tasks.length === 0
                ? "No tasks found for this induction."
                : "No tasks assigned to you or no permission to view tasks."}
            </Caption1>
          )}
        </div>
        <div>
          <Table size="small" className={styles.table}>
            <TableHeader
              style={{
                backgroundColor: tokens.colorNeutralShadowAmbientLighter,
              }}
            >
              <TableRow>
                <TableHeaderCell
                  style={{ width: "200px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Task Description</Body1Strong>
                </TableHeaderCell>
                <TableHeaderCell
                  style={{ width: "200px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Task Owner</Body1Strong>
                </TableHeaderCell>
                <TableHeaderCell
                  style={{ width: "80px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Quantity</Body1Strong>
                </TableHeaderCell>
                <TableHeaderCell
                  style={{ width: "150px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Completed By</Body1Strong>
                </TableHeaderCell>

                <TableHeaderCell
                  style={{ width: "200px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Remarks</Body1Strong>
                </TableHeaderCell>
                <TableHeaderCell
                  style={{ width: "100px" }}
                  className={styles.cell}
                >
                  <Body1Strong>Completed</Body1Strong>
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map((task, index) => {
                return (
                  <TableRow key={task.taskDetailId || task.id}>
                    <TableCell
                      style={{ width: "200px" }}
                      className={styles.cell}
                    >
                      <Body1Strong>{task.taskDescription}</Body1Strong>
                    </TableCell>
                    <TableCell
                      style={{ width: "200px" }}
                      className={styles.cell}
                    >
                      <div className="flex gap-1 flex-col">
                        {task.assignedUsers && task.assignedUsers.length > 0 ? (
                          task.assignedUsers.map((user: any) => (
                            <Tag
                              size="small"
                              key={
                                user.id ||
                                user.email ||
                                Math.random().toString()
                              }
                              shape="rounded"
                              media={
                                <Avatar
                                  aria-hidden
                                  name={user.name || "Unknown"}
                                  color="colorful"
                                />
                              }
                              value={user.name || "Unknown"}
                            >
                              {user.name || "Unknown"}
                            </Tag>
                          ))
                        ) : task.assignedTo ? (
                          task.assignedTo
                            .split(";")
                            .filter((name: string) => name.trim())
                            .map((name: string) => (
                              <Tag
                                size="small"
                                key={name}
                                shape="rounded"
                                media={
                                  <Avatar
                                    aria-hidden
                                    name={name}
                                    color="colorful"
                                  />
                                }
                                value={name}
                              >
                                {name}
                              </Tag>
                            ))
                        ) : (
                          <span>No assignees</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell
                      style={{ width: "80px" }}
                      className={styles.cell}
                    >
                      <Body1>{task.quantity || "-"}</Body1>
                    </TableCell>
                    <TableCell
                      style={{ width: "150px" }}
                      className={styles.cell}
                    >
                      {task.completedByName ? (
                        <Tag
                          size="small"
                          shape="rounded"
                          media={
                            <Avatar
                              aria-hidden
                              name={task.completedByName}
                              color="colorful"
                            />
                          }
                        >
                          {task.completedByName}
                        </Tag>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell
                      style={{ width: "200px" }}
                      className={styles.cell}
                    >
                      <Textarea
                        className={styles.input}
                        value={task.remarks || ""}
                        placeholder="Comments"
                        onChange={(e) =>
                          handleTaskChange(index, "remarks", e.target.value)
                        }
                        disabled={!canEditTask(task)}
                      />
                    </TableCell>
                    <TableCell
                      style={{ width: "100px" }}
                      className={styles.cell}
                    >
                      {task.completed ? (
                        <Body1>
                          {task.completedAt
                            ? new Date(task.completedAt).toLocaleDateString()
                            : "Completed"}
                        </Body1>
                      ) : (
                        <Checkbox
                          checked={task.completed}
                          onChange={(e, data) =>
                            handleTaskChange(index, "completed", data.checked)
                          }
                          disabled={!canEditTask(task)}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className={styles.buttonContainer}>
        <Button appearance="secondary" onClick={() => navigate("/induction")}>
          Cancel
        </Button>
        <Button
          appearance="primary"
          onClick={handleSubmit}
          disabled={
            isSubmitting ||
            !canEditInduction ||
            (!statusChanged && initialStatus !== "Yet to Onboard")
          }
        >
          {isSubmitting ? "Updating..." : "Update"}
        </Button>
      </div>
      <Toaster toasterId={toastId} />
    </div>
  );
};

export default ExistingInductionForm;
