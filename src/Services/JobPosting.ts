// api/jobPostingService.ts
import axios from "axios";

const API_BASE_URL = "http://localhost:5000"; // Adjust based on your backend URL

// Types for better type safety
interface JobData {
  title: string;
  description: string;
  status: string;
  createdByUserId: string;
  modifiedByUserId?: string;
  skills: string[];
  additionalResponsibilities: string[];
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: any;
}

interface Filters {
  status?: string;
  search?: string;
}

// Create a new job posting
export const createJobPosting = async (
  jobData: JobData
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/jobposting/createjobposting`,
      {
        title: jobData.title,
        description: jobData.description,
        status: jobData.status,
        createdByUserId: jobData.createdByUserId,
        skills: jobData.skills,
        responsibilities: jobData.additionalResponsibilities,
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error creating job posting:", error);
    return {
      success: false,
      error: error,
    };
  }
};

export const createSuggestions = async (
  jobData?: any
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/jobposting/createjobsuggestion`,
      {
        ...jobData,
      }
    );

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Error creating job posting:", error);
    return {
      success: false,
      error: error,
    };
  }
};

// Update an existing job posting
export const updateJobPosting = async (
  jobId: string | number,
  jobData: JobData,
  changeReason: string = ""
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/jobposting/updatejobposting/${jobId}`,
      {
        title: jobData.title,
        description: jobData.description,
        status: jobData.status,
        modifiedByUserId: jobData.modifiedByUserId || jobData.createdByUserId,
        skills: jobData.skills,
        responsibilities: jobData.additionalResponsibilities,
        changeReason,
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error updating job posting:", error);
    return {
      success: false,
      error: error,
    };
  }
};

// Get all job postings with optional filters
export const getAllJobPostings = async (
  filters: Filters = {}
): Promise<ApiResponse<any[]>> => {
  try {
    const params = new URLSearchParams();

    if (filters.status && filters.status !== "all") {
      params.append("status", filters.status);
    }

    if (filters.search) {
      params.append("search", filters.search);
    }

    const response = await axios.get(
      `${API_BASE_URL}/jobposting/getalljobpostings?${params}`
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error fetching job postings:", error);
    return {
      success: false,
      error: error,
    };
  }
};

// Get a specific job posting by ID
export const getJobPostingById = async (
  jobPostingId: number
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/jobposting/getjobposting/${jobPostingId}`
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error fetching job posting:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * Approve a job suggestion
 * @param {string} suggestionId - The ID of the suggestion to approve
 * @param {string} approvedByUserId - The ID of the user approving the suggestion
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const approveSuggestion = async (
  suggestionId: string,
  approvedByUserId: string
) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/jobposting/suggestions/${suggestionId}/approve`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ approvedByUserId }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to approve suggestion");
    }

    return {
      success: true,
      data: data,
    };
  } catch (error) {
    console.error("Error approving suggestion:", error);

    return {
      success: false,
      error: error || "Failed to approve suggestion",
    };
  }
};

/**
 * Reject a job suggestion
 * @param {string} suggestionId - The ID of the suggestion to reject
 * @param {string} rejectedByUserId - The ID of the user rejecting the suggestion
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const rejectSuggestion = async (
  suggestionId: string,
  rejectedByUserId: string
) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/jobposting/suggestions/${suggestionId}/reject`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rejectedByUserId }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to reject suggestion");
    }

    return {
      success: true,
      data: data,
    };
  } catch (error) {
    console.error("Error rejecting suggestion:", error);

    return {
      success: false,
      error: error || "Failed to reject suggestion",
    };
  }
};

/**
 * Get change logs for a specific job posting
 * @param {string} jobId - The ID of the job posting
 * @returns {Promise<{success: boolean, data?: any[], error?: string}>}
 */
export const getJobChangeLogs = async (jobId: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/jobposting/jobs/${jobId}/changelogs`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch change logs");
    }

    return {
      success: true,
      data: data.data || [],
    };
  } catch (error) {
    console.error("Error fetching change logs:", error);

    return {
      success: false,
      error: error || "Failed to fetch change logs",
    };
  }
};

// Utility functions for data transformation
export const transformApiJobPosting = (apiData: any) => {
  return {
    id: apiData.id,
    title: apiData.title,
    description: apiData.description,
    skills: apiData.skills || [],
    additionalResponsibilities: apiData.additionalResponsibilities || [],
    status: apiData.status,
    createdAt: new Date(apiData.createdAt),
    modifiedAt: new Date(apiData.modifiedAt),
    createdBy: apiData.userName || "Unknown User", // This might need adjustment based on your user data
    createdByUserId: apiData.createdByUserId,
    modifiedByUserId: apiData.modifiedByUserId,
    hasPendingSuggestions: apiData.hasPendingSuggestions || false,
  };
};

export const transformApiChangeLog = (apiData: any) => {
  return {
    id: apiData.id,
    jobPostingId: apiData.jobPostingId,
    type: apiData.type,
    oldValue: apiData.oldValue,
    newValue: apiData.newValue,
    changedBy: apiData.userName || "Unknown User",
    changedAt: new Date(apiData.changedAt),
    suggestedBy: apiData.suggestedBy,
  };
};
