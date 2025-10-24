import { useState, useMemo, createContext, useEffect, useRef } from "react";
import {
  Button,
  Input,
  Dropdown,
  Option,
  FluentProvider,
  Body1,
  useToastController,
  Toaster,
  Toast,
  ToastTitle,
  ToastBody,
  ToastIntent,
  Subtitle2,
  Caption1,
  Spinner,
  Text,
} from "@fluentui/react-components";
import { CreateJobModal } from "../Components/JobPosting/CreateJobModal";
import { EmptyState } from "../Components/JobPosting/EmptyState";
import { JobPostingTable } from "../Components/JobPosting/JobPostingCard";

import { ToneModal } from "../Components/JobPosting/ToneModal";
import { getActiveJobPrompt } from "../../Services/JobPrompt";
import {
  approveSuggestion,
  getAllJobPostings,
  rejectSuggestion,
} from "../../Services/JobPosting";

import { useAuth } from "../../Auth/AuthProvider";

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  skills: string[];
  additionalResponsibilities: string[];
  status: "active" | "draft";
  createdAt: Date;
  modifiedAt: Date;
  createdBy?: string;
  createdByUserId?: string;
  modifiedByUserId?: string;
  modifiedBy?: string;
  hasPendingSuggestions?: boolean;
  pendingSuggestions?: Array<{
    ID: string;
    SuggestedDescription: string;
    SuggestedByUserID: string;
    SuggestedAt: string;
    SuggestedBy?: string;
    Status: "pending" | "approved" | "rejected";
  }>;
}

export interface ChangeLog {
  id: string;
  jobPostingId: string;
  type:
    | "description_change"
    | "skills_change"
    | "status_change"
    | "suggestion_approved";
  oldValue: string;
  newValue: string;
  changedBy: string;
  changedByUserId: string;
  suggestedBy?: string;
  suggestedByUserId?: string;
  changedAt: Date;
}

export interface Filters {
  status?: string;
  search?: string;
}

export let toneContext = createContext("");

