import React, { useState, useEffect } from "react";
import {
  Tab,
  TabList,
  TabValue,
  SelectTabEvent,
  SelectTabData,
  Divider,
  makeStyles,
  tokens,
  Spinner,
} from "@fluentui/react-components";
import {
  Document20Regular,
  ChartMultiple20Regular,
  TextBulletListCheckmarkRegular,
  TextBulletListCheckmark20Regular,
} from "@fluentui/react-icons";
import { PreviewApplicant } from "../Components/PreviewApplicant";

import { getApplicantById } from "../../Services/Resume";
import ApplicantLifecycleStepper from "../Components/ApplicantLifecycleStepper";

interface Applicant {
  ID: string;
  ApplicantCode: string;
  jobPostingId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string | null;
  education: string;
  experienced: boolean;
  experienceDetails: string;
  fileName: string;
  fileSize: string;
  uploadDate: string;
  blobUrl: string;
  blobPath: string;
  Status: string;
  CreatedAt: string;
  ModifiedAt: string | null;
  skills: Array<{ value: string }>;
}

interface ApplicantDrawerProps {
  jobId: string;
  applicant: Applicant;
  onUpdate?: (updatedApplicant: Applicant) => void;
  onClose?: () => void;
}

const useStyles = makeStyles({
  tabContent: {
    flex: 1,
    overflow: "auto",
    padding: tokens.spacingVerticalM,
  },
});

export const ApplicantDrawer: React.FC<ApplicantDrawerProps> = ({
  jobId,
  applicant,
  onUpdate,
  onClose,
}) => {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = useState<TabValue>("resume");
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Local state to keep applicant data
  const [applicantData, setApplicantData] = useState<Applicant>(applicant);

  // Handle tab switch
  const handleTabSelect = (event: SelectTabEvent, data: SelectTabData) => {
    setSelectedTab(data.value);
  };

  // ✅ Fetch applicant from server and update state
  const fetchApplicant = async () => {
    try {
      setIsLoading(true);
      const latest: any = await getApplicantById(applicant.ID);
      if (latest?.data) {
        setApplicantData(latest.data);
      }
    } catch (error) {
      console.error("Error fetching applicant:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Handle updates and refresh applicant info
  const handleApplicantUpdate = async (updatedData: any) => {
    try {
      // ✅ First update parent component
      onUpdate?.(updatedData);

      // ✅ Then refresh from server to get the latest data
      await fetchApplicant();
    } catch (err) {
      console.error("Error updating applicant:", err);
    }
  };

  // ✅ Update local state when applicant prop changes
  useEffect(() => {
    setApplicantData(applicant);
  }, [applicant]);

  // ✅ Initial fetch only if needed
  useEffect(() => {
    // Only fetch if we suspect the data might be stale
    if (applicant.ID) {
      fetchApplicant();
    }
  }, [applicant.ID]);

  return (
    <div>
      {/* Tab Navigation */}
      <div>
        <TabList selectedValue={selectedTab} onTabSelect={handleTabSelect}>
          <Tab value="resume" data-selected={selectedTab === "resume"}>
            <Document20Regular />
            Resume Details
          </Tab>
          <Tab value="status" data-selected={selectedTab === "status"}>
            <TextBulletListCheckmark20Regular />
            Lifecycle Progress
          </Tab>
          {/* <Tab value="analytics" data-selected={selectedTab === "analytics"}>
            <ChartMultiple20Regular />
            Analytics
          </Tab> */}
        </TabList>
      </div>

      <Divider />

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {isLoading ? (
          <div style={{ padding: "20px", textAlign: "center" }}>
            <Spinner label="Loading applicant data..." />
          </div>
        ) : (
          <>
            {selectedTab === "resume" && (
              <PreviewApplicant
                jobId={jobId}
                applicant={applicantData}
                onUpdate={handleApplicantUpdate}
                onClose={onClose}
              />
            )}
            {selectedTab === "status" && (
              <ApplicantLifecycleStepper applicantId={applicantData.ID} />
            )}

            {/* {selectedTab === "analytics" && <ApplicantAnalytics />} */}
          </>
        )}
      </div>
    </div>
  );
};
