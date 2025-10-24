import {
  CalendarLtr20Regular,
  CheckmarkCircle20Regular,
  DismissCircle20Regular,
  Alert20Regular,
  ArrowCounterclockwise20Regular,
  SearchRegular,
  Feed20Regular,
  FilterRegular,
  ChevronUpRegular,
  ChevronDownRegular,
  EyeRegular,
  PersonRegular,
  ArrowClockwiseRegular,
  PersonSearch20Regular,
  AddRegular,
} from "@fluentui/react-icons";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
  Spinner,
  Text,
  Button,
  Subtitle2,
  Caption1,
  Card,
  CardPreview,
  MessageBar,
  MessageBarBody,
  SearchBox,
  Dropdown,
  Option,
  Badge,
  Body1Strong,
  Tooltip,
  FluentProvider,
  Persona,
  Body1,
} from "@fluentui/react-components";

import { useEffect, useState } from "react";
import { getBGVRequestsList } from "../../Services/BGVServices";
import { useNavigate } from "react-router-dom";
import CustomPagination from "../../Recruit/Components/CustomPagination";

interface BGVRequest {
  BGVRequestID: string;
  EmployeeID: string;
  FullName: string;
  EmailID: string;
  ExperienceLevel: string;
  PersonalEmail: string;
  Gender: string;
  Status: string;
  SubmittedDate: string;
  ApprovedDate: string | null;
  RejectedDate: string | null;
  CompletedDate: string | null;
  CreatedDate: string;
  BGVFormattedID: string;
}

interface Pagination {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

interface BGVStats {
  total: number;
  draft: number;
  approved: number;
  rejected: number;
  completed: number;
}

type StatusType = "all" | "draft" | "approved" | "rejected" | "completed";

const NoRequestsState = ({
  statusFilter,
  onCreateNew,
  searchQuery,
  experienceFilter,
  genderFilter,
  onClearFilters,
}: {
  statusFilter: string;
  onCreateNew: () => void;
  searchQuery: string;
  experienceFilter: string;
  genderFilter: string;
  onClearFilters: () => void;
}) => {
  const hasFilters =
    searchQuery ||
    statusFilter !== "all" ||
    experienceFilter !== "all" ||
    genderFilter !== "all";

  const getMainMessage = (status: string) => {
    const labelMap: Record<string, string> = {
      draft: "No draft BGV requests",
      approved: "No approved BGV requests",
      rejected: "No rejected BGV requests",
      completed: "No completed BGV requests",
      all: "No BGV requests found",
    };
    return labelMap[status] ?? "No records found";
  };

  const getSubMessage = (status: string) => {
    if (hasFilters) {
      return "We couldn't find any BGV requests matching your criteria. Try adjusting your search or filters to see more results.";
    }

    const messages: Record<string, string> = {
      draft: "Start by submitting BGV requests from employee records.",
      approved: "Approved requests will appear here.",
      rejected: "Rejected BGVs are shown here.",
      completed: "Successfully completed BG checks will appear.",
      all: "No requests available. Submit a request to begin.",
    };
    return messages[status] || "No available records.";
  };

  return (
    <div className="text-center py-20 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
        <CalendarLtr20Regular
          style={{ fontSize: "40px" }}
          className="text-blue-600"
        />
      </div>
      <Subtitle2 className="mb-3 text-gray-700">
        {getMainMessage(statusFilter)}
      </Subtitle2>
      <div className="text-center">
        <Body1 className="text-gray-500 max-w-md mx-auto leading-relaxed mb-4">
          {getSubMessage(statusFilter)}
        </Body1>
      </div>
      {hasFilters ? (
        <Button
          appearance="primary"
          size="medium"
          onClick={onClearFilters}
          className="px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
        >
          Clear All Filters
        </Button>
      ) : (
        statusFilter === "all" && (
          <Button
            appearance="primary"
            size="medium"
            icon={<SearchRegular />}
            onClick={onCreateNew}
            className="px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
          >
            Create New BGV Request
          </Button>
        )
      )}
    </div>
  );
};

export default function EmployeeDashboard() {
  const [statusFilter, setStatusFilter] = useState<StatusType>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<BGVRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<BGVRequest[]>([]);
  const [paginatedRequests, setPaginatedRequests] = useState<BGVRequest[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 1,
  });
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [sortConfig, setSortConfig] = useState<{
    key: keyof BGVRequest;
    direction: "asc" | "desc";
  } | null>({ key: "SubmittedDate", direction: "desc" });

