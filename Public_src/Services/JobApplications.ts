// job-application.service.ts

import axios, { AxiosError } from "axios";

export interface JobData {
  id: string;
  title: string;
  department: string;
  location: string;
  jobNature: string;
  status: string;
  targetDate: Date;
  numPositions: number;
  workExperience: number;
  salaryRange: number;
  skills: Array<{
    name: string;
    rating: number;
  }>;
  reportingManager: {
    displayName: string;
    email: string;
  };
  jobDescription: string;
  company: {
    name: string;
    website: string;
    description: string;
  };
}

export interface ApplicationData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  resume: File | null;
  recaptchaToken?: string;
}

export interface ApplicationResponse {
  success: boolean;
  message: string;
  error?: string;
  data?: {
    applicationId: string;
    jobId: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    resumeFileName: string;
    status: string;
    createdDate: string;
    scanResult?: {
      safe: boolean;
      result: string;
      message: string;
    };
  };
  details?: {
    scanResult?: string;
    reason?: string;
  };
}

export interface ApplicationListResponse {
  success: boolean;
  data: Array<{
    ID: string;
    JobID: string;
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
    ResumeFileName: string;
    ResumeFilePath: string;
    Status: string;
    CreatedDate: string;
    ResumeDownloadUrl: string | null;
    reviewer?: {
      id: string;
      displayName: string;
      email: string;
    };
  }>;
  pagination?: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
}

