import React, { useState, useEffect, useId } from "react";
import {
  Button,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Input,
  makeStyles,
  Switch,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Body1Strong,
  Toast,
  ToastTitle,
  ToastBody,
  useToastController,
  Toaster,
  Body1,
  Spinner,
  tokens,
  Field,
  Card,
  Text,
  Badge,
  Subtitle2,
  Caption1,
  FluentProvider,
  Textarea,
} from "@fluentui/react-components";
import {
  DismissFilled,
  AddCircle20Regular,
  Save20Regular,
  Home20Regular,
  CheckmarkCircle20Regular,
  ErrorCircle20Regular,
  ChevronUpRegular,
  ChevronDownRegular,
  CalendarRegular,
  MoneyRegular,
  TextDescriptionRegular,
  TaskListSquareAddRegular,
} from "@fluentui/react-icons";
import { nanoid } from "nanoid";
import { useAuth } from "../../Auth/AuthProvider";

// Import the API functions
import {
  getFinanceActivities,
  createFinanceActivity,
  updateFinanceActivity,
  deleteFinanceActivity,
  FinanceActivity as APIFinanceActivity,
  FinanceActivityStatus,
  CreateFinanceActivityData,
  UpdateFinanceActivityData,
} from "../../Services/FinanceManagement"; // Adjust path as needed

// Extend the API FinanceActivity interface for local state management
interface FinanceActivity
  extends Omit<
    APIFinanceActivity,
    "id" | "createdByUserId" | "modifiedByUserId"
  > {
  id: string;
  title: string;
  description: string;
  status: FinanceActivityStatus | undefined;
  createdByUserId?: string;
  modifiedByUserId?: string;
  createdAt: string;
  modifiedAt?: string;
  isNew?: boolean;
}

interface FinanceActivityError {
  title?: string;
}

interface Props {
  renderHamburger: () => React.ReactNode;
  navDrawerType: string;
}

interface SortConfig {
  key: keyof FinanceActivity;
  direction: "asc" | "desc";
}

