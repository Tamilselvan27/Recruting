import axios from "axios";

// Configure your base URL here
const API_BASE_URL = "http://localhost:5000/jdRequest"; // Update this to your actual API base URL

// Type definitions (if using TypeScript)
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: any;
}

interface JDRequestData {
  jobId: string;
  jobRole: string;
  jobNature?: string;
  department: string;
  targetDate: Date | null | undefined;
  numPositions?: number;
  workExperience?: number;
  // salaryRange?: number;
  MinSalaryRange?: number;
  MaxSalaryRange?: number;
  jobLocation?: string;
  jobDescription?: string;
  createdByUserId: string;
  skills?: Array<{ name: string; rating: number }>;
  status?: string;
  reportingManager: {
    id: string;
    displayName: string;
    email: string;
    avatar?: string;
  };
}

interface JDRequestUpdateData {
  jobId: string;
  jobRole: string;
  jobNature: string;
  department: string;
  targetDate: string | undefined;
  numPositions: number;
  workExperience: number;
  MinSalaryRange?: number;
  MaxSalaryRange?: number;
  jobLocation: string;
  jobDescription: string;
  modifiedByUserId: string;
  skills: Array<{ name: string; rating: number }>;
  updateSkills: boolean;
  reportingManager: { id: string };
  status: string;
  isActive?: boolean;
  isPublished?: boolean;
  inActiveReason?: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: any;
}

interface JDRequestFilters {
  includeDeleted?: boolean;
  status?: string;
  department?: string;
  pageNumber?: number;
  pageSize?: number;
}

interface HiringPipelineStage {
  ID: string;
  StageSequence: number;
  JobPostingID: string;
  InterviewName: string;
  Description: string;
  Order: number;
  isDefault: boolean;
  CreatedByUserID: string;
  ModifiedByUserID?: string;
  CreatedAt: string;
  ModifiedAt?: string;
  CreatedByUserName?: string;
  ModifiedByUserName?: string;
}

interface InterviewStage {
  ID: string;
  Name: string;
  Description: string;
  IsDefault: boolean;
  StageOrder: number;
  Show: boolean;
  IsManual: boolean;
  CreatedDate: string;
  ModifiedDate: string;
  CreatedByUserID: string;
  ModifiedByUserID?: string;
  IsActive: boolean;
}

interface CustomStage {
  interviewName: string;
  description?: string;
  order: number;
  isDefault?: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: any;
  message?: string;
}

export const deleteJDRequest = async (
  id: string,
  deleted: boolean,
  modifiedByUserId: string
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/deleteJDRequest/${id}`,
      {
        data: {
          modifiedByUserId: modifiedByUserId,
          confirmDelete: deleted,
        },
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error deleting JD request:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * 7. Restore deleted JD request
 */
export const restoreJDRequest = async (
  id: string,
  modifiedByUserId: string,
  newStatus: string = "Draft"
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/restoreJDRequest/${id}/restore`,
      {
        modifiedByUserId: modifiedByUserId,
        newStatus: newStatus,
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error restoring JD request:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * 1. Get all JD requests with optional filtering and pagination
 */
export const getJDRequests = async (
  filters: JDRequestFilters = {}
): Promise<ApiResponse<any>> => {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        params.append(key, value.toString());
      }
    });

    const response = await axios.get(
      `${API_BASE_URL}/getJDRequests?${params.toString()}`
    );

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Error fetching JD requests:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * 2. Get JD request by ID
 */
export const getJDRequestById = async (
  id: string
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/getJDRequestByID/${id}`);

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error fetching JD request:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * 3. Create a new JD request
 */
export const createJDRequest = async (
  requestData: JDRequestData
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/createJDRequest`, {
      jobId: requestData.jobId,
      jobRole: requestData.jobRole,
      jobNature: requestData.jobNature,
      department: requestData.department,
      targetDate: requestData.targetDate,
      numPositions: requestData.numPositions,
      workExperience: requestData.workExperience,
      // salaryRange: requestData.salaryRange,
      MinSalaryRange: requestData.MinSalaryRange,
      MaxSalaryRange: requestData.MaxSalaryRange,
      jobLocation: requestData.jobLocation,
      jobDescription: requestData.jobDescription,
      createdByUserId: requestData.createdByUserId,
      skills: requestData.skills,
      status: requestData.status,
      reportingManagerID: requestData.reportingManager.id,
    });

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error creating JD request:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * 4. Update JD request
 */
export const updateJDRequest = async (
  id: string,
  updateData: JDRequestUpdateData
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/updateJDRequest/requests/${id}`,
      {
        jobId: updateData.jobId,
        jobRole: updateData.jobRole,
        jobNature: updateData.jobNature,
        department: updateData.department,
        targetDate: updateData.targetDate,
        numPositions: updateData.numPositions,
        workExperience: updateData.workExperience,
        MinSalaryRange: updateData.MinSalaryRange,
        MaxSalaryRange: updateData.MaxSalaryRange,
        jobLocation: updateData.jobLocation,
        jobDescription: updateData.jobDescription,
        modifiedByUserId: updateData.modifiedByUserId,
        skills: updateData.skills,
        status: updateData.status,
        updateSkills: updateData.updateSkills,
        reportingManagerID: updateData.reportingManager.id,
        isActive: updateData.isActive,
        isPublished: updateData.isPublished,
        inActiveReason: updateData.inActiveReason,
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error updating JD request:", error);
    return {
      success: false,
      error: error,
    };
  }
};

export const updateJDRequestStatus = async (
  id: string,
  status: string,
  modifiedByUserId: string,
  isActive?: boolean,
  isPublished?: boolean,
  inActiveReason?: string
): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/updateJDRequestStatus/${id}/status`,
      {
        status: status,
        modifiedByUserId: modifiedByUserId,
        isActive: isActive,
        isPublished: isPublished,
        inActiveReason: inActiveReason,
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    console.error("Error updating JD request status:", error);
    return {
      success: false,
      error: error,
    };
  }
};

