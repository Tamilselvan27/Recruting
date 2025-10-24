import React, { useState, useEffect, useId } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Card,
  CardPreview,
  SearchBox,
  Dropdown,
  Option,
  Button,
  Badge,
  Text,
  Body1Strong,
  Body1,
  Subtitle2,
  Caption1,
  Spinner,
  Tooltip,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
  Persona,
  Toast,
  ToastTitle,
  ToastBody,
  Toaster,
  FluentProvider,
  makeStyles,
  tokens,
  Combobox,
  ComboboxProps,
} from "@fluentui/react-components";
import {
  FilterRegular,
  ChevronUpRegular,
  ChevronDownRegular,
  MoreHorizontalRegular,
  PersonRegular,
  DeleteRegular,
  PeopleRegular,
  SearchRegular,
  AddRegular,
  DismissRegular,
  CheckmarkCircle24Filled,
  ErrorCircle24Filled,
  PeopleTeamRegular,
  ShieldPersonRegular,
  Edit24Regular,
  GroupRegular,
} from "@fluentui/react-icons";
import { useToastController } from "@fluentui/react-components";
import { useNavigate } from "react-router-dom";
import CustomPagination from "../../Recruit/Components/CustomPagination";
import PeoplePicker, { Person } from "../../Recruit/Components/PeoplePicker";
import axios from "axios";
import { useAuth } from "../../Auth/AuthProvider";

interface M365Group {
  id: string;
  displayName: string;
  description?: string;
  visibility: string;
  createdDateTime: string;
}

// Types
interface Role {
  roleId: number;
  name: string;
  description: string;
  isAdmin: boolean;
  permissionCount?: number;
  createdAt?: string;
}

// Update the UserRole interface to include new fields
interface UserRole {
  userRoleId: number;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  roleId: number;
  roleName: string;
  roleDescription?: string;
  isAdmin: boolean;
  assignedBy: string;
  assignedByName: string;
  assignedAt: string;
  modifiedBy?: string;
  modifiedByName?: string;
  modifiedAt?: string;
  groupId?: string;
  groupName?: string;
}

interface RoleStats {
  total: number;
  admin: number;
  standard: number;
  custom: number;
  inactive: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Styles
const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: tokens.spacingVerticalS,
  },
  card: {
    padding: tokens.spacingHorizontalM,
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  rolesTable: {
    width: "100%",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    padding: tokens.spacingVerticalL,
  },
  noContent: {
    textAlign: "center",
    padding: tokens.spacingVerticalL,
    color: tokens.colorNeutralForeground3,
  },
  dialogContent: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  groupInfo: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground3,
  },
});

// API URL
const API_BASE_URL = "http://localhost:5000/User";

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