const API_BASE_URL = "http://localhost:5000";

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Submit job application (backend handles file upload)
export const submitApplication = async (
  jobId: string,
  applicationData: ApplicationData
): Promise<ApplicationResponse> => {
  try {
    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("firstName", applicationData.firstName);
    formData.append("lastName", applicationData.lastName);
    formData.append("email", applicationData.email);
    formData.append("phoneNumber", applicationData.phoneNumber);

    // Add reCAPTCHA token
    if (applicationData.recaptchaToken) {
      formData.append("recaptchaToken", applicationData.recaptchaToken);
    }

    if (applicationData.resume) {
      formData.append("resume", applicationData.resume);
    }

    const { data } = await axiosInstance.post<ApplicationResponse>(
      "/Application/createApplication",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (!data.success) {
      throw new Error(
        data.error || data.message || "Failed to submit application"
      );
    }

    return data;
  } catch (error) {
    console.error("Error submitting application:", error);

    if (error instanceof AxiosError && error.response?.data) {
      const errorData = error.response.data;

      // Handle malware detection error
      if (errorData.error === "MALWARE_DETECTED") {
        return {
          success: false,
          message:
            errorData.message || "Malware detected in the uploaded file.",
          error: "MALWARE_DETECTED",
          details: errorData.details,
        };
      }

      // Handle scan failed error
      if (errorData.error === "SCAN_FAILED") {
        return {
          success: false,
          message: errorData.message || "Could not verify file safety.",
          error: "SCAN_FAILED",
          details: errorData.details,
        };
      }

      // Handle not a resume error
      if (errorData.error === "NOT_A_RESUME") {
        return {
          success: false,
          message:
            errorData.message ||
            "The uploaded file does not appear to be a valid resume.",
          error: "NOT_A_RESUME",
          details: errorData.details,
        };
      }

      // Handle text extraction failed
      if (errorData.error === "TEXT_EXTRACTION_FAILED") {
        return {
          success: false,
          message: errorData.message || "Unable to process the document.",
          error: "TEXT_EXTRACTION_FAILED",
          details: errorData.details,
        };
      }

      // Handle insufficient text
      if (errorData.error === "INSUFFICIENT_TEXT") {
        return {
          success: false,
          message: errorData.message || "Document contains insufficient text.",
          error: "INSUFFICIENT_TEXT",
          details: errorData.details,
        };
      }

      // Handle other errors
      return {
        success: false,
        message:
          errorData.message ||
          errorData.error ||
          "Failed to submit application",
        error: errorData.error,
      };
    }

    const errorMessage =
      error instanceof Error ? error.message : "Failed to submit application";

    return {
      success: false,
      message: errorMessage,
      error: errorMessage,
    };
  }
};

export const getJobById = async (jobId: string) => {
  try {
    const { data } = await axiosInstance.get(
      `/jdRequest/getJDRequestByID/${jobId}`
    );

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch job data");
    }

    const jobData = data.data;

    return {
      success: true,
      data: {
        id: jobData.ID,
        title: jobData.JobRole,
        department: jobData.Department,
        location: jobData.JobLocation,
        jobNature: jobData.JobNature,
        status: jobData.Status,
        targetDate: new Date(jobData.TargetDate),
        numPositions: jobData.NumPositions,
        workExperience: jobData.WorkExperience,
        minSalaryRange: jobData.MinSalaryRange,
        maxSalaryRange: jobData.MaxSalaryRange,
        skills: jobData.Skills.map((skill: any) => ({
          name: skill.Name,
          rating: skill.Rating,
        })),
        reportingManager: {
          displayName: jobData.reportingManager?.displayName || "Not Assigned",
          email: jobData.reportingManager?.email || "not-assigned@company.com",
        },
        jobDescription: jobData.JobDescription,
        company: extractCompanyInfo(jobData.JobDescription),
      },
    };
  } catch (error) {
    console.error("Error fetching job data:", error);
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Helper function to extract company information from job description
const extractCompanyInfo = (jobDescription: string) => {
  const companyName = "Quadrasystems.net India Pvt. Ltd.";
  const descriptionMatch = jobDescription.match(
    /Quadrasystems\.net India Pvt\. Ltd\. is ([^.]+\.)/
  );
  const companyDescription = descriptionMatch
    ? descriptionMatch[0]
    : "Quadrasystems.net India Pvt. Ltd. is a globally recognized AI and cloud solutions provider.";

  return {
    name: companyName,
    website: "www.quadrasystems.net",
    description: companyDescription,
  };
};

// Get applications by job ID
export const getApplicationsByJobId = async (
  jobId: string,
  status?: string,
  pageNumber: number = 1,
  pageSize: number = 50
): Promise<ApplicationListResponse> => {
  try {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
      ...(status && { status }),
    };

    const { data } = await axiosInstance.get<ApplicationListResponse>(
      `/Application/getApplicationsByJob/${jobId}`,
      { params }
    );

    if (!data.success) {
      throw new Error("Failed to fetch applications");
    }

    return data;
  } catch (error) {
    console.error("Error fetching applications:", error);
    return {
      success: false,
      data: [],
      pagination: undefined,
    };
  }
};

// Get application by ID
export const getApplicationById = async (applicationId: string) => {
  try {
    const { data } = await axiosInstance.get(
      `/Application/getApplication/${applicationId}`
    );

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch application");
    }

    return data;
  } catch (error) {
    console.error("Error fetching application:", error);
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Review application (approve/reject)
export const reviewApplication = async (
  applicationId: string,
  reviewerUserId: string,
  reviewStatus: "Approved" | "Rejected" | "Under Review",
  comments?: string
) => {
  try {
    const { data } = await axiosInstance.post(
      "/Application/reviewApplication",
      {
        applicationId,
        reviewerUserId,
        reviewStatus,
        comments,
      }
    );

    if (!data.success) {
      throw new Error(data.message || "Failed to review application");
    }

    return data;
  } catch (error) {
    console.error("Error reviewing application:", error);
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Get application statistics
export const getApplicationStatistics = async (
  jobId?: string,
  startDate?: string,
  endDate?: string
) => {
  try {
    const params = {
      ...(jobId && { jobId }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    };

    const { data } = await axiosInstance.get(
      "/Application/getApplicationStatistics",
      {
        params,
      }
    );

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch statistics");
    }

    return data;
  } catch (error) {
    console.error("Error fetching application statistics:", error);
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";

    return {
      success: false,
      error: errorMessage,
    };
  }
};

// Download resume
export const downloadResume = (applicationId: string) => {
  const url = `${API_BASE_URL}/Application/downloadResume/${applicationId}`;
  window.open(url, "_blank");
};