/**
 * Validate UUID format
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Format skills for API submission
 */
export const formatSkills = (
  skills: Array<{ name: string; rating: number }>
): Array<{ name: string; rating: number }> => {
  if (!Array.isArray(skills)) return [];

  return skills
    .map((skill) => ({
      name: skill.name?.trim(),
      rating: parseInt(skill.rating.toString()),
    }))
    .filter((skill) => skill.name && skill.rating >= 1 && skill.rating <= 5);
};

/**
 * Valid status values
 */
export const VALID_STATUSES = ["Draft", "Active", "InActive", "Published"];

/**
 * Check if status is valid
 */
export const isValidStatus = (status: string): boolean => {
  return VALID_STATUSES.includes(status);
};

export const createHiringPipeline = async (
  jobPostingId: string,
  createdByUserId: string
): Promise<ApiResponse<HiringPipelineStage[]>> => {
  try {
    const response = await axios.post(
      `http://localhost:5000/stagemaster/createHiringPipeline`,
      {
        jobPostingId,
        createdByUserId,
      }
    );

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error creating hiring pipeline:", error);
    return {
      success: false,
      error: error,
      message: "Failed to create hiring pipeline",
    };
  }
};

export const getHiringPipeline = async (
  jobPostingId: string
): Promise<ApiResponse<HiringPipelineStage[]>> => {
  try {
    const response = await axios.get(
      `http://localhost:5000/stagemaster/getHiringPipeline/${jobPostingId}`
    );

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error retrieving hiring pipeline:", error);
    return {
      success: false,
      error: error,
      message: "Failed to retrieve hiring pipeline",
    };
  }
};

export const fetchPipelineData = async (applicantId: string) => {
  try {
    const response = await fetch(
      `http://localhost:5000/applicant/getApplicantPipelineSteps/${applicantId}`
    );
    const data = await response.json();

    if (data.success)
      return {
        success: true,
        data: data.data,
        message: data.message,
      };
  } catch (err) {
    return {
      success: false,
      error: err,
      message: "Failed to retrieve appliant pipeline",
    };
  }
};

export const getApplicantPipelineDetails = async (
  applicantId: any,
  token: string,
  calendarId: string
): Promise<ApiResponse<HiringPipelineStage[]>> => {
  try {
    const response = await axios.post(
      `http://localhost:5000/applicant/getApplicantPipelineDetails`,
      {
        applicantId,
        calendarId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error creating hiring pipeline:", error);
    return {
      success: false,
      error: error,
      message: "Failed to create hiring pipeline",
    };
  }
};

export const sendCreatedJDNotification = async (
  JD: any,
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!JD || !UserDetails || !accessToken) {
      return {
        success: false,
        message: "Missing required parameters: JD, UserDetails, or accessToken",
      };
    }

    const response = await axios.post(`${API_BASE_URL}/created-notification`, {
      JD: JD,
      UserDetails: UserDetails,
      accessToken: accessToken,
    });

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending created JD notification:", error);
    return {
      success: false,
      message: "Failed to send created JD notification",
    };
  }
};

/**
 * Send notification when a JD is edited
 */
export const sendEditedJDNotification = async (
  FormData: any,
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!FormData || !UserDetails || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: FormData, UserDetails, or accessToken",
      };
    }

    const response = await axios.post(`${API_BASE_URL}/edited-notification`, {
      FormData: FormData,
      UserDetails: UserDetails,
      accessToken: accessToken,
    });

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending edited JD notification:", error);
    return {
      success: false,
      message: "Failed to send edited JD notification",
    };
  }
};

/**
 * Send notification when a JD is deleted
 */
export const sendDeletedJDNotification = async (
  FormData: any,
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!FormData || !UserDetails || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: FormData, UserDetails, or accessToken",
      };
    }

    const response = await axios.post(`${API_BASE_URL}/deleted-notification`, {
      FormData: FormData,
      UserDetails: UserDetails,
      accessToken: accessToken,
    });

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending deleted JD notification:", error);
    return {
      success: false,
      message: "Failed to send deleted JD notification",
    };
  }
};

/**
 * Send notification for suggesting a new JD
 */
export const sendSuggestNewJDNotification = async (
  FormData: any,
  UserDetails: any,
  content: string,
  accessToken: string
) => {
  try {
    if (!FormData || !UserDetails || !content || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: FormData, UserDetails, content, or accessToken",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/suggest-new-notification`,
      {
        FormData: FormData,
        UserDetails: UserDetails,
        content: content,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending suggest new JD notification:", error);
    return {
      success: false,
      message: "Failed to send suggest new JD notification",
    };
  }
};

/**
 * Send notification for suggesting edits to an existing JD
 */
export const sendSuggestEditJDNotification = async (
  FormData: any,
  UserDetails: any,
  content: string,
  accessToken: string
) => {
  try {
    if (!FormData || !UserDetails || !content || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: FormData, UserDetails, content, or accessToken",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/suggest-edit-notification`,
      {
        FormData: FormData,
        UserDetails: UserDetails,
        content: content,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending suggest edit JD notification:", error);
    return {
      success: false,
      message: "Failed to send suggest edit JD notification",
    };
  }
};