  const [bgvStats, setBgvStats] = useState<BGVStats>({
    total: 0,
    draft: 0,
    approved: 0,
    rejected: 0,
    completed: 0,
  });

  // Get unique values for filters
  const uniqueExperienceLevels = Array.from(
    new Set(requests.map((req) => req.ExperienceLevel).filter(Boolean))
  ).sort();

  const uniqueGenders = Array.from(
    new Set(requests.map((req) => req.Gender).filter(Boolean))
  ).sort();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response: any = await getBGVRequestsList({
        status: undefined,
        pageNumber: 1,
        pageSize: 1000,
      });

      if (response.success) {
        setRequests(response.data.requests || []);

        // Calculate stats
        const allRequests = response.data.requests || [];
        const stats = {
          total: allRequests.length,
          draft: allRequests.filter(
            (req: BGVRequest) => req.Status.toLowerCase() === "draft"
          ).length,
          approved: allRequests.filter(
            (req: BGVRequest) => req.Status.toLowerCase() === "approved"
          ).length,
          rejected: allRequests.filter(
            (req: BGVRequest) => req.Status.toLowerCase() === "rejected"
          ).length,
          completed: allRequests.filter(
            (req: BGVRequest) => req.Status.toLowerCase() === "completed"
          ).length,
        };
        setBgvStats(stats);
      } else {
        setError("Failed to fetch BGV data");
      }
    } catch (e) {
      setError("Something went wrong!");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort data
  useEffect(() => {
    let filtered = [...requests];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((request) => {
        const searchableFields = [
          request.FullName,
          request.EmailID,
          request.PersonalEmail,
          request.ExperienceLevel,
          request.Gender,
          request.Status,
          request.BGVRequestID,
          request.EmployeeID,
          request.BGVFormattedID,
        ];

        return searchableFields.some(
          (field) => field && field.toString().toLowerCase().includes(query)
        );
      });
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (request) => request.Status.toLowerCase() === statusFilter
      );
    }

    // Apply experience filter
    if (experienceFilter !== "all") {
      filtered = filtered.filter(
        (request) => request.ExperienceLevel === experienceFilter
      );
    }

    // Apply gender filter
    if (genderFilter !== "all") {
      filtered = filtered.filter((request) => request.Gender === genderFilter);
    }

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;

        if (
          sortConfig.key === "SubmittedDate" ||
          sortConfig.key === "CreatedDate"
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

    setFilteredRequests(filtered);

    // Update pagination
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);
    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [
    requests,
    searchQuery,
    statusFilter,
    experienceFilter,
    genderFilter,
    sortConfig,
    pagination.pageSize,
  ]);

  // Pagination
  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    setPaginatedRequests(filteredRequests.slice(startIndex, endIndex));
  }, [filteredRequests, pagination.currentPage, pagination.pageSize]);

  const handleCardClick = (status: StatusType) => {
    setStatusFilter(status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleCreateNew = () => {
    navigate("/BGV/BGVForm");
  };

  const handleSort = (key: keyof BGVRequest) => {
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeAppearance = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return { appearance: "filled" as const, color: "success" as const };
      case "draft":
        return { appearance: "filled" as const, color: "important" as const };
      case "rejected":
        return { appearance: "filled" as const, color: "danger" as const };
      case "completed":
        return { appearance: "filled" as const, color: "brand" as const };
      default:
        return {
          appearance: "outline" as const,
          color: "informative" as const,
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "draft":
        return <Alert20Regular />;
      case "approved":
        return <CheckmarkCircle20Regular />;
      case "rejected":
        return <DismissCircle20Regular />;
      case "completed":
        return <ArrowCounterclockwise20Regular />;
      default:
        return <PersonSearch20Regular />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "draft":
        return "text-yellow-500";
      case "approved":
        return "text-green-500";
      case "rejected":
        return "text-red-500";
      case "completed":
        return "text-blue-500";
      default:
        return "text-gray-500";
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setExperienceFilter("all");
    setGenderFilter("all");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleRefresh = () => {
    fetchData();
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 flex-col">
        <Spinner />
        <Text className="ml-2">Loading BGV requests...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto">
        <div className="flex flex-col justify-center items-center h-64 space-y-4">
          <Text size={400} className="text-red-600">
            {error}
          </Text>
          <Button appearance="primary" onClick={handleRefresh}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="!flex-row">
          <div>
            <Subtitle2 className="text-gray-800">BGV Dashboard</Subtitle2>
          </div>

          <Caption1 className="text-gray-600">
            Track and manage background verification requests
          </Caption1>
        </div>
        <div className="flex gap-2">
          {/* <Button
            appearance="outline"
            size="medium"
            shape="circular"
            onClick={handleRefresh}
            icon={<ArrowClockwiseRegular />}
          /> */}
          <Button
            appearance="primary"
            icon={<AddRegular />}
            shape="circular"
            onClick={handleCreateNew}
          >
            New BGV Request
          </Button>
        </div>
      </div>

      {/* Status Filter Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {[
          {
            label: "Total",
            icon: <CalendarLtr20Regular />,
            color: "purple",
            count: bgvStats.total,
            key: "all",
          },
          {
            label: "Draft",
            icon: <Alert20Regular />,
            color: "yellow",
            count: bgvStats.draft,
            key: "draft",
          },
          {
            label: "Approved",
            icon: <CheckmarkCircle20Regular />,
            color: "green",
            count: bgvStats.approved,
            key: "approved",
          },
          {
            label: "Rejected",
            icon: <DismissCircle20Regular />,
            color: "red",
            count: bgvStats.rejected,
            key: "rejected",
          },
          {
            label: "Completed",
            icon: <ArrowCounterclockwise20Regular />,
            color: "blue",
            count: bgvStats.completed,
            key: "completed",
          },
        ].map((item) => (
          <Card
            key={item.key}
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              statusFilter === item.key
                ? `ring-2 ring-${item.color}-500 shadow-lg`
                : "hover:shadow-md"
            }`}
            onClick={() => handleCardClick(item.key as StatusType)}
          >
            <CardPreview className="py-2 px-4">
              <div className="!flex flex-row justify-between items-center">
                <div>
                  <div>
                    <Text
                      size={300}
                      weight="semibold"
                      className="text-gray-700"
                    >
                      {item.label}
                    </Text>
                  </div>
                  <div>
                    <Text size={600} weight="bold" className="text-2xl">
                      {item.count}
                    </Text>
                  </div>
                  <div>
                    <Text size={200} className="text-gray-500">
                      {item.label} requests
                    </Text>
                  </div>
                </div>
                <div
                  className={getStatusColor(
                    item.key === "all" ? "total" : item.key
                  )}
                >
                  {item.icon}
                </div>
              </div>
            </CardPreview>
          </Card>
        ))}
      </div>

      {/* Info Message if Filter Applied */}
      {statusFilter !== "all" && (
        <MessageBar intent="info">
          <MessageBarBody>
            Showing only <b>{statusFilter}</b> BGV requests. Click "Total" to
            view all requests.
          </MessageBarBody>
        </MessageBar>
      )}

      {/* Search and Filters */}
      <Card className="p-2 space-y-2">
        <FluentProvider className="flex gap-4 items-end">
          <div className="flex-1">
            <SearchBox
              placeholder="Search by name, email, employee ID, or BGV ID..."
              value={searchQuery}
              onChange={(_, data) => setSearchQuery(data.value)}
            />
          </div>

          <div className="flex gap-2">
            <Dropdown
              placeholder="All Experience Levels"
              value={experienceFilter}
              selectedOptions={[experienceFilter]}
              onOptionSelect={(_, data) =>
                setExperienceFilter(data.optionValue || "all")
              }
            >
              <Option value="all">All Experience Levels</Option>
              {uniqueExperienceLevels.map((level) => (
                <Option key={level} value={level}>
                  {level}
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
                experienceFilter === "all" &&
                genderFilter === "all"
              }
            >
              Clear
            </Button>
          </div>
        </FluentProvider>
      </Card>

      {/* Table */}
      <Card className="shadow-lg rounded-2xl border-0 overflow-hidden bg-white">
        <div className="max-h-[500px] overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <Table sortable className="w-full">
            <TableHeader className="sticky top-0 z-20 bg-white shadow-sm">
              <TableRow className="border-b-2 border-gray-100">
                <TableHeaderCell
                  className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                  onClick={() => handleSort("BGVRequestID")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>BGV ID</Body1Strong>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      {sortConfig?.key === "BGVRequestID" &&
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
                  onClick={() => handleSort("FullName")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Employee Details</Body1Strong>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      {sortConfig?.key === "FullName" &&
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
                  onClick={() => handleSort("ExperienceLevel")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Experience</Body1Strong>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      {sortConfig?.key === "ExperienceLevel" &&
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
                  onClick={() => handleSort("Gender")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Gender</Body1Strong>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      {sortConfig?.key === "Gender" &&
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
                  onClick={() => handleSort("SubmittedDate")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Submitted Date</Body1Strong>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      {sortConfig?.key === "SubmittedDate" &&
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
                  onClick={() => handleSort("Status")}
                >
                  <div className="flex items-center gap-2">
                    <Body1Strong>Status</Body1Strong>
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

                <TableHeaderCell className="py-4 px-6">
                  <Body1Strong>Actions</Body1Strong>
                </TableHeaderCell>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedRequests.map((req) => (
                <TableRow
                  key={req.BGVFormattedID}
                  className="group hover:bg-gradient-to-r hover:from-blue-25 hover:to-indigo-25 transition-all duration-200 border-b border-gray-50 hover:shadow-sm"
                >
                  {/* BGV ID Column */}
                  <TableCell className="py-5 px-6">
                    <Badge
                      appearance="tint"
                      color="brand"
                      className="font-semibold px-3 py-1 rounded-lg shadow-sm"
                    >
                      {req.BGVFormattedID}
                    </Badge>
                  </TableCell>

                  {/* Employee Details Column - Now with Persona */}
                  <TableCell className="py-5 px-6">
                    <Persona
                      name={req.FullName}
                      secondaryText={req.EmailID}
                      avatar={{ color: "colorful" }}
                      size="small"
                    />
                  </TableCell>

                  {/* Experience Column */}
                  <TableCell className="py-5 px-6">
                    <Text className="font-medium text-gray-900">
                      {req.ExperienceLevel ? req.ExperienceLevel : "-"}
                    </Text>
                  </TableCell>

                  {/* Gender Column */}
                  <TableCell className="py-5 px-6">
                    <Text size={300} className="text-gray-600">
                      {req.Gender ? req.Gender : "-"}
                    </Text>
                  </TableCell>

                  {/* Submitted Date Column */}
                  <TableCell className="py-5 px-6">
                    {req.SubmittedDate ? (
                      <Badge appearance="outline" color="brand">
                        {formatDate(req.SubmittedDate)}
                      </Badge>
                    ) : (
                      <Text size={200} className="text-gray-400">
                        Not submitted
                      </Text>
                    )}
                  </TableCell>

                  {/* Status Column */}
                  <TableCell className="py-5 px-6">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          req.Status.toLowerCase() === "approved"
                            ? "bg-green-400"
                            : req.Status.toLowerCase() === "draft"
                            ? "bg-yellow-400 animate-pulse"
                            : req.Status.toLowerCase() === "rejected"
                            ? "bg-red-400"
                            : req.Status.toLowerCase() === "completed"
                            ? "bg-blue-400"
                            : "bg-gray-400"
                        }`}
                      ></div>
                      <Badge
                        {...getStatusBadgeAppearance(req.Status)}
                        className="px-3 py-1 font-medium shadow-sm"
                      >
                        {req.Status}
                      </Badge>
                    </div>
                  </TableCell>

                  {/* Actions Column */}
                  <TableCell className="py-5 px-6">
                    <Tooltip content="View Details" relationship="label">
                      <Button
                        appearance="subtle"
                        icon={<EyeRegular />}
                        onClick={() => {
                          if (req.Status.toLowerCase() === "draft") {
                            navigate(`/BGV/${req.BGVRequestID}`);
                          } else if (req.Status.toLowerCase() === "submitted") {
                            navigate(`/BGV/${req.BGVRequestID}?approve=true`);
                          } else if (req.Status.toLowerCase() === "approved") {
                            navigate(`/BGV/${req.BGVRequestID}?approve=true`);
                          } else navigate(`/BGV/${req.BGVRequestID}`);
                        }}
                        size="small"
                      />
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Enhanced Empty State */}
        {paginatedRequests.length === 0 && !loading && (
          <NoRequestsState
            statusFilter={statusFilter}
            onCreateNew={handleCreateNew}
            searchQuery={searchQuery}
            experienceFilter={experienceFilter}
            genderFilter={genderFilter}
            onClearFilters={clearFilters}
          />
        )}

        {/* Custom Pagination Footer */}
        {paginatedRequests.length > 0 && (
          <div className="bg-gray-50 border-t border-gray-100 px-4">
            <div className="flex items-center justify-between">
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
                {filteredRequests.length !== bgvStats.total &&
                  ` (${bgvStats.total} total)`}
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
}
