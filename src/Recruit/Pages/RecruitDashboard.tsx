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
  OverlayDrawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
  Toast,
  ToastTitle,
  Toaster,
  FluentProvider,
  Skeleton,
  SkeletonItem,
  CardPreview,
} from "@fluentui/react-components";
import {
  FilterRegular,
  ChevronUpRegular,
  ChevronDownRegular,
  EyeRegular,
  MoreHorizontalRegular,
  CalendarRegular,
  PersonRegular,
  EditRegular,
  DismissRegular,
  DeleteRegular,
  MoneyRegular,
  LocationRegular,
  PeopleRegular,
  ClockRegular,
  TagRegular,
  SearchRegular,
  FilterFilled,
  ArrowClockwiseRegular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  Pause20Regular,
  PersonSearch20Regular,
  FlagColor,
  AddRegular,
  GlobeRegular,
  InfoRegular,
} from "@fluentui/react-icons";
import { useToastController } from "@fluentui/react-components";
import PreviewJDForm from "./PreviewJDForm";
import { useNavigate } from "react-router-dom";
import CustomPagination from "../Components/CustomPagination";
import { useAuth } from "../../Auth/AuthProvider";

// Updated Types to include new status fields
interface JDRequest {
  ID: string;
  JDSequence: number;
  JDCode: string;
  JobID: string;
  JobRole: string;
  JobNature: string;
  Department: string;
  TargetDate: string;
  NumPositions: number;
  WorkExperience: number;
  MinSalaryRange?: number;
  MaxSalaryRange?: number;
  SalaryRange?: number;
  JobLocation: string;
  JobDescription: string;
  Status: string;
  CreatedByUserID: string;
  ModifiedByUserID?: string;
  CreatedAt: string;
  ModifiedAt?: string;
  isDeleted: boolean;
  ReportingManagerID?: string;
  isActive?: boolean;
  isPublished?: boolean;
  InActiveReason?: string;
  Skills: Array<{ SkillName: string; Rating: number }>;
  HiredApplicantsCount?: number;
  createdBy?: {
    id: string;
    displayName: string;
    email: string;
  };
  modifiedBy?: {
    id: string;
    displayName: string;
    email: string;
  };
  reportingManager?: {
    id: string;
    displayName: string;
    email: string;
  };
  TotalCount?: number;
}

interface JDRequestsTableProps {
  refreshTrigger?: number;
}

// Updated stats interface
interface JDStats {
  active: number;
  inactive: number;
  published: number;
  total: number;
}

