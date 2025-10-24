import axios from "axios";

const API_BASE_URL = "http://localhost:5000/offboarding";

// =============================================
// Types & Interfaces
// =============================================

export interface UserDetails {
  id: string;
  displayName: string;
  email: string;
  department?: string;
  designation?: string;
  location?: string;
  phone?: string;
  joiningDate?: string;
  managerUserID?: string;
  managerDetails?: {
    id: string;
    displayName: string;
    email: string;
  };
}

export interface EmployeeExitCreate {
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  workLocation?: string;
  groupName?: string;
  managerUserID?: string;
  joiningDate?: string;
  resignationDate?: string;
  relievingDate?: string;
  noticePeriod?: number;
  personalMailID?: string;
  createdByUserID: string;
}

export interface EmployeeExitUpdate {
  name?: string;
  email?: string;
  phone?: string;
  designation?: string;
  workLocation?: string;
  groupName?: string;
  managerUserID?: string;
  joiningDate?: string;
  resignationDate?: string;
  relievingDate?: string;
  noticePeriod?: number;
  personalMailID?: string;
  status?: string;
  modifiedByUserID: string;
}

export interface Activity {
  activity: string;
  status: string;
  createdByUserID: string;
}

export interface HandingOver {
  handoverUserID: string;
  designation?: string;
  functionalHeadUserID?: string;
  createdByUserID: string;
}

export interface EmailForwarding {
  forwardToUserID: string;
  timePeriod?: string;
  remarks?: string;
  createdByUserID: string;
}

export interface ITActivity {
  title: string;
  completed?: boolean;
  remarks?: string;
  createdByUserID: string;
}

export interface FinanceActivity {
  title: string;
  verified?: boolean;
  date?: string;
  remarks?: string;
  createdByUserID: string;
}

export interface AdminActivity {
  title: string;
  applicable?: boolean;
  status: string;
  createdByUserID: string;
}

export interface DepartmentApproval {
  approverUserID: string;
  remarks?: string;
  draftStatus?: boolean;
  addDeduction?: boolean;
  deductionAmount?: number;
}

export interface AdminDraftUpdate {
  approverUserID: string;
  remarks?: string;
  addDeduction?: boolean;
  deductionAmount?: number;
}

export interface LockExitRequest {
  currentStatus: string;
  headStatus: string;
  itStatus: string;
  adminStatus: string;
  financeStatus: string;
  isUnlocking: boolean;
}

interface NotificationResponse {
  success: boolean;
  message: string;
  emailsSent?: any;
  error?: string;
}

// =============================================
// Graph API Functions
// =============================================

export const searchUsersByID = async (
  query: string
): Promise<UserDetails[]> => {
  try {
    const response = await axios.get(
      `http://localhost:5000/graphapi/searchUsersByID`,
      {
        params: { query },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching users by ID:", error);
    throw error;
  }
};

export const searchUsersWithDetails = async (
  query: string
): Promise<UserDetails[]> => {
  try {
    const response = await axios.get(
      `http://localhost:5000/graphapi/searchUsersWithDetails`,
      {
        params: { query },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching users with details:", error);
    throw error;
  }
};

export const getUserDetailsByID = async (
  userId: string
): Promise<UserDetails> => {
  try {
    const response = await axios.get(
      `http://localhost:5000/graphapi/userDetails/${userId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching user details:", error);
    throw error;
  }
};

// =============================================
// Employee Exit CRUD Operations
// =============================================

export const createEmployeeExit = async (data: EmployeeExitCreate) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/exit/create`, data);
    return response.data;
  } catch (error) {
    throw new Error("Failed to create employee exit");
  }
};

export const getAllEmployeeExits = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/all`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch employee exits");
  }
};

export const getEmployeeExitByID = async (exitId: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/${exitId}`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch employee exit");
  }
};

export const getEmployeeExitByCode = async (exitCode: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/code/${exitCode}`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch employee exit");
  }
};

export const validateOffboardDetails = async (email: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/validate`, {
      params: { email },
    });
    return response.data;
  } catch (error) {
    throw new Error("Failed to validate offboard details");
  }
};

