import React, { useState, useEffect } from "react";
import {
  Card,
  SearchBox,
  Button,
  Text,
  Body1Strong,
  Body1,
  Subtitle1,
  Caption1,
  Spinner,
  FluentProvider,
  webLightTheme,
  Body2,
  Subtitle2,
} from "@fluentui/react-components";
import {
  LocationRegular,
  CalendarRegular,
  SearchRegular,
} from "@fluentui/react-icons";

// Updated Types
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

const JobListingsPage = () => {
  const [jdRequests, setJdRequests] = useState<JDRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<JDRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [jobTitleSearch, setJobTitleSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");

  // Helper function to determine actual status
  const determineActualStatus = (job: JDRequest): string => {
    if (job.isActive === false) return "Inactive";
    if (job.isPublished === true) return "Published";
    return "Active";
  };

  const loadJDRequests = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `http://localhost:5000/jdRequest/getJDRequests?includeDeleted=false&pageNumber=1&pageSize=100`
      );
      const result = await response.json();

      if (result.success && result.data) {
        // Filter only published jobs for public view
        const publishedJobs = result.data.filter((job: JDRequest) => {
          const status = determineActualStatus(job);
          return status === "Published"; // Only show published jobs to public
        });

        setJdRequests(publishedJobs);
        setFilteredRequests(publishedJobs);
      }
    } catch (error) {
      console.error("Error loading job listings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadJDRequests();
  }, []);

  // Filter jobs based on search criteria
  useEffect(() => {
    let filtered = [...jdRequests];

    if (jobTitleSearch.trim()) {
      const query = jobTitleSearch.toLowerCase().trim();
      filtered = filtered.filter(
        (job) =>
          job.JobRole.toLowerCase().includes(query) ||
          job.Department.toLowerCase().includes(query)
      );
    }

    if (locationSearch.trim()) {
      const query = locationSearch.toLowerCase().trim();
      filtered = filtered.filter((job) =>
        job.JobLocation.toLowerCase().includes(query)
      );
    }

    setFilteredRequests(filtered);
  }, [jdRequests, jobTitleSearch, locationSearch]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Updated function to handle both old and new salary formats
  const formatSalaryDisplay = (job: JDRequest): string => {
    if (job.MinSalaryRange && job.MaxSalaryRange) {
      return `${formatCurrency(job.MinSalaryRange * 100000)} - ${formatCurrency(
        job.MaxSalaryRange * 100000
      )}`;
    } else if (job.SalaryRange) {
      return formatCurrency(job.SalaryRange * 100000);
    }
    return "Competitive";
  };

  // Helper function to strip HTML tags
  const stripHtmlTags = (html: string): string => {
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  const handleSearch = () => {
    // Search is handled automatically via useEffect
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center m-auto h-screen">
        <div>
          <Spinner
            size="large"
            labelPosition="below"
            appearance="primary"
            className="*:!text-[#ff6600]"
            label="Loading job details..."
          />
        </div>
      </div>
    );
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <div className="min-h-screen py-4 md:py-8">
        <div className="w-full max-w-6xl mx-auto px-4">
          {/* Search Header */}
          <div className="bg-white rounded-lg shadow-sm p-4 md:p-6 mb-6 md:mb-8">
            <div className="flex flex-col md:flex-row gap-4 md:items-end">
              <div className="flex-1 w-full">
                <SearchBox
                  placeholder="Job title or skill"
                  value={jobTitleSearch}
                  onChange={(_, data) => setJobTitleSearch(data.value)}
                  className="w-full"
                />
              </div>
              <div className="flex-1 w-full">
                <SearchBox
                  placeholder="City, state/province or country"
                  value={locationSearch}
                  onChange={(_, data) => setLocationSearch(data.value)}
                  className="w-full"
                />
              </div>
              <Button
                appearance="primary"
                size="large"
                onClick={handleSearch}
                className="px-4 md:px-8 w-full md:w-auto mt-2 md:mt-0"
                style={{ backgroundColor: "#ff6600", borderRadius: "25px" }}
              >
                Search
              </Button>
            </div>
          </div>

          {/* Job Listings */}
          <div className="space-y-4">
            {filteredRequests.map((job) => (
              <Card
                key={job.ID}
                className="p-4 md:p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                  <div className="flex-1">
                    {/* Job Title */}
                    <div className="mb-2">
                      <a
                        href={`index_Public.html#/previewjd/${job.ID}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <p className="text-orange-600 hover:underline text-lg md:text-xl font-semibold first-letter:uppercase">
                          {job.JobRole}
                        </p>
                      </a>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 mb-3">
                      <LocationRegular className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <Text className="text-gray-700 text-sm md:text-base">
                        {job.JobLocation}
                      </Text>
                    </div>

                    {/* Job Description */}
                    <div className="mb-4">
                      <Text className="text-gray-700 leading-relaxed text-sm md:text-base">
                        <span className="block md:inline">
                          Department: {job.Department} |{" "}
                        </span>
                        <span className="block md:inline">
                          {job.JobNature} Position |{" "}
                        </span>
                        <span className="block md:inline">
                          {job.NumPositions} Position
                          {job.NumPositions > 1 ? "s" : ""} Available |{" "}
                        </span>
                        <span className="block md:inline">
                          {job.WorkExperience}+ Years Experience Required |{" "}
                        </span>
                        <span className="block md:inline">
                          Salary: {formatSalaryDisplay(job)}
                        </span>
                        <div className="mt-2 text-sm">
                          {job.JobDescription &&
                          stripHtmlTags(job.JobDescription).length > 150
                            ? `${stripHtmlTags(job.JobDescription).substring(
                                0,
                                150
                              )}...`
                            : stripHtmlTags(job.JobDescription)}
                        </div>
                      </Text>
                    </div>
                  </div>

                  {/* Right side - Job Type and Date */}
                  <div className="text-left md:text-right md:ml-6 mt-2 md:mt-0 flex flex-row md:flex-col justify-between md:justify-start">
                    <div className="mb-0 md:mb-2">
                      <Text className="font-semibold text-gray-800 text-sm md:text-base">
                        {job.JobNature}
                      </Text>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500">
                      <CalendarRegular className="w-4 h-4" />
                      <Caption1>{formatDate(job.CreatedAt)}</Caption1>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {/* Empty State */}
            {filteredRequests.length === 0 && !isLoading && (
              <div className="text-center py-10 md:py-16">
                <div className="mb-4">
                  <SearchRegular className="w-12 h-12 md:w-16 md:h-16 text-gray-400 mx-auto" />
                </div>
                <div>
                  <Subtitle1 className="mb-2 text-gray-700">
                    No jobs found
                  </Subtitle1>
                </div>

                <Text className="text-gray-500 text-sm md:text-base px-4">
                  Try adjusting your search criteria to find more opportunities
                </Text>
              </div>
            )}
          </div>
        </div>
      </div>
    </FluentProvider>
  );
};

export default JobListingsPage;