const JDRequestsTable = ({ refreshTrigger }: JDRequestsTableProps) => {
  const { currentUser } = useAuth();

  // All data states
  const [allRequests, setAllRequests] = useState<JDRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<JDRequest[]>([]);
  const [paginatedRequests, setPaginatedRequests] = useState<JDRequest[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [jobNatureFilter, setJobNatureFilter] = useState<string>("all");
  const [selectedJDRequest, setSelectedJDRequest] = useState<JDRequest | null>(
    null
  );
  const navigate = useNavigate();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof JDRequest;
    direction: "asc" | "desc";
  } | null>({ key: "CreatedAt", direction: "desc" });

  // Client-side pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 0,
  });

  // Updated stats state
  const [jdStats, setJdStats] = useState<JDStats>({
    active: 0,
    inactive: 0,
    published: 0,
    total: 0,
  });

  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);

  // Check permissions
  const canCreateJD =
    currentUser?.permissions?.recruiting?.canManageJD === true;
  const recruitDashboardPermission =
    currentUser?.permissions?.dashboards?.recruitDashboard;

  // Get unique departments and job natures for filters
  const uniqueDepartments = Array.from(
    new Set(allRequests.map((req) => req.Department).filter(Boolean))
  ).sort();

  const uniqueJobNatures = Array.from(
    new Set(allRequests.map((req) => req.JobNature).filter(Boolean))
  ).sort();

  // Helper function to determine actual status based on flags
  const determineActualStatus = (request: JDRequest): string => {
    if (request.isActive === false) return "Inactive";
    if (request.isPublished === true) return "Published";
    return "Active";
  };

  // Load JD requests based on permissions
  const loadJDRequests = async () => {
    try {
      setIsLoading(true);

      let apiUrl = "";
      let requestBody = {};

      // Determine which API to call based on permissions
      switch (recruitDashboardPermission) {
        case "viewMy":
          // Get peer users first
          apiUrl = `http://localhost:5000/jdRequest/getPeerUsers?userId=${currentUser.userID}`;
          break;

        case "viewTeam":
          // Get department JD requests
          apiUrl = `http://localhost:5000/jdRequest/getDepartmentJDRequests?groupId=${currentUser.group?.groupId}&includeDeleted=false&pageSize=10000`;
          break;

        case "viewAll":
        default:
          // Get all JD requests
          apiUrl = `http://localhost:5000/jdRequest/getJDRequests?includeDeleted=false&pageSize=10000`;
          break;
      }

      let response;

      // For other cases, make a GET request
      response = await fetch(apiUrl);

      const result = await response.json();

      if (result.success && result.data) {
        // Update status based on isActive and isPublished flags
        const updatedRequests = result.data.map((req: JDRequest) => ({
          ...req,
          Status: determineActualStatus(req),
        }));

        setAllRequests(updatedRequests);

        // Calculate updated stats
        const stats = {
          active: updatedRequests.filter(
            (req: JDRequest) => req.Status === "Active"
          ).length,
          inactive: updatedRequests.filter(
            (req: JDRequest) => req.Status === "Inactive"
          ).length,
          published: updatedRequests.filter(
            (req: JDRequest) => req.Status === "Published"
          ).length,
          total: updatedRequests.length,
        };
        setJdStats(stats);
      } else {
        dispatchToast(
          <Toast>
            <ToastTitle>Failed to load JD requests</ToastTitle>
          </Toast>,
          { intent: "error" }
        );
      }
    } catch (error) {
      console.error("Error loading JD requests:", error);
      dispatchToast(
        <Toast>
          <ToastTitle>Error loading JD requests</ToastTitle>
        </Toast>,
        { intent: "error" }
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Client-side filtering and sorting
  useEffect(() => {
    let filtered = [...allRequests];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((request) => {
        const searchableFields = [
          request.JDCode,
          request.JobRole,
          request.Department,
          request.JobLocation,
          request.JobNature,
          request.createdBy?.displayName,
          request.createdBy?.email,
          request.reportingManager?.displayName,
          request.reportingManager?.email,
          ...(request.Skills || []).map((skill) => skill.SkillName),
        ];

        return searchableFields.some(
          (field) => field && field.toString().toLowerCase().includes(query)
        );
      });
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((request) => request.Status === statusFilter);
    }

    // Apply department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter(
        (request) => request.Department === departmentFilter
      );
    }

    // Apply job nature filter
    if (jobNatureFilter !== "all") {
      filtered = filtered.filter(
        (request) => request.JobNature === jobNatureFilter
      );
    }

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;

        if (sortConfig.key === "CreatedAt" || sortConfig.key === "TargetDate") {
          comparison =
            new Date(aValue as string).getTime() -
            new Date(bValue as string).getTime();
        } else if (typeof aValue === "string" && typeof bValue === "string") {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === "number" && typeof bValue === "number") {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return sortConfig.direction === "desc" ? -comparison : comparison;
      });
    }

    setFilteredRequests(filtered);

    // Update pagination info
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);

    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [
    allRequests,
    searchQuery,
    statusFilter,
    departmentFilter,
    jobNatureFilter,
    sortConfig,
    pagination.pageSize,
  ]);

  // Client-side pagination
  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    const paginated = filteredRequests.slice(startIndex, endIndex);
    setPaginatedRequests(paginated);
  }, [filteredRequests, pagination.currentPage, pagination.pageSize]);

  // Load data on initial mount and refresh trigger
  useEffect(() => {
    loadJDRequests();
  }, [refreshTrigger]);

  // Helper functions
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Add this helper function near your other helper functions
  const checkSLAStatus = (targetDate: string, status: string) => {
    // Don't check SLA for inactive requests
    if (status === "Inactive") {
      return { isOverdue: false, daysOverdue: 0 };
    }

    const target = new Date(targetDate);
    const today = new Date();
    const diffTime = today.getTime() - target.getTime();
    const daysOverdue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      isOverdue: daysOverdue > 0,
      daysOverdue: daysOverdue,
    };
  };

  // Updated status badge appearance
  const getStatusBadgeAppearance = (status: string) => {
    switch (status) {
      case "Active":
        return { appearance: "filled" as const, color: "success" as const };
      case "Inactive":
        return { appearance: "filled" as const, color: "important" as const };
      case "Published":
        return { appearance: "filled" as const, color: "brand" as const };
      default:
        return {
          appearance: "outline" as const,
          color: "informative" as const,
        };
    }
  };

  const handleSort = (key: keyof JDRequest) => {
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

  const handleViewDetails = (request: JDRequest) => {
    setSelectedJDRequest(request);
    setIsDrawerOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setJobNatureFilter("all");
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
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
    }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination((prev) => ({
      ...prev,
      pageSize: itemsPerPage,
      currentPage: 1,
      totalPages: Math.ceil(prev.totalCount / itemsPerPage),
    }));
  };

  // Updated status color function
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "text-green-500";
      case "inactive":
        return "text-yellow-500";
      case "published":
        return "text-blue-500";
      default:
        return "text-gray-500";
    }
  };

  // Get permission-based title
  const getDashboardTitle = () => {
    switch (recruitDashboardPermission) {
      case "viewMy":
        return "My Job Opening Requests";
      case "viewTeam":
        return "My Team's Job Opening Requests";
      case "viewAll":
        return "All Job Opening Requests";
      default:
        return "Job Opening Requests";
    }
  };

  const getDashboardDescription = () => {
    switch (recruitDashboardPermission) {
      case "viewMy":
        return "View and manage job descriptions created by you";
      case "viewTeam":
        return "View and manage job descriptions within your peers";
      case "viewAll":
        return "Manage job descriptions, track recruitment progress, and monitor hiring pipeline";
      default:
        return "Manage job descriptions and track recruitment progress";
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
        {/* Header with Search and Filters */}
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
            {canCreateJD && (
              <Button
                appearance="primary"
                size="medium"
                icon={<AddRegular />}
                shape="circular"
                onClick={() => navigate("/recruit/newJDForm")}
              >
                New Job Request
              </Button>
            )}
          </div>
        </div>

        {/* Updated Stats Cards */}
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
                      {jdStats.total}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      All requests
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
              isStatusCardActive("Active") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Active")}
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
                      Active
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {jdStats.active}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Active requests
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("active")}>
                  <CheckmarkCircle20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("Inactive") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Inactive")}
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
                      Inactive
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {jdStats.inactive}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Inactive requests
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("inactive")}>
                  <Pause20Regular />
                </div>
              </div>
            </CardPreview>
          </Card>

          <Card
            className={`cursor-pointer transition-all ${
              isStatusCardActive("Published") ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => handleStatusCardClick("Published")}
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
                      Published
                    </Text>
                  </div>
                  <div>
                    <Text
                      size={600}
                      weight="semibold"
                      className="text-2xl font-bold"
                    >
                      {jdStats.published}
                    </Text>
                  </div>
                  <div>
                    <Text size={300} className="text-gray-600">
                      Live postings
                    </Text>
                  </div>
                </div>
                <div className={getStatusColor("published")}>
                  <GlobeRegular />
                </div>
              </div>
            </CardPreview>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-2 space-y-2">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <SearchBox
                placeholder="Search by JD code, job role, department, location, or skills..."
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
                placeholder="All Job Types"
                value={jobNatureFilter}
                selectedOptions={[jobNatureFilter]}
                onOptionSelect={(_, data) =>
                  setJobNatureFilter(data.optionValue || "all")
                }
              >
                <Option value="all">All Job Types</Option>
                {uniqueJobNatures.map((nature) => (
                  <Option key={nature} value={nature}>
                    {nature}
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
                  jobNatureFilter === "all"
                }
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>

        {/* Table */}
        <Card className="shadow-lg !rounded-lg border-0 overflow-hidden bg-white">
          {/* Scrollable Table Container */}
          <div className="max-h-[500px] overflow-scroll scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <Table sortable className="w-full">
              {/* Sticky Header with Enhanced Styling */}
              <TableHeader className="sticky top-0 z-20 bg-white shadow-sm">
                <TableRow className="border-b-2 border-gray-100">
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("JDCode")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        JD Code
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "JDCode" &&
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
                    onClick={() => handleSort("JobRole")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Job Details
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "JobRole" &&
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
                    onClick={() => handleSort("Department")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Department
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "Department" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </div>
                  </TableHeaderCell>

                  <TableHeaderCell className="py-4 px-6">
                    <Body1Strong>Requirements</Body1Strong>
                  </TableHeaderCell>

                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("Status")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Status
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "Status" &&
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
                    onClick={() => handleSort("TargetDate")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Timeline
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig?.key === "TargetDate" &&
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

              {/* Enhanced Table Body - Now using paginatedRequests */}
              <TableBody>
                {paginatedRequests.map((request, index) => (
                  <TableRow
                    key={request.ID}
                    className="group hover:bg-gradient-to-r hover:from-blue-25 hover:to-indigo-25 transition-all duration-200 border-b border-gray-50 hover:shadow-sm"
                  >
                    {/* JD Code Column with Enhanced Badge */}
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2">
                        <Badge
                          appearance="tint"
                          color="brand"
                          className="cursor-pointer hover:scale-105 transition-transform duration-200 font-semibold px-3 py-1 rounded-lg shadow-sm"
                          onClick={() =>
                            navigate(`/recruit/jdOverview/${request.ID}`)
                          }
                        >
                          {request.JDCode}
                        </Badge>
                      </div>
                    </TableCell>

                    {/* Job Details Column with Rich Content */}
                    <TableCell className="py-5 px-6">
                      <div className="space-y-3 max-w-72">
                        <div>
                          <Text className="font-semibold text-gray-900 text-sm leading-tight">
                            {request.JobRole}
                          </Text>
                        </div>
                      </div>
                    </TableCell>

                    {/* Department Column with Enhanced Styling */}
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-3">
                        <div>
                          <Text className="font-medium text-gray-900">
                            {request.Department}
                          </Text>
                        </div>
                      </div>
                    </TableCell>

                    {/* Requirements Column with Visual Elements */}
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2">
                        {request.HiredApplicantsCount !== undefined && (
                          <div className="flex items-center gap-2">
                            <div
                              className={`text-xs px-2 py-1 rounded-full ${
                                request.HiredApplicantsCount >=
                                request.NumPositions
                                  ? "bg-green-100 text-green-700"
                                  : request.HiredApplicantsCount > 0
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              <Text weight="medium">
                                {request.HiredApplicantsCount}/
                                {request.NumPositions} Hired
                              </Text>
                            </div>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Status Column with Enhanced Badge */}
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            request.Status === "Active"
                              ? "bg-green-400 animate-pulse"
                              : request.Status === "Inactive"
                              ? "bg-yellow-400"
                              : request.Status === "Published"
                              ? "bg-blue-400 animate-pulse"
                              : "bg-gray-400"
                          }`}
                        ></div>
                        <Badge
                          {...getStatusBadgeAppearance(request.Status)}
                          className="px-3 py-1 font-medium shadow-sm"
                        >
                          {request.Status}
                        </Badge>
                        {request.Status === "Inactive" &&
                          request.InActiveReason && (
                            <Tooltip
                              content={`Reason: ${request.InActiveReason}`}
                              relationship="label"
                            >
                              <InfoRegular />
                            </Tooltip>
                          )}
                      </div>
                      {/* Show inactive reason as tooltip if available */}
                    </TableCell>

                    {/* Timeline Column */}
                    <TableCell className="py-5 px-6">
                      <div className="space-y-2 flex items-center gap-2">
                        <Badge
                          appearance="tint"
                          color="brand"
                          className="cursor-pointer"
                          onClick={() =>
                            navigate(`/recruit/jdOverview/${request.ID}`)
                          }
                        >
                          {formatDate(request.TargetDate)} &nbsp;{" "}
                          {checkSLAStatus(request.TargetDate, request.Status)
                            .isOverdue && (
                            <Tooltip
                              content="SLA Exceeded - Target date has passed"
                              relationship="label"
                            >
                              <div>
                                <FlagColor />
                              </div>
                            </Tooltip>
                          )}
                        </Badge>
                      </div>
                    </TableCell>

                    {/* Actions Column with Enhanced Buttons */}
                    <TableCell className="py-5 px-6">
                      <div className="flex gap-2 transition-all duration-200">
                        <Tooltip content="View Details" relationship="label">
                          <Button
                            appearance="subtle"
                            icon={<EyeRegular />}
                            size="small"
                            onClick={() => handleViewDetails(request)}
                          />
                        </Tooltip>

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
                                className="hover:bg-blue-50 rounded-lg transition-all duration-200"
                                onClick={() =>
                                  navigate(`/recruit/editJD/${request.ID}`)
                                }
                              >
                                <EditRegular className="w-4 h-4 mr-3 text-blue-600" />
                                <Text className="font-medium">Edit JD</Text>
                              </MenuItem>
                              {request.Status === "Inactive" && (
                                <MenuItem
                                  className="hover:bg-red-50 rounded-lg transition-all duration-200"
                                  onClick={() => {
                                    // Handle delete action
                                    dispatchToast(
                                      <Toast>
                                        <ToastTitle>
                                          Navigate to edit page to delete
                                          inactive JD
                                        </ToastTitle>
                                      </Toast>,
                                      { intent: "info" }
                                    );
                                    navigate(`/recruit/editJD/${request.ID}`);
                                  }}
                                >
                                  <DeleteRegular className="w-4 h-4 mr-3 text-red-600" />
                                  <Text className="font-medium text-red-600">
                                    Delete JD
                                  </Text>
                                </MenuItem>
                              )}
                            </MenuList>
                          </MenuPopover>
                        </Menu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Enhanced Empty State */}
          {paginatedRequests.length === 0 && !isLoading && (
            <div className="text-center py-20 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
                <PersonRegular className="w-10 h-10 text-blue-600" />
              </div>
              <Subtitle2 className="mb-3 text-gray-700">
                No JD requests found
              </Subtitle2>
              <div className="text-center">
                <Body1 className="text-gray-500 max-w-md mx-auto leading-relaxed flex flex-row items-center justify-center">
                  {searchQuery ||
                  statusFilter !== "all" ||
                  departmentFilter !== "all" ||
                  jobNatureFilter !== "all"
                    ? "We couldn't find any requests matching your criteria. Try adjusting your search or filters to see more results."
                    : "There are no JD requests to display at the moment. Create your first job description request to get started."}
                </Body1>
              </div>

              {(searchQuery ||
                statusFilter !== "all" ||
                departmentFilter !== "all" ||
                jobNatureFilter !== "all") && (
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

          {/* Table Footer with Stats and Pagination */}
          {paginatedRequests.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-100 px-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <Caption1 className="text-gray-600 font-medium">
                    Showing{" "}
                    {filteredRequests.length > 0
                      ? (pagination.currentPage - 1) * pagination.pageSize + 1
                      : 0}{" "}
                    to{" "}
                    {Math.min(
                      pagination.currentPage * pagination.pageSize,
                      filteredRequests.length
                    )}{" "}
                    of {filteredRequests.length} filtered results
                    {filteredRequests.length !== jdStats.total &&
                      ` (${jdStats.total} total)`}
                  </Caption1>
                </div>

                {/* Custom Pagination Component */}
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

        {/* Drawer for JD Details */}
        <OverlayDrawer
          open={isDrawerOpen}
          onOpenChange={(_, data) => setIsDrawerOpen(data.open)}
          position="end"
          size="large"
        >
          <DrawerHeader>
            <DrawerHeaderTitle
              action={
                <Button
                  appearance="subtle"
                  icon={<DismissRegular />}
                  onClick={() => setIsDrawerOpen(false)}
                />
              }
            >
              Job Description
            </DrawerHeaderTitle>
          </DrawerHeader>
          <DrawerBody>
            {selectedJDRequest && (
              <PreviewJDForm id={selectedJDRequest.ID} isNeedControls={false} />
            )}
          </DrawerBody>
        </OverlayDrawer>
      </div>
      <Toaster toasterId={toasterId} />
    </FluentProvider>
  );
};

export default JDRequestsTable;
