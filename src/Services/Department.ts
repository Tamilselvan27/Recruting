import axios from "axios";

// Base URL for your API
const API_BASE_URL = "http://localhost:5000/department"; // Adjust this to your actual API base URL

// Types
export interface AppDepartment {
  Id: string;
  Name: string;
  Description: string;
  Status: "active" | "inactive";
  CreatedAt: string;
  UpdatedAt: string;
}

export interface EntraDepartment {
  Id: string;
  Name: string;
  Description: string;
  LastSynced: string;
  Status: "active" | "inactive";
}

export interface DepartmentFormData {
  name: string;
  description: string;
  status: string;
}

export interface SyncResult {
  RecordsProcessed: number;
  RecordsAdded: number;
  RecordsUpdated: number;
  RecordsDeactivated: number;
}

export interface SchedulerStatus {
  isRunning: boolean;
  nextRunTime: string;
  lastRunTime: string;
  status: string;
}

export interface SyncHistoryItem {
  id: string;
  syncStartTime: string;
  syncEndTime: string;
  status: string;
  recordsProcessed: number;
  recordsAdded: number;
  recordsUpdated: number;
  recordsDeactivated: number;
  errorMessage: string;
  createdAt: string;
}

// =============================================
// App Managed Departments API Functions
// =============================================

export const createAppDepartment = async (
  departmentData: DepartmentFormData,
  createdByUserId: string
): Promise<AppDepartment> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/app-departments`, {
      ...departmentData,
      createdByUserId,
    });

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Failed to create department");
    }
  } catch (error) {
    throw new Error("Failed to create department");
  }
};

export const updateAppDepartment = async (
  id: string,
  departmentData: DepartmentFormData,
  updatedByUserId: string
): Promise<AppDepartment> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/app-departments/${id}`, {
      ...departmentData,
      updatedByUserId,
    });

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Failed to update department");
    }
  } catch (error) {
    throw new Error("Failed to update department");
  }
};

export const deleteAppDepartment = async (
  id: string,
  updatedByUserId: string
): Promise<void> => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/app-departments/${id}`,
      {
        data: { updatedByUserId },
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to delete department");
    }
  } catch (error) {
    throw new Error("Failed to delete department");
  }
};

export const getAppDepartments = async (): Promise<AppDepartment[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/app-departments`);

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch departments");
    }
  } catch (error) {
    throw new Error("Failed to fetch departments");
  }
};

// =============================================
// Entra Departments API Functions
// =============================================

export const getEntraDepartments = async (): Promise<EntraDepartment[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/entra-departments`);

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch Entra departments"
      );
    }
  } catch (error) {
    throw new Error("Failed to fetch Entra departments");
  }
};

export const updateEntraDepartmentStatus = async (
  id: string,
  status: "active" | "inactive"
): Promise<EntraDepartment> => {
  console.log(id, status);
  try {
    const response = await axios.put(
      `${API_BASE_URL}/entra-departments/${id}/status`,
      {
        status,
      }
    );

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || "Failed to update department status"
      );
    }
  } catch (error) {
    throw new Error("Failed to update department status");
  }
};

export const syncEntraDepartments = async (): Promise<SyncResult> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/entra-departments/sync`);

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || "Failed to sync Entra departments"
      );
    }
  } catch (error) {
    throw new Error("Failed to sync Entra departments");
  }
};

// =============================================
// Combined Departments API Functions
// =============================================

export const getCombinedDepartments = async (): Promise<any[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/entra-departments`);

    if (response.data.success) {
      console.log(response.data.data);
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch combined departments"
      );
    }
  } catch (error) {
    throw new Error("Failed to fetch combined departments");
  }
};

// =============================================
// Scheduler Management API Functions
// =============================================

export const getSchedulerStatus = async (): Promise<SchedulerStatus> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/scheduler/status`);

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch scheduler status"
      );
    }
  } catch (error) {
    throw new Error("Failed to fetch scheduler status");
  }
};

export const triggerManualSync = async (): Promise<void> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/scheduler/sync`);

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to trigger manual sync");
    }
  } catch (error) {
    throw new Error("Failed to trigger manual sync");
  }
};

export const getSyncHistory = async (
  limit: number = 50,
  offset: number = 0
): Promise<SyncHistoryItem[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/scheduler/history`, {
      params: { limit, offset },
    });

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch sync history");
    }
  } catch (error) {
    throw new Error("Failed to fetch sync history");
  }
};
