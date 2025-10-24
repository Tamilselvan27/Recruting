import React, { useState, useEffect, useId } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Card,
  SearchBox,
  Dropdown,
  Option,
  Button,
  Badge,
  Text,
  Body1Strong,
  Subtitle2,
  Caption1,
  Spinner,
  Tooltip,
  Menu,
  MenuTrigger,
  MenuButton,
  MenuPopover,
  MenuList,
  MenuItem,
  CardPreview,
  Persona,
  Body1,
  FluentProvider,
  TeachingPopover,
  TeachingPopoverBody,
  TeachingPopoverFooter,
  TeachingPopoverHeader,
  TeachingPopoverSurface,
  TeachingPopoverTitle,
  TeachingPopoverTrigger,
  Checkbox,
  Toast,
  ToastTitle,
  useToastController,
  Toaster,
} from "@fluentui/react-components";
import {
  ChevronUpRegular,
  ChevronDownRegular,
  EyeRegular,
  MoreHorizontalRegular,
  FilterRegular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  Clock20Regular,
  PersonSearch20Regular,
  EditRegular,
  PersonRegular,
  Eye20Regular,
  Info20Regular,
  AddRegular,
  LockClosedRegular,
  LockOpenRegular,
} from "@fluentui/react-icons";
import { useAuth } from "../../Auth/AuthProvider";
import CustomPagination from "../../Recruit/Components/CustomPagination"; // Import CustomPagination component
import { useNavigate } from "react-router-dom";
import {
  getAllEmployeeExits,
  getITDashboardExits,
  sendDepartmentReminder,
  sendOffboardingReminder,
  toggleExitLock,
} from "../../Services/Offboarding";
import VerticalCustomStepper from "../Component/VerticalCustomStepper";

// Types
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
  ManagerUserIDDetails?: UserDetails;
  CreatedByUserIDDetails?: UserDetails;
  HeadUserIDDetails?: UserDetails;
  ITUserIDDetails?: UserDetails;
  AdminUserIDDetails?: UserDetails;
  HrUserIDDetails?: UserDetails;
  FinanceUserIDDetails?: UserDetails;
  ActivitiesCount?: number;
}

export interface UserDetails {
  id: string;
  displayName: string;
  email: string;
}

interface ExitStats {
  total: number;
  pending: number;
  locked: number;
  completed: number;
}

