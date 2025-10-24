import axios, { AxiosResponse, AxiosError } from "axios";

// Types
export interface InterviewStage {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  order: number;
  show: boolean;
  isManual: boolean;
}

export interface StageFormData {
  name: string;
  description: string;
  show: boolean;
  isManual: boolean;
}

export interface CreateStageData extends StageFormData {
  createdByUserID?: string;
}

export interface UpdateStageData extends StageFormData {
  modifiedByUserID?: string;
}

export interface DeleteStageData {
  modifiedByUserID?: string;
}

export interface ReorderStageData {
  stages: {
    id: string;
    order: number;
    name: string;
    description: string;
  }[];
  modifiedByUserID: string;
}

export interface ReorderStagesRequest {
  stages: {
    id: string;
    order: number;
    name: string;
    description: string;
  }[];
  modifiedByUserID: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface CreateStageResponse {
  stageId: string;
}

export interface UpdateStageResponse {
  stageId: string;
}

// API Configuration
const API_BASE_URL = "http://localhost:5000/stagemaster";

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for adding auth tokens if needed
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Handle common HTTP errors
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error("Unauthorized access - redirecting to login");
      // You can dispatch a logout action here
    } else if (error) {
      console.error("Server error:", error.message);
    }
    return Promise.reject(error);
  }
);

// API Service Class
export class InterviewStagesApiService {
  /**
   * Get all interview stages
   */
  static async getAllStages(): Promise<InterviewStage[]> {
    try {
      const response: AxiosResponse<ApiResponse<
        InterviewStage[]
      >> = await apiClient.get("/interview-stages");

      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(
          response.data.message || "Failed to fetch interview stages"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to fetch interview stages: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Get interview stage by ID
   */
  static async getStageById(stageId: string): Promise<InterviewStage> {
    try {
      const response: AxiosResponse<ApiResponse<
        InterviewStage
      >> = await apiClient.get(`/interview-stages/${stageId}`);

      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(
          response.data.message || "Failed to fetch interview stage"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to fetch interview stage: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Create a new interview stage
   */
  static async createStage(
    stageData: CreateStageData
  ): Promise<CreateStageResponse> {
    try {
      const response: AxiosResponse<ApiResponse<
        CreateStageResponse
      >> = await apiClient.post("/interview-stages", stageData);

      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(
          response.data.message || "Failed to create interview stage"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to create interview stage: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Update an existing interview stage
   */
  static async updateStage(
    stageId: string,
    stageData: UpdateStageData
  ): Promise<UpdateStageResponse> {
    try {
      const response: AxiosResponse<ApiResponse<
        UpdateStageResponse
      >> = await apiClient.put(`/interview-stages/${stageId}`, stageData);

      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(
          response.data.message || "Failed to update interview stage"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to update interview stage: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Delete an interview stage
   */
  static async deleteStage(
    stageId: string,
    deleteData: DeleteStageData
  ): Promise<void> {
    try {
      const response: AxiosResponse<ApiResponse> = await apiClient.delete(
        `/interview-stages/${stageId}`,
        {
          data: deleteData,
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to delete interview stage"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to delete interview stage: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Reorder interview stages
   */
  static async reorderStages(reorderData: ReorderStagesRequest): Promise<void> {
    try {
      console.log("API Service - Reordering stages:", reorderData); // Debug log

      const response: AxiosResponse<ApiResponse> = await apiClient.put(
        "/interview-stagesorder/reorder",
        reorderData
      );

      console.log("API Service - Response:", response.data); // Debug log

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to reorder interview stages"
        );
      }
    } catch (error) {
      console.error("API Service - Reorder error:", error); // Debug log
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to reorder interview stages: ${message}`);
      }
      throw error;
    }
  }

  /**
   * Health check
   */
  static async healthCheck(): Promise<boolean> {
    try {
      const response: AxiosResponse<ApiResponse> = await apiClient.get(
        "/health"
      );
      return response.data.success;
    } catch (error) {
      console.error("Health check failed:", error);
      return false;
    }
  }
}

// Custom hooks for React components
export const useInterviewStagesApi = () => {
  /**
   * Hook for fetching all stages with loading and error states
   */
  const fetchAllStages = async () => {
    try {
      const stages = await InterviewStagesApiService.getAllStages();
      return { data: stages, error: null };
    } catch (error) {
      return {
        data: null,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  /**
   * Hook for creating a stage with proper error handling
   */
  const createStage = async (stageData: CreateStageData) => {
    try {
      const result = await InterviewStagesApiService.createStage(stageData);
      return { data: result, error: null };
    } catch (error) {
      return {
        data: null,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  /**
   * Hook for updating a stage with proper error handling
   */
  const updateStage = async (stageId: string, stageData: UpdateStageData) => {
    try {
      const result = await InterviewStagesApiService.updateStage(
        stageId,
        stageData
      );
      return { data: result, error: null };
    } catch (error) {
      return {
        data: null,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  /**
   * Hook for deleting a stage with proper error handling
   */
  const deleteStage = async (stageId: string, deleteData: DeleteStageData) => {
    try {
      await InterviewStagesApiService.deleteStage(stageId, deleteData);
      return { success: true, error: null };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  /**
   * Hook for reordering stages with proper error handling
   */
  const reorderStages = async (reorderData: ReorderStagesRequest) => {
    try {
      await InterviewStagesApiService.reorderStages(reorderData);
      return { success: true, error: null };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  return {
    fetchAllStages,
    createStage,
    updateStage,
    deleteStage,
    reorderStages,
  };
};

// Utility functions for API operations
export const ApiUtils = {
  /**
   * Retry function for failed API calls
   */
  async retry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Unknown error");
        if (i === maxRetries) break;
        await new Promise((resolve) =>
          setTimeout(resolve, delay * Math.pow(2, i))
        );
      }
    }

    throw lastError!;
  },

  /**
   * Batch operations helper
   */
  async batchOperation<T, R>(
    items: T[],
    operation: (item: T) => Promise<R>,
    batchSize: number = 5
  ): Promise<R[]> {
    const results: R[] = [];

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map(operation));
      results.push(...batchResults);
    }

    return results;
  },

  /**
   * Format error messages for display
   */
  formatErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === "string") {
      return error;
    }
    return "An unexpected error occurred";
  },
};

export default InterviewStagesApiService;