const UserRoleManagementDashboard: React.FC = () => {
  const styles = useStyles();
  const toasterId = useId();
  const { dispatchToast } = useToastController(toasterId);
  const navigate = useNavigate();

  // State
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [filteredUserRoles, setFilteredUserRoles] = useState<UserRole[]>([]);
  const [paginatedUserRoles, setPaginatedUserRoles] = useState<UserRole[]>([]);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [userRoleToDelete, setUserRoleToDelete] = useState<UserRole | null>(
    null
  );

  const [isUpdateRoleDialogOpen, setIsUpdateRoleDialogOpen] = useState(false);
  const [userRoleToUpdate, setUserRoleToUpdate] = useState<UserRole | null>(
    null
  );
  const [updatedRoleId, setUpdatedRoleId] = useState<number | null>(null);
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<Person | null>(null);

  // M365 Groups state
  const [m365Groups, setM365Groups] = useState<M365Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<M365Group | null>(null);
  const [
    selectedUpdateGroup,
    setSelectedUpdateGroup,
  ] = useState<M365Group | null>(null);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);
  const [groupSearchQuery, setGroupSearchQuery] = useState("");
  const [updateGroupSearchQuery, setUpdateGroupSearchQuery] = useState("");

  // Loading states
  const [isLoadingUserRoles, setIsLoadingUserRoles] = useState(true);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isAssigningRole, setIsAssigningRole] = useState(false);
  const [isRemovingRole, setIsRemovingRole] = useState(false);
  const { currentUser } = useAuth();

  // Sort state
  const [sortConfig, setSortConfig] = useState<{
    key: keyof UserRole;
    direction: "asc" | "desc";
  }>({ key: "assignedAt", direction: "desc" });

  // Stats
  const [roleStats, setRoleStats] = useState<RoleStats>({
    total: 0,
    admin: 0,
    standard: 0,
    custom: 0,
    inactive: 0,
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });

  // Fetch M365 Groups
  const fetchM365Groups = async () => {
    try {
      setIsLoadingGroups(true);
      const response = await axios.get<ApiResponse<M365Group[]>>(
        `${API_BASE_URL}/m365-groups`,
        getAuthHeaders()
      );

      if (response.data.success && response.data.data) {
        setM365Groups(response.data.data);
      } else {
        showErrorToast("Failed to load M365 groups");
      }
    } catch (error) {
      console.error("Error fetching M365 groups:", error);
      showErrorToast("Failed to load M365 groups");
    } finally {
      setIsLoadingGroups(false);
    }
  };

  // Fetch all available roles
  const fetchRoles = async () => {
    try {
      setIsLoadingRoles(true);
      const response = await axios.get<ApiResponse<Role[]>>(
        `http://localhost:5000/permissions/roles`,
        getAuthHeaders()
      );

      if (response.data.success && response.data.data) {
        setAvailableRoles(response.data.data);
      } else {
        showErrorToast("Failed to load available roles");
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      showErrorToast("Failed to load available roles");
    } finally {
      setIsLoadingRoles(false);
    }
  };

  // Fetch all user role assignments
  const fetchUserRoles = async () => {
    try {
      setIsLoadingUserRoles(true);
      const response = await axios.get<ApiResponse<UserRole[]>>(
        `${API_BASE_URL}/users/roles`,
        getAuthHeaders()
      );

      if (response.data.success && response.data.data) {
        const userRolesData = response.data.data;
        setUserRoles(userRolesData);

        // Calculate stats
        const stats = {
          total: userRolesData.length,
          admin: userRolesData.filter((ur) => ur.isAdmin).length,
          standard: userRolesData.filter(
            (ur) => !ur.isAdmin && ur.roleName !== "Custom"
          ).length,
          custom: userRolesData.filter((ur) => ur.roleName === "Custom").length,
          inactive: 0,
        };
        setRoleStats(stats);
      } else {
        showErrorToast("Failed to load user role assignments");
      }
    } catch (error) {
      console.error("Error fetching user roles:", error);
      showErrorToast("Failed to load user role assignments");
    } finally {
      setIsLoadingUserRoles(false);
    }
  };

  // Assign role to user
  const assignRoleToUser = async () => {
    try {
      if (!selectedUser || !selectedRole) {
        showErrorToast("Please select both a user and a role");
        return;
      }

      setIsAssigningRole(true);

      const requestData: any = {
        userId: selectedUser.id,
        roleId: selectedRole,
        assignedBy: currentUser.userID,
      };

      // Add group information if selected
      if (selectedGroup) {
        requestData.groupId = selectedGroup.id;
        requestData.groupName = selectedGroup.displayName;
      }

      const response = await axios.post<ApiResponse<{ userRoleId: number }>>(
        `${API_BASE_URL}/users/roles`,
        requestData,
        getAuthHeaders()
      );

      if (response.data.success) {
        showSuccessToast(
          `Role successfully assigned to ${selectedUser.displayName}`
        );
        fetchUserRoles(); // Refresh the list
        setIsAssignDialogOpen(false);
        setSelectedUser(null);
        setSelectedRole(null);
        setSelectedGroup(null);
        setGroupSearchQuery("");
      } else {
        showErrorToast(response.data.message || "Failed to assign role");
      }
    } catch (error) {
      console.error("Error assigning role:", error);
      showErrorToast("Failed to assign role to user");
    } finally {
      setIsAssigningRole(false);
    }
  };

  // Remove role from user
  const removeRoleFromUser = async () => {
    try {
      if (!userRoleToDelete) return;

      setIsRemovingRole(true);

      const response = await axios.delete<ApiResponse<boolean>>(
        `${API_BASE_URL}/users/roles/${userRoleToDelete.userRoleId}`,
        {
          ...getAuthHeaders(),
          data: { modifiedBy: currentUser.userID },
        }
      );

      if (response.data.success) {
        showSuccessToast(`Role removed from ${userRoleToDelete.userName}`);
        fetchUserRoles(); // Refresh the list
        setIsConfirmDeleteOpen(false);
        setUserRoleToDelete(null);
      } else {
        showErrorToast(response.data.message || "Failed to remove role");
      }
    } catch (error) {
      console.error("Error removing role:", error);
      showErrorToast("Failed to remove role from user");
    } finally {
      setIsRemovingRole(false);
    }
  };

  // Update user's role
  const updateUserRole = async () => {
    try {
      console.log(userRoleToUpdate);
      if (!userRoleToUpdate?.roleId) {
        showErrorToast("Missing user or role information");
        return;
      }

      setIsUpdatingRole(true);

      const requestData: any = {
        userId: userRoleToUpdate.userId,
        roleId:
          userRoleToUpdate?.roleId != updatedRoleId
            ? updatedRoleId != null
              ? updatedRoleId
              : userRoleToUpdate?.roleId
            : userRoleToUpdate?.roleId,
        assignedBy: currentUser.userID,
      };

      // Add group information if selected
      if (selectedUpdateGroup) {
        requestData.groupId = selectedUpdateGroup.id;
        requestData.groupName = selectedUpdateGroup.displayName;
      }

      const response = await axios.post<ApiResponse<{ userRoleId: number }>>(
        `${API_BASE_URL}/users/roles`,
        requestData,
        getAuthHeaders()
      );

      if (response.data.success) {
        showSuccessToast(
          `Role successfully updated for ${userRoleToUpdate.userName}`
        );
        fetchUserRoles(); // Refresh the list
        setIsUpdateRoleDialogOpen(false);
        setUserRoleToUpdate(null);
        setUpdatedRoleId(null);
        setSelectedUpdateGroup(null);
        setUpdateGroupSearchQuery("");
      } else {
        showErrorToast(response.data.message || "Failed to update role");
      }
    } catch (error) {
      console.error("Error updating role:", error);
      showErrorToast("Failed to update user role");
    } finally {
      setIsUpdatingRole(false);
    }
  };

  // Load initial data
  useEffect(() => {
    fetchRoles();
    fetchUserRoles();
    fetchM365Groups();
  }, []);

  // Apply filtering and sorting
  useEffect(() => {
    let filtered = [...userRoles];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((userRole) => {
        const searchableFields = [
          userRole.userName,
          userRole.userEmail,
          userRole.roleName,
          userRole.groupName,
        ];

        return searchableFields.some(
          (field) => field && field.toString().toLowerCase().includes(query)
        );
      });
    }

    // Apply role filter
    if (roleFilter !== "all") {
      if (roleFilter === "admin") {
        filtered = filtered.filter((userRole) => userRole.isAdmin);
      } else if (roleFilter === "standard") {
        filtered = filtered.filter(
          (userRole) => !userRole.isAdmin && userRole.roleName !== "Custom"
        );
      } else if (roleFilter === "custom") {
        filtered = filtered.filter(
          (userRole) => userRole.roleName === "Custom"
        );
      }
    }

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;

        if (sortConfig.key === "assignedAt") {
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

    setFilteredUserRoles(filtered);

    // Update pagination info
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);

    setPagination((prev) => ({
      ...prev,
      totalCount,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [userRoles, searchQuery, roleFilter, sortConfig, pagination.pageSize]);

  // Apply pagination
  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    const paginated = filteredUserRoles.slice(startIndex, endIndex);
    setPaginatedUserRoles(paginated);
  }, [filteredUserRoles, pagination.currentPage, pagination.pageSize]);

  // Filter groups based on search
  const filteredGroups = m365Groups.filter((group) =>
    groupSearchQuery
      ? group.displayName.toLowerCase().includes(groupSearchQuery.toLowerCase())
      : true
  );

  const filteredUpdateGroups = m365Groups.filter((group) =>
    updateGroupSearchQuery
      ? group.displayName
          .toLowerCase()
          .includes(updateGroupSearchQuery.toLowerCase())
      : true
  );

  // Helper functions
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleSort = (key: keyof UserRole) => {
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

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
    }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination((prev) => ({
      ...prev,
      pageSize: itemsPerPage,
      currentPage: 1,
      totalPages: Math.ceil(prev.totalCount / itemsPerPage),
    }));
  };

  // Toast notifications
  const showSuccessToast = (message: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle media={<CheckmarkCircle24Filled />}>Success</ToastTitle>
        <ToastBody>{message}</ToastBody>
      </Toast>,
      { intent: "success", timeout: 3000 }
    );
  };

  const showErrorToast = (message: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle media={<ErrorCircle24Filled />}>Error</ToastTitle>
        <ToastBody>{message}</ToastBody>
      </Toast>,
      { intent: "error", timeout: 4000 }
    );
  };

  // Handle card clicks for filtering
  const handleRoleCardClick = (role: string) => {
    setRoleFilter(role);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const isRoleCardActive = (role: string) => {
    return roleFilter === role;
  };

  // Reset dialog states when opening update dialog
  const handleOpenUpdateDialog = (userRole: UserRole) => {
    setUserRoleToUpdate(userRole);
    setUpdatedRoleId(null);

    // If the user has a group, find and set it
    if (userRole.groupId) {
      const currentGroup = m365Groups.find(
        (group) => group.id === userRole.groupId
      );
      setSelectedUpdateGroup(currentGroup || null);
    } else {
      setSelectedUpdateGroup(null);
    }

    setUpdateGroupSearchQuery("");
    setIsUpdateRoleDialogOpen(true);
  };

  // Reset dialog states when opening assign dialog
  const handleOpenAssignDialog = () => {
    setSelectedUser(null);
    setSelectedRole(null);
    setSelectedGroup(null);
    setGroupSearchQuery("");
    setIsAssignDialogOpen(true);
  };

  if (isLoadingUserRoles && userRoles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Spinner />
        <Text className="mt-2">Loading user roles...</Text>
      </div>
    );
  }

  return (
    <FluentProvider>
      <div className="space-y-4 min-h-screen mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <Subtitle2 className="text-gray-800">
              User Role Management
            </Subtitle2>
            <div>
              <Caption1 className="text-gray-600">
                Assign and manage roles for users in the system
              </Caption1>
            </div>
          </div>
          <div>
            <Button
              appearance="primary"
              size="medium"
              icon={<AddRegular />}
              onClick={handleOpenAssignDialog}
            >
              Assign New Role
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="p-2 space-y-2">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <SearchBox
                placeholder="Search by name, email, role, or group..."
                value={searchQuery}
                onChange={(_, data) => setSearchQuery(data.value)}
              />
            </div>

            {(searchQuery || roleFilter !== "all") && (
              <Button
                appearance="subtle"
                icon={<FilterRegular />}
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Table */}
        <Card className="shadow-lg !rounded-lg border-0 overflow-hidden bg-white">
          {/* Scrollable Table Container */}
          <div className="max-h-[500px] overflow-scroll scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <Table sortable className="w-full">
              {/* Sticky Header with Enhanced Styling */}
              <TableHeader className="sticky top-0 z-20 bg-white shadow-sm">
                <TableRow className="border-b-2 border-gray-100">
                  <TableHeaderCell
                    className="cursor-pointer transition-all duration-200 hover:bg-blue-50 group py-4 px-6"
                    onClick={() => handleSort("userName")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        User
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig.key === "userName" &&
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
                    onClick={() => handleSort("roleName")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Role
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig.key === "roleName" &&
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
                    onClick={() => handleSort("groupName")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Group
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig.key === "groupName" &&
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
                    onClick={() => handleSort("assignedBy")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Assigned By
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig.key === "assignedBy" &&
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
                    onClick={() => handleSort("assignedAt")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="transition-colors">
                        Assigned Date
                      </Body1Strong>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortConfig.key === "assignedAt" &&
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

              {/* Table Body */}
              <TableBody>
                {paginatedUserRoles.map((userRole) => (
                  <TableRow
                    key={userRole.userRoleId}
                    className="group hover:bg-gradient-to-r hover:from-blue-25 hover:to-indigo-25 transition-all duration-200 border-b border-gray-50 hover:shadow-sm"
                  >
                    {/* User Column */}
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-3">
                        <Persona
                          name={userRole.userName}
                          //  secondaryText={userRole.userEmail}
                          avatar={{
                            image: userRole.userAvatar
                              ? { src: userRole.userAvatar }
                              : undefined,
                          }}
                          size="medium"
                        />
                      </div>
                    </TableCell>

                    {/* Role Column */}
                    <TableCell className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        {userRole.isAdmin ? (
                          <Badge appearance="filled" color="warning">
                            Admin
                          </Badge>
                        ) : (
                          <Badge appearance="filled" color="informative">
                            {userRole.roleName}
                          </Badge>
                        )}
                        {userRole.roleDescription && (
                          <div className="mt-1">
                            <Text size={200} className="text-gray-500">
                              {userRole.roleDescription}
                            </Text>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Group Column */}
                    <TableCell className="py-5 px-6">
                      {userRole.groupName ? (
                        <div className="flex items-center gap-2">
                          <Badge appearance="outline" color="brand">
                            <div className={styles.groupInfo}>
                              <GroupRegular className="text-sm" />
                              <span>{userRole.groupName}</span>
                            </div>
                          </Badge>
                        </div>
                      ) : (
                        <Text className="text-gray-400">No group</Text>
                      )}
                    </TableCell>

                    {/* Assigned By Column */}
                    <TableCell className="py-5 px-6">
                      <Text>{userRole.assignedByName}</Text>
                    </TableCell>

                    {/* Assigned Date Column */}
                    <TableCell className="py-5 px-6">
                      <Text>{formatDate(userRole.assignedAt)}</Text>
                    </TableCell>

                    {/* Actions Column */}
                    <TableCell className="py-5 px-6">
                      <div className="flex gap-2">
                        <Button
                          appearance="subtle"
                          icon={<Edit24Regular />}
                          size="small"
                          onClick={() => handleOpenUpdateDialog(userRole)}
                          title="Edit role"
                          aria-label={`Edit ${userRole.roleName} role for ${userRole.userName}`}
                        />
                        <Button
                          appearance="subtle"
                          icon={<DeleteRegular />}
                          size="small"
                          onClick={() => {
                            setUserRoleToDelete(userRole);
                            setIsConfirmDeleteOpen(true);
                          }}
                          title="Remove role"
                          aria-label={`Remove ${userRole.roleName} role from ${userRole.userName}`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Empty State */}
          {paginatedUserRoles.length === 0 && !isLoadingUserRoles && (
            <div className="text-center py-20 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-6">
                <PeopleTeamRegular className="w-10 h-10 text-blue-600" />
              </div>
              <Subtitle2 className="mb-3 text-gray-700">
                No user role assignments found
              </Subtitle2>
              <div className="text-center">
                <Body1 className="text-gray-500 max-w-md mx-auto leading-relaxed flex flex-row items-center justify-center">
                  {searchQuery || roleFilter !== "all"
                    ? "We couldn't find any user role assignments matching your criteria. Try adjusting your search or filters to see more results."
                    : "There are no user role assignments to display at the moment. Assign roles to users to get started."}
                </Body1>
              </div>

              {(searchQuery || roleFilter !== "all") && (
                <Button
                  appearance="primary"
                  onClick={clearFilters}
                  className="mt-4 px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          )}

          {/* Table Footer with Pagination */}
          {paginatedUserRoles.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-100 px-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <Caption1 className="text-gray-600 font-medium">
                    Showing{" "}
                    {filteredUserRoles.length > 0
                      ? (pagination.currentPage - 1) * pagination.pageSize + 1
                      : 0}{" "}
                    to{" "}
                    {Math.min(
                      pagination.currentPage * pagination.pageSize,
                      filteredUserRoles.length
                    )}{" "}
                    of {filteredUserRoles.length} filtered results
                    {filteredUserRoles.length !== roleStats.total &&
                      ` (${roleStats.total} total)`}
                  </Caption1>
                </div>

                {/* Custom Pagination Component */}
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

      {/* Assign Role Dialog */}
      <Dialog
        open={isAssignDialogOpen}
        onOpenChange={(_, data) => setIsAssignDialogOpen(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Assign Role to User</DialogTitle>
            <DialogContent className={styles.dialogContent}>
              <div>
                <Text weight="semibold">Select User</Text>
                <div className="mt-2">
                  <PeoplePicker
                    placeholder="Search for a user..."
                    selectedPerson={selectedUser}
                    onSelectionChanged={setSelectedUser}
                    minSearchLength={2}
                  />
                </div>
              </div>

              {selectedUser && (
                <div>
                  <Text weight="semibold">Select Role</Text>
                  <div className="mt-2">
                    <Dropdown
                      placeholder="Select a role to assign"
                      value={
                        selectedRole
                          ? availableRoles.find(
                              (r) => r.roleId === selectedRole
                            )?.name || ""
                          : ""
                      }
                      onOptionSelect={(_, data) =>
                        setSelectedRole(Number(data.optionValue))
                      }
                    >
                      {availableRoles.map((role) => (
                        <Option
                          text={role.name}
                          key={role.roleId}
                          value={role.roleId.toString()}
                        >
                          <div className="flex items-center">
                            {role.isAdmin && (
                              <Badge
                                className="mr-2"
                                appearance="filled"
                                color="warning"
                              >
                                Admin
                              </Badge>
                            )}
                            <span>{role.name}</span>
                          </div>
                        </Option>
                      ))}
                    </Dropdown>
                  </div>
                </div>
              )}

              {selectedRole && (
                <>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <Text weight="semibold">Role Description:</Text>
                    <Text>
                      {availableRoles.find((r) => r.roleId === selectedRole)
                        ?.description || "No description available"}
                    </Text>
                  </div>

                  {/* M365 Group Selection (Optional) */}
                  <div>
                    <Text weight="semibold">
                      Associate with M365 Group (Optional)
                    </Text>
                    <div className="mt-2">
                      <div className="mb-2">
                        <SearchBox
                          placeholder="Search for a group..."
                          value={groupSearchQuery}
                          onChange={(_, data) =>
                            setGroupSearchQuery(data.value)
                          }
                          disabled={isLoadingGroups}
                        />
                      </div>

                      {isLoadingGroups ? (
                        <div className="flex justify-center p-4">
                          <Spinner size="tiny" label="Loading groups..." />
                        </div>
                      ) : (
                        <div className="max-h-32 overflow-y-auto border rounded-md border-dashed border-gray-300 ">
                          {filteredGroups.length > 0 ? (
                            filteredGroups.map((group) => (
                              <div
                                key={group.id}
                                className={`p-2 cursor-pointer hover:bg-gray-100 ${
                                  selectedGroup?.id === group.id
                                    ? "bg-blue-50"
                                    : ""
                                }`}
                                onClick={() => setSelectedGroup(group)}
                              >
                                <div className="flex items-center">
                                  <GroupRegular className="mr-2 text-gray-500" />
                                  <div>
                                    <Text>{group.displayName}</Text>
                                    {group.description && (
                                      <Text
                                        size={200}
                                        className="text-gray-500"
                                      >
                                        {group.description.substring(0, 60)}
                                        {group.description.length > 60 && "..."}
                                      </Text>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-4 text-center text-gray-500">
                              {groupSearchQuery
                                ? "No groups match your search"
                                : "No groups available"}
                            </div>
                          )}
                        </div>
                      )}

                      {selectedGroup && (
                        <div className="mt-2 p-2 bg-blue-50 rounded-md flex items-center justify-between">
                          <div className="flex items-center">
                            <GroupRegular className="mr-2 text-blue-600" />
                            <Text weight="semibold">
                              {selectedGroup.displayName}
                            </Text>
                          </div>
                          <Button
                            appearance="subtle"
                            icon={<DismissRegular />}
                            onClick={() => setSelectedGroup(null)}
                            aria-label="Clear selected group"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="bg-yellow-50 p-3 rounded-lg">
                <Text weight="semibold" className="text-yellow-700">
                  Note:
                </Text>
                <Text className="text-yellow-700">
                  Each user can have only one role. If the selected user already
                  has a role, it will be replaced with the new role.
                </Text>
              </div>
            </DialogContent>
            <DialogActions>
              <Button
                appearance="secondary"
                onClick={() => {
                  setIsAssignDialogOpen(false);
                  setSelectedUser(null);
                  setSelectedRole(null);
                  setSelectedGroup(null);
                  setGroupSearchQuery("");
                }}
                disabled={isAssigningRole}
              >
                Cancel
              </Button>
              <Button
                appearance="primary"
                onClick={assignRoleToUser}
                disabled={!selectedUser || !selectedRole || isAssigningRole}
              >
                {isAssigningRole ? "Assigning..." : "Assign Role"}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      {/* Update Role Dialog */}
      <Dialog
        open={isUpdateRoleDialogOpen}
        onOpenChange={(_, data) => setIsUpdateRoleDialogOpen(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Update User Role</DialogTitle>
            <DialogContent className={styles.dialogContent}>
              <div className="mb-4">
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <Persona
                    name={userRoleToUpdate?.userName || ""}
                    secondaryText={userRoleToUpdate?.userEmail || ""}
                    presence={{ status: "available" }}
                    size="medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Text weight="semibold">Current Role</Text>
                  <div className="p-3 rounded-lg flex items-center">
                    {userRoleToUpdate?.isAdmin ? (
                      <Badge
                        appearance="filled"
                        color="warning"
                        className="mr-2"
                      >
                        Admin
                      </Badge>
                    ) : (
                      <Badge
                        appearance="filled"
                        color="informative"
                        className="mr-2"
                      >
                        {userRoleToUpdate?.roleName}
                      </Badge>
                    )}
                  </div>
                </div>
                <div>
                  <Text weight="semibold">Select New Role</Text>
                  <div className="mt-2">
                    <Dropdown
                      placeholder="Select a new role"
                      value={
                        updatedRoleId
                          ? availableRoles.find(
                              (r) => r.roleId === updatedRoleId
                            )?.name || ""
                          : ""
                      }
                      onOptionSelect={(_, data) =>
                        setUpdatedRoleId(Number(data.optionValue))
                      }
                    >
                      {availableRoles.map((role) => (
                        <Option
                          text={role.name}
                          key={role.roleId}
                          value={role.roleId.toString()}
                        >
                          <div className="flex items-center">
                            {role.isAdmin && (
                              <Badge
                                className="mr-2"
                                appearance="filled"
                                color="warning"
                              >
                                Admin
                              </Badge>
                            )}
                            <span>{role.name}</span>
                          </div>
                        </Option>
                      ))}
                    </Dropdown>
                  </div>
                </div>
              </div>

              {updatedRoleId && (
                <div className="p-3 bg-gray-50 rounded-lg mt-3">
                  <Text weight="semibold">New Role Description:</Text>&nbsp;
                  <Text>
                    {availableRoles.find((r) => r.roleId === updatedRoleId)
                      ?.description || "No description available"}
                  </Text>
                </div>
              )}

              {/* Current Group Info */}
              {userRoleToUpdate?.groupName && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <Text weight="semibold">Current Group:</Text>
                  <div className="flex items-center mt-1">
                    <GroupRegular className="mr-2 text-gray-600" />
                    <Text>{userRoleToUpdate.groupName}</Text>
                  </div>
                </div>
              )}

              {/* Update M365 Group Selection */}

              <div className="mt-3">
                <Text weight="semibold">
                  Update M365 Group Association (Optional)
                </Text>
                <div className="mt-2">
                  <div className="mb-2">
                    <SearchBox
                      placeholder="Search for a group..."
                      value={updateGroupSearchQuery}
                      onChange={(_, data) =>
                        setUpdateGroupSearchQuery(data.value)
                      }
                      disabled={isLoadingGroups}
                    />
                  </div>

                  {isLoadingGroups ? (
                    <div className="flex justify-center p-4">
                      <Spinner size="tiny" label="Loading groups..." />
                    </div>
                  ) : (
                    <div className="max-h-32 overflow-y-auto border border-dashed border-gray-300 rounded-md">
                      {filteredUpdateGroups.length > 0 ? (
                        filteredUpdateGroups.map((group) => (
                          <div
                            key={group.id}
                            className={`p-2 cursor-pointer hover:bg-gray-100 ${
                              selectedUpdateGroup?.id === group.id
                                ? "bg-blue-50"
                                : ""
                            }`}
                            onClick={() => setSelectedUpdateGroup(group)}
                          >
                            <div className="flex items-center">
                              <GroupRegular className="mr-2 text-gray-500" />
                              <div>
                                <Text>{group.displayName}</Text> &nbsp;
                                {group.description && (
                                  <Text size={200} className="text-gray-500">
                                    {group.description.substring(0, 60)}
                                    {group.description.length > 60 && "..."}
                                  </Text>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-gray-500">
                          {updateGroupSearchQuery
                            ? "No groups match your search"
                            : "No groups available"}
                        </div>
                      )}
                    </div>
                  )}

                  {selectedUpdateGroup && (
                    <div className="mt-2 p-2 bg-blue-50 rounded-md flex items-center justify-between">
                      <div className="flex items-center">
                        <GroupRegular className="mr-2 text-blue-600" />
                        <Text weight="semibold">
                          {selectedUpdateGroup.displayName}
                        </Text>
                      </div>
                      <Button
                        appearance="subtle"
                        icon={<DismissRegular />}
                        onClick={() => setSelectedUpdateGroup(null)}
                        aria-label="Clear selected group"
                      />
                    </div>
                  )}

                  {/* Option to remove group association */}
                  {userRoleToUpdate?.groupId && !selectedUpdateGroup && (
                    <div className="mt-2">
                      <Button
                        appearance="outline"
                        size="small"
                        onClick={() => {
                          // Setting to an empty object signals we want to remove the group association
                          setSelectedUpdateGroup({
                            id: "",
                            displayName: "",
                            visibility: "",
                            createdDateTime: "",
                          });
                        }}
                      >
                        Remove group association
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-yellow-50 p-3 rounded-lg mt-4">
                <Text weight="semibold" className="text-yellow-700">
                  Note: &nbsp;
                </Text>
                <Text className="text-yellow-700">
                  This will replace the user's current role with the new role.
                </Text>
              </div>
            </DialogContent>
            <DialogActions>
              <Button
                appearance="secondary"
                onClick={() => {
                  setIsUpdateRoleDialogOpen(false);
                  setUserRoleToUpdate(null);
                  setUpdatedRoleId(null);
                  setSelectedUpdateGroup(null);
                  setUpdateGroupSearchQuery("");
                }}
                disabled={isUpdatingRole}
              >
                Cancel
              </Button>
              <Button
                appearance="primary"
                onClick={updateUserRole}
                disabled={isUpdatingRole}
              >
                {isUpdatingRole ? "Updating..." : "Update Role"}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      {/* Confirmation Dialog for Delete */}
      <Dialog
        open={isConfirmDeleteOpen}
        onOpenChange={(_, data) => setIsConfirmDeleteOpen(data.open)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Remove Role</DialogTitle>
            <DialogContent>
              <div className="space-y-4">
                <Text>
                  Are you sure you want to remove the role "
                  {userRoleToDelete?.roleName}" from user "
                  {userRoleToDelete?.userName}"?
                </Text>
                {userRoleToDelete?.groupName && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <Text weight="semibold">Group association:</Text>
                    <div className="flex items-center mt-1">
                      <GroupRegular className="mr-2 text-gray-600" />
                      <Text>{userRoleToDelete.groupName}</Text>
                    </div>
                    <Text className="mt-2 text-gray-600">
                      This group association will also be removed.
                    </Text>
                  </div>
                )}
                <Text weight="semibold" className="text-red-600">
                  This action cannot be undone.
                </Text>
              </div>
            </DialogContent>
            <DialogActions>
              <Button
                appearance="secondary"
                onClick={() => {
                  setIsConfirmDeleteOpen(false);
                  setUserRoleToDelete(null);
                }}
                disabled={isRemovingRole}
              >
                Cancel
              </Button>
              <Button
                appearance="primary"
                onClick={removeRoleFromUser}
                disabled={isRemovingRole}
              >
                {isRemovingRole ? "Removing..." : "Remove Role"}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      <Toaster toasterId={toasterId} />
    </FluentProvider>
  );
};

export default UserRoleManagementDashboard;
