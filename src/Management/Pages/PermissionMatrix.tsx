import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardHeader,
  Text,
  Button,
  Dropdown,
  Option,
  TabList,
  Tab,
  TabValue,
  SelectTabData,
  SelectTabEvent,
  Radio,
  RadioGroup,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
  Input,
  Switch,
  Subtitle2,
  Caption1,
  Body1Strong,
  FluentProvider,
  Field,
  Toaster,
  useToastController,
  Toast,
  ToastTitle,
  ToastBody,
  Badge,
  Spinner,
} from "@fluentui/react-components";
import {
  PersonRegular,
  DocumentTextRegular,
  LocationRegular,
  BuildingRegular,
  CrownRegular,
  EyeRegular,
  EditRegular,
  SettingsRegular,
  AddRegular,
  CheckmarkCircleRegular,
  CheckmarkCircle24Filled,
  ErrorCircle24Filled,
  DeleteRegular,
  SaveRegular,
  DismissCircleFilled,
  ArrowSyncRegular,
  ShieldLockRegular,
  DocumentBriefcaseRegular,
  VaultRegular,
} from "@fluentui/react-icons";
import axios from "axios";
import { useAuth } from "../../Auth/AuthProvider";

// Type definitions
type Permission = "view" | "edit" | "approve" | "none";

interface UserPermissions {
  adminControls: {
    jobPosting: Permission;
    hiringTemplate: Permission;
    location: Permission;
    department: Permission;
    permissionMatrix: Permission;
    userRole: Permission;
    inductionTasks: Permission;
    documentManagement: Permission;
    itActivityManagement: Permission;
    adminActivityManagement: Permission;
    financeActivityManagement: Permission;
  };
  dashboards: {
    recruitDashboard: "none" | "viewMy" | "viewAll" | "viewTeam";
    hiringDashboard: "none" | "viewMy" | "viewAll" | "viewTeam";
    backgroundVerificationDashboard: "none" | "viewMy" | "viewAll";
    inductionDashboard: "none" | "viewMy" | "viewAll"; // Added
  };
  recruiting: {
    canManageJD: boolean;
    canApproveCandidate: boolean;
    canManageInterviews: boolean;
    canProvideFeedbacks: boolean;
  };
  backgroundVerifications: {
    canCreateRequest: boolean;
    canApproveRequest: boolean;
  };
  induction: {
    canManageInduction: boolean;
  };
  offboarding: {
    canManageOffboarding: boolean;
    canManageLead: boolean;
    canManageIT: boolean;
    canManageAdmin: boolean;
    canManageFinance: boolean;
  };
  // Extensible structure for future modules
  [key: string]: any;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: UserPermissions;
  isAdmin?: boolean;
  isPredefined?: boolean;
}

// API response types
interface ApiRole {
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

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Permission array item for API
interface PermissionItem {
  PermissionKey: string;
  PermissionValue: string;
}

// Constants
const DEFAULT_PERMISSIONS: UserPermissions = {
  adminControls: {
    jobPosting: "none",
    hiringTemplate: "none",
    location: "none",
    department: "none",
    permissionMatrix: "none",
    userRole: "none",
    inductionTasks: "none",
    documentManagement: "none",
    itActivityManagement: "none",
    adminActivityManagement: "none",
    financeActivityManagement: "none",
  },
  dashboards: {
    recruitDashboard: "none",
    hiringDashboard: "none",
    backgroundVerificationDashboard: "none",
    inductionDashboard: "none", // Added
  },
  recruiting: {
    canManageJD: false,
    canApproveCandidate: false,
    canManageInterviews: false,
    canProvideFeedbacks: false,
  },
  backgroundVerifications: {
    canCreateRequest: false,
    canApproveRequest: false,
  },
  induction: {
    canManageInduction: false,
  },
  offboarding: {
    canManageOffboarding: false,
    canManageLead: false,
    canManageIT: false,
    canManageAdmin: false,
    canManageFinance: false,
  },
};

const JOB_POSTING_PERMISSIONS = ["view", "edit", "approve", "none"] as const;
const OTHER_MODULE_PERMISSIONS = ["view", "edit", "none"] as const;

const PERMISSION_LABELS: Record<
  Permission,
  { label: string; icon: React.ReactElement }
> = {
  view: { label: "View", icon: <EyeRegular className="w-4 h-4" /> },
  edit: { label: "Edit", icon: <EditRegular className="w-4 h-4" /> },
  none: { label: "None", icon: <SettingsRegular className="w-4 h-4" /> },
  approve: {
    label: "Approve",
    icon: <CheckmarkCircleRegular className="w-4 h-4" />,
  },
};

const ADMIN_CONTROL_ICONS = {
  jobPosting: <DocumentTextRegular className="w-5 h-5" />,
  hiringTemplate: <PersonRegular className="w-5 h-5" />,
  location: <LocationRegular className="w-5 h-5" />,
  department: <BuildingRegular className="w-5 h-5" />,
  permissionMatrix: <ShieldLockRegular className="w-5 h-5" />,
  userRole: <AddRegular className="w-5 h-5" />,
  inductionTasks: <DocumentBriefcaseRegular className="w-5 h-5" />,
  documentManagement: <DocumentTextRegular className="w-5 h-5" />,
  itActivityManagement: <SettingsRegular className="w-5 h-5" />,
  adminActivityManagement: <AddRegular className="w-5 h-5" />,
  financeActivityManagement: <VaultRegular className="w-5 h-5" />,
};

// API helper functions
const API_BASE_URL = "http://localhost:5000";

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  };
};

// Component for toggling boolean permissions
const PermissionToggle: React.FC<{
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label: string;
  description: string;
}> = ({ enabled, onChange, label, description }) => (
  <div className="flex items-baseline justify-between p-2 border border-gray-200 rounded-lg">
    <div className="flex-1 flex flex-col">
      <Body1Strong className="font-medium">{label}</Body1Strong>
      <Caption1 className="text-sm text-gray-600">{description}</Caption1>
    </div>
    <Switch
      checked={enabled}
      onChange={(_, data) => onChange(data.checked)}
      className="ml-4"
    />
  </div>
);