const JobPosting = () => {
  const { currentUser }: any = useAuth();
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isToneModalOpen, setIsToneModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [currentTone, setCurrentTone] = useState("");
  const [toneMode, setToneMode] = useState<"add" | "edit">("edit");
  const [error, setError] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof JobPosting;
    direction: "asc" | "desc";
  } | null>(null);
  // Uncomment if you have auth
  // const { currentUser } = useAuth();

  // Mock current user ID for testing - replace with actual user ID from auth

  const { dispatchToast } = useToastController();

  // Refs for debouncing
  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const transitionTimeoutRef = useRef<NodeJS.Timeout>();

  // Toast helper functions
  const showSuccessToast = (title: string, body?: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle>{title}</ToastTitle>
        {body && <ToastBody>{body}</ToastBody>}
      </Toast>,
      { intent: "success" as ToastIntent }
    );
  };

  const handleSort = (key: keyof JobPosting, direction: "asc" | "desc") => {
    setSortConfig({ key, direction });
  };

  // Apply sorting to filtered jobs
  const sortedAndFilteredJobs = useMemo(() => {
    let filtered = jobPostings;

    if (statusFilter !== "all") {
      filtered = filtered.filter((job) => job.status === statusFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.description.toLowerCase().includes(query) ||
          job.skills.some((skill) => skill.toLowerCase().includes(query)) ||
          (job.createdBy && job.createdBy.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    if (sortConfig) {
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;

        if (aValue instanceof Date && bValue instanceof Date) {
          comparison = aValue.getTime() - bValue.getTime();
        } else if (typeof aValue === "string" && typeof bValue === "string") {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === "number" && typeof bValue === "number") {
          comparison = aValue - bValue;
        }

        return sortConfig.direction === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [jobPostings, statusFilter, searchQuery, sortConfig]);

  const showErrorToast = (title: string, body?: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle>{title}</ToastTitle>
        {body && <ToastBody>{body}</ToastBody>}
      </Toast>,
      { intent: "error" as ToastIntent }
    );
  };

  const showInfoToast = (title: string, body?: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle>{title}</ToastTitle>
        {body && <ToastBody>{body}</ToastBody>}
      </Toast>,
      { intent: "info" as ToastIntent }
    );
  };

  // Transform API data to match component interface
  const transformApiDataToJobPosting = (apiData: any): JobPosting => {
    return {
      id: apiData.id,
      title: apiData.title,
      description: apiData.description,
      skills: apiData.skills || [],
      additionalResponsibilities: apiData.additionalResponsibilities || [],
      status: apiData.status,
      createdBy: apiData.createdBy || "",
      modifiedBy: apiData.modifiedBy || "",
      createdAt: new Date(apiData.createdAt),
      modifiedAt: new Date(apiData.modifiedAt),
      createdByUserId: apiData.createdByUserId,
      modifiedByUserId: apiData.modifiedByUserId,
      hasPendingSuggestions: apiData.hasPendingSuggestions || false,
      pendingSuggestions: apiData.pendingSuggestions || [],
    };
  };

  // Fetch job postings from API
  const fetchJobPostings = async (filters: Filters = {}, showLoader = true) => {
    if (showLoader) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await getAllJobPostings(filters);

      if (response.success && response.data) {
        const transformedData = response.data.map(transformApiDataToJobPosting);
        setJobPostings(transformedData);
      } else {
        setError(response.error || "Failed to fetch job postings");
        setJobPostings([]);
        showErrorToast(
          "Error",
          response.error || "Failed to fetch job postings"
        );
      }
    } catch (err) {
      console.error("Error fetching job postings:", err);
      setError("An unexpected error occurred while fetching job postings");
      setJobPostings([]);
      showErrorToast(
        "Error",
        "An unexpected error occurred while fetching job postings"
      );
    } finally {
      if (showLoader) {
        setIsLoading(false);
      }
    }
  };

  // Fetch change logs for all job postings

  // Handle search with transition effect
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setIsTransitioning(true);

    // Clear existing timeouts
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    // Set transition timeout
    transitionTimeoutRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 150);

    // Debounce search
    searchTimeoutRef.current = setTimeout(() => {
      const filters: Filters = {};

      if (statusFilter !== "all") {
        filters.status = statusFilter;
      }

      if (value.trim()) {
        filters.search = value.trim();
      }

      fetchJobPostings(filters, false);
    }, 300);
  };

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      // Load tone/prompt
      try {
        if (!currentTone) {
          const storedTone = await getActiveJobPrompt().then(
            (res) => res.data.Prompt
          );
          if (storedTone) {
            setCurrentTone(storedTone);
          }
        }
      } catch (err) {
        console.error("Error loading tone:", err);
      }

      // Load job postings
      await fetchJobPostings();
    };

    loadInitialData();
  }, []);

  // Fetch change logs when job postings change

  // Refetch when status filter changes
  useEffect(() => {
    const filters: Filters = {};

    if (statusFilter !== "all") {
      filters.status = statusFilter;
    }

    if (searchQuery.trim()) {
      filters.search = searchQuery.trim();
    }

    fetchJobPostings(filters, false);
  }, [statusFilter]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const filteredJobs = useMemo(() => {
    // Since we're now filtering on the server side, we can return the jobs as-is
    // But keep client-side filtering as fallback for immediate UI response
    let filtered = jobPostings;

    if (statusFilter !== "all") {
      filtered = filtered.filter((job) => job.status === statusFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.description.toLowerCase().includes(query) ||
          job.skills.some((skill) => skill.toLowerCase().includes(query)) ||
          (job.createdBy && job.createdBy.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [jobPostings, statusFilter, searchQuery]);

  const handleCreateJob = (
    newJob: Omit<JobPosting, "id" | "createdAt" | "modifiedAt">
  ) => {
    console.log("Job creation handled by modal");
  };

  // Add new job to the list when created via API
  const handleJobCreated = async (newJob: JobPosting) => {
    showSuccessToast(
      "Job Created",
      `"${newJob.title}" has been created successfully.`
    );
    // Refresh the data to ensure consistency
    await fetchJobPostings(
      {
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: searchQuery.trim() || undefined,
      },
      false
    );
  };

  const handleUpdateJob = async (updatedJob: JobPosting) => {
    showSuccessToast(
      "Job Updated",
      `"${updatedJob.title}" has been updated successfully.`
    );
    // Refresh the data to ensure consistency
    await fetchJobPostings(
      {
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: searchQuery.trim() || undefined,
      },
      false
    );
  };

  const handleApproveSuggestion = async (
    jobId: string,
    suggestionId: string,
    approvedBy: string
  ) => {
    try {
      // Find the job to get its title for the toast
      const job = jobPostings.find((j) => j.id === jobId);
      const jobTitle = job?.title || "Job";

      // Call the API to approve the suggestion
      const response = await approveSuggestion(
        suggestionId,
        currentUser.userID
      );

      if (!response.success) {
        showErrorToast("Error", "Failed to approve suggestion");
        return;
      }

      showSuccessToast(
        "Suggestion Approved",
        `Suggestion for "${jobTitle}" has been approved.`
      );

      // Refresh data to ensure consistency with backend
      await fetchJobPostings(
        {
          status: statusFilter !== "all" ? statusFilter : undefined,
          search: searchQuery.trim() || undefined,
        },
        false
      );
    } catch (error) {
      showErrorToast(
        "Error",
        "Failed to approve suggestion. Please try again."
      );
      console.error("Error approving suggestion:", error);
    }
  };
  // Add these functions after your other handler functions (around line 180-200)

  const handleRefresh = () => {
    fetchJobPostings({
      status: statusFilter !== "all" ? statusFilter : undefined,
      search: searchQuery.trim() || undefined,
    });
  };

  const handleRejectSuggestion = async (
    jobId: string,
    suggestionId: string
  ) => {
    try {
      // Find the job to get its title for the toast
      const job = jobPostings.find((j) => j.id === jobId);
      const jobTitle = job?.title || "Job";

      // Call the API to reject the suggestion
      const response = await rejectSuggestion(suggestionId, currentUser.userID);

      if (!response.success) {
        showErrorToast("Error", "Failed to reject suggestion");
        return;
      }

      showInfoToast(
        "Suggestion Rejected",
        `Suggestion for "${jobTitle}" has been rejected.`
      );

      // Refresh data to ensure consistency with backend
      await fetchJobPostings(
        {
          status: statusFilter !== "all" ? statusFilter : undefined,
          search: searchQuery.trim() || undefined,
        },
        false
      );
    } catch (error) {
      showErrorToast("Error", "Failed to reject suggestion. Please try again.");
      console.error("Error rejecting suggestion:", error);
    }
  };

  return (
    <FluentProvider>
      <Toaster />
      <div className="min-h-screen">
        <toneContext.Provider value={currentTone}>
          <div className="mx-auto">
            {/* Header controls */}
            <div className="flex justify-between items-center pb-4">
              <div>
                <Subtitle2 className="text-gray-800">Job Roles</Subtitle2>
                <div>
                  <Caption1 className="text-gray-600">
                    Manage and regularize the rjob roles in an organization
                  </Caption1>
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
              <div className="flex items-center gap-4 w-full md:w-1/2">
                <div className="relative w-full">
                  <Input
                    placeholder="Search jobs..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className={`w-full transition-all duration-200 ${
                      isTransitioning
                        ? "opacity-70 scale-[0.99]"
                        : "opacity-100 scale-100"
                    }`}
                    disabled={isLoading}
                  />
                  {isTransitioning && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse pointer-events-none rounded" />
                  )}
                </div>
                {/* <Dropdown
                  value={statusFilter}
                  onOptionSelect={(e, data) =>
                    setStatusFilter(data.optionValue as string)
                  }
                  className="w-40"
                  disabled={isLoading}
                >
                  <Option value="all">All</Option>
                  <Option value="active">Active</Option>
                  <Option value="draft">Draft</Option>
                </Dropdown> */}
              </div>
              <div className="flex gap-4">
                <Button
                  appearance="primary"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow"
                  onClick={() => setIsCreateModalOpen(true)}
                  disabled={isLoading}
                >
                  + Create Job Role
                </Button>
                <Button
                  appearance="secondary"
                  onClick={() => setIsToneModalOpen(true)}
                  disabled={isLoading}
                >
                  Manage Prompt
                </Button>
              </div>
            </div>

            {/* Pending suggestions notification */}
            {/* {pendingCount > 0 && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800">
                  {pendingCount} pending suggestion{pendingCount > 1 ? "s" : ""}{" "}
                  waiting for review
                </p>
              </div>
            )} */}

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{error}</p>
                <Button
                  appearance="secondary"
                  onClick={handleRefresh}
                  className="mt-2"
                >
                  Try Again
                </Button>
              </div>
            )}

            {/* {isLoading ? <></> : <StatsDashboard jobPostings={jobPostings} />} */}

            <div className="mt-8">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Spinner />
                  <Text className="mt-2">Loading contents...</Text>
                </div>
              ) : error ? (
                <EmptyState
                  type="no-results"
                  onAction={handleRefresh}
                  searchQuery="Error occurred"
                />
              ) : sortedAndFilteredJobs.length > 0 ? (
                <JobPostingTable
                  jobs={sortedAndFilteredJobs}
                  onUpdate={handleUpdateJob}
                  onApproveSuggestion={handleApproveSuggestion}
                  onRejectSuggestion={handleRejectSuggestion}
                  onSort={handleSort}
                  sortConfig={sortConfig}
                />
              ) : (
                <EmptyState
                  type={searchQuery ? "no-results" : "no-jobs"}
                  onAction={() =>
                    searchQuery
                      ? setSearchQuery("")
                      : setIsCreateModalOpen(true)
                  }
                  searchQuery={searchQuery}
                />
              )}
            </div>

            <CreateJobModal
              isOpen={isCreateModalOpen}
              onClose={() => setIsCreateModalOpen(false)}
              onSubmit={handleCreateJob}
              onJobCreated={handleJobCreated} // Pass the callback to update the list
            />
            <ToneModal
              isOpen={isToneModalOpen}
              onClose={() => setIsToneModalOpen(false)}
              mode={toneMode}
            />
          </div>
        </toneContext.Provider>
      </div>
    </FluentProvider>
  );
};

export default JobPosting;
