import axios from "axios";

export async function fetchProfilePicture(userId: string) {
  try {
    const response = await axios.get(
      `http://localhost:5000/graphapi/profile-picture/${userId}`
    );

    // Create a local URL for the image blob
    if (response.data.success && response.data.data.dataUrl) {
      return response.data.data.dataUrl; // Returns data:image/jpeg;base64,... format
    } else {
      throw new Error("Invalid response format from profile picture API");
    }
  } catch (error) {
    console.error("Error fetching profile picture:", error);
    throw error;
  }
}

export const fetchDesignation = async () => {
  try {
    const response = await axios.get(
      "http://localhost:5000/graphapi/designations"
    );
    if (response.data.success) {
      return response.data.data || [];
    }
    return [];
  } catch (error) {
    console.error("Error fetching designations:", error);

    return [];
  }
};

export async function fetchDesignations() {
  try {
    return await axios
      .get(`http://localhost:5000/graphapi/office-locations/`)
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export async function fetchDepartments() {
  try {
    return await axios
      .get(`http://localhost:5000/graphapi/departments/`)
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export async function fetchUsers(query: string) {
  try {
    return await axios
      .get(`http://localhost:5000/graphapi/searchUsers`, {
        params: {
          query: query,
        },
      })
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export async function fetchUsersByID(query: string) {
  try {
    return await axios
      .get(`http://localhost:5000/graphapi/searchUsersByID`, {
        params: {
          query: query,
        },
      })
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export async function fetchUserPermissions(userId: string) {
  try {
    return await axios
      .get(`http://localhost:5000/User/users/${userId}/permissions`)
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export const fetchUserGroupsByUserID = async (userId: string) => {
  if (!userId || userId.trim() === "") {
    throw new Error("User ID is required");
  }

  try {
    console.log(`Fetching groups for user: ${userId}`);

    const sanitizedUserId = userId.trim();

    const response = await fetch(
      `http://localhost:5000/User/groups/user/${encodeURIComponent(
        sanitizedUserId
      )}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Error response from server:", errorData);
      return {
        success: true,
        data: [], // Return empty array instead of throwing an error
      };
    }

    const data = await response.json();

    if (!data.success) {
      console.warn("API returned unsuccessful response:", data.message);
      return {
        success: true,
        data: [], // Return empty array for unsuccessful responses
      };
    }

    console.log(
      `Successfully fetched ${
        data.data?.length || 0
      } groups for user ${sanitizedUserId}`
    );
    return data;
  } catch (error) {
    console.error(`Error fetching groups for user ${userId}:`, error);
    // Return empty array on error
    return {
      success: true,
      data: [],
    };
  }
};

export async function fetchRecruitCalendar(accessToken: string) {
  try {
    return await axios
      .get(`http://localhost:5000/graphapi/getRecruitCalendar`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      .then((response) => response.data);
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}
