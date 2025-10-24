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
  Body1,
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
  Persona,
  Toast,
  ToastTitle,
  Toaster,
  FluentProvider,
  CardPreview,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
} from "@fluentui/react-components";
import {
  FilterRegular,
  ChevronUpRegular,
  ChevronDownRegular,
  EyeRegular,
  MoreHorizontalRegular,
  CalendarRegular,
  DeleteRegular,
  LocationRegular,
  PeopleRegular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  PersonAdd20Regular,
  TaskListAdd20Regular,
  Calendar20Regular,
  Warning20Regular,
  AddRegular,
} from "@fluentui/react-icons";
import { useToastController } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import CustomPagination from "../Recruit/Components/CustomPagination";
import { useAuth } from "../Auth/AuthProvider";
import axios from "axios";

interface Induction {
  id: string;
  inductionCode: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  designation: string;
  location: string;
  dateOfJoining: string;
  status: string;
  userTaskStatus?: string;
  createdAt: string;
  pendingTasksCount?: number;
  TotalCount?: number;
}

interface InductionsTableProps {
  refreshTrigger?: number;
}

interface InductionStats {
  yetToOnboard: number;
  inProgress: number;
  onboarded: number;
  cancelled: number;
  total: number;
  pendingTasks?: number;
  completedTasks?: number;
}

const inductionAPI = {
  getAllInductions: async () => {
    const response = await axios.get(
      "http://localhost:5000/Induction/inductions/"
    );
    return response.data;
  },
  getMyInductions: async (userId: string | undefined) => {
    const response = await axios.get(
      `http://localhost:5000/Induction/inductions/viewmy/${userId}`
    );
    return response.data;
  },
  deleteInduction: async (
    inductionId: string,
    deletedByUserId: string | undefined
  ) => {
    const response = await axios.delete(
      `http://localhost:5000/Induction/induction/${inductionId}`,
      {
        data: { deletedByUserId },
      }
    );
    return response.data;
  },
  getInductionDetails: async (inductionId: string) => {
    const response = await axios.get(
      `http://localhost:5000/Induction/induction/${inductionId}`
    );
    return response.data;
  },
};