export const updateEmployeeExit = async (
  exitId: string,
  data: EmployeeExitUpdate
) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/exit/${exitId}`, data);
    return response.data;
  } catch (error) {
    throw new Error("Failed to update employee exit");
  }
};

export const deleteEmployeeExit = async (
  exitId: string,
  deletedByUserID: string
) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/exit/${exitId}`, {
      data: { deletedByUserID },
    });
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete employee exit");
  }
};

// =============================================
// Complete Exit Details
// =============================================

export const getCompleteExitDetails = async (exitId: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/${exitId}/complete`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch complete exit details");
  }
};

// =============================================
// Activities (Lead Clearance)
// =============================================

export const submitActivity = async (exitId: string, data: Activity) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/activity`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit activity");
  }
};

export const getActivitiesByExitID = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/activities`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch activities");
  }
};

export const deleteActivity = async (activityId: string) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/exit/activity/${activityId}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete activity");
  }
};

// =============================================
// Handing Over
// =============================================

export const submitHandingOver = async (exitId: string, data: HandingOver) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/handing-over`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit handing over");
  }
};

export const getHandingOver = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/handing-over`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch handing over details");
  }
};

// =============================================
// Email Forwarding
// =============================================

export const submitEmailForwarding = async (
  exitId: string,
  data: EmailForwarding
) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/email-forwarding`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit email forwarding");
  }
};

export const getEmailForwarding = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/email-forwarding`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch email forwarding details");
  }
};

// =============================================
// IT Activities
// =============================================

export const submitITActivity = async (exitId: string, data: ITActivity) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/it-activity`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit IT activity");
  }
};

export const updateITActivity = async (
  activityId: string,
  data: Partial<ITActivity> & { modifiedByUserID: string }
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/it-activity/${activityId}`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update IT activity");
  }
};

export const getITActivities = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/it-activities`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch IT activities");
  }
};

export const deleteITActivity = async (activityId: string) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/exit/it-activity/${activityId}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete IT activity");
  }
};

// =============================================
// Finance Activities
// =============================================

export const submitFinanceActivity = async (
  exitId: string,
  data: FinanceActivity
) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/finance-activity`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit finance activity");
  }
};

export const updateFinanceActivity = async (
  activityId: string,
  data: Partial<FinanceActivity> & { modifiedByUserID: string }
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/finance-activity/${activityId}`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update finance activity");
  }
};

export const getFinanceActivities = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/finance-activities`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch finance activities");
  }
};

export const deleteFinanceActivity = async (activityId: string) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/exit/finance-activity/${activityId}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete finance activity");
  }
};

// =============================================
// Admin Activities
// =============================================

export const submitAdminActivity = async (
  exitId: string,
  data: AdminActivity
) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/admin-activity`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to submit admin activity");
  }
};

export const updateAdminActivity = async (
  activityId: string,
  data: Partial<AdminActivity> & { modifiedByUserID: string }
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/admin-activity/${activityId}`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update admin activity");
  }
};

export const getAdminActivities = async (exitId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/${exitId}/admin-activities`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch admin activities");
  }
};

export const deleteAdminActivity = async (activityId: string) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/exit/admin-activity/${activityId}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete admin activity");
  }
};

// =============================================
// Department Approval
// =============================================

export const updateDepartmentApproval = async (
  exitId: string,
  department: "Head" | "HR" | "IT" | "Admin" | "Finance",
  data: DepartmentApproval
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/approval/${department}`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update department approval");
  }
};

// =============================================
// Reminder Status
// =============================================

export const updateReminderStatus = async (
  exitId: string,
  department: "Head" | "IT" | "Admin" | "Finance",
  reminderValue: string
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/reminder/${department}`,
      {
        reminderValue,
      }
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update reminder status");
  }
};

// =============================================
// Statistics & Filtering
// =============================================

export const getDashboardStats = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/stats/dashboard`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch dashboard statistics");
  }
};

export const getExitsByStatus = async (status: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/status/${status}`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch exits by status");
  }
};

