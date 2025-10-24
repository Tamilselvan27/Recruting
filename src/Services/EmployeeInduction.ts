import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

export interface InductionFormData {
  employeeName: string;
  group: string;
  designation: string;
  location: string;
  mailId: string;
  doj: string;
  status: string;
}

export interface AssignedUser {
  id: string;
  name: string;
  email: string;
}

export interface InductionTask {
  id: string;
  taskDescription: string;
  isQuantity: boolean;
  quantity: number;
  isRequired: boolean;
  completed: boolean;
  remarks: string;
  assignedTo: string;
  emailID: string;
  remainderDate: Date | null;
  remainderCount: number;
  assignedUsers?: AssignedUser[];
  completedByName?: string;
  completedByEmailID?: string;
  completedByUserID?: string;
  completedAt?: Date | null;
}

export interface InductionTaskDetail extends InductionTask {
  taskDetailId?: string;
  completedAt?: Date | null;
  InductionTaskID?: string;
  TaskDescription?: string;
  Quantity?: number;
  IsRequired?: boolean;
  IsCompleted?: boolean;
  CompletedByName?: string;
  CompletedByEmail?: string;
  CompletedAt?: string;
  Remarks?: string;
  ReminderDate?: string;
  ReminderCount?: number;
}

export interface InductionListItem {
  id: string;
  inductionCode: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  designation: string;
  location: string;
  dateOfJoining: string;
  status: string;
  createdByName: string;
  createdAt: string;
}

export interface InductionDetail {
  induction: {
    ID: string;
    InductionCode: string;
    EmployeeName: string;
    EmployeeEmail: string;
    Department: string;
    Designation: string;
    Location: string;
    DateOfJoining: string;
    Status: string;
    CreatedByUserID?: string;
    CreatedByName?: string;
    CreatedByEmail?: string;
    CreatedAt: string;
    ModifiedAt?: string;
    ModifiedByUserID?: string;
  };
  tasks: Array<{
    ID: string;
    InductionID: string;
    InductionTaskID: string;
    TaskDescription: string;
    Quantity: number;
    IsRequired: boolean;
    IsCompleted: boolean;
    CompletedByUserID?: string;
    CompletedByName?: string;
    CompletedByEmail?: string;
    CompletedAt?: string;
    Remarks?: string;
    ReminderDate?: string;
    ReminderCount: number;
    TaskCode?: string;
    Days?: number;
    AssignedUsers?: string;
    AssignedTo?: string;
    EmailID?: string;
    assignedUsers?: AssignedUser[];
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class InductionAPI {
  private getAuthHeaders(accessToken: string) {
    return {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    };
  }

  // Get active induction tasks for form
  async getInductionTasks(accessToken: string): Promise<InductionTask[]> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/Induction/induction-tasks`,
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching induction tasks:", error);
      throw error;
    }
  }

  async validateInductionDetails(
    email: string,
    accessToken: string
  ): Promise<any[]> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/Induction/validate-induction-details`,
        { email },
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error validating induction details:", error);
      throw error;
    }
  }

  // Submit new induction
  async submitInduction(
    formData: InductionFormData,
    filteredTasks: InductionTask[],
    createdByUserId: string,
    accessToken: string
  ): Promise<ApiResponse<{ inductionId: string; inductionCode: string }>> {
    try {
      // Transform tasks to ensure assignedUsers is properly formatted
      const transformedTasks = filteredTasks.map((task) => ({
        ...task,
        assignedUsers:
          task.assignedUsers ||
          task.assignedTo
            .split(";")
            .filter((name) => name.trim())
            .map((name, index) => {
              const emails = task.emailID.split(";");
              return {
                id: `${task.id}-user-${index}`,
                name: name.trim(),
                email: emails[index]?.trim() || "",
              };
            }),
      }));

      const submitData = {
        formData,
        filteredtask: transformedTasks,
        createdByUserId,
      };

      const response = await axios.post(
        `${API_BASE_URL}/Induction/submit-induction`,
        submitData,
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error submitting induction:", error);
      throw error;
    }
  }

  // Get inductions list with pagination and filtering
  async getInductions(
    params: {
      status?: string;
      searchTerm?: string;
      pageNumber?: number;
      pageSize?: number;
      sortBy?: string;
      sortDirection?: string;
    },
    accessToken: string
  ): Promise<{
    inductions: InductionListItem[];
    pagination: {
      totalCount: number;
      pageNumber: number;
      pageSize: number;
      totalPages: number;
    };
  }> {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });

