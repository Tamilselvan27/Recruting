import axios from "axios";

// Types for the permission system
export type Permission = "view" | "edit" | "approve" | "none";

export interface UserPermissions {
  recruiting: {
    jobPosting: Permission;
    hiringTemplate: Permission;
    location: Permission;
    department: Permission;
  };
  jdManagement: {
    manageJD: boolean;
  };
  dashboards: {
    recruitDashboard: "none" | "viewMy" | "viewAll";
    hiringDashboard: "none" | "viewMy" | "viewAll";
  };
  interviews: {
    canApproveCandidate: boolean;
    canManageInterviews: boolean;
  };
  [key: string]: any; // For dynamic extension
}

export interface Role {
  roleId: number;
  name: string;
  description: string;
  isAdmin: boolean;
  isPredefined: boolean;
  permissionCount?: number;
  permissions?: UserPermissions;
  createdAt: string;
  modifiedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface NewPermissionModule {
  name: string;
  key: string;
  description?: string;
  displayOrder?: number;
  permissions: Array<{
    key: string;
    name: string;
    description?: string;
    type: "boolean" | "string" | "enum";
    defaultValue?: string | boolean;
    options?: Array<{ value: string; label: string }>;
  }>;
}

const API_BASE_URL = "http://localhost:53000";

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
};

// Get all roles
export const getRoles = async (): Promise<ApiResponse<Role[]>> => {
  try {
    console.log("Fetching all roles...");
    const response = await axios.get(
      `${API_BASE_URL}/permissions/roles`,
      getAuthHeaders()
    );
    console.log("Roles API response:", response);
    return response.data;
  } catch (error) {
    console.error("Error fetching roles:", error);
    throw error;
  }
};

// Get role by ID
export const getRole = async (roleId: number): Promise<ApiResponse<Role>> => {
  try {
    console.log(`Fetching role with ID ${roleId}...`);
    const response = await axios.get(
      `${API_BASE_URL}/permissions/roles/${roleId}`,
      getAuthHeaders()
    );
    console.log("Role API response:", response);
    return response.data;
  } catch (error) {
    console.error(`Error fetching role ${roleId}:`, error);
    throw error;
  }
};

// Create new role
export const createRole = async (roleData: {
  name: string;
  description?: string;
  isAdmin?: boolean;
  permissions?: UserPermissions;
  createdBy: string;
}): Promise<ApiResponse<{ roleId: number }>> => {
  try {
    console.log("Creating new role:", roleData);
    const response = await axios.post(
      `${API_BASE_URL}/permissions/roles`,
      roleData,
      getAuthHeaders()
    );
    console.log("Create role API response:", response);
    return response.data;
  } catch (error) {
    console.error("Error creating role:", error);
    throw error;
  }
};

// Update existing role
export const updateRole = async (
  roleId: number,
  roleData: {
    name: string;
    description?: string;
    isAdmin?: boolean;
    permissions?: UserPermissions;
    modifiedBy: string;
  }
): Promise<ApiResponse<{ roleId: number }>> => {
  try {
    console.log(`Updating role ${roleId}:`, roleData);
    const response = await axios.put(
      `${API_BASE_URL}/permissions/roles/${roleId}`,
      roleData,
      getAuthHeaders()
    );
    console.log("Update role API response:", response);
    return response.data;
  } catch (error) {
    console.error(`Error updating role ${roleId}:`, error);
    throw error;
  }
};

// Add new permission module
export const addPermissionModule = async (
  moduleData: NewPermissionModule,
  createdBy: string
): Promise<ApiResponse<{ moduleId: number }>> => {
  try {
    console.log("Adding new permission module:", moduleData);
    const response = await axios.post(
      `${API_BASE_URL}/permissions/modules`,
      { ...moduleData, createdBy },
      getAuthHeaders()
    );
    console.log("Add module API response:", response);
    return response.data;
  } catch (error) {
    console.error("Error adding permission module:", error);
    throw error;
  }
};

// Create default permissions object
export const createDefaultPermissions = (): UserPermissions => {
  return {
    recruiting: {
      jobPosting: "none",
      hiringTemplate: "none",
      location: "none",
      department: "none",
    },
    jdManagement: {
      manageJD: false,
    },
    dashboards: {
      recruitDashboard: "none",
      hiringDashboard: "none",
    },
    interviews: {
      canApproveCandidate: false,
      canManageInterviews: false,
    },
  };
};

// Helper to register a new permission module in the frontend
export const registerPermissionModule = (
  moduleKey: string,
  moduleConfig: {
    displayName: string;
    icon: React.ReactElement;
    permissions: Record<
      string,
      {
        type: "boolean" | "string" | "enum";
        displayName: string;
        description: string;
        options?: Array<{
          value: string;
          label: string;
          icon?: React.ReactElement;
        }>;
      }
    >;
  }
): void => {
  // This stores the module configuration in localStorage
  // In a real app, you might use Redux, Context API, or another state management solution
  const permissionModules = JSON.parse(
    localStorage.getItem("permissionModules") || "{}"
  );

  permissionModules[moduleKey] = moduleConfig;

  localStorage.setItem("permissionModules", JSON.stringify(permissionModules));

  // Notify the app that modules have been updated
  window.dispatchEvent(new CustomEvent("permissionModulesUpdated"));
};

// Helper to dynamically extend the permission system with a new module
export const extendPermissionSystem = async (
  moduleName: string,
  moduleKey: string,
  description: string,
  permissions: Record<
    string,
    {
      name: string;
      description?: string;
      type: "boolean" | "string" | "enum";
      defaultValue?: string | boolean;
      options?: Array<{ value: string; label: string }>;
    }
  >
): Promise<boolean> => {
  try {
    // Get current user info (implement according to your auth system)
    const currentUser = {
      username: localStorage.getItem("username") || "system",
    };

    // Format permissions for API
    const formattedPermissions = Object.entries(permissions).map(
      ([key, config]) => ({
        key,
        name: config.name,
        description: config.description || "",
        type: config.type,
        defaultValue:
          config.defaultValue !== undefined
            ? typeof config.defaultValue === "boolean"
              ? config.defaultValue.toString()
              : config.defaultValue
            : config.type === "boolean"
            ? "false"
            : "none",
      })
    );

    // Add the module to the backend
    const moduleData: NewPermissionModule = {
      name: moduleName,
      key: moduleKey,
      description,
      permissions: formattedPermissions,
    };

    const response = await addPermissionModule(
      moduleData,
      currentUser.username
    );

    if (!response.success) {
      console.error("Failed to extend permission system:", response.message);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error extending permission system:", error);
    return false;
  }
};