const useStyles = makeStyles({
  truncatedText: {
    overflowX: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  container: {
    overflowX: "auto",
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1vw",
    marginBottom: "1rem",
  },
  table: {
    width: "100%",
    minWidth: "600px",
  },
  cell: {
    padding: "8px",
    verticalAlign: "left",
    textAlign: "left",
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
    minWidth: "250px",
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
  loadingOverlay: {
    backgroundColor: tokens.colorNeutralBackground4,
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
});

function FinanceActivityManagement() {
  const styles = useStyles();
  const [financeActivities, setFinanceActivities] = useState<FinanceActivity[]>(
    []
  );
  const [errors, setErrors] = useState<{ [key: string]: FinanceActivityError }>(
    {}
  );
  const [isEditMode, setIsEditMode] = useState(false);

  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(true);
  const { accessToken, currentUser }: any = useAuth();

  useEffect(() => {
    fetchFinanceActivities();
  }, [accessToken]);

  const fetchFinanceActivities = async () => {
    setIsLoading(true);
    try {
      const response: any = await getFinanceActivities({
        pageSize: 100, // Get all activities for now
        sortBy: "CreatedAt",
        sortDirection: "DESC",
      });
      console.log(response);
      if (response.success && response.data) {
        const activitiesWithTimestamps = response.data.financeActivities.map(
          (activity: any) => ({
            ...activity,
            createdByUserID: activity.createdByUserId,
            modifiedByUserID: activity.modifiedByUserId,
            createdAt: activity.createdAt || new Date().toISOString(),
            modifiedAt: activity.modifiedAt || new Date().toISOString(),
            status: activity.status || ("Active" as FinanceActivityStatus),
          })
        );
        setFinanceActivities(activitiesWithTimestamps);
      } else {
        showToast(
          "error",
          "Error fetching finance activities",
          response.message
        );
      }
    } catch (error) {
      console.error("Error fetching finance activities:", error);
      showToast(
        "error",
        "Error fetching finance activities",
        "Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const addFinanceActivity = () => {
    const newActivity: FinanceActivity = {
      id: nanoid(),
      title: "",
      description: "",
      isNew: true,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      status: "Draft" as FinanceActivityStatus,
    };
    setFinanceActivities([...financeActivities, newActivity]);
  };

  const showToast = (
    intent: "success" | "error" = "success",
    title: string,
    body?: string
  ) => {
    dispatchToast(
      <Toast>
        <ToastTitle
          media={
            intent === "success" ? (
              <CheckmarkCircle20Regular />
            ) : (
              <ErrorCircle20Regular />
            )
          }
        >
          {title}
        </ToastTitle>
        {body && <ToastBody>{body}</ToastBody>}
      </Toast>,
      { intent, toastId, timeout: 5000 }
    );
  };

  const validateActivityTitle = (id: string, title: string): boolean => {
    if (!title.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: { ...prevErrors[id], title: "Activity name cannot be empty" },
      }));
      return false;
    }

    const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
    if (specialCharRegex.test(title)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: {
          ...prevErrors[id],
          title: "Special characters are not allowed in the activity name",
        },
      }));
      return false;
    }

    const isDuplicate = financeActivities.some(
      (activity) =>
        activity.id !== id &&
        activity.title.toLowerCase() === title.toLowerCase()
    );

    if (isDuplicate) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: { ...prevErrors[id], title: "Activity name already exists" },
      }));
      showToast("error", "Duplicate activity name", title);
      return false;
    }

    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (newErrors[id]) {
        delete newErrors[id].title;
        if (Object.keys(newErrors[id]).length === 0) {
          delete newErrors[id];
        }
      }
      return newErrors;
    });

    return true;
  };

  const validateAllActivities = () => {
    let isValid = true;
    financeActivities.forEach((activity) => {
      if (!validateActivityTitle(activity.id, activity.title)) {
        isValid = false;
      }
    });
    setIsFormValid(isValid);
    return isValid;
  };

  useEffect(() => {
    validateAllActivities();
  }, [financeActivities]);

  const handleInputChange = (
    id: string,
    field: keyof FinanceActivity,
    value: string
  ) => {
    const updatedActivities = financeActivities.map((activity) =>
      activity.id === id
        ? {
            ...activity,
            [field]: value,
            modifiedAt: new Date().toISOString(),
          }
        : activity
    );
    setFinanceActivities(updatedActivities);

    if (field === "title") {
      validateActivityTitle(id, value);
    }
  };

  const saveAllActivities = async () => {
    if (!validateAllActivities()) {
      showToast(
        "error",
        "Validation Error",
        "Please fix the errors before saving."
      );
      return;
    }

    setIsSaving(true);
    let hasErrors = false;

    for (const activity of financeActivities) {
      try {
        if (activity.isNew) {
          const createData: CreateFinanceActivityData = {
            title: activity.title,
            description: activity.description || "",
            status: "Active" as FinanceActivityStatus,
            createdByUserId: currentUser?.userID || "",
          };

          const response = await createFinanceActivity(createData);

          if (response.success) {
            showToast(
              "success",
              "Success",
              "Finance Activity added successfully."
            );
          } else {
            throw new Error(response.message);
          }
        } else {
          const updateData: UpdateFinanceActivityData = {
            title: activity.title,
            description: activity.description || "",
            status: activity.status || ("Active" as FinanceActivityStatus),
            modifiedByUserId: currentUser?.userID || "",
          };

          const response = await updateFinanceActivity(activity.id, updateData);

          if (response.success) {
            showToast(
              "success",
              "Success",
              "Finance Activity updated successfully."
            );
          } else {
            throw new Error(response.message);
          }
        }
      } catch (error) {
        showToast(
          "error",
          "Error",
          `Error saving activity "${activity.title}": ${error}`
        );
        console.error("Error saving activity:", error);
        hasErrors = true;
      }
    }

    if (!hasErrors) {
      showToast(
        "success",
        "Success",
        "All finance activities saved successfully."
      );
    }
    await fetchFinanceActivities();
    setIsSaving(false);
  };

  const handleDeleteActivity = async (id: string) => {
    setDeletingId(id);
    const activityToDelete = financeActivities.find(
      (activity) => activity.id === id
    );

    if (activityToDelete?.isNew) {
      setFinanceActivities((prevActivities) =>
        prevActivities.filter((activity) => activity.id !== id)
      );
      showToast("success", "Success", "New activity removed successfully.");
    } else {
      try {
        const response = await deleteFinanceActivity(
          id,
          currentUser?.userID || ""
        );

        if (response.success) {
          await fetchFinanceActivities();
          showToast(
            "success",
            "Success",
            "Finance Activity deleted successfully."
          );
        } else {
          throw new Error(response.message);
        }
      } catch (error) {
        console.error("Error deleting activity:", error);
        showToast("error", "Error", `Error deleting activity: ${error}`);
      }
    }
    setDeletingId(null);
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const handleSort = (key: keyof FinanceActivity) => {
    let direction: "asc" | "desc" = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortedActivities = () => {
    if (!sortConfig) return financeActivities;

    return [...financeActivities].sort((a, b) => {
      const aValue: any = a[sortConfig.key];
      const bValue: any = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Spinner />
          <Text style={{ marginTop: "16px", color: "#666" }}>
            Loading finance activities...
          </Text>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className="px-2">
        <div className="space-y-4">
          {/* Header */}

          <div className="flex items-center justify-between w-full">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Subtitle2>
                  Finance Activity Management &nbsp; ({financeActivities.length}
                  )
                </Subtitle2>
              </div>
              <Caption1 className="text-gray-600">
                Manage finance activities for your organization
              </Caption1>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  checked={isEditMode}
                  onChange={toggleEditMode}
                  label={
                    <span className="text-sm font-medium">
                      {isEditMode ? "Edit Mode" : "View Mode"}
                    </span>
                  }
                />
              </div>
              <Button
                icon={<AddCircle20Regular />}
                appearance="primary"
                onClick={addFinanceActivity}
                disabled={!isEditMode}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Add Activity
              </Button>
            </div>
          </div>

          <div></div>

          {/* Table */}

          <Card className="shadow-lg rounded-xl border-0 overflow-hidden bg-white">
            <div className="max-h-[600px] overflow-auto">
              <Table sortable className="w-full">
                <TableHeader className="sticky top-0 z-10 bg-white border-b border-gray-200">
                  <TableRow className="bg-gray-50/80 backdrop-blur-sm">
                    <TableHeaderCell className="px-6 py-4 w-16">
                      <Body1Strong className="text-gray-700">#</Body1Strong>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4 min-w-[200px]"
                      onClick={() => handleSort("title")}
                    >
                      <div className="flex items-center gap-2">
                        <MoneyRegular className="w-4 h-4 text-green-600" />
                        <Body1Strong className="text-gray-700">
                          Name
                        </Body1Strong>
                        {sortConfig?.key === "title" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4 min-w-[300px]"
                      onClick={() => handleSort("description")}
                    >
                      <div className="flex items-center gap-2">
                        <TextDescriptionRegular className="w-4 h-4 text-green-600" />
                        <Body1Strong className="text-gray-700">
                          Description
                        </Body1Strong>
                        {sortConfig?.key === "description" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4"
                      onClick={() => handleSort("modifiedAt")}
                    >
                      <div className="flex items-center gap-2">
                        <CalendarRegular className="w-4 h-4 text-gray-400" />
                        <Body1Strong className="text-gray-700">
                          Updated
                        </Body1Strong>
                        {sortConfig?.key === "modifiedAt" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell className="px-6 py-4 w-20">
                      <Body1Strong className="text-gray-700">
                        Actions
                      </Body1Strong>
                    </TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getSortedActivities().map(
                    (activity: FinanceActivity, index: number) => (
                      <TableRow
                        key={activity.id}
                        className={`hover:bg-blue-50/30 transition-all duration-200 border-b border-gray-100 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                        } ${activity.isNew ? "bg-yellow-50/50" : ""}`}
                      >
                        <TableCell className="px-6 py-4">
                          <Badge
                            appearance="filled"
                            color={activity.isNew ? "warning" : "brand"}
                            size="medium"
                            className={`font-semibold ${
                              activity.isNew
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {activity.isNew ? "NEW" : index + 1}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {isEditMode ? (
                            <Field
                              validationState={
                                errors[activity.id]?.title ? "error" : "none"
                              }
                              validationMessage={errors[activity.id]?.title}
                            >
                              <Textarea
                                value={activity.title}
                                onChange={(e) =>
                                  handleInputChange(
                                    activity.id,
                                    "title",
                                    e.target.value
                                  )
                                }
                                className={styles.input}
                              />
                            </Field>
                          ) : (
                            <div className="flex flex-col gap-1">
                              <Text className="text-gray-800 font-medium">
                                {activity.title || "No title"}
                              </Text>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {isEditMode ? (
                            <Textarea
                              value={activity.description}
                              placeholder="Description"
                              onChange={(e) =>
                                handleInputChange(
                                  activity.id,
                                  "description",
                                  e.target.value
                                )
                              }
                              className={styles.input}
                            />
                          ) : (
                            <Body1>
                              {activity.description
                                ? activity.description
                                : "-"}
                            </Body1>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <CalendarRegular className="w-4 h-4 text-gray-400" />
                            <Text size={200} className="text-gray-600">
                              {formatDate(activity.modifiedAt)}
                            </Text>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Button
                            onClick={() => handleDeleteActivity(activity.id)}
                            icon={
                              deletingId === activity.id ? (
                                <Spinner size="tiny" />
                              ) : (
                                <DismissFilled />
                              )
                            }
                            size="small"
                            disabled={!isEditMode || deletingId === activity.id}
                            appearance="subtle"
                            className="w-8 h-8 hover:bg-red-100 hover:text-red-700 transition-all duration-200 rounded-lg"
                          />
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Footer Section */}
            {financeActivities.length > 0 && (
              <div className="border-t border-gray-200 px-2 py-4">
                <div className="flex items-center justify-between">
                  <Caption1 className="text-gray-700 font-semibold">
                    Showing {financeActivities.length} admin activities
                  </Caption1>
                </div>
              </div>
            )}

            {/* Empty State */}
            {financeActivities.length === 0 && (
              <div className="text-center py-20 flex flex-col items-center bg-gradient-to-br from-gray-50 to-white">
                <div className="bg-blue-100 rounded-full p-6 mb-6">
                  <TaskListSquareAddRegular className="w-16 h-16 text-blue-600" />
                </div>
                <Subtitle2 className="mb-3 text-gray-700 font-semibold">
                  No finance activities found
                </Subtitle2>
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="text-gray-500 max-w-md leading-relaxed mb-6">
                    Get started by creating your first admin activity to manage
                    your organization's administrative tasks.
                  </div>
                  <Button
                    appearance="primary"
                    onClick={addFinanceActivity}
                    className="bg-blue-600 hover:bg-blue-700"
                    icon={<AddCircle20Regular />}
                  >
                    Add Your First Activity
                  </Button>
                </div>
              </div>
            )}
          </Card>
          <br />

          {/* Save Button */}
          {isEditMode && financeActivities.length > 0 && (
            <div className="flex justify-end">
              <Button
                icon={isSaving ? <Spinner size="tiny" /> : <Save20Regular />}
                appearance="primary"
                onClick={saveAllActivities}
                disabled={!isEditMode || isSaving || !isFormValid}
                className="bg-green-600 hover:bg-green-700 px-8 py-3"
              >
                {isSaving ? "Saving..." : "Save All Activities"}
              </Button>
            </div>
          )}
        </div>
      </div>
      <Toaster toasterId={toastId} />
      {isLoading && (
        <div className={styles.loadingOverlay}>
          <Spinner />
        </div>
      )}
    </div>
  );
}

export default FinanceActivityManagement;