const EmployeeExitsDashboard = () => {
  const [allExits, setAllExits] = useState<EmployeeExit[]>([]);
  const [filteredExits, setFilteredExits] = useState<EmployeeExit[]>([]);
  const [paginatedExits, setPaginatedExits] = useState<EmployeeExit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const { currentUser, accessToken, refreshToken }: any = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();
  const [sortConfig, setSortConfig] = useState<{
    key: keyof EmployeeExit;
    direction: "asc" | "desc";
  } | null>({ key: "CreatedAt", direction: "desc" });
  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });

  const [stats, setStats] = useState<ExitStats>({
    total: 0,
    pending: 0,
    locked: 0,
    completed: 0,
  });

  // Get unique values for filters
  const uniqueDepartments = Array.from(
    new Set(allExits.map((exit) => exit.GroupName).filter(Boolean))
  ).sort();

  const uniqueLocations = Array.from(
    new Set(allExits.map((exit) => exit.WorkLocation).filter(Boolean))
  ).sort();

  // API call based on dashboard type
  const loadExits = async () => {
    try {
      setIsLoading(true);

      const response = await getAllEmployeeExits();

      if (response.data) {
        setAllExits(response.data);
        calculateStats(response.data);
      }
    } catch (error) {
      console.error("Error loading exits:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics based on dashboard type
  const calculateStats = (data: EmployeeExit[]) => {
    const stats = {
      total: data.length,
      pending: data.filter(
        (exit: EmployeeExit) =>
          exit.ITStatus === "Pending" && exit.HeadStatus === "Completed"
      ).length,
      locked: data.filter((exit: EmployeeExit) => exit.ITStatus === "Locked")
        .length,
      completed: data.filter(
        (exit: EmployeeExit) => exit.ITStatus === "Completed"
      ).length,
    };

    setStats(stats);
  };

  // Client-side filtering
  useEffect(() => {
    let filtered = [...allExits];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((exit) => {
        const searchableFields = [
          exit.ExitID,
          exit.Name,
          exit.Email,
          exit.Designation,
          exit.GroupName,
          exit.WorkLocation,
          exit.ManagerUserIDDetails?.displayName,
        ];
        return searchableFields.some(
          (field) => field && field.toString().toLowerCase().includes(query)
        );
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((exit) => exit.ITStatus === statusFilter);
    }

    // Department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter((exit) => exit.GroupName === departmentFilter);
    }

    // Location filter
    if (locationFilter !== "all") {
      filtered = filtered.filter(
        (exit) => exit.WorkLocation === locationFilter
      );
    }

    // Sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;
        if (sortConfig.key.includes("Date")) {
          comparison =
            new Date(aValue as string).getTime() -
            new Date(bValue as string).getTime();
        } else if (typeof aValue === "string") {
          comparison = aValue.localeCompare(bValue as string);
        } else if (typeof aValue === "number") {
          comparison = aValue - (bValue as number);
        }

        return sortConfig.direction === "desc" ? -comparison : comparison;
      });
    }

    setFilteredExits(filtered);

    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);
    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [
    allExits,
    searchQuery,
    statusFilter,
    departmentFilter,
    locationFilter,
    sortConfig,
    pagination.pageSize,
  ]);

  // Pagination
  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    setPaginatedExits(filteredExits.slice(startIndex, endIndex));
  }, [filteredExits, pagination.currentPage, pagination.pageSize]);

  useEffect(() => {
    loadExits();
  }, []);

  // Helper functions
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Completed":
        return { appearance: "filled" as const, color: "success" as const };

      case "Pending":
        return { appearance: "filled" as const, color: "important" as const };
      default:
        return {
          appearance: "outline" as const,
          color: "informative" as const,
        };
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "text-green-500";
      case "locked":
        return "text-blue-500";
      case "pending":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  const handleSort = (key: keyof EmployeeExit) => {
    setSortConfig((prevSort) => {
      if (prevSort && prevSort.key === key) {
        return {
          key,
          direction: prevSort.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const showToast = (message: string, intent: any = "success") => {
    dispatchToast(
      <Toast>
        <ToastTitle>{message}</ToastTitle>
      </Toast>,
      { intent, position: "bottom-end" }
    );
  };

  const handleLockToggle = async (exit: EmployeeExit) => {
    try {
      setIsProcessing(true);

      const isCurrentlyLocked = exit.Status === "Locked";

      const lockData = {
        currentStatus: exit.Status,
        headStatus: exit.HeadStatus,
        itStatus: exit.ITStatus,
        adminStatus: exit.AdminStatus,
        financeStatus: exit.FinanceStatus,
        isUnlocking: isCurrentlyLocked,
      };

      // Call the API
      const response = await toggleExitLock(exit.ID, lockData);

      if (response.success) {
        // Reload exits to get updated data
        await loadExits();

        showToast(
          isCurrentlyLocked
            ? "Exit unlocked successfully"
            : "Exit locked successfully",
          "success"
        );
      } else {
        showToast(response.message || "Failed to update lock status", "error");
      }
    } catch (error) {
      console.error("Error updating lock status:", error);
      showToast("Failed to update status. Please try again.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Replace handleReminderToggle with this implementation:
  const handleReminderToggle = async (
    exitId: string,
    department: string,
    data: any
  ) => {
    console.log(data);
    try {
      setIsProcessing(true);

      // Send reminder to the department with current timestamp
      const reminderValue = new Date().toISOString();
      const response = await sendDepartmentReminder(
        exitId,
        department as "Head" | "IT" | "Admin" | "Finance",
        reminderValue
      );
      await refreshToken().then(async (result: any) => {
        const responsea = await sendOffboardingReminder(
          exitId,
          data,
          department as "Head" | "IT" | "Admin" | "Finance",
          currentUser, // UserDetails from auth context
          accessToken // Get from your auth context
        )
          .then(async (result) => {
            setTimeout(() => {
              (async () => {
                // await loadExits();
              })();
            }, 1000);

            return result;
          })
          .catch((error) => {
            console.error("Error sending reminder:", error);
          });
      });

      if (response.success) {
        // Reload exits to get updated data

        showToast(`Reminder sent to ${department} successfully`, "success");
      } else {
        showToast(response.message || "Failed to send reminder", "error");
      }
    } catch (error) {
      console.error("Error sending reminder:", error);
      showToast("Failed to send reminder. Please try again.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const isLockDisabled = (exit: any) => {
    return exit.Status === "Completed";
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setLocationFilter("all");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };
  const handleViewDetails = (id: string) => {
    navigate(`/offboard/${id}`);
  };

  const handleStatusCardClick = (status: string) => {
    setStatusFilter(status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const isStatusCardActive = (status: string) => {
    return statusFilter === status;
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination((prev) => ({
      ...prev,
      pageSize: itemsPerPage,
      currentPage: 1,
    }));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Spinner />
        <Text className="mt-2" weight="semibold">
          Loading exit data...
        </Text>
      </div>
    );
  }

  return (
    <div className="space-y-4 min-h-screen mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Subtitle2 className="text-gray-800">All Employee Exits</Subtitle2>
          <div>
            <Caption1 className="text-gray-600">
              View and manage all employee exit processes
            </Caption1>
          </div>
        </div>
        <div>
          <Button
            appearance="primary"
            shape="circular"
            icon={<AddRegular />}
            onClick={() => navigate("/offboard/offboardForm")}
          >
            New Offboarding Form
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card
          className={`cursor-pointer transition-all ${
            isStatusCardActive("all") ? "ring-2 ring-blue-500" : ""
          }`}
          onClick={() => handleStatusCardClick("all")}
        >
          <CardPreview className="py-2 px-4">
            <div className="!flex flex-row items-center justify-between">
              <div>
                <Text size={300} weight="semibold" className="text-gray-700">
                  Total
                </Text>
                <div>
                  <Text
                    size={600}
                    weight="semibold"
                    className="text-2xl font-bold"
                  >
                    {stats.total}
                  </Text>
                </div>
                <div>
                  <Text size={300} className="text-gray-600">
                    All exits
                  </Text>
                </div>
              </div>
              <div className="text-purple-500">
                <PersonSearch20Regular />
              </div>
            </div>
          </CardPreview>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${
            isStatusCardActive("Pending") ? "ring-2 ring-blue-500" : ""
          }`}
          onClick={() => handleStatusCardClick("Pending")}
        >
          <CardPreview className="py-2 px-4">
            <div className="!flex flex-row items-center justify-between">
              <div>
                <Text size={300} weight="semibold" className="text-gray-700">
                  Pending
                </Text>
                <div>
                  <Text
                    size={600}
                    weight="semibold"
                    className="text-2xl font-bold"
                  >
                    {stats.pending}
                  </Text>
                </div>
                <div>
                  <Text size={300} className="text-gray-600">
                    Awaiting action
                  </Text>
                </div>
              </div>
              <div className={getStatusColor("pending")}>
                <Clock20Regular />
              </div>
            </div>
          </CardPreview>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${
            isStatusCardActive("Completed") ? "ring-2 ring-blue-500" : ""
          }`}
          onClick={() => handleStatusCardClick("Completed")}
        >
          <CardPreview className="py-2 px-4">
            <div className="!flex flex-row items-center justify-between">
              <div>
                <Text size={300} weight="semibold" className="text-gray-700">
                  Completed
                </Text>
                <div>
                  <Text
                    size={600}
                    weight="semibold"
                    className="text-2xl font-bold"
                  >
                    {stats.completed}
                  </Text>
                </div>
                <div>
                  <Text size={300} className="text-gray-600">
                    Cleared
                  </Text>
                </div>
              </div>
              <div className={getStatusColor("completed")}>
                <CheckmarkCircle20Regular />
              </div>
            </div>
          </CardPreview>
        </Card>
        <Card
          className={`cursor-pointer transition-all ${
            isStatusCardActive("Locked") ? "ring-2 ring-blue-500" : ""
          }`}
          onClick={() => handleStatusCardClick("Locked")}
        >
          <CardPreview className="py-2 px-4">
            <div className="!flex flex-row items-center justify-between">
              <div>
                <Text size={300} weight="semibold" className="text-gray-700">
                  Locked
                </Text>
                <div>
                  <Text
                    size={600}
                    weight="semibold"
                    className="text-2xl font-bold"
                  >
                    {stats.locked}
                  </Text>
                </div>
                <div>
                  <Text size={300} className="text-gray-600">
                    Blocked controls
                  </Text>
                </div>
              </div>
              <div className={getStatusColor("locked")}>
                <CheckmarkCircle20Regular />
              </div>
            </div>
          </CardPreview>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="p-2 space-y-2">
        <FluentProvider className="flex gap-4 items-end">
          <div className="flex-1">
            <SearchBox
              placeholder="Search by Exit ID, name, email, designation..."
              value={searchQuery}
              onChange={(_, data) => setSearchQuery(data.value)}
            />
          </div>

          <div className="flex gap-2">
            <Dropdown
              placeholder="All Departments"
              value={departmentFilter}
              selectedOptions={[departmentFilter]}
              onOptionSelect={(_, data) =>
                setDepartmentFilter(data.optionValue || "all")
              }
            >
              <Option value="all">All Departments</Option>
              {uniqueDepartments.map((dept) => (
                <Option key={dept} value={dept}>
                  {dept}
                </Option>
              ))}
            </Dropdown>

            <Dropdown
              placeholder="All Locations"
              value={locationFilter}
              selectedOptions={[locationFilter]}
              onOptionSelect={(_, data) =>
                setLocationFilter(data.optionValue || "all")
              }
            >
              <Option value="all">All Locations</Option>
              {uniqueLocations.map((loc) => (
                <Option key={loc} value={loc}>
                  {loc}
                </Option>
              ))}
            </Dropdown>

            <Button
              appearance="subtle"
              icon={<FilterRegular />}
              onClick={clearFilters}
              disabled={
                searchQuery === "" &&
                statusFilter === "all" &&
                departmentFilter === "all" &&
                locationFilter === "all"
              }
            >
              Clear
            </Button>
          </div>
        </FluentProvider>
      </Card>

      {/* Table */}
      <Card className="shadow-lg !rounded-lg border-0 overflow-hidden bg-white">
        <div className="max-h-[500px] overflow-auto scrollbar-thin">
          <Table sortable className="w-full">
            <TableHeader className="sticky top-0 z-20 bg-white shadow-sm">
              <TableRow className="border-b-2 border-gray-100">
                <TableHeaderCell
                  className="cursor-pointer hover:bg-blue-50 group py-4 px-6"
                  onClick={() => handleSort("ExitID")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Exit ID</Body1Strong>
                    {sortConfig?.key === "ExitID" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4" />
                      ))}
                  </div>
                </TableHeaderCell>

                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Employee Details</Body1Strong>
                </TableHeaderCell>

                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Department & Location</Body1Strong>
                </TableHeaderCell>

                <TableHeaderCell
                  className="cursor-pointer hover:bg-blue-50 group py-4 px-6"
                  onClick={() => handleSort("RelievingDate")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Relieving Date</Body1Strong>
                    {sortConfig?.key === "RelievingDate" &&
                      (sortConfig.direction === "asc" ? (
                        <ChevronUpRegular className="w-4 h-4" />
                      ) : (
                        <ChevronDownRegular className="w-4 h-4" />
                      ))}
                  </div>
                </TableHeaderCell>

                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Status</Body1Strong>
                </TableHeaderCell>

                {/* <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Manager</Body1Strong>
                </TableHeaderCell> */}

                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Reminders</Body1Strong>
                </TableHeaderCell>
                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Actions</Body1Strong>
                </TableHeaderCell>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedExits.map((exit) => {
                const currentStatus = exit.Status;
                return (
                  <TableRow
                    key={exit.ID}
                    className="group hover:bg-blue-25 transition-all border-b border-gray-50"
                  >
                    <TableCell className="py-5 px-6">
                      <Badge
                        appearance="tint"
                        color="brand"
                        className="font-semibold"
                      >
                        {exit.ExitID}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-5 px-6">
                      <Persona
                        name={exit.Name}
                        avatar={{ color: "colorful" }}
                        size="small"
                      />
                    </TableCell>

                    <TableCell className="py-5 px-6">
                      <div className="space-y-1">
                        <Text className="font-medium">{exit.GroupName}</Text>
                        <br />
                        <Text size={200} className="text-gray-600">
                          {exit.WorkLocation}
                        </Text>
                      </div>
                    </TableCell>

                    <TableCell className="py-5 px-6">
                      <Badge appearance="outline" color="brand">
                        {formatDate(exit.RelievingDate)}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            currentStatus === "Completed"
                              ? "bg-green-400"
                              : "bg-red-400"
                          }`}
                        />
                        <Badge
                          {...getStatusBadge(currentStatus)}
                          className="px-3 py-1"
                        >
                          {currentStatus}
                        </Badge>
                      </div>
                    </TableCell>

                    {/* <TableCell className="py-5 px-6">
                      {exit.ManagerUserIDDetails ? (
                        <Persona
                          name={exit.ManagerUserIDDetails.displayName}
                          avatar={{ color: "colorful" }}
                          size="small"
                        />
                      ) : (
                        <Text className="text-gray-400">Not assigned</Text>
                      )}
                    </TableCell> */}

                    <TableCell className="py-5 px-6">
                      <FluentProvider className="flex gap-2">
                        <Tooltip content="Remind Head" relationship="label">
                          <Checkbox
                            shape="circular"
                            disabled={
                              currentStatus !== "Pending" ||
                              exit.HeadStatus !== "Pending" ||
                              isProcessing
                            }
                            checked={exit.HeadStatus !== "Pending"}
                            onChange={() =>
                              handleReminderToggle(exit.ID, "Head", exit)
                            }
                          />
                        </Tooltip>
                        <Tooltip content="Remind IT" relationship="label">
                          <Checkbox
                            shape="circular"
                            disabled={
                              currentStatus !== "Pending" ||
                              exit.ITStatus !== "Pending" ||
                              exit.HeadStatus === "Pending" ||
                              isProcessing
                            }
                            checked={exit.ITStatus !== "Pending"}
                            onChange={() =>
                              handleReminderToggle(exit.ID, "IT", exit)
                            }
                          />
                        </Tooltip>
                        <Tooltip content="Remind Admin" relationship="label">
                          <Checkbox
                            shape="circular"
                            disabled={
                              currentStatus !== "Pending" ||
                              exit.AdminStatus !== "Pending" ||
                              exit.ITStatus === "Pending" ||
                              isProcessing
                            }
                            checked={exit.AdminStatus !== "Pending"}
                            onChange={() =>
                              handleReminderToggle(exit.ID, "Admin", exit)
                            }
                          />
                        </Tooltip>
                        <Tooltip content="Remind Finance" relationship="label">
                          <Checkbox
                            shape="circular"
                            disabled={
                              currentStatus !== "Pending" ||
                              exit.FinanceStatus !== "Pending" ||
                              exit.AdminStatus === "Pending" ||
                              isProcessing
                            }
                            checked={exit.FinanceStatus !== "Pending"}
                            onChange={() =>
                              handleReminderToggle(exit.ID, "Finance", exit)
                            }
                          />
                        </Tooltip>
                      </FluentProvider>
                    </TableCell>

                    <TableCell className="py-5 px-6">
                      <FluentProvider className="flex gap-2 items-center">
                        <Tooltip content="View Details" relationship="label">
                          <Eye20Regular
                            onClick={() => handleViewDetails(exit.ID)}
                          />
                        </Tooltip>

                        <Tooltip
                          content={
                            isLockDisabled(exit)
                              ? "Cannot lock completed exit"
                              : currentStatus === "Locked"
                              ? "Unlock Exit"
                              : "Lock Exit"
                          }
                          relationship="label"
                        >
                          <Button
                            appearance="subtle"
                            icon={
                              currentStatus === "Locked" ? (
                                <LockClosedRegular />
                              ) : (
                                <LockOpenRegular />
                              )
                            }
                            onClick={() => handleLockToggle(exit)}
                            disabled={isProcessing || isLockDisabled(exit)}
                          />
                        </Tooltip>

                        <TeachingPopover>
                          <TeachingPopoverTrigger>
                            <Info20Regular />
                          </TeachingPopoverTrigger>
                          <TeachingPopoverSurface>
                            <TeachingPopoverHeader>
                              {exit.ExitSequence}
                            </TeachingPopoverHeader>
                            <TeachingPopoverBody
                              style={{
                                overflow: "auto",
                                height: "250px",
                                overflowX: "hidden",
                              }}
                            >
                              <TeachingPopoverTitle>
                                {exit.Name}
                              </TeachingPopoverTitle>
                              <VerticalCustomStepper data={exit} />
                            </TeachingPopoverBody>
                            <TeachingPopoverFooter primary="Got it" />
                          </TeachingPopoverSurface>
                        </TeachingPopover>
                      </FluentProvider>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Empty State */}
        {paginatedExits.length === 0 && !isLoading && (
          <div className="text-center py-20 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
              <PersonRegular className="w-10 h-10 text-blue-600" />
            </div>
            <Subtitle2 className="mb-3 text-gray-700">No exits found</Subtitle2>
            <div className="text-center">
              <Body1 className="text-gray-500 max-w-md mx-auto leading-relaxed">
                {searchQuery ||
                statusFilter !== "all" ||
                departmentFilter !== "all" ||
                locationFilter !== "all"
                  ? "We couldn't find any exits matching your criteria. Try adjusting your search or filters to see more results."
                  : "There are no employee exits to display at the moment."}
              </Body1>
            </div>
            {(searchQuery ||
              statusFilter !== "all" ||
              departmentFilter !== "all" ||
              locationFilter !== "all") && (
              <Button
                appearance="primary"
                onClick={clearFilters}
                className="mt-4 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}
        <Toaster toasterId={toasterId} />
        {/* Custom Pagination Footer */}
        {paginatedExits.length > 0 && (
          <div className="bg-gray-50 border-t border-gray-100 px-4">
            <div className="flex items-center justify-between">
              <Caption1 className="text-gray-600 font-medium">
                Showing{" "}
                {filteredExits.length > 0
                  ? (pagination.currentPage - 1) * pagination.pageSize + 1
                  : 0}{" "}
                to{" "}
                {Math.min(
                  pagination.currentPage * pagination.pageSize,
                  filteredExits.length
                )}{" "}
                of {filteredExits.length} filtered results
                {filteredExits.length !== stats.total &&
                  ` (${stats.total} total)`}
              </Caption1>
              <CustomPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={pagination.pageSize}
                onItemsPerPageChange={handleItemsPerPageChange}
              />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

// Example Usage Component
const EmployeeOffboardingDashboard = () => {
  return (
    <div className="space-y-4">
      <EmployeeExitsDashboard />
    </div>
  );
};

export default EmployeeOffboardingDashboard;