export const getExitsByDepartmentStatus = async (
  department: "Head" | "HR" | "IT" | "Admin" | "Finance",
  status: string
) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/department/${department}/status/${status}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch exits by department status");
  }
};

export interface FileAttachment {
  id: string;
  filename: string;
  url: string;
  blobPath: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy?: string;
  category?: string;
  description?: string;
}

// Upload single file
export const uploadFile = async (
  exitId: string,
  file: File,
  uploadedByUserID: string
) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("uploadedByUserID", uploadedByUserID);

    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/upload`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Upload error:", error);
    throw new Error("Failed to upload file");
  }
};

// Get all files for an exit
export const getExitFiles = async (
  exitId: string
): Promise<FileAttachment[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/${exitId}/files`);
    return response.data.files || [];
  } catch (error) {
    console.error("Get files error:", error);
    throw new Error("Failed to fetch files");
  }
};

// Delete a file
export const deleteFile = async (exitId: string, blobPath: string) => {
  try {
    const encodedPath = encodeURIComponent(blobPath);
    const response = await axios.delete(
      `${API_BASE_URL}/exit/${exitId}/files/${encodedPath}`
    );
    return response.data;
  } catch (error) {
    console.error("Delete error:", error);
    throw new Error("Failed to delete file");
  }
};

// Download a file
export const downloadFile = async (blobPath: string) => {
  try {
    const encodedPath = encodeURIComponent(blobPath);
    const response = await axios.get(
      `${API_BASE_URL}/exit/files/${encodedPath}/download`,
      {
        responseType: "blob",
      }
    );
    return response.data;
  } catch (error) {
    console.error("Download error:", error);
    throw new Error("Failed to download file");
  }
};

// Services/Offboarding.ts

export const uploadMultipleFiles = async (
  exitId: string,
  files: File[],
  uploadedByUserID: string
): Promise<{
  success: boolean;
  files?: FileAttachment[];
  message?: string;
}> => {
  try {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("files", file);
    });

    formData.append("uploadedByUserID", uploadedByUserID);
    formData.append("category", "Exit Documents");

    const response = await axios.post(
      `${API_BASE_URL}/exit/${exitId}/upload-multiple`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      success: true,
      files: response.data.files,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error uploading files:", error);
    throw error;
  }
};

// Add to your Offboarding services file
export const updateActivity = async (
  activityId: string,
  data: {
    activity: string;
    status: string;
    modifiedByUserID: string;
  }
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/activity/${activityId}`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update activity");
  }
};

export const updateAdminDraft = async (
  exitId: string,
  data: AdminDraftUpdate
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/admin-draft`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update admin draft");
  }
};

export interface FinanceDraftUpdate {
  approverUserID: string;
  remarks?: string;
}

// Add this function to Services/Offboarding.ts after updateAdminDraft

export const updateFinanceDraft = async (
  exitId: string,
  data: FinanceDraftUpdate
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/finance-draft`,
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update finance draft");
  }
};

export const getEmployeeExitsByManager = async (managerUserId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/exit/manager/${managerUserId}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch employee exits by manager");
  }
};

export const getITDashboardExits = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/dashboard/it`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch IT dashboard exits");
  }
};

export const getAdminDashboardExits = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/dashboard/admin`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch Admin dashboard exits");
  }
};

export const getFinanceDashboardExits = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/dashboard/finance`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch Finance dashboard exits");
  }
};

export const getHRDashboardExits = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/exit/dashboard/hr`);
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch HR dashboard exits");
  }
};

export const toggleExitLock = async (exitId: string, data: LockExitRequest) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/lock`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("Error toggling exit lock:", error);
    throw new Error("Failed to update exit lock status");
  }
};