      const response = await axios.get(
        `${API_BASE_URL}/Induction/inductions?${queryParams.toString()}`,
        this.getAuthHeaders(accessToken)
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching inductions:", error);
      throw error;
    }
  }

  // Get single induction details by ID
  async getInductionById(
    inductionId: string,
    accessToken: string
  ): Promise<ApiResponse<InductionDetail>> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/Induction/induction/${inductionId}`,
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching induction by ID:", error);
      throw error;
    }
  }

  // Get single induction details (alias for backward compatibility)
  async getInductionDetails(
    inductionId: string,
    accessToken: string
  ): Promise<InductionDetail> {
    try {
      const response = await this.getInductionById(inductionId, accessToken);
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error("Failed to fetch induction details");
    } catch (error) {
      console.error("Error fetching induction details:", error);
      throw error;
    }
  }

  // Update induction task status
  async updateTaskStatus(
    taskId: string,
    statusData: {
      isCompleted: boolean;
      completedByUserID?: string;
      completedByName?: string;
      completedByEmail?: string;
      remarks?: string;
    },
    accessToken: string
  ): Promise<ApiResponse<any>> {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/Induction/induction-task/${taskId}/status`,
        statusData,
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error updating task status:", error);
      throw error;
    }
  }

  // Update induction
  async updateInduction(
    inductionId: string,
    updateData: {
      employeeName: string;
      department: string;
      designation: string;
      location: string;
      dateOfJoining: string;
      status: string;
      modifiedByUserId: string;
    },
    accessToken: string
  ): Promise<ApiResponse<any>> {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/Induction/induction/${inductionId}`,
        updateData,
        this.getAuthHeaders(accessToken)
      );
      return response.data;
    } catch (error) {
      console.error("Error updating induction:", error);
      throw error;
    }
  }

  // Delete induction
  async deleteInduction(
    inductionId: string,
    deletedByUserId: string,
    accessToken: string
  ): Promise<ApiResponse<any>> {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/Induction/induction/${inductionId}`,
        {
          ...this.getAuthHeaders(accessToken),
          data: { deletedByUserId },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting induction:", error);
      throw error;
    }
  }

  // Helper method to transform task data from API to frontend format
  transformTaskData(apiTask: any): InductionTaskDetail {
    let assignedUsers: AssignedUser[] = [];

    // Parse assigned users if it's a string
    if (apiTask.AssignedUsers && typeof apiTask.AssignedUsers === "string") {
      try {
        assignedUsers = JSON.parse(apiTask.AssignedUsers);
      } catch (e) {
        console.error("Error parsing assigned users:", e);
      }
    } else if (apiTask.assignedUsers) {
      assignedUsers = apiTask.assignedUsers;
    }

    return {
      id: apiTask.InductionTaskID || apiTask.id,
      taskDetailId: apiTask.ID,
      taskDescription: apiTask.TaskDescription || apiTask.taskDescription,
      isQuantity: (apiTask.Quantity || apiTask.quantity) > 0,
      quantity: apiTask.Quantity || apiTask.quantity || 0,
      isRequired:
        apiTask.IsRequired !== undefined
          ? apiTask.IsRequired
          : apiTask.isRequired,
      completed:
        apiTask.IsCompleted !== undefined
          ? apiTask.IsCompleted
          : apiTask.completed,
      remarks: apiTask.Remarks || apiTask.remarks || "",
      assignedTo: apiTask.AssignedTo || apiTask.assignedTo || "",
      emailID: apiTask.EmailID || apiTask.emailID || "",
      assignedUsers,
      remainderDate: apiTask.ReminderDate
        ? new Date(apiTask.ReminderDate)
        : null,
      remainderCount: apiTask.ReminderCount || apiTask.remainderCount || 0,
      completedByName: apiTask.CompletedByName || apiTask.completedByName || "",
      completedByEmailID:
        apiTask.CompletedByEmail || apiTask.completedByEmailID || "",
      completedAt: apiTask.CompletedAt || apiTask.completedAt,
      completedByUserID:
        apiTask.completedByUserID || apiTask.CompletedByUserID || "",
    };
  }
}

export const createInductionNotification = async (
  formData: any,
  UserDetails: any,
  accessToken: string
) => {
  try {
    if (!formData || !UserDetails || !accessToken) {
      return {
        success: false,
        message:
          "Missing required parameters: formData, UserDetails, or accessToken",
      };
    }

    const response = await axios.post(
      `${API_BASE_URL}/Induction/created-notification`,
      {
        formData: formData,
        UserDetails: UserDetails,
        accessToken: accessToken,
      }
    );

    return {
      success: response.data.success,
      message: response.data.message,
    };
  } catch (error) {
    console.error("Error sending induction notification:", error);
    return {
      success: false,
      message: "Failed to send induction notification",
      error: "error",
    };
  }
};

// Create and export a singleton instance
const inductionAPI = new InductionAPI();
export default inductionAPI;
