import React, { useState, useEffect, useId, useRef } from "react";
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
  FluentProvider,
} from "@fluentui/react-components";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Auth/AuthProvider";
import inductionAPI, {
  createInductionNotification,
  InductionTask,
} from "../Services/EmployeeInduction";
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
    zIndex: 1,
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

// Loading skeleton component
const EmployeeInductionSkeleton = () => {
  const styles = useStyles();
  return (
    <div className={styles.loadingContainer}>
      <Spinner
        label="Loading employee induction form..."
        labelPosition="below"
      />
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

const EmployeeInductionForm = () => {
  const styles = useStyles();
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState<FormData>({
    employeeName: "",
    group: "",
    designation: "",
    location: "",
    mailId: "",
    doj: "",
    status: "Yet to Onboard",
  });
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<InductionTask[]>([]);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [departmentsContext, setDepartmentsContext] = useState<any[]>([]);
  const [locationsContext, setLocationsContext] = useState<any[]>([]);
  const [designationsContext, setDesignationsContext] = useState<any[]>([]);
  const toastId = useId();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const { dispatchToast } = useToastController(toastId);
  const { accessToken, currentUser, refreshToken }: any = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        setFormData((prevData: any) => ({
          ...prevData,
        }));

        // Fetch tasks using the API
        const tasksData = await inductionAPI.getInductionTasks(accessToken);

        setTasks(
          tasksData.map((task: any) => ({
            id: task.id,
            taskDescription: task.taskDescription,
            isQuantity: task.quantity,
            quantity: task.quantity ? 1 : 0,
            isRequired: true,
            completed: false,
            remarks: "",
            assignedTo: task.assignedTo || "",
            emailID: task.emailID || "",
            assignedUsers: task.assignedUsers || [],
            remainderDate: null,
            remainderCount: task.days,
            completedByName: "",
            completedByEmailID: "",
            completedByUserID: "",
            completedAt: null,
          }))
        );

        // Fetch departments, locations, and designations in parallel
        const [departments, locations, designations] = await Promise.all([
          getCombinedDepartments(),
          getCombinedLocations(),
          fetchDesignation(),
        ]);

        setDepartmentsContext(departments);
        setLocationsContext(locations);
        setDesignationsContext(designations);
      } catch (error) {
        console.error("Error fetching data:", error);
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

    if (accessToken) {
      fetchData();
    }
  }, [accessToken]);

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

  const handleTaskChange = (
    index: number,
    field: keyof InductionTask,
    value: string | number | boolean
  ) => {
    setTasks((prevTasks) => {
      const updatedTasks = [...prevTasks];
      const updatedTask = { ...updatedTasks[index] };
      console.log(field);
      console.log(currentUser);
      if (field === "quantity") {
        updatedTask.quantity = Math.max(0, Number(value));
      } else if (field === "completed") {
        updatedTask.completed = value as boolean;
        if (updatedTask.completed) {
          updatedTask.completedByName = currentUser.displayName;
          updatedTask.completedByEmailID = currentUser.email;
          updatedTask.completedByUserID = currentUser.userID;
          updatedTask.completedAt = new Date();
        } else {
          updatedTask.completedByName = "";
          updatedTask.completedByEmailID = "";
          updatedTask.completedByUserID = "";
          updatedTask.completedAt = null;
        }
      } else {
        (updatedTask[field] as any) = value;
      }

      updatedTasks[index] = updatedTask;
      return updatedTasks;
    });
  };

  const resetForm = () => {
    setFormData({
      employeeName: "",
      group: "",
      designation: "",
      location: "",
      mailId: "",
      doj: "",
      status: "Yet to Onboard",
    });

    // Reset tasks
    setTasks((prevTasks) =>
      prevTasks.map((task) => ({
        ...task,
        quantity: task.isQuantity ? 1 : 0,
        isRequired: true,
        completed: false,
        completedByName: "",
        completedByEmailID: "",
        remarks: "",
        remainderDate: null,
      }))
    );

    // Clear errors
    setErrors({});

    // Reset form fields
    setResetKey((prevKey) => prevKey + 1);
    if (formRef.current) {
      formRef.current.reset();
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

    // Check if at least one task is required
    const hasRequiredTask = tasks.some((task) => task.isRequired);
    if (!hasRequiredTask) {
      dispatchToast(
        <Toast>
          <ToastTitle>Validation Error</ToastTitle>
          <ToastBody>At least one task must be marked as required</ToastBody>
        </Toast>,
        { intent: "warning" }
      );
      return false;
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    // Prevent double submission
    if (isSubmitting) {
      return;
    }

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        // Validate email first
        const validationResponse = await inductionAPI.validateInductionDetails(
          formData.mailId,
          accessToken
        );

        if (validationResponse && validationResponse.length > 0) {
          dispatchToast(
            <Toast>
              <ToastTitle>Error</ToastTitle>
              <ToastBody>
                An Induction request for this email already exists. Please check
                and try again.
              </ToastBody>
            </Toast>,
            { intent: "error" }
          );
          return;
        }

        // Filter tasks that are required
        const filteredTasks = tasks.filter((task) => task.isRequired);
        await refreshToken().then(async (result: any) => {
          // Submit induction
          // const response = await inductionAPI.submitInduction(
          //   formData,
          //   filteredTasks,
          //   currentUser.userID,
          //   accessToken
          // );

          // if (response.success) {
          //   dispatchToast(
          //     <Toast>
          //       <ToastTitle>Success</ToastTitle>
          //       <ToastBody>Induction request submitted successfully</ToastBody>
          //     </Toast>,
          //     { timeout: 5000, intent: "success" }
          //   );

          //   resetForm();
          //   setTimeout(() => {
          //     navigate("/induction");
          //   }, 3000);
          // }
          console.log(formData);
          console.log(currentUser);

          await createInductionNotification(formData, currentUser, accessToken);
        });
      } catch (error) {
        console.error("Error submitting form:", error);
        dispatchToast(
          <Toast>
            <ToastTitle>Error</ToastTitle>
            <ToastBody>
              An error occurred while submitting the induction request
            </ToastBody>
          </Toast>,
          { intent: "error" }
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      dispatchToast(
        <Toast>
          <ToastTitle>Validation Error</ToastTitle>
          <ToastBody>Please fill in all required fields</ToastBody>
        </Toast>,
        { intent: "warning" }
      );
    }
  };

  // Show loading skeleton while data is being fetched
  if (isLoading) {
    return <EmployeeInductionSkeleton />;
  }

  return (
    <div>
      <div>
        {isSubmitting && (
          <div className={styles.loadingOverlay}>
            <Spinner
              label="Submitting induction request..."
              labelPosition="below"
            />
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center justify-between ">
            <Subtitle2>Employee Induction Form</Subtitle2>
          </div>
          <Body1 className="text-gray-600">
            Please fill in your employment details accurately
          </Body1>
        </div>
        <form ref={formRef}>
          <div className={styles.formContainer}>
            <div className="grid md:grid-cols-2 grid-col-1 gap-6">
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
                  disabled={isSubmitting}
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
                disabled={isSubmitting}
                validationState={errors.group ? "error" : "none"}
                validationMessage={errors.group}
              />
            </div>
            <div className="grid md:grid-cols-2 grid-col-1  gap-6">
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                validationState={errors.location ? "error" : "none"}
                validationMessage={errors.location}
              />
            </div>
            <div className="grid md:grid-cols-2 grid-col-1  gap-6">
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
                  disabled={isSubmitting}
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
                  {" "}
                  <DatePicker
                    placeholder="Select Date of Joining"
                    onSelectDate={(date) =>
                      handleInputChange("doj", date ? new Date(date) : "")
                    }
                    style={{ width: "100%" }}
                    value={formData.doj ? new Date(formData.doj) : null}
                    disabled={isSubmitting}
                  />
                </FluentProvider>
              </Field>
            </div>
            <div className="grid md:grid-cols-2 grid-col-1  gap-6">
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
                    button={
                      <span className={styles.truncatedText}>
                        {formData.status}
                      </span>
                    }
                    style={{ width: "100%" }}
                    disabled
                    onOptionSelect={(e, data) =>
                      handleInputChange("status", data.selectedOptions[0])
                    }
                  >
                    <Option key="Yet to Onboard" value="Yet to Onboard">
                      Yet to Onboard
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
            <Subtitle2>Task Status</Subtitle2>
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
                    style={{ width: "70px" }}
                    className={styles.cell}
                  >
                    <Body1Strong>Required</Body1Strong>
                  </TableHeaderCell>
                  <TableHeaderCell
                    style={{ width: "70px" }}
                    className={styles.cell}
                  >
                    <Body1Strong>Completed</Body1Strong>
                  </TableHeaderCell>
                  <TableHeaderCell
                    style={{ width: "200px" }}
                    className={styles.cell}
                  >
                    <Body1Strong>Remarks</Body1Strong>
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task, index) => (
                  <TableRow key={task.id}>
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
                        {task.assignedUsers && task.assignedUsers.length > 0
                          ? task.assignedUsers.map((user: any) => (
                              <Tag
                                size="small"
                                key={user.id}
                                shape="rounded"
                                media={
                                  <Avatar
                                    aria-hidden
                                    name={user.name}
                                    color="colorful"
                                  />
                                }
                                value={user.name}
                              >
                                {user.name}
                              </Tag>
                            ))
                          : task.assignedTo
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
                              ))}
                      </div>
                    </TableCell>
                    <TableCell
                      style={{ width: "80px" }}
                      className={styles.cell}
                    >
                      <SpinButton
                        value={task.quantity}
                        min={1}
                        step={1}
                        disabled={!task.isQuantity || isSubmitting}
                        onChange={(e, data) =>
                          handleTaskChange(
                            index,
                            "quantity",
                            Number(data.value) || 0
                          )
                        }
                      />
                    </TableCell>
                    <TableCell
                      style={{ width: "70px" }}
                      className={styles.cell}
                    >
                      <Checkbox
                        checked={task.isRequired}
                        disabled={isSubmitting}
                        onChange={(e, data) =>
                          handleTaskChange(index, "isRequired", data.checked)
                        }
                      />
                    </TableCell>
                    <TableCell
                      style={{ width: "70px" }}
                      className={styles.cell}
                    >
                      <Checkbox
                        checked={task.completed}
                        disabled={isSubmitting}
                        onChange={(e, data) =>
                          handleTaskChange(index, "completed", data.checked)
                        }
                      />
                    </TableCell>
                    <TableCell
                      style={{ width: "200px" }}
                      className={styles.cell}
                    >
                      <Textarea
                        className={styles.input}
                        value={task.remarks}
                        placeholder="Comments"
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleTaskChange(index, "remarks", e.target.value)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className={styles.buttonContainer}>
          <Button
            appearance="secondary"
            onClick={resetForm}
            disabled={isSubmitting}
          >
            Reset
          </Button>
          <Button
            appearance="primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Spinner size="tiny" style={{ marginRight: "8px" }} />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </div>
      <Toaster toasterId={toastId} />
    </div>
  );
};

export default EmployeeInductionForm;
