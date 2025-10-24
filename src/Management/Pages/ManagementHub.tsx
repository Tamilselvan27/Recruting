import { useState } from "react";
import {
  FluentProvider,
  teamsLightTheme,
  Card,
  Badge,
  SearchBox,
  Body1,
  Caption1,
} from "@fluentui/react-components";
import {
  Settings24Regular,
  People24Regular,
  AccessibilityCheckmark24Regular,
  Flash24Regular,
  PersonKey24Regular,
  Key24Regular,
  Document24Regular,
  Building24Regular,
  GlobeLocation24Regular,
  Laptop24Regular,
  BoxMultiple24Regular,
  CurrencyDollarRupee24Filled,
  CurrencyDollarRupee24Regular,
  DocumentBulletList24Regular,
} from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Auth/AuthProvider";

const ManagementHub = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const settingsCategories = [
    {
      id: "JobPosting",
      label: "Job Posting",
      icon: People24Regular,
      badge: "12",
      description:
        "Duties and Responsibilities expected from individuals in an organization",
    },
    {
      id: "HiringTemplate",
      label: "Hiring Template",
      icon: Settings24Regular,
      badge: null,
      description: "Design and Manage hiring stages",
    },
    {
      id: "PermissionMatrix",
      label: "Permission Matrix",
      icon: AccessibilityCheckmark24Regular,
      badge: "12",
      description:
        "Duties and Responsibilities expected from individuals in an organization",
    },
    {
      id: "UserRoleManagement",
      label: "UserRole Management",
      icon: PersonKey24Regular,
      badge: null,
      description: "Design and Manage hiring stages",
    },
    {
      id: "Location",
      label: "Location",
      icon: GlobeLocation24Regular,
      badge: "New",
      description: "Location Management",
    },
    {
      id: "Department",
      label: "Department",
      icon: Building24Regular,
      badge: null,
      description: "Department Management",
    },
    {
      id: "InductionTasks",
      label: "Induction Tasks",
      icon: Flash24Regular,
      badge: "3",
      description: "Onboarding tasks management",
    },
    {
      id: "DocumentManagement",
      label: "Document Management",
      icon: DocumentBulletList24Regular,
      badge: null,
      description: "Manage documents for your organization",
    },
    {
      id: "ITActivitiesManagement",
      label: "IT-Head Activity Management",
      icon: BoxMultiple24Regular,
      badge: null,
      description: "Manage IT head activities for your organization",
    },
    {
      id: "AdminActivityManagement",
      label: "Admin Activity Management",
      icon: Laptop24Regular,
      badge: null,
      description: "Manage administrative activities for your organization",
    },
    {
      id: "FinanceActivityManagement",
      label: "Finance Activity Management",
      icon: CurrencyDollarRupee24Regular,
      badge: null,
      description: "Manage finance activities for your organization",
    },
  ];

  // Filter categories based on permissions
  const filterCategoriesByPermissions = (categories: any) => {
    return categories.filter((category: any) => {
      const adminControls = currentUser?.permissions?.adminControls;
      if (!adminControls) return false;

      switch (category.id) {
        case "JobPosting":
          return adminControls.jobPosting !== "none";
        case "HiringTemplate":
          return adminControls.hiringTemplate !== "none";
        case "Location":
          return adminControls.location !== "none";
        case "Department":
          return adminControls.department !== "none";
        case "PermissionMatrix":
          return adminControls.permissionMatrix !== "none";
        case "UserRoleManagement":
          return adminControls.userRole !== "none";
        case "InductionTasks":
          return adminControls.inductionTasks !== "none";
        case "DocumentManagement":
          return adminControls.documentManagement !== "none";
        case "ITActivitiesManagement":
          return adminControls.itActivityManagement !== "none";
        case "AdminActivityManagement":
          return adminControls.adminActivityManagement !== "none";
        case "FinanceActivityManagement":
          return adminControls.financeActivityManagement !== "none";
        default:
          return false;
      }
    });
  };

  // First filter by permissions, then by search
  const permissionFilteredCategories = filterCategoriesByPermissions(
    settingsCategories
  );

  const filteredCategories = permissionFilteredCategories.filter(
    (category: any) =>
      category.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTab = (tabId: string | number) => {
    // Navigate to the settings page with the selected tab
    navigate(`/ManagementHub/${tabId}`);
  };

  return (
    <FluentProvider theme={teamsLightTheme}>
      <div className="flex flex-col md:flex-row justify-between items-baseline mb-2.5">
        <Body1 className="text-gray-600 mb-2">
          Manage your organization's configuration and preferences &nbsp;
          <Badge appearance="outline" color="informative">
            {filteredCategories.length} sections
          </Badge>
        </Body1>

        <div className="flex items-center justify-between">
          <div>
            <SearchBox
              className="sm:min-w-xs sm:max-w-md"
              placeholder="Search settings..."
              value={searchQuery}
              onChange={(_, data) => setSearchQuery(data.value)}
            />
          </div>
        </div>
      </div>

      {filteredCategories.length === 0 && (
        <FluentProvider
          theme={teamsLightTheme}
          className="flex justify-center items-center h-full"
        >
          <div className="min-h-screen p-1">
            <Body1>
              {searchQuery
                ? `No settings found for "${searchQuery}"`
                : "No settings available based on your permissions"}
            </Body1>
          </div>
        </FluentProvider>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredCategories.map((category: any) => {
          const Icon = category.icon;

          return (
            <Card
              key={category.id}
              onClick={() => handleTab(category.id)}
              className="text-left rounded-lg border-none bg-transparent cursor-pointer w-full h-full transition-all duration-200 hover:-translate-y-1 p-4 hover:shadow-lg"
            >
              <div className="flex items-center justify-between w-full h-full">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md flex items-center justify-center bg-gray-200 text-black">
                    <Icon />
                  </div>
                  <div className="flex flex-col gap-0.5 max-w-[200px]">
                    <Body1 className="font-semibold">
                      <p className="truncate">{category.label}</p>
                    </Body1>
                    <Caption1 className="text-[var(--colorNeutralForeground3)]">
                      <p className="truncate">{category.description}</p>
                    </Caption1>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </FluentProvider>
  );
};

export default ManagementHub;
