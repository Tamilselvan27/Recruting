import axios from "axios";
import { ResumeMetadata } from "../Types/resume";

export class AzureAIService {
  private baseUrl = "http://localhost:5000/aiprocessor";

  // Extract resume data using Azure AI
  async extractResumeData(
    blobUrl: string,
    fileName: string
  ): Promise<ResumeMetadata> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/extract-resume`,
        {
          blobUrl: `${blobUrl}`,
          fileName,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      //sp=r&st=2025-06-11T09:28:10Z&se=2027-01-31T17:28:10Z&sv=2024-11-04&sr=c&sig=NVF2509U6etZCKHmtJoyZ1uOylkxYuqeruPHy63qDY8%3D
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to extract resume data"
        );
      } else {
        throw new Error("Failed to extract resume data");
      }
    }
  }

  // Validate and enhance extracted data
  async validateResumeData(extractedData: any): Promise<ResumeMetadata> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/validate-resume`,
        extractedData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to validate resume data"
        );
      } else {
        throw new Error("Failed to validate resume data");
      }
    }
  }
}