// Main Permission Matrix component
export default function PermissionMatrix() {
  // State for managing UI
  const [selectedRole, setSelectedRole] = useState<string>("custom");
  const [permissions, setPermissions] = useState<UserPermissions>({
    ...DEFAULT_PERMISSIONS,
  });
  const { currentUser } = useAuth();
  const [customRoles, setCustomRoles] = useState<Role[]>([]);
  const [predefinedRoles, setPredefinedRoles] = useState<Role[]>([]);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabValue>("recruiting");
  const [roleNameError, setRoleNameError] = useState<string>("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [
    originalPermissions,
    setOriginalPermissions,
  ] = useState<UserPermissions | null>(null);

  // Edit role state
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [editRoleName, setEditRoleName] = useState("");
  const [editRoleDescription, setEditRoleDescription] = useState("");
  const [editRoleNameError, setEditRoleNameError] = useState<string>("");

  // Delete role state
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] = useState(
    false
  );
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);

  // API loading and error states
  const [isLoadingRoles, setIsLoadingRoles] = useState<boolean>(false);
  const [isRolesError, setIsRolesError] = useState<boolean>(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const [isLoadingSelectedRole, setIsLoadingSelectedRole] = useState<boolean>(
    false
  );
  const [isSelectedRoleError, setIsSelectedRoleError] = useState<boolean>(
    false
  );
  const [selectedRoleError, setSelectedRoleError] = useState<string | null>(
    null
  );

  const [isCreatingRole, setIsCreatingRole] = useState<boolean>(false);
  const [isUpdatingRole, setIsUpdatingRole] = useState<boolean>(false);
  const [isDeletingRole, setIsDeletingRole] = useState<boolean>(false);

  // Toast controller for notifications
  const { dispatchToast } = useToastController();

  useEffect(() => {
    if (!permissions || Object.keys(permissions).length === 0) {
      setPermissions({ ...DEFAULT_PERMISSIONS });
    }
  }, [permissions]);

  // Function to ensure permissions have the correct structure
  // Function to ensure permissions have the correct structure
  const ensureCompletePermissions = (permissions: any): UserPermissions => {
    // Start with default permissions
    const completePermissions = { ...DEFAULT_PERMISSIONS };

    // Only merge if permissions is a non-null object
    if (permissions && typeof permissions === "object") {
      // Merge adminControls permissions
      if (permissions.adminControls) {
        completePermissions.adminControls = {
          ...completePermissions.adminControls,
          ...permissions.adminControls,
        };
      }

      // Merge dashboards permissions
      if (permissions.dashboards) {
        completePermissions.dashboards = {
          ...completePermissions.dashboards,
          ...permissions.dashboards,
        };
      }

      // Merge recruiting permissions
      if (permissions.recruiting) {
        completePermissions.recruiting = {
          ...completePermissions.recruiting,
          ...permissions.recruiting,
        };
      }

      // Merge backgroundVerifications permissions
      if (permissions.backgroundVerifications) {
        completePermissions.backgroundVerifications = {
          ...completePermissions.backgroundVerifications,
          ...permissions.backgroundVerifications,
        };
      }

      // Merge induction permissions
      if (permissions.induction) {
        completePermissions.induction = {
          ...completePermissions.induction,
          ...permissions.induction,
        };
      }

      // Merge offboarding permissions
      if (permissions.offboarding) {
        completePermissions.offboarding = {
          ...completePermissions.offboarding,
          ...permissions.offboarding,
        };
      }
    }

    return completePermissions;
  };

  const updateInductionPermission = (
    field: keyof UserPermissions["induction"],
    enabled: boolean
  ) => {
    updatePermissions({
      ...permissions,
      induction: {
        ...permissions.induction,
        [field]: enabled,
      },
    });
  };

  const updateOffboardingPermission = (
    field: keyof UserPermissions["offboarding"],
    enabled: boolean
  ) => {
    updatePermissions({
      ...permissions,
      offboarding: {
        ...permissions.offboarding,
        [field]: enabled,
      },
    });
  };

  // Proper permissions transformation function with correct property names
  const transformPermissionsToArray = (
    structuredPermissions: UserPermissions
  ): PermissionItem[] => {
    const permissionsArray = [];

    console.log(
      "Original permissions structure:",
      JSON.stringify(structuredPermissions, null, 2)
    );

    // Process all modules dynamically
    for (const [module, modulePermissions] of Object.entries(
      structuredPermissions
    )) {
      if (modulePermissions && typeof modulePermissions === "object") {
        for (const [key, value] of Object.entries(modulePermissions)) {
          permissionsArray.push({
            // Use capital case for keys to match what the stored procedure expects
            PermissionKey: `${module}.${key}`,
            PermissionValue:
              typeof value === "boolean" ? value.toString() : String(value),
          });
        }
      }
    }

    console.log(
      "Transformed permissions array:",
      JSON.stringify(permissionsArray, null, 2)
    );
    return permissionsArray;
  };

  // API functions
  const fetchRoles = async () => {
    try {
      setIsLoadingRoles(true);
      setIsRolesError(false);
      setRolesError(null);

      console.log("Fetching all roles...");
      const response = await axios.get<ApiResponse<ApiRole[]>>(
        `${API_BASE_URL}/permissions/roles`,
        getAuthHeaders()
      );
      console.log("Roles API response:", response.data);

      const data = response.data;

      if (data.success && data.data) {
        // Transform API roles to component format
        const apiRoles = data.data;

        const transformedPredefinedRoles: Role[] = apiRoles
          .filter((role) => role.isPredefined)
          .map((role) => ({
            id: role.roleId.toString(),
            name: role.name,
            description: role.description,
            isAdmin: role.isAdmin,
            isPredefined: true,
            permissions: ensureCompletePermissions(role.permissions),
          }));

        const transformedCustomRoles: Role[] = apiRoles
          .filter((role) => !role.isPredefined)
          .map((role) => ({
            id: role.roleId.toString(),
            name: role.name,
            description: role.description,
            isAdmin: role.isAdmin,
            isPredefined: false,
            permissions: role.permissions || DEFAULT_PERMISSIONS,
          }));

        setPredefinedRoles(transformedPredefinedRoles);
        setCustomRoles(transformedCustomRoles);
      } else {
        throw new Error(data.message || "Failed to load roles");
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      setIsRolesError(true);
      setRolesError(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsLoadingRoles(false);
    }
  };

  const fetchRoleDetails = async (roleId: string) => {
    if (roleId === "custom" || isNaN(Number(roleId))) {
      return;
    }

    try {
      setIsLoadingSelectedRole(true);
      setIsSelectedRoleError(false);
      setSelectedRoleError(null);

      console.log(`Fetching role with ID ${roleId}...`);
      const response = await axios.get<ApiResponse<ApiRole>>(
        `${API_BASE_URL}/permissions/roles/${roleId}`,
        getAuthHeaders()
      );
      console.log("Role API response:", response.data);

      const data = response.data;

      if (data.success && data.data) {
        const roleData = data.data;
        // Ensure we have a complete permissions structure
        const completePermissions = ensureCompletePermissions(
          roleData.permissions
        );
        setPermissions(completePermissions);
        setOriginalPermissions(completePermissions);
        setHasUnsavedChanges(false);
      } else {
        throw new Error(data.message || "Failed to load role details");
      }
    } catch (error) {
      console.error(`Error fetching role ${roleId}:`, error);
      setIsSelectedRoleError(true);
      setSelectedRoleError(
        error instanceof Error ? error.message : "Unknown error"
      );
    } finally {
      setIsLoadingSelectedRole(false);
    }
  };

  const createRoleApi = async () => {
    try {
      setIsCreatingRole(true);

      // Get current user (implement according to your auth system)

      const roleData = {
        name: newRoleName.trim(),
        description: newRoleDescription.trim(),
        permissions: DEFAULT_PERMISSIONS, // Send the structured object, not array
        isAdmin: false,
        isPredefined: false,
        createdBy: currentUser.userID,
      };

      console.log("Creating new role:", roleData);
      const response = await axios.post<ApiResponse<{ roleId: number }>>(
        `${API_BASE_URL}/permissions/roles`,
        roleData,
        getAuthHeaders()
      );
      console.log("Create role API response:", response.data);

      const data = response.data;

      if (data.success && data.data) {
        showSuccessToast(
          `Role "${newRoleName}" has been created successfully.`
        );

        // Refresh roles list
        await fetchRoles();

        // Set the new role as selected
        setSelectedRole(data.data.roleId.toString());

        // Reset form
        setNewRoleName("");
        setNewRoleDescription("");
        setRoleNameError("");
        setIsCreateRoleOpen(false);

        // Set current permissions to default
        setPermissions({ ...DEFAULT_PERMISSIONS });
        setOriginalPermissions({ ...DEFAULT_PERMISSIONS });
        setHasUnsavedChanges(false);

        return true;
      } else {
        showErrorToast(data.message || "Failed to create role");
        return false;
      }
    } catch (error) {
      console.error("Error creating role:", error);
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : "Failed to create role";
      showErrorToast(errorMessage);
      return false;
    } finally {
      setIsCreatingRole(false);
    }
  };

  // Updated update role API function
  const updateRoleApi = async (
    roleId: string,
    name: string,
    description: string,
    updatedPermissions: UserPermissions,
    isAdmin: boolean
  ) => {
    try {
      setIsUpdatingRole(true);

      // Get current user (implement according to your auth system)

      const roleData = {
        name: name.trim(),
        description: description.trim(),
        permissions: updatedPermissions, // Send the structured object
        isAdmin: isAdmin,
        modifiedBy: currentUser.userID,
      };

      console.log(`Updating role ${roleId} with data:`, roleData);
      const response = await axios.put<ApiResponse<{ roleId: number }>>(
        `${API_BASE_URL}/permissions/roles/${roleId}`,
        roleData,
        getAuthHeaders()
      );
      console.log("Update role API response:", response.data);

      const data = response.data;

      if (data.success) {
        const roleName =
          customRoles.find((r) => r.id === roleId)?.name ||
          predefinedRoles.find((r) => r.id === roleId)?.name ||
          name;

        showSuccessToast(`Role "${roleName}" has been updated successfully.`);

        // Refresh roles list
        await fetchRoles();

        setHasUnsavedChanges(false);
        setOriginalPermissions({ ...updatedPermissions });

        return true;
      } else {
        showErrorToast(data.message || "Failed to update role");
        return false;
      }
    } catch (error) {
      console.error(`Error updating role ${roleId}:`, error);
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : "Failed to update role";
      showErrorToast(errorMessage);
      return false;
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const deleteRoleApi = async (roleId: string) => {
    try {
      setIsDeletingRole(true);

      // Get current user for audit trail

      const requestData = {
        deletedBy: currentUser.userID,
      };

      console.log(`Deleting role ${roleId}...`);
      const response = await axios.delete<ApiResponse<boolean>>(
        `${API_BASE_URL}/permissions/roles/${roleId}`,
        {
          ...getAuthHeaders(),
          data: requestData,
        }
      );
      console.log("Delete role API response:", response.data);

      const data = response.data;

      if (data.success) {
        const roleName =
          customRoles.find((r) => r.id === roleId)?.name || "Role";
        showSuccessToast(`Role "${roleName}" has been deleted successfully.`);

        // Refresh roles list
        await fetchRoles();

        // If the deleted role was selected, reset to default
        if (selectedRole === roleId) {
          setSelectedRole("custom");
          setPermissions({ ...DEFAULT_PERMISSIONS });
          setOriginalPermissions(null);
          setHasUnsavedChanges(false);
        }

        setIsDeleteConfirmationOpen(false);
        setRoleToDelete(null);

        return true;
      } else {
        showErrorToast(data.message || "Failed to delete role");
        return false;
      }
    } catch (error) {
      console.error(`Error deleting role ${roleId}:`, error);
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : "Failed to delete role";
      showErrorToast(errorMessage);
      return false;
    } finally {
      setIsDeletingRole(false);
    }
  };

  // Load roles on component mount
  useEffect(() => {
    fetchRoles();
  }, []);

  // Load selected role details when selectedRole changes
  useEffect(() => {
    if (selectedRole === "custom") {
      setPermissions({ ...DEFAULT_PERMISSIONS });
      setOriginalPermissions(null);
      setHasUnsavedChanges(false);
    } else {
      fetchRoleDetails(selectedRole);
    }
  }, [selectedRole]);

  // Toast notification helpers
  const showSuccessToast = (message: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle
          media={<CheckmarkCircle24Filled className="text-green-500" />}
        >
          Success
        </ToastTitle>
        <ToastBody>{message}</ToastBody>
      </Toast>,
      { intent: "success", timeout: 3000 }
    );
  };

  const showErrorToast = (message: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle media={<ErrorCircle24Filled className="text-red-500" />}>
          Error
        </ToastTitle>
        <ToastBody>{message}</ToastBody>
      </Toast>,
      { intent: "error", timeout: 4000 }
    );
  };

  // Validation helpers
  const validateRoleName = (name: string): string => {
    if (!name.trim()) {
      return "Role name is required";
    }
    if (name.trim().length < 3) {
      return "Role name must be at least 3 characters";
    }
    const allRoles = [...predefinedRoles, ...customRoles];
    if (
      allRoles.some((role) => role.name.toLowerCase() === name.toLowerCase())
    ) {
      return "Role name already exists";
    }
    return "";
  };

  // Validate edited role name
  const validateEditedRoleName = (
    name: string,
    currentRoleId: string
  ): string => {
    if (!name.trim()) {
      return "Role name is required";
    }
    if (name.trim().length < 3) {
      return "Role name must be at least 3 characters";
    }

    const allRoles = [...predefinedRoles, ...customRoles];
    const exists = allRoles.some(
      (role) =>
        role.name.toLowerCase() === name.toLowerCase() &&
        role.id !== currentRoleId
    );

    if (exists) {
      return "Role name already exists";
    }
    return "";
  };

  // Event handlers
  const handleRoleNameChange = (value: string) => {
    setNewRoleName(value);
    const error = validateRoleName(value);
    setRoleNameError(error);
  };

  // Handle edit role name changes
  const handleEditRoleNameChange = (value: string) => {
    setEditRoleName(value);
    if (editingRoleId) {
      const error = validateEditedRoleName(value, editingRoleId);
      setEditRoleNameError(error);
    }
  };

  // Role selection handler
  const handleRoleChange = (roleId: string) => {
    // Check if there are unsaved changes
    if (hasUnsavedChanges) {
      const confirmChange = window.confirm(
        "You have unsaved changes. Do you want to discard them?"
      );
      if (!confirmChange) {
        return;
      }
    }

    setSelectedRole(roleId);
  };

  // Open edit role dialog
  const handleEditRole = () => {
    const role = customRoles.find((role) => role.id === selectedRole);
    if (role) {
      setEditingRoleId(selectedRole);
      setEditRoleName(role.name);
      setEditRoleDescription(role.description);
      setEditRoleNameError("");
      setIsEditRoleOpen(true);
    }
  };

  // Save edited role
  const saveEditedRole = async () => {
    if (!editingRoleId) return;

    const error = validateEditedRoleName(editRoleName, editingRoleId);
    if (error) {
      setEditRoleNameError(error);
      showErrorToast(error);
      return;
    }

    const role = customRoles.find((r) => r.id === editingRoleId);
    if (!role) return;

    const success = await updateRoleApi(
      editingRoleId,
      editRoleName,
      editRoleDescription,
      permissions,
      role.isAdmin || false
    );

    if (success) {
      setIsEditRoleOpen(false);
    }
  };

  // Open delete confirmation dialog
  const confirmDeleteRole = () => {
    setRoleToDelete(selectedRole);
    setIsDeleteConfirmationOpen(true);
  };

  // Handle role deletion
  const handleDeleteRole = async () => {
    if (!roleToDelete) return;
    await deleteRoleApi(roleToDelete);
  };

  // Create new role
  const createNewRole = async () => {
    const error = validateRoleName(newRoleName);
    if (error) {
      setRoleNameError(error);
      showErrorToast(error);
      return;
    }

    await createRoleApi();
  };

  // Update permissions and track changes
  const updatePermissions = (newPermissions: UserPermissions) => {
    setPermissions(newPermissions);
    setHasUnsavedChanges(true);
  };

  const updateAdminControlPermission = (
    control: keyof UserPermissions["adminControls"],
    permission: Permission
  ) => {
    updatePermissions({
      ...permissions,
      adminControls: {
        ...permissions.adminControls,
        [control]: permission,
      },
    });
  };

  const updateDashboardPermission = (
    dashboard: keyof UserPermissions["dashboards"],
    value: "none" | "viewMy" | "viewAll" | "viewTeam"
  ) => {
    updatePermissions({
      ...permissions,
      dashboards: {
        ...permissions.dashboards,
        [dashboard]: value,
      },
    });
  };

  const updateRecruitingPermission = (
    field: keyof UserPermissions["recruiting"],
    enabled: boolean
  ) => {
    updatePermissions({
      ...permissions,
      recruiting: {
        ...permissions.recruiting,
        [field]: enabled,
      },
    });
  };

  const updateInterviewPermission = (
    field: keyof UserPermissions["interviews"],
    enabled: boolean
  ) => {
    updatePermissions({
      ...permissions,
      interviews: {
        ...permissions.interviews,
        [field]: enabled,
      },
    });
  };

  const updateBackgroundVerificationPermission = (
    field: keyof UserPermissions["backgroundVerifications"],
    enabled: boolean
  ) => {
    updatePermissions({
      ...permissions,
      backgroundVerifications: {
        ...permissions.backgroundVerifications,
        [field]: enabled,
      },
    });
  };

  // Save permissions
  const savePermissions = async () => {
    if (selectedRole === "custom") {
      showSuccessToast("User permissions have been successfully saved.");
      setHasUnsavedChanges(false);
      return;
    }

    const currentRole = getCurrentRole();
    if (!currentRole) return;

    await updateRoleApi(
      selectedRole,
      currentRole.name,
      currentRole.description,
      permissions,
      currentRole.isAdmin || false
    );
  };

  // Count active permissions for tab badges
  const countActivePermissions = () => {
    // Ensure we have the expected structure
    const adminControls =
      permissions?.adminControls || DEFAULT_PERMISSIONS.adminControls;
    const dashboards =
      permissions?.dashboards || DEFAULT_PERMISSIONS.dashboards;
    const recruiting =
      permissions?.recruiting || DEFAULT_PERMISSIONS.recruiting;
    const backgroundVerifications =
      permissions?.backgroundVerifications ||
      DEFAULT_PERMISSIONS.backgroundVerifications;
    const induction = permissions?.induction || DEFAULT_PERMISSIONS.induction;
    const offboarding =
      permissions?.offboarding || DEFAULT_PERMISSIONS.offboarding;

    const adminControlsCount = Object.values(adminControls).filter(
      (perm) => perm !== "none"
    ).length;

    const dashboardCount = Object.values(dashboards).filter((d) => d !== "none")
      .length;

    const recruitingCount = Object.values(recruiting).filter(Boolean).length;

    const backgroundVerificationsCount = Object.values(
      backgroundVerifications
    ).filter(Boolean).length;

    const inductionCount = Object.values(induction).filter(Boolean).length;

    const offboardingCount = Object.values(offboarding).filter(Boolean).length;

    return {
      adminControlsCount,
      dashboardCount,
      recruitingCount,
      backgroundVerificationsCount,
      inductionCount,
      offboardingCount,
    };
  };

  const safePermissions = permissions || DEFAULT_PERMISSIONS;
  const {
    adminControlsCount,
    dashboardCount,
    recruitingCount,
    backgroundVerificationsCount,
    inductionCount,
    offboardingCount,
  } = permissions
    ? countActivePermissions()
    : {
        adminControlsCount: 0,
        dashboardCount: 0,
        recruitingCount: 0,
        backgroundVerificationsCount: 0,
        inductionCount: 0,
        offboardingCount: 0,
      };

  const onTabSelect = (event: SelectTabEvent, data: SelectTabData) => {
    setActiveTab(data.value);
  };

  // Get the current role
  const getCurrentRole = () => {
    if (selectedRole === "custom") return null;
    return (
      [...predefinedRoles, ...customRoles].find((r) => r.id === selectedRole) ||
      null
    );
  };

  const currentRole = getCurrentRole();
  const isCustomRole = currentRole && !currentRole.isPredefined;

  // Render loading state
  if (isLoadingRoles) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner label="Loading roles..." />
      </div>
    );
  }

  // Render error state
  if (isRolesError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <ErrorCircle24Filled className="text-red-500 w-10 h-10" />
        <Text className="text-red-600">Error loading roles: {rolesError}</Text>
        <Button
          appearance="primary"
          icon={<ArrowSyncRegular />}
          onClick={fetchRoles}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <FluentProvider className="space-y-2">
      <Toaster toasterId="permission-matrix-toaster" />

      <div className="flex items-center justify-between">
        <div>
          <Subtitle2>Permission Matrix</Subtitle2>
          <div>
            <Caption1>
              Configure user roles and permissions for the recruiting platform
            </Caption1>
          </div>
        </div>
        <Button
          appearance="primary"
          onClick={savePermissions}
          icon={<SaveRegular />}
          disabled={!hasUnsavedChanges || isUpdatingRole}
        >
          {isUpdatingRole ? "Saving..." : "Save Permissions"}
        </Button>
      </div>

      <Card className="shadow-lg border-0">
        <div className="p-2">
          <div className="flex gap-2">
            <Dropdown
              value={
                [...predefinedRoles, ...customRoles].find(
                  (r) => r.id === selectedRole
                )?.name || "Custom Role"
              }
              onOptionSelect={(_, data) =>
                handleRoleChange(data.optionValue as string)
              }
              className="flex-1"
              disabled={isUpdatingRole || isDeletingRole}
            >
              {predefinedRoles.map((role) => (
                <Option key={role.id} text={role.id}>
                  <div className="flex items-center gap-2">
                    {role.isAdmin && (
                      <CrownRegular className="w-4 h-4 text-yellow-500" />
                    )}
                    <span>{role.name}</span>
                  </div>
                </Option>
              ))}
              {customRoles.length > 0 && (
                <>
                  {customRoles.map((role) => (
                    <Option key={role.id} text={role.id}>
                      <div className="flex items-center gap-2">
                        <SettingsRegular className="w-4 h-4" />
                        <span>{role.name}</span>
                      </div>
                    </Option>
                  ))}
                </>
              )}
            </Dropdown>

            {/* Action buttons for custom roles */}
            {isCustomRole && (
              <>
                <Button
                  appearance="outline"
                  icon={<EditRegular />}
                  onClick={handleEditRole}
                  title="Edit Role"
                  disabled={isUpdatingRole || isDeletingRole}
                />
                <Button
                  appearance="outline"
                  icon={<DeleteRegular />}
                  onClick={confirmDeleteRole}
                  title="Delete Role"
                  disabled={isUpdatingRole || isDeletingRole}
                />
              </>
            )}

            <Dialog
              open={isCreateRoleOpen}
              onOpenChange={(_, data) => setIsCreateRoleOpen(data.open)}
            >
              <DialogTrigger disableButtonEnhancement>
                <Button
                  appearance="outline"
                  icon={<AddRegular />}
                  title="Create New Role"
                  disabled={isCreatingRole}
                />
              </DialogTrigger>
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>Create New Role</DialogTitle>
                  <DialogContent>
                    <div className="space-y-4">
                      <Field
                        required
                        label={<Body1Strong>Role Name</Body1Strong>}
                        validationState={roleNameError ? "error" : "none"}
                        validationMessage={roleNameError}
                      >
                        <Input
                          id="roleName"
                          value={newRoleName}
                          onChange={(e) => handleRoleNameChange(e.target.value)}
                          placeholder="Enter role name"
                          className="mt-1"
                        />
                      </Field>

                      <Field label={<Body1Strong>Description</Body1Strong>}>
                        <Input
                          id="roleDescription"
                          value={newRoleDescription}
                          onChange={(e) =>
                            setNewRoleDescription(e.target.value)
                          }
                          placeholder="Enter role description"
                          className="mt-1"
                        />
                      </Field>
                    </div>
                  </DialogContent>
                  <DialogActions>
                    <DialogTrigger disableButtonEnhancement>
                      <Button appearance="secondary" disabled={isCreatingRole}>
                        Cancel
                      </Button>
                    </DialogTrigger>
                    <Button
                      appearance="primary"
                      onClick={createNewRole}
                      disabled={
                        !newRoleName.trim() || !!roleNameError || isCreatingRole
                      }
                    >
                      {isCreatingRole ? "Creating..." : "Create Role"}
                    </Button>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>

            {/* Edit Role Dialog */}
            <Dialog
              open={isEditRoleOpen}
              onOpenChange={(_, data) => setIsEditRoleOpen(data.open)}
            >
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>Edit Role</DialogTitle>
                  <DialogContent>
                    <div className="space-y-4">
                      <Field
                        required
                        label={<Body1Strong>Role Name</Body1Strong>}
                        validationState={editRoleNameError ? "error" : "none"}
                        validationMessage={editRoleNameError}
                      >
                        <Input
                          id="editRoleName"
                          value={editRoleName}
                          onChange={(e) =>
                            handleEditRoleNameChange(e.target.value)
                          }
                          placeholder="Enter role name"
                          className="mt-1"
                          disabled={isUpdatingRole}
                        />
                      </Field>

                      <Field label={<Body1Strong>Description</Body1Strong>}>
                        <Input
                          id="editRoleDescription"
                          value={editRoleDescription}
                          onChange={(e) =>
                            setEditRoleDescription(e.target.value)
                          }
                          placeholder="Enter role description"
                          className="mt-1"
                          disabled={isUpdatingRole}
                        />
                      </Field>
                    </div>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      appearance="secondary"
                      onClick={() => setIsEditRoleOpen(false)}
                      disabled={isUpdatingRole}
                    >
                      Cancel
                    </Button>
                    <Button
                      appearance="primary"
                      onClick={saveEditedRole}
                      disabled={
                        !editRoleName.trim() ||
                        !!editRoleNameError ||
                        isUpdatingRole
                      }
                    >
                      {isUpdatingRole ? "Saving..." : "Save Changes"}
                    </Button>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
              open={isDeleteConfirmationOpen}
              onOpenChange={(_, data) => setIsDeleteConfirmationOpen(data.open)}
            >
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>Delete Role</DialogTitle>
                  <DialogContent>
                    <Text>
                      Are you sure you want to delete this role? This action
                      cannot be undone.
                    </Text>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      appearance="secondary"
                      onClick={() => setIsDeleteConfirmationOpen(false)}
                      disabled={isDeletingRole}
                    >
                      Cancel
                    </Button>
                    <Button
                      appearance="primary"
                      onClick={handleDeleteRole}
                      disabled={isDeletingRole}
                    >
                      {isDeletingRole ? "Deleting..." : "Delete"}
                    </Button>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>
          </div>

          {/* Role information display */}
          <div className="mt-2">
            {currentRole && (
              <div className="flex items-center gap-2">
                <div className="text-sm text-gray-600">
                  {currentRole.description}
                </div>
                {currentRole.isPredefined && (
                  <Badge appearance="outline" color="informative" size="small">
                    Predefined
                  </Badge>
                )}
                {hasUnsavedChanges && (
                  <Badge appearance="filled" color="danger" size="small">
                    Unsaved changes
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Loading state for selected role */}
      {isLoadingSelectedRole && selectedRole !== "custom" && (
        <div className="flex items-center justify-center h-24">
          <Spinner size="tiny" label="Loading role details..." />
        </div>
      )}

      {/* Error state for selected role */}
      {isSelectedRoleError && selectedRole !== "custom" && (
        <div className="flex items-center justify-center p-4 bg-red-50 border border-red-200 rounded-md">
          <DismissCircleFilled className="text-red-500 mr-2" />
          <Text className="text-red-600">
            Error loading role details: {selectedRoleError}
          </Text>
        </div>
      )}

      {/* Tabs and permission controls */}
      {!isLoadingSelectedRole && (
        <div className="space-y-6">
          <TabList
            selectedValue={activeTab}
            onTabSelect={onTabSelect}
            className="w-full"
          >
            <Tab value="adminControls">
              Admin Controls ({adminControlsCount})
            </Tab>
            <Tab value="dashboards">Dashboards ({dashboardCount})</Tab>
            <Tab value="recruiting">Recruiting ({recruitingCount})</Tab>
            <Tab value="backgroundVerifications">
              Background Verifications ({backgroundVerificationsCount})
            </Tab>
            <Tab value="induction">Induction ({inductionCount})</Tab>
            <Tab value="offboarding">Offboarding ({offboardingCount})</Tab>
          </TabList>

          {/* Admin Controls Tab */}
          {activeTab === "adminControls" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Admin Controls Permissions</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure access levels for administrative features
                  </Caption1>
                }
              />
              <div className="p-4 space-y-6">
                {Object.keys(permissions.adminControls).map((control) => (
                  <div key={control} className="flex items-baseline">
                    <div className="flex items-center gap-2 mb-3 w-40">
                      {ADMIN_CONTROL_ICONS[
                        control as keyof typeof ADMIN_CONTROL_ICONS
                      ] || <AddRegular className="w-5 h-5" />}
                      <Text weight="semibold" className="capitalize">
                        {control.replace(/([A-Z])/g, " $1").trim()}
                      </Text>
                    </div>
                    <div>
                      <RadioGroup
                        value={
                          permissions.adminControls[
                            control as keyof UserPermissions["adminControls"]
                          ]
                        }
                        onChange={(_, data) =>
                          updateAdminControlPermission(
                            control as keyof UserPermissions["adminControls"],
                            data.value as Permission
                          )
                        }
                      >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {(control === "jobPosting"
                            ? JOB_POSTING_PERMISSIONS
                            : OTHER_MODULE_PERMISSIONS
                          ).map((perm) => {
                            const { label, icon } = PERMISSION_LABELS[perm];
                            return (
                              <Radio
                                className="w-40"
                                key={perm}
                                value={perm}
                                label={
                                  <div className="flex items-center gap-1">
                                    {icon}
                                    {label}
                                  </div>
                                }
                              />
                            );
                          })}
                        </div>
                      </RadioGroup>
                    </div>
                    {control !==
                      Object.keys(permissions.adminControls).slice(-1)[0] && (
                      <div className="border-t border-gray-200 mt-4" />
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "dashboards" && (
            <div>
              <Card className="shadow-lg border-0">
                <CardHeader
                  header={
                    <div className="flex items-center gap-2">
                      <Subtitle2>Dashboard Management</Subtitle2>
                    </div>
                  }
                  description={<Caption1>Control access Dashboard</Caption1>}
                />

                <div className="p-2 pt-0 space-y-4">
                  <div className="flex items-baseline justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex-1 flex flex-col">
                      <Body1Strong className="font-medium">
                        Recruit Dashboard
                      </Body1Strong>
                    </div>
                    <Dropdown
                      value={
                        permissions.dashboards.recruitDashboard === "none"
                          ? "No Access"
                          : permissions.dashboards.recruitDashboard === "viewMy"
                          ? "View My Data"
                          : permissions.dashboards.recruitDashboard ===
                            "viewTeam"
                          ? "View My Team"
                          : "View All Data"
                      }
                      onOptionSelect={(_, data) =>
                        updateDashboardPermission(
                          "recruitDashboard",
                          data.optionValue as
                            | "none"
                            | "viewMy"
                            | "viewAll"
                            | "viewTeam"
                        )
                      }
                    >
                      <Option text="none">No Access</Option>
                      <Option text="viewMy">View My Data</Option>
                      <Option text="viewTeam">View My Team</Option>
                      <Option text="viewAll">View All Data</Option>
                    </Dropdown>
                  </div>

                  <div className="flex items-baseline justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex-1 flex flex-col">
                      <Body1Strong className="font-medium">
                        Hiring Dashboard
                      </Body1Strong>
                    </div>
                    <Dropdown
                      value={
                        permissions.dashboards.hiringDashboard === "none"
                          ? "No Access"
                          : permissions.dashboards.hiringDashboard === "viewMy"
                          ? "View My Data"
                          : permissions.dashboards.hiringDashboard ===
                            "viewTeam"
                          ? "View My Team"
                          : "View All Data"
                      }
                      onOptionSelect={(_, data) =>
                        updateDashboardPermission(
                          "hiringDashboard",
                          data.optionValue as
                            | "none"
                            | "viewMy"
                            | "viewAll"
                            | "viewTeam"
                        )
                      }
                    >
                      <Option text="none">No Access</Option>
                      <Option text="viewMy">View My Data</Option>
                      <Option text="viewTeam">View My Team</Option>
                      <Option text="viewAll">View All Data</Option>
                    </Dropdown>
                  </div>

                  {/* Background verification dashboard permission */}
                  <div className="flex items-baseline justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex-1 flex flex-col">
                      <Body1Strong className="font-medium">
                        Background Verification Dashboard
                      </Body1Strong>
                    </div>
                    <Dropdown
                      value={
                        permissions.dashboards
                          .backgroundVerificationDashboard === "none"
                          ? "No Access"
                          : permissions.dashboards
                              .backgroundVerificationDashboard === "viewMy"
                          ? "View My Data"
                          : "View All Data"
                      }
                      onOptionSelect={(_, data) =>
                        updateDashboardPermission(
                          "backgroundVerificationDashboard",
                          data.optionValue as "none" | "viewMy" | "viewAll"
                        )
                      }
                    >
                      <Option text="none">No Access</Option>
                      <Option text="viewMy">View My Data</Option>
                      <Option text="viewAll">View All Data</Option>
                    </Dropdown>
                  </div>

                  <div className="flex items-baseline justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex-1 flex flex-col">
                      <Body1Strong className="font-medium">
                        Induction Dashboard
                      </Body1Strong>
                    </div>
                    <Dropdown
                      value={
                        permissions.dashboards.inductionDashboard === "none"
                          ? "No Access"
                          : permissions.dashboards.inductionDashboard ===
                            "viewMy"
                          ? "View My Data"
                          : "View All Data"
                      }
                      onOptionSelect={(_, data) =>
                        updateDashboardPermission(
                          "inductionDashboard",
                          data.optionValue as "none" | "viewMy" | "viewAll"
                        )
                      }
                    >
                      <Option text="none">No Access</Option>
                      <Option text="viewMy">View My Data</Option>
                      <Option text="viewAll">View All Data</Option>
                    </Dropdown>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === "recruiting" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Recruiting Permissions</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure permissions for recruiting process
                  </Caption1>
                }
              />
              <div className="p-2 pt-0 space-y-4">
                <PermissionToggle
                  enabled={permissions.recruiting.canManageJD}
                  onChange={(enabled) =>
                    updateRecruitingPermission("canManageJD", enabled)
                  }
                  label="Can Manage JD"
                  description="Allow user to manage job descriptions"
                />
                <PermissionToggle
                  enabled={permissions.recruiting.canApproveCandidate}
                  onChange={(enabled) =>
                    updateRecruitingPermission("canApproveCandidate", enabled)
                  }
                  label="Can Approve Candidates"
                  description="Allow user to approve candidates in the recruiting process"
                />
                <PermissionToggle
                  enabled={permissions.recruiting.canManageInterviews}
                  onChange={(enabled) =>
                    updateRecruitingPermission("canManageInterviews", enabled)
                  }
                  label="Can Manage Interviews"
                  description="Allow user to schedule and manage interviews"
                />
                <PermissionToggle
                  enabled={permissions.recruiting.canProvideFeedbacks}
                  onChange={(enabled) =>
                    updateRecruitingPermission("canProvideFeedbacks", enabled)
                  }
                  label="Can Provide Feedbacks"
                  description="Allow user to provide feedback on candidates"
                />
              </div>
            </Card>
          )}

          {activeTab === "interviews" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Interview Management</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure interview and job description permissions
                  </Caption1>
                }
              />
              <div className="p-2 pt-0 space-y-4">
                <PermissionToggle
                  enabled={permissions.interviews.manageJD}
                  onChange={(enabled) =>
                    updateInterviewPermission("manageJD", enabled)
                  }
                  label="Create and Manage Job Requests"
                  description="Allow user to edit and manage job descriptions"
                />
                <PermissionToggle
                  enabled={permissions.interviews.canApproveCandidate}
                  onChange={(enabled) =>
                    updateInterviewPermission("canApproveCandidate", enabled)
                  }
                  label="Can Approve Candidates"
                  description="Allow user to approve or reject candidates during the interview process"
                />
                <PermissionToggle
                  enabled={permissions.interviews.canManageInterviews}
                  onChange={(enabled) =>
                    updateInterviewPermission("canManageInterviews", enabled)
                  }
                  label="Can Manage Interviews"
                  description="Allow user to schedule, reschedule, and manage interview sessions"
                />
              </div>
            </Card>
          )}

          {/* Background Verifications Tab */}
          {activeTab === "backgroundVerifications" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Background Verification</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure background verification permissions
                  </Caption1>
                }
              />
              <div className="p-2 pt-0 space-y-4">
                <PermissionToggle
                  enabled={permissions.backgroundVerifications.canCreateRequest}
                  onChange={(enabled) =>
                    updateBackgroundVerificationPermission(
                      "canCreateRequest",
                      enabled
                    )
                  }
                  label="Can Create Verification Requests"
                  description="Allow user to create new background verification requests"
                />
                <PermissionToggle
                  enabled={
                    permissions.backgroundVerifications.canApproveRequest
                  }
                  onChange={(enabled) =>
                    updateBackgroundVerificationPermission(
                      "canApproveRequest",
                      enabled
                    )
                  }
                  label="Can Approve Verification Requests"
                  description="Allow user to approve background verification requests"
                />
              </div>
            </Card>
          )}

          {activeTab === "induction" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Induction Management</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure permissions for induction process
                  </Caption1>
                }
              />
              <div className="p-2 pt-0 space-y-4">
                <PermissionToggle
                  enabled={permissions.induction.canManageInduction}
                  onChange={(enabled) =>
                    updateInductionPermission("canManageInduction", enabled)
                  }
                  label="Can Manage Induction"
                  description="Allow user to manage the induction process"
                />
              </div>
            </Card>
          )}

          {activeTab === "offboarding" && (
            <Card className="shadow-lg border-0">
              <CardHeader
                header={
                  <div className="flex items-center gap-2">
                    <Subtitle2>Offboarding Management</Subtitle2>
                  </div>
                }
                description={
                  <Caption1>
                    Configure permissions for offboarding process
                  </Caption1>
                }
              />
              <div className="p-2 pt-0 space-y-4">
                <PermissionToggle
                  enabled={permissions.offboarding.canManageOffboarding}
                  onChange={(enabled) =>
                    updateOffboardingPermission("canManageOffboarding", enabled)
                  }
                  label="Can Manage Offboarding"
                  description="Allow user to manage the offboarding process"
                />
                <PermissionToggle
                  enabled={permissions.offboarding.canManageLead}
                  onChange={(enabled) =>
                    updateOffboardingPermission("canManageLead", enabled)
                  }
                  label="Can Manage Lead"
                  description="Allow user to manage lead responsibilities in offboarding"
                />
                <PermissionToggle
                  enabled={permissions.offboarding.canManageIT}
                  onChange={(enabled) =>
                    updateOffboardingPermission("canManageIT", enabled)
                  }
                  label="Can Manage IT"
                  description="Allow user to manage IT responsibilities in offboarding"
                />
                <PermissionToggle
                  enabled={permissions.offboarding.canManageAdmin}
                  onChange={(enabled) =>
                    updateOffboardingPermission("canManageAdmin", enabled)
                  }
                  label="Can Manage Admin"
                  description="Allow user to manage Admin responsibilities in offboarding"
                />
                <PermissionToggle
                  enabled={permissions.offboarding.canManageFinance}
                  onChange={(enabled) =>
                    updateOffboardingPermission("canManageFinance", enabled)
                  }
                  label="Can Manage Finance"
                  description="Allow user to manage Finance responsibilities in offboarding"
                />
              </div>
            </Card>
          )}
        </div>
      )}
    </FluentProvider>
  );
}
