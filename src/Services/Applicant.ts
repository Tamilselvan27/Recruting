export const fetchApplicantDetailByID = async (id: string) => {
  try {
    const response = await fetch(
      `http://localhost:5000/applicant/getApplicant/${id}`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch applicant ${id}`);
    }
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.message || `Failed to fetch applicant ${id}`);
    }
    return result.data;
  } catch (error) {
    console.error("Error fetching applicant details:", error);
    throw error;
  }
};