const InductionsTable = ({ refreshTrigger }: InductionsTableProps) => {
  const { currentUser } = useAuth();
  const [allInductions, setAllInductions] = useState<Induction[]>([]);
  const [filteredInductions, setFilteredInductions] = useState<Induction[]>([]);
  const [paginatedInductions, setPaginatedInductions] = useState<Induction[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [taskStatusFilter, setTaskStatusFilter] = useState<string>("all");
  const [deleteInduction, setDeleteInduction] = useState<Induction | null>(
    null
  );
  const navigate = useNavigate();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Induction;
    direction: "asc" | "desc";
  } | null>({ key: "createdAt", direction: "desc" });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 0,
  });

  const [inductionStats, setInductionStats] = useState<InductionStats>({
    yetToOnboard: 0,
    inProgress: 0,
    onboarded: 0,
    cancelled: 0,
    total: 0,
    pendingTasks: 0,
    completedTasks: 0,
  });

  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);

  const canCreateInduction =
    currentUser?.permissions?.induction?.canManageInduction === true;
  const inductionDashboardPermission =
    currentUser?.permissions?.dashboards?.inductionDashboard;

  const uniqueDepartments = Array.from(
    new Set(
      allInductions.map((induction) => induction.department).filter(Boolean)
    )
  ).sort();

  const uniqueLocations = Array.from(
    new Set(
      allInductions.map((induction) => induction.location).filter(Boolean)
    )
  ).sort();

  const loadInductions = async () => {
    try {
      setIsLoading(true);
      let result;

      switch (inductionDashboardPermission) {
        case "viewMy":
          result = await inductionAPI.getMyInductions(currentUser.userID);
          break;
        case "viewAll":
        default:
          result = await inductionAPI.getAllInductions();
          break;
      }

      if (result.success && result.data) {
        const inductionsData = result.data.inductions || result.data;
        setAllInductions(inductionsData);

        const stats: InductionStats = {
          yetToOnboard: inductionsData.filter(
            (i: Induction) => i.status === "Yet to Onboard"
          ).length,
          inProgress: inductionsData.filter(
            (i: Induction) => i.status === "In Progress"
          ).length,
          onboarded: inductionsData.filter(
            (i: Induction) => i.status === "Onboarded"
          ).length,
          cancelled: inductionsData.filter(
            (i: Induction) => i.status === "Cancelled"
          ).length,
          total: inductionsData.length,
        };

        if (inductionDashboardPermission === "viewMy") {
          stats.pendingTasks = inductionsData.reduce(
            (total: number, i: Induction) => total + (i.pendingTasksCount || 0),
            0
          );
          stats.completedTasks = inductionsData.filter(
            (i: Induction) => i.userTaskStatus === "Completed"
          ).length;
        }

        setInductionStats(stats);
      } else {
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load inductions</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      }
    } catch (error) {
      console.error("Error loading inductions:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Error loading inductions</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...allInductions];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((induction) => {
        const searchableFields = [
          induction.inductionCode,
          induction.employeeName,
          induction.employeeEmail,
          induction.department,
          induction.designation,
          induction.location,
        ];
        return searchableFields.some(
          (field) => field && field.toString().toLowerCase().includes(query)
        );
      });
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (induction) => induction.status === statusFilter
      );
    }

    if (departmentFilter !== "all") {
      filtered = filtered.filter(
        (induction) => induction.department === departmentFilter
      );
    }

    if (locationFilter !== "all") {
      filtered = filtered.filter(
        (induction) => induction.location === locationFilter
      );
    }

    if (
      taskStatusFilter !== "all" &&
      inductionDashboardPermission === "viewMy"
    ) {
      filtered = filtered.filter(
        (induction) => induction.userTaskStatus === taskStatusFilter
      );
    }

    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;
        let comparison = 0;
        if (
          sortConfig.key === "createdAt" ||
          sortConfig.key === "dateOfJoining"
        ) {
          comparison =
            new Date(aValue as string).getTime() -
            new Date(bValue as string).getTime();
        } else if (typeof aValue === "string" && typeof bValue === "string") {
          comparison = aValue.localeCompare(bValue);
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }
        return sortConfig.direction === "desc" ? -comparison : comparison;
      });
    }

    setFilteredInductions(filtered);
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);
    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [
    allInductions,
    searchQuery,
    statusFilter,
    departmentFilter,
    locationFilter,
    taskStatusFilter,
    sortConfig,
    pagination.pageSize,
    inductionDashboardPermission,
  ]);

  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    const paginated = filteredInductions.slice(startIndex, endIndex);
    setPaginatedInductions(paginated);
  }, [filteredInductions, pagination.currentPage, pagination.pageSize]);

  useEffect(() => {
    loadInductions();
  }, [refreshTrigger]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeAppearance = (status: string) => {
    switch (status) {
      case "Onboarded":
        return { appearance: "filled" as const, color: "success" as const };
      case "In Progress":
        return { appearance: "filled" as const, color: "important" as const };
      case "Yet to Onboard":
        return { appearance: "filled" as const, color: "brand" as const };
      case "Cancelled":
        return { appearance: "filled" as const, color: "subtle" as const };
      default:
        return { appearance: "outline" as const, color: "subtle" as const };
    }
  };

  const handleSort = (key: keyof Induction) => {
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

  const handleViewDetails = (induction: Induction) => {
    navigate(`/induction/ExistingInductionForm/${induction.id}`);
  };

  const handleDeleteClick = (induction: Induction) => {
    setDeleteInduction(induction);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteInduction) return;
    try {
      setIsDeleting(true);
      const result = await inductionAPI.deleteInduction(
        deleteInduction.id,
        currentUser.userID
      );
      if (result.success) {
        dispatchToast(
          <Toast>
            <ToastTitle>Induction deleted successfully</ToastTitle>
          </Toast>,
          { intent: "success" }
        );
        loadInductions();
      } else {
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to delete induction</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      }
    } catch (error) {
      console.error("Error deleting induction:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Error deleting induction</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setDeleteInduction(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setLocationFilter("all");
    setTaskStatusFilter("all");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleStatusCardClick = (status: string) => {
    setStatusFilter(status === "all" ? "all" : status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const isStatusCardActive = (status: string) => {
    return (
      statusFilter === status || (status === "all" && statusFilter === "all")
    );
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination((prev) => ({
      ...prev,
      pageSize: itemsPerPage,
      currentPage: 1,
      totalPages: Math.ceil(prev.totalCount / itemsPerPage),
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "onboarded":
        return "text-green-500";
      case "in progress":
        return "text-yellow-500";
      case "yet to onboard":
        return "text-blue-500";
      case "cancelled":
        return "text-gray-500";
      default:
        return "text-gray-500";
    }
  };

  const getDashboardTitle = () => {
    switch (inductionDashboardPermission) {
      case "viewMy":
        return "My Induction Tasks";
      case "viewAll":
        return "All Induction Records";
      default:
        return "Induction Dashboard";
    }
  };

  const getDashboardDescription = () => {
    switch (inductionDashboardPermission) {
      case "viewMy":
        return "Track your onboarding progress and complete required tasks";
      case "viewAll":
        return "Manage employee inductions and track onboarding progress";
      default:
        return "Monitor induction processes and employee onboarding";
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Spinner />
        <Text className="mt-2">Loading contents...</Text>
      </div>
    );
  }

  return (
    <FluentProvider>
      <div className="space-y-4 min-h-screen mx-auto">
        <div className="flex justify-between items-center">
          <div>
            <Subtitle2 className="text-gray-800">
              {getDashboardTitle()}
            </Subtitle2>
            <div>
              <Caption1 className="text-gray-600">
                {getDashboardDescription()}
              </Caption1>
            </div>
          </div>
          <div>
            {canCreateInduction && (
              <Button
                appearance="primary"
                size="medium"
                shape="circular"
                icon={<AddRegular />}
                onClick={() => navigate("/Induction/NewInductionForm")}
              >
                New Induction
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("all") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("all")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      Total
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {inductionStats.total}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      All inductions
                    </Text>
                  </div>
                </div>
                <div className="text-purple-500">
                  <PersonAdd20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("Yet to Onboard") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Yet to Onboard")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      Yet to Onboard
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {inductionStats.yetToOnboard}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Pending onboarding
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("yet to onboard")}>
                  <Calendar20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("In Progress") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("In Progress")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      In Progress
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {inductionStats.inProgress}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Ongoing inductions
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("in progress")}>
                  <TaskListAdd20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("Onboarded") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Onboarded")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      Onboarded
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {inductionStats.onboarded}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Completed onboarding
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("onboarded")}>
                  <CheckmarkCircle20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("Cancelled") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Cancelled")}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row items-center justify-between">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      Cancelled
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {inductionStats.cancelled}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Cancelled inductions
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("cancelled")}>
                  <DismissCircle20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>
        </div>

        <Card className="p-2 space-y-2">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <SearchBox
                placeholder="Search by induction code, employee name, email, department, or designation..."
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
                {uniqueLocations.map((location) => (
                  <Option key={location} value={location}>
                    {location}
                  </Option>
                ))}
              </Dropdown>
              {inductionDashboardPermission === "viewMy" && (
                <Dropdown
                  placeholder="All Task Status"
                  value={taskStatusFilter}
                  selectedOptions={[taskStatusFilter]}
                  onOptionSelect={(_, data) =>
                    setTaskStatusFilter(data.optionValue || "all")
                  }
                >
                  <Option value="all">All Task Status</Option>
                  <Option value="Pending">Pending</Option>
                  <Option value="Completed">Completed</Option>
                </Dropdown>
              )}
              <Button
                appearance="subtle"
                icon={<FilterRegular />}
                onClick={clearFilters}
                disabled={
                  searchQuery === "" &&
                  statusFilter === "all" &&
                  departmentFilter === "all" &&
                  locationFilter === "all" &&
                  taskStatusFilter === "all"
                }
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>

        <Card className="shadow-lg !rounded-lg border-0 overflow-hidden bg-white">
          <div className="max-h-[500px] overflow-scroll scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <Table sortable className="w-full">
              <TableHeader className="sticky top-0 z-20 bg-white shadow-sm">
                <TableRow className="border-b-2 border-gray-100">
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("inductionCode")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Induction Code
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "inductionCode" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("employeeName")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Employee Details
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "employeeName" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("department")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Department
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "department" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="py-4 px-6">
                    <Body1Strong>Location & Role</Body1Strong>
                  </TableHeaderCell>
                  {inductionDashboardPermission === "viewMy" && (
                    <TableHeaderCell className="py-4 px-6">
                      <Body1Strong>My Pending Tasks</Body1Strong>
                    </TableHeaderCell>
                  )}
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("status")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Status
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "status" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("dateOfJoining")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Joining Date
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "dateOfJoining" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="py-4 px-6">
                    <Body1Strong>Actions</Body1Strong>
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedInductions.map((induction) => (
                  <TableRow
                    key={induction.id}
                    className="group hover:bg-gradient-to-r hover:from-blue-25 hover:to-indigo-25 transition-all duration-200 border-b border-gray-50 hover:shadow-sm"
                  >
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2">
                        <Badge
                          appearance="tint"
                          color="brand"
                          className="cursor-pointer hover:scale-105 transition-transform duration-200 font-semibold px-3 py-1 rounded-lg shadow-sm"
                        >
                          {induction.inductionCode}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2 max-w-72">
                        <div>
                          <Text className="font-semibold text-gray-900 text-sm leading-tight">
                            {induction.employeeName}
                          </Text>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                          <PeopleRegular className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <Text className="font-medium text-gray-900">
                            {induction.department}
                          </Text>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 p-1 bg-gray-50 rounded-lg">
                          <LocationRegular className="w-4 h-4 text-blue-600" />
                          <div>
                            <Text
                              size={300}
                              className="font-medium text-gray-900"
                            >
                              {induction.location}
                            </Text>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    {inductionDashboardPermission === "viewMy" && (
                      <TableCell className="py-5 px-6">
                        <div className="flex items-center gap-2">
                          {induction.status === "Cancelled" ? (
                            <>
                              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                              <Badge
                                appearance="filled"
                                color="subtle"
                                className="px-3 py-1 font-medium shadow-sm"
                              >
                                Cancelled
                              </Badge>
                            </>
                          ) : induction.pendingTasksCount &&
                            induction.pendingTasksCount > 0 ? (
                            <>
                              <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></div>
                              <Badge
                                appearance="filled"
                                color="important"
                                className="px-3 py-1 font-medium shadow-sm"
                              >
                                {induction.pendingTasksCount} Pending
                              </Badge>
                            </>
                          ) : (
                            <>
                              <div className="w-2 h-2 rounded-full bg-green-400"></div>
                              <Badge
                                appearance="filled"
                                color="success"
                                className="px-3 py-1 font-medium shadow-sm"
                              >
                                All Complete
                              </Badge>
                            </>
                          )}
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            induction.status === "Onboarded"
                              ? "bg-green-400 animate-pulse"
                              : induction.status === "In Progress"
                              ? "bg-yellow-400 animate-pulse"
                              : induction.status === "Yet to Onboard"
                              ? "bg-blue-400"
                              : induction.status === "Cancelled"
                              ? "bg-gray-400"
                              : "bg-gray-400"
                          }`}
                        ></div>
                        <Badge
                          {...getStatusBadgeAppearance(induction.status)}
                          className="px-3 py-1 font-medium shadow-sm"
                        >
                          {induction.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 p-1 bg-green-50 rounded-lg">
                          <CalendarRegular className="w-4 h-4 text-green-600" />
                          <div>
                            <Text
                              size={300}
                              className="font-medium text-gray-900"
                            >
                              {formatDate(induction.dateOfJoining)}
                            </Text>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-5 px-6">
                      <div className="flex gap-2 transition-all duration-200">
                        <Tooltip content="View Details" relationship="label">
                          <Button
                            appearance="subtle"
                            icon={<EyeRegular />}
                            size="small"
                            onClick={() => handleViewDetails(induction)}
                          />
                        </Tooltip>
                        {canCreateInduction && (
                          <Menu>
                            <MenuTrigger disableButtonEnhancement>
                              <MenuButton
                                appearance="subtle"
                                icon={<MoreHorizontalRegular />}
                                size="small"
                              />
                            </MenuTrigger>
                            <MenuPopover>
                              <MenuList>
                                <MenuItem
                                  className="hover:bg-red-50 rounded-lg transition-all duration-200"
                                  onClick={() => handleDeleteClick(induction)}
                                >
                                  <DeleteRegular className="w-4 h-4 mr-3 text-red-600" />
                                  <Text className="font-medium text-red-600">
                                    Delete Induction
                                  </Text>
                                </MenuItem>
                              </MenuList>
                            </MenuPopover>
                          </Menu>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {paginatedInductions.length === 0 && !isLoading && (
            <div className="text-center py-20 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
                <PersonAdd20Regular className="w-10 h-10 text-blue-600" />
              </div>
              <Subtitle2 className="mb-3 text-gray-700">
                No inductions found
              </Subtitle2>
              <div className="text-center">
                <Body1 className="text-gray-500 max-w-md mx-auto leading-relaxed flex flex-row items-center justify-center">
                  {searchQuery ||
                  statusFilter !== "all" ||
                  departmentFilter !== "all" ||
                  locationFilter !== "all" ||
                  taskStatusFilter !== "all"
                    ? "We couldn't find any inductions matching your criteria. Try adjusting your search or filters to see more results."
                    : inductionDashboardPermission === "viewMy"
                    ? "You don't have any induction tasks assigned at the moment."
                    : "There are no induction records to display at the moment. Create your first induction to get started."}
                </Body1>
              </div>
              {(searchQuery ||
                statusFilter !== "all" ||
                departmentFilter !== "all" ||
                locationFilter !== "all" ||
                taskStatusFilter !== "all") && (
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

          {paginatedInductions.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-100 px-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <Caption1 className="text-gray-600 font-medium">
                    Showing{" "}
                    {filteredInductions.length > 0
                      ? (pagination.currentPage - 1) * pagination.pageSize + 1
                      : 0}{" "}
                    to{" "}
                    {Math.min(
                      pagination.currentPage * pagination.pageSize,
                      filteredInductions.length
                    )}{" "}
                    of {filteredInductions.length} filtered results
                    {filteredInductions.length !== inductionStats.total &&
                      ` (${inductionStats.total} total)`}
                  </Caption1>
                </div>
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

        <Dialog
          open={isDeleteDialogOpen}
          onOpenChange={(_, data) => setIsDeleteDialogOpen(data.open)}
        >
          <DialogSurface>
            <DialogBody>
              <DialogTitle>
                <div className="flex items-center gap-2">
                  <Warning20Regular className="text-red-600" />
                  Delete Induction{" "}
                  <Badge>
                    <Text className="font-semibold !block">
                      {deleteInduction && <>{deleteInduction.inductionCode}</>}
                    </Text>
                  </Badge>
                </div>
              </DialogTitle>
              <DialogContent>
                <div className="space-y-4">
                  <Text>
                    Are you sure you want to delete this induction? This action
                    cannot be undone.
                  </Text>
                  {deleteInduction && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="space-y-1">
                        <Persona
                          avatar={deleteInduction.employeeName}
                          name={deleteInduction.employeeName}
                          secondaryText={deleteInduction.employeeEmail}
                        ></Persona>
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
              <DialogActions>
                <DialogTrigger disableButtonEnhancement>
                  <Button appearance="secondary" disabled={isDeleting}>
                    Cancel
                  </Button>
                </DialogTrigger>
                <Button
                  appearance="primary"
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  icon={
                    isDeleting ? <Spinner size="tiny" /> : <DeleteRegular />
                  }
                  className="bg-red-600 hover:bg-red-700 border-red-600"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </DialogActions>
            </DialogBody>
          </DialogSurface>
        </Dialog>
      </div>
      <Toaster toasterId={toasterId} />
    </FluentProvider>
  );
};

export default InductionsTable;