// Send Reminder to Department
export const sendDepartmentReminder = async (
  exitId: string,
  department: "Head" | "IT" | "Admin" | "Finance",
  reminderValue: string = new Date().toISOString()
) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/exit/${exitId}/reminder/${department}`,
      { reminderValue }
    );
    return response.data;
  } catch (error) {
    console.error(`Error sending reminder to ${department}:`, error);
    throw new Error(`Failed to send reminder to ${department}`);
  }
};

export const sendOffboardingReminder = async (
  exitId: string,
  exitData: any,
  department: "Head" | "IT" | "Admin" | "Finance",
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!exitId || !exitData || !department || !UserDetails || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: exitId, exitData, department, UserDetails, or accessToken",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/offboarding-reminder-notification`,
      {
        exitData: exitData,
        department: department,
        UserDetails: UserDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      recipientEmail: response.data.recipientEmail,
    };
  } catch (error) {
    console.error("Error sending offboarding reminder:", error);
    return {
      success: false,
      message: "Failed to send offboarding reminder notification",
      error: "Error",
    };
  }
};

export const createEmployeeExitNotification = async (
  ExitID: string,
  exitData: any,
  managerDetails: any,
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!exitData || !UserDetails || !accessToken) {
      console.warn("Missing parameters for exit notification:", {
        exitData,
        UserDetails,
      });
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/created-employee-exit-notification`,
      {
        exitData: exitData,
        managerDetails: managerDetails || null,
        UserDetails: UserDetails,
        accessToken: accessToken,
        ExitID: ExitID,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending exit creation notification:", error);
    return {
      success: false,
      message: "Failed to send exit creation notification",
      error: "Error",
    };
  }
};

export const sendLeadSubmitNotification = async (
  exitData: any,
  userDetails: any,
  accessToken: string
): Promise<NotificationResponse> => {
  try {
    if (!exitData || !accessToken) {
      console.warn("Missing parameters for lead submit notification");
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/lead-submit-notification`,
      {
        exitData: exitData,
        userDetails: userDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending lead submit notification:", error);
    return {
      success: false,
      message: "Failed to send lead submit notification",
      error: "Network or server error",
    };
  }
};

// 2. IT Head Submit Notification
export const sendITHeadSubmitNotification = async (
  exitData: any,
  userDetails: any,
  accessToken: string
): Promise<NotificationResponse> => {
  try {
    if (!exitData || !accessToken) {
      console.warn("Missing parameters for IT Head submit notification");
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/ithead-submit-notification`,
      {
        exitData: exitData,
        userDetails: userDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending IT Head submit notification:", error);
    return {
      success: false,
      message: "Failed to send IT Head submit notification",
      error: "Network or server error",
    };
  }
};

// 3. Admin Submit Notification
export const sendAdminSubmitNotification = async (
  exitData: any,
  userDetails: any,

  accessToken: string
): Promise<NotificationResponse> => {
  try {
    if (!exitData || !accessToken) {
      console.warn("Missing parameters for Admin submit notification");
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/admin-submit-notification`,
      {
        exitData: exitData,
        userDetails: userDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending Admin submit notification:", error);
    return {
      success: false,
      message: "Failed to send Admin submit notification",
      error: "Network or server error",
    };
  }
};

// 4. HR KT Validated Notification
export const sendHRKTValidatedNotification = async (
  exitData: any,
  userDetails: any,

  accessToken: string
): Promise<NotificationResponse> => {
  try {
    if (!exitData || !accessToken) {
      console.warn("Missing parameters for HR KT validated notification");
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/hr-kt-validated-notification`,
      {
        exitData: exitData,
        userDetails: userDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending HR KT validated notification:", error);
    return {
      success: false,
      message: "Failed to send HR KT validated notification",
      error: "Network or server error",
    };
  }
};

// 5. Finance Submit Notification (Process Completion)
export const sendFinanceSubmitNotification = async (
  exitData: any,
  userDetails: any,

  accessToken: string
): Promise<NotificationResponse> => {
  try {
    if (!exitData || !accessToken) {
      console.warn("Missing parameters for Finance submit notification");
      return {
        success: false,
        message: "Missing required parameters for notification",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/finance-submit-notification`,
      {
        exitData: exitData,
        userDetails: userDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
      emailsSent: response.data.emailsSent,
    };
  } catch (error) {
    console.error("Error sending Finance submit notification:", error);
    return {
      success: false,
      message: "Failed to send Finance submit notification",
      error: "Network or server error",
    };
  }
};
