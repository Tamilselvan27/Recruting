import {
  Button,
  Text,
  FluentProvider,
  teamsLightTheme,
  Avatar,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Persona,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
  Tooltip,
} from "@fluentui/react-components";
import {
  Home24Regular,
  Home24Filled,
  DocumentText24Regular,
  DocumentText24Filled,
  CalendarLtr24Regular,
  CalendarLtr24Filled,
  Settings24Regular,
  Settings24Filled,
  PanelLeftRegular,
  PanelRightRegular,
  SignOutRegular,
  ChevronRight16Regular,
  DocumentAdd24Regular,
  DocumentAdd24Filled,
  Edit24Regular,
  Edit24Filled,
  Options20Regular,
  Options20Filled,
  Agents24Regular,
  Agents24Filled,
  BookTemplateRegular,
  BookTemplateFilled,
  GlobeLocationRegular,
  GlobeLocationFilled,
  BuildingCheckmarkFilled,
  BuildingDesktopRegular,
  AccessibilityCheckmarkFilled,
  AccessibilityCheckmarkRegular,
  TaskListLtrRegular,
  AlertFilled,
  AlertRegular,
  BoxMultipleFilled,
  BoxMultipleRegular,
  CurrencyDollarRupeeFilled,
  CurrencyDollarRupeeRegular,
  LaptopFilled,
  LaptopRegular,
  DocumentBulletListFilled,
  DocumentBulletListRegular,
  ApprovalsApp24Filled,
  ApprovalsApp24Regular,
  PersonKeyFilled,
  PersonKeyRegular,
  PeopleCommunityColor,
  PeopleCommunity48Color,
  PeopleCommunity32Color,
  TableSimpleInclude24Filled,
  TableSimpleInclude24Regular,
  ArrowExit24Regular,
  ArrowExit24Filled,
} from "@fluentui/react-icons";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Privacy from "../Privacy";
import TermsOfUse from "../TermsOfUse";
import Dashboard from "./Dashboard";
import { useAuth } from "../Auth/AuthProvider";

import NewJDForm from "../Recruit/Pages/newJDForm";
import RecruitDashboard from "../Recruit/Pages/RecruitDashboard";
import React, { useEffect, useState } from "react";
import ManagementHub from "../Management/Pages/ManagementHub";
import JobPosting from "../Management/Pages/JobPosting";
import EditJDForm from "../Recruit/Pages/EditJDForm";
import JDPreviewPage from "../Recruit/Pages/PreviewJDForm";
import JDOverview from "../Recruit/Pages/JDOverview";
import HiringDashboard from "../Recruit/Pages/HiringDashboard";
import UserCalendar from "../Recruit/Pages/UserCalendar";
import InterviewStageManager from "../Management/Pages/InterviewStageManager";
import Location from "../Management/Pages/Location";
import Department from "../Management/Pages/Department";
import PermissionMatrix from "../Management/Pages/PermissionMatrix";
import InductionTasks from "../Management/Pages/InductionTasks";

import EmployeeBGVForm from "../BackgroundVerification/Pages/EmployeeBGVForm";
import DocumentManagement from "../Management/Pages/DocumentManagement";
import ITActivitiesManagement from "../Management/Pages/ITActivitiesManagement";
import AdminActivityManagement from "../Management/Pages/AdminActivityManagement";
import FinanceActivityManagement from "../Management/Pages/FinanceActivityManagement";
import EmployeeDashboard from "../BackgroundVerification/Pages/EmployeeDashboard";
import EmployeeInductionForm from "../EmployeeInduction/EmployeeInductionForm";
import UserRoleManagement from "../Management/Pages/UserRoleManagement";
import EmployeeInductionDashboard from "../EmployeeInduction/EmployeeInductionDashboard";
import ExistingInductionForm from "../EmployeeInduction/ExistingInductionForm";
import OffboardingForm from "../Offboarding/Pages/OffboardingForm";
import EmployeeOffboardingDashboard from "../Offboarding/Pages/EmployeeOffboardingDashboard";
import ExistingOffboardingClearance from "../Offboarding/Pages/ExistingOffboardingClearance";
import LeadClearance from "../Offboarding/Pages/LeadClearance";
import LeadClearanceDashboard from "../Offboarding/Pages/LeadClearanceDashboard";
import AdminClearanceDashboard from "../Offboarding/Pages/AdminClearanceDashboard";
import FinanceClearanceDashboard from "../Offboarding/Pages/FinanceClearanceDashboard";
import ITClearanceDashboard from "../Offboarding/Pages/ITClearanceDashboard";
import ClearanceFromAdmin from "../Offboarding/Pages/AdminClearance";
import ClearanceFromFinance from "../Offboarding/Pages/FinanceClearance";
import ClearanceFromITHead from "../Offboarding/Pages/ITHeadClearance";

// Define navigation items with activeIcons for children
// Define navigation items with activeIcons for children
const navItems = [
  {
    name: "Home",
    icon: Home24Regular,
    activeIcon: Home24Filled,
    path: "/Home",
    title: "Dashboard",
  },
  {
    name: "Recruit",
    icon: DocumentText24Regular,
    activeIcon: DocumentText24Filled,
    path: "/recruit/Dashboard",
    title: "Recruit",
    children: [
      {
        name: "New JD Form",
        path: "/recruit/newJDForm",
        title: "New Job Description",
        icon: DocumentAdd24Regular,
        activeIcon: DocumentAdd24Filled,
      },
      {
        name: "Hiring Dashboard",
        icon: Agents24Regular,
        activeIcon: Agents24Filled,
        path: "/recruit/HiringDashboard",
        title: "Hiring Dashboard",
      },
    ],
  },
  {
    name: "BGV",
    icon: ApprovalsApp24Regular,
    activeIcon: ApprovalsApp24Filled,
    path: "/BGV",
    title: "BGV Dashboard",
    children: [
      {
        name: "New BGV Form",
        path: "/BGV/BGVForm",
        title: "New Background Verification",
        icon: DocumentAdd24Regular,
        activeIcon: DocumentAdd24Filled,
      },
    ],
  },
  {
    name: "Induction",
    icon: TableSimpleInclude24Regular,
    activeIcon: TableSimpleInclude24Filled,
    path: "/Induction",
    title: "Induction Dashboard",
    children: [
      {
        name: "New Induction Form",
        path: "/Induction/NewInductionForm",
        title: "New Induction Form",
        icon: DocumentAdd24Regular,
        activeIcon: DocumentAdd24Filled,
      },
    ],
  },
  {
    name: "Offboarding",
    icon: ArrowExit24Regular,
    activeIcon: ArrowExit24Filled,
    path: "/offboard",
    title: "Offboarding Dashboard",
    children: [
      {
        name: "New Offboarding Form",
        path: "/offboard/offboardForm",
        title: "New Offboarding Form",
        icon: DocumentAdd24Regular,
        activeIcon: DocumentAdd24Filled,
      },
      {
        name: "Lead Clearance",
        path: "/offboard/LeadClearance",
        title: "Lead Clearance Dashboard",
        icon: PersonKeyRegular,
        activeIcon: PersonKeyFilled,
      },
      {
        name: "IT Clearance",
        path: "/offboard/ITClearance",
        title: "IT Clearance Dashboard",
        icon: LaptopRegular,
        activeIcon: LaptopFilled,
      },
      {
        name: "Admin Clearance",
        path: "/offboard/AdminClearance",
        title: "Admin Clearance Dashboard",
        icon: BuildingDesktopRegular,
        activeIcon: BuildingCheckmarkFilled,
      },
      {
        name: "Finance Clearance",
        path: "/offboard/FinanceClearance",
        title: "Finance Clearance Dashboard",
        icon: CurrencyDollarRupeeRegular,
        activeIcon: CurrencyDollarRupeeFilled,
      },
    ],
  },
  {
    name: "Management Hub",
    icon: Settings24Regular,
    activeIcon: Settings24Filled,
    path: "/ManagementHub",
    title: "Management Hub",
    children: [
      {
        name: "Job Postings",
        path: "/ManagementHub/JobPosting",
        title: "Job Postings",
        icon: Options20Regular,
        activeIcon: Options20Filled,
      },
      {
        name: "Hiring Template",
        path: "/ManagementHub/HiringTemplate",
        title: "Hiring Template",
        icon: BookTemplateRegular,
        activeIcon: BookTemplateFilled,
      },
      {
        name: "Location",
        path: "/ManagementHub/Location",
        title: "Location",
        icon: GlobeLocationRegular,
        activeIcon: GlobeLocationFilled,
      },
      {
        name: "Department",
        path: "/ManagementHub/Department",
        title: "Department",
        icon: BuildingDesktopRegular,
        activeIcon: BuildingCheckmarkFilled,
      },
      {
        name: "Permission Matrix",
        path: "/ManagementHub/PermissionMatrix",
        title: "Permission Matrix",
        icon: AccessibilityCheckmarkRegular,
        activeIcon: AccessibilityCheckmarkFilled,
      },
      {
        name: "User Role Management",
        path: "/ManagementHub/UserRoleManagement",
        title: "UserRole Management",
        icon: PersonKeyRegular,
        activeIcon: PersonKeyFilled,
      },
      {
        name: "Induction Tasks",
        path: "/ManagementHub/InductionTasks",
        title: "InductionTasks",
        icon: TaskListLtrRegular,
        activeIcon: TaskListLtrRegular,
      },
      {
        name: "Document Management",
        path: "/ManagementHub/DocumentManagement",
        title: "DocumentManagement",
        icon: DocumentBulletListRegular,
        activeIcon: DocumentBulletListFilled,
      },
      {
        name: "IT Activity Management",
        path: "/ManagementHub/ITActivitiesManagement",
        title: "ITActivitiesManagement",
        icon: BoxMultipleRegular,
        activeIcon: BoxMultipleFilled,
      },
      {
        name: "Admin Activity Management",
        path: "/ManagementHub/AdminActivityManagement",
        title: "AdminActivityManagement",
        icon: LaptopRegular,
        activeIcon: LaptopFilled,
      },
      {
        name: "Finance Activity Management",
        path: "/ManagementHub/FinanceActivityManagement",
        title: "FinanceActivityManagement",
        icon: CurrencyDollarRupeeRegular,
        activeIcon: CurrencyDollarRupeeFilled,
      },
    ],
  },
];

// Navigation sidebar component - separated from router logic
const SidebarContent = () => {
  const {
    currentUser,
    login,
    logout,
    isInitialized,
    isLoading,
    isTeamsContext,
  } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Filter navigation items based on permissions
  // Filter navigation items based on permissions
  const filterNavItemsByPermissions = (items: any) => {
    return items
      .filter((item: any) => {
        // Always show Home
        if (item.name === "Home") return true;

        // Check Recruit permissions
        if (item.name === "Recruit") {
          return (
            currentUser?.permissions?.dashboards?.recruitDashboard !== "none" ||
            currentUser?.permissions?.dashboards?.hiringDashboard !== "none"
          );
        }

        // Check BGV permissions
        if (item.name === "BGV") {
          return (
            currentUser?.permissions?.dashboards
              ?.backgroundVerificationDashboard !== "none"
          );
        }

        if (item.name === "Induction") {
          return (
            currentUser?.permissions?.dashboards?.inductionDashboard !== "none"
          );
        }

        // Check Management Hub permissions
        if (item.name === "Management Hub") {
          const hasAdminAccess =
            currentUser?.permissions?.adminControls &&
            Object.values(currentUser.permissions.adminControls).some(
              (permission) => permission !== "none"
            );
          return hasAdminAccess;
        }

        // Show other items by default
        return true;
      })
      .map((item: any) => {
        // Filter children based on permissions for Recruit
        if (item.name === "Recruit" && item.children) {
          const recruitingPermissions = currentUser?.permissions?.recruiting;
          const filteredChildren = item.children.filter((child: any) => {
            switch (child.name) {
              case "New JD Form":
                return recruitingPermissions?.canManageJD === true;
              case "Hiring Dashboard":
                return (
                  currentUser?.permissions?.dashboards?.hiringDashboard !==
                  "none"
                );
              default:
                return true;
            }
          });
          return { ...item, children: filteredChildren };
        }

        // Filter children based on permissions for BGV
        if (item.name === "BGV" && item.children) {
          const bgvPermissions =
            currentUser?.permissions?.backgroundVerifications;
          const filteredChildren = item.children.filter((child: any) => {
            switch (child.name) {
              case "New BGV Form":
                return bgvPermissions?.canCreateRequest === true;
              default:
                return true;
            }
          });
          return { ...item, children: filteredChildren };
        }

        if (item.name === "Induction" && item.children) {
          const inductionPermissions = currentUser?.permissions?.induction;
          const filteredChildren = item.children.filter((child: any) => {
            switch (child.name) {
              case "New Induction Form":
                return inductionPermissions?.canManageInduction === true;

              default:
                return true;
            }
          });
          return { ...item, children: filteredChildren };
        }

        // Add this in the filterNavItemsByPermissions function
        if (item.name === "Offboarding" && item.children) {
          const offboardingPermissions = currentUser?.permissions?.offboarding;
          const filteredChildren = item.children.filter((child: any) => {
            switch (child.name) {
              case "New Offboarding Form":
                return offboardingPermissions?.canManageOffboarding === true;
              case "Lead Clearance":
                return offboardingPermissions?.canManageLead === true;
              case "IT Clearance":
                return offboardingPermissions?.canManageIT === true;
              case "Admin Clearance":
                return offboardingPermissions?.canManageAdmin === true;
              case "Finance Clearance":
                return offboardingPermissions?.canManageFinance === true;
              default:
                return true;
            }
          });
          return { ...item, children: filteredChildren };
        }

        // Filter children based on permissions for Management Hub
        if (item.name === "Management Hub" && item.children) {
          const adminControls = currentUser?.permissions?.adminControls;
          const filteredChildren = item.children.filter((child: any) => {
            switch (child.name) {
              case "Job Postings":
                return adminControls?.jobPosting !== "none";
              case "Hiring Template":
                return adminControls?.hiringTemplate !== "none";
              case "Location":
                return adminControls?.location !== "none";
              case "Department":
                return adminControls?.department !== "none";
              case "Permission Matrix":
                return adminControls?.permissionMatrix !== "none";
              case "User Role Management":
                return adminControls?.userRole !== "none";
              case "Induction Tasks":
                return adminControls?.inductionTasks !== "none";
              case "Document Management":
                return adminControls?.documentManagement !== "none";
              case "IT Activity Management":
                return adminControls?.itActivityManagement !== "none";
              case "Admin Activity Management":
                return adminControls?.adminActivityManagement !== "none";
              case "Finance Activity Management":
                return adminControls?.financeActivityManagement !== "none";
              default:
                return true;
            }
          });
          return { ...item, children: filteredChildren };
        }
        return item;
      });
  };

  const filteredNavItems = filterNavItemsByPermissions(navItems);

  // Determine active items based on current path (parent and child)
  const getActiveItems = () => {
    const path = location.pathname;

    // First check for direct match
    let activeParent = filteredNavItems.find((item: any) => item.path === path);
    let activeChild = null;

    // If no direct match, check for child routes
    if (!activeParent) {
      for (const item of filteredNavItems) {
        if (item.children) {
          const matchingChild = item.children.find(
            (child: any) => child.path === path
          );
          if (matchingChild) {
            activeParent = item;
            activeChild = matchingChild;
            break;
          }
        }
      }
    }

    // Special handling for editJD route (not in sidebar but needs breadcrumb)
    if (!activeParent && path.startsWith("/recruit/editJD/")) {
      activeParent = filteredNavItems.find(
        (item: any) => item.name === "Recruit"
      );
      activeChild = {
        name: "Edit Job Description",
        path: path,
        title: "Edit Job Description",
        icon: Edit24Regular,
        activeIcon: Edit24Filled,
      };
    }

    // Special handling for preview and overview routes
    if (
      !activeParent &&
      (path.startsWith("/recruit/previewJD/") ||
        path.startsWith("/recruit/jdoverview/"))
    ) {
      activeParent = filteredNavItems.find(
        (item: any) => item.name === "Recruit"
      );
      activeChild = {
        name: path.startsWith("/recruit/previewJD/")
          ? "Preview Job Description"
          : "Job Overview",
        path: path,
        title: path.startsWith("/recruit/previewJD/")
          ? "Preview Job Description"
          : "Job Overview",
        icon: DocumentText24Regular,
        activeIcon: DocumentText24Filled,
      };
    }

    // If still no match, check if path starts with any nav item path
    if (!activeParent) {
      activeParent = filteredNavItems.find((item: any) =>
        path.startsWith(item.path + "/")
      );

      // If parent found, see if there's a matching child
      if (activeParent?.children) {
        activeChild = activeParent.children.find(
          (child: any) =>
            path.startsWith(child.path + "/") || child.path === path
        );
      }
    }

    return {
      parent: activeParent || filteredNavItems[0], // Default to Home if no match
      child: activeChild,
    };
  };

  const { parent: activeParent, child: activeChild } = getActiveItems();

  // Build breadcrumb navigation based on active items
  const breadcrumbs = [];
  if (activeParent) {
    breadcrumbs.push(activeParent);
    if (activeChild) {
      breadcrumbs.push(activeChild);
    }
  }

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const handleNavItemClick = (name: string, path: any) => {
    navigate(path);
    if (window.innerWidth <= 768) {
      setIsMobileNavOpen(false);
    }
  };

  // Render nav item for collapsed sidebar
  const renderCollapsedNavItem = (item: any, index: number) => {
    const Icon = activeParent.name === item.name ? item.activeIcon : item.icon;
    const isParentActive = activeParent.name === item.name;

    if (item.children && item.children.length > 0) {
      return (
        <FluentProvider key={index}>
          <Menu key={item.name} positioning="after-top" hoverDelay={100}>
            <MenuTrigger disableButtonEnhancement>
              <Tooltip
                content={item.name}
                relationship="label"
                positioning="after"
              >
                <div
                  className={`flex items-center justify-center py-3 px-2 mx-2 my-1 cursor-pointer rounded-lg transition-all duration-200 hover:bg-[var(--colorBrandBackground2Pressed)] hover:shadow-sm ${
                    isParentActive
                      ? "bg-[var(--colorBrandBackground2Hover)] border border-[var(--colorBrandBackground)]"
                      : ""
                  }`}
                >
                  <Icon
                    className="w-5 h-5"
                    primaryFill={
                      isParentActive ? "var(--colorBrandBackground)" : "#424242"
                    }
                  />
                </div>
              </Tooltip>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem onClick={() => navigate(item.path)}>
                  <div className="flex items-center">
                    <Icon className="w-4 h-4 mr-2" />
                    {item.name}
                  </div>
                </MenuItem>
                {item.children.map((child: any) => {
                  const ChildIcon =
                    activeChild &&
                    activeChild.path === child.path &&
                    child.activeIcon
                      ? child.activeIcon
                      : child.icon || DocumentText24Regular;

                  return (
                    <MenuItem
                      key={child.path}
                      onClick={() => navigate(child.path)}
                    >
                      <div className="flex items-center">
                        {child.icon && <ChildIcon className="w-4 h-4 mr-2" />}
                        {child.name}
                      </div>
                    </MenuItem>
                  );
                })}
              </MenuList>
            </MenuPopover>
          </Menu>
        </FluentProvider>
      );
    }

    return (
      <FluentProvider>
        <Tooltip
          key={item.name}
          content={item.name}
          relationship="label"
          positioning="after"
        >
          <div
            className={`flex items-center justify-center py-3 px-2 mx-2 my-1 cursor-pointer rounded-lg transition-all duration-200 hover:bg-[var(--colorBrandBackground2Pressed)] hover:shadow-sm ${
              isParentActive
                ? "bg-[var(--colorBrandBackground2Hover)] border border-[var(--colorBrandBackground)]"
                : ""
            }`}
            onClick={() => handleNavItemClick(item.name, item.path)}
          >
            <Icon
              className="w-5 h-5"
              primaryFill={
                isParentActive ? "var(--colorBrandBackground)" : "#424242"
              }
            />
          </div>
        </Tooltip>
      </FluentProvider>
    );
  };

  return (
    <div className="flex flex-grow overflow-hidden relative">
      {/* Sidebar */}
      <div
        className={`flex flex-col h-full transition-all duration-300 ease-in-out border-r border-gray-200 shadow-sm z-10 ${
          isExpanded || isMobileNavOpen ? "max-w-56" : "w-0 md:w-16"
        } ${isMobileNavOpen ? "absolute h-[calc(100%-56px)]" : "md:relative"}`}
      >
        {/* Logo/Brand */}
        <div
          className={`flex items-center px-4 h-14 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${
            !isExpanded && !isMobileNavOpen ? "justify-center px-2" : ""
          }`}
          onClick={() => navigate("/Home")}
        >
          <PeopleCommunity32Color />
          {(isExpanded || isMobileNavOpen) && (
            <div className="ml-3 font-bold text-lg text-[var(--colorNeutralForeground1)] whitespace-nowrap overflow-hidden text-ellipsis transition-all duration-300 ease-in-out">
              Quadra Talent
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col flex-grow overflow-y-auto overflow-x-hidden py-2">
          {filteredNavItems.map((item: any, index: number) => {
            if (!isExpanded && !isMobileNavOpen) {
              return renderCollapsedNavItem(item, index);
            }

            const Icon =
              activeParent.name === item.name ? item.activeIcon : item.icon;
            const isParentActive = activeParent.name === item.name;

            return (
              <div key={item.index} className="px-2">
                <div
                  className={`flex items-center py-3 px-3 my-1 cursor-pointer rounded-lg transition-all duration-200 hover:bg-[var(--colorBrandBackground2Pressed)] group ${
                    isParentActive
                      ? "bg-[var(--colorBrandBackground2Hover)] text-[var(--colorBrandBackground)] shadow-sm"
                      : "text-[var(--colorNeutralForeground1)]"
                  }`}
                  onClick={() => handleNavItemClick(item.name, item.path)}
                >
                  <Icon
                    className="w-5 h-5 flex-shrink-0"
                    primaryFill={
                      isParentActive ? "var(--colorBrandBackground)" : "#424242"
                    }
                  />
                  <Text className="ml-3 font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                    <p className="truncate"> {item.name}</p>
                  </Text>
                  {item.children && item.children.length > 0 && (
                    <ChevronRight16Regular
                      className={`w-4 h-4 ml-auto transition-transform duration-200 ${
                        isParentActive ? "rotate-90" : ""
                      }`}
                    />
                  )}
                </div>

                {/* Render child items if expanded and parent is active */}
                {isParentActive && item.children && item.children.length > 0 && (
                  <div className="pl-6">
                    {item.children.map((child: any) => {
                      const isChildActive =
                        activeChild && activeChild.path === child.path;
                      const ChildIcon =
                        isChildActive && child.activeIcon
                          ? child.activeIcon
                          : child.icon || DocumentText24Regular;

                      return (
                        <div
                          key={child.path}
                          className={`flex items-center py-2 px-3 my-2 cursor-pointer rounded-r-md transition-all duration-200 hover:bg-[var(--colorBrandBackground2Pressed)] ${
                            isChildActive
                              ? "bg-[var(--colorBrandBackground2Hover)] text-[var(--colorBrandBackground)] border-l-2 border-l-[var(--colorBrandBackground)] shadow-sm"
                              : "text-[var(--colorNeutralForeground1)]"
                          }`}
                          onClick={() => navigate(child.path)}
                        >
                          {child.icon && (
                            <ChildIcon
                              className="w-4 h-4 mr-2 flex-shrink-0"
                              primaryFill={
                                isChildActive
                                  ? "var(--colorBrandBackground)"
                                  : "#424242"
                              }
                            />
                          )}
                          <Text className="font-normal text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                            <p className="truncate w-[150px]">{child.name}</p>
                          </Text>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-grow overflow-hidden">
        {/* Header */}
        <div className="flex items-center min-h-14 px-4 border-b border-gray-200 shadow-sm z-20">
          <Button
            appearance="subtle"
            icon={isExpanded ? <PanelRightRegular /> : <PanelLeftRegular />}
            onClick={toggleSidebar}
            aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            className="hover:bg-gray-100 transition-colors duration-200"
          />

          {/* Breadcrumb navigation in header */}
          <div className="flex items-center ml-4">
            {breadcrumbs.map((item, index) => {
              const BreadcrumbIcon =
                index === breadcrumbs.length - 1 && item.activeIcon
                  ? item.activeIcon
                  : item.icon;

              return (
                <React.Fragment key={item.path || index}>
                  {index > 0 && (
                    <span className="mx-3 text-gray-300 font-light">/</span>
                  )}
                  <div
                    className={`flex items-center cursor-pointer transition-colors duration-200 hover:text-[var(--colorBrandBackground)] ${
                      index === breadcrumbs.length - 1
                        ? "text-xl text-[var(--colorNeutralForeground1)]"
                        : "text-sm text-gray-500"
                    }`}
                    onClick={() => navigate(item.path)}
                  >
                    <Text
                      className={`font-semibold ${
                        index === breadcrumbs.length - 1
                          ? "text-xl text-[var(--colorNeutralForeground1)]"
                          : "text-sm text-gray-500"
                      }`}
                    >
                      {item.title || item.name}
                    </Text>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* User Avatar and Menu (for expanded sidebar) */}
          {!isTeamsContext ? (
            <>
              <div className="ml-auto flex items-center gap-2">
                <FluentProvider>
                  <Popover withArrow>
                    <PopoverTrigger disableButtonEnhancement>
                      <Avatar
                        className="hover:cursor-pointer hover:shadow-md transition-shadow duration-200"
                        name={currentUser.displayName}
                        image={{
                          src: currentUser.image,
                        }}
                      />
                    </PopoverTrigger>

                    <PopoverSurface>
                      <div className="flex flex-col gap-4 p-2">
                        <Persona
                          name={currentUser.displayName}
                          secondaryText={currentUser.email}
                          avatar={{
                            image: {
                              src: currentUser.image,
                            },
                          }}
                        />
                        <Button
                          onClick={logout}
                          appearance="transparent"
                          icon={<SignOutRegular className="text-red-500" />}
                        >
                          <span className="text-red-500">Sign Out</span>
                        </Button>
                      </div>
                    </PopoverSurface>
                  </Popover>
                </FluentProvider>
              </div>
            </>
          ) : (
            <></>
          )}
        </div>

        {/* Main Content Area */}
        <FluentProvider className="flex-grow overflow-auto p-6  ">
          <div className="max-w-full xl:container mx-auto">
            <Routes>
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/termsofuse" element={<TermsOfUse />} />
              <Route path="/Home" element={<Dashboard />} />

              <Route path="/recruit">
                <Route path="Dashboard" element={<RecruitDashboard />} />
                <Route path="newJDForm" element={<NewJDForm />} />
                <Route path="editJD/:Id" element={<EditJDForm />} />
                <Route path="previewJD/:Id" element={<JDPreviewPage />} />
                <Route path="jdoverview/:Id" element={<JDOverview />} />
                <Route path="HiringDashboard" element={<HiringDashboard />} />
              </Route>
              <Route path="/induction">
                <Route index element={<EmployeeInductionDashboard />} />
                <Route
                  path="NewInductionForm"
                  element={<EmployeeInductionForm />}
                />
                <Route
                  path="ExistingInductionForm/:Id"
                  element={<ExistingInductionForm />}
                />
              </Route>
              <Route path="/offboard">
                <Route index element={<EmployeeOffboardingDashboard />} />
                <Route path="offboardForm" element={<OffboardingForm />} />
                <Route path=":Id" element={<ExistingOffboardingClearance />} />
                <Route
                  path="LeadClearance"
                  element={<LeadClearanceDashboard />}
                />
                <Route path="LeadClearance/:Id" element={<LeadClearance />} />
                <Route path="ITClearance" element={<ITClearanceDashboard />} />
                <Route
                  path="ITClearance/:Id"
                  element={<ClearanceFromITHead />}
                />
                <Route
                  path="AdminClearance"
                  element={<AdminClearanceDashboard />}
                />
                <Route
                  path="AdminClearance/:Id"
                  element={<ClearanceFromAdmin />}
                />
                <Route
                  path="FinanceClearance"
                  element={<FinanceClearanceDashboard />}
                />
                <Route
                  path="FinanceClearance/:Id"
                  element={<ClearanceFromFinance />}
                />
              </Route>

              <Route path="/calendar" element={<UserCalendar />} />
              <Route path="/BGV">
                <Route index element={<EmployeeDashboard />} />
                <Route path="NewBGVForm" element={<EmployeeBGVForm />} />
                <Route path=":Id" element={<EmployeeBGVForm />} />
                <Route path=":Id/view" element={<EmployeeBGVForm />} />
              </Route>
              <Route path="/ManagementHub">
                <Route index element={<ManagementHub />} />
                <Route path="JobPosting" element={<JobPosting />} />
                <Route
                  path="HiringTemplate"
                  element={<InterviewStageManager />}
                />
                <Route path="Location" element={<Location />} />
                <Route path="Department" element={<Department />} />
                <Route path="PermissionMatrix" element={<PermissionMatrix />} />
                <Route
                  path="UserRoleManagement"
                  element={<UserRoleManagement />}
                />

                <Route path="InductionTasks" element={<InductionTasks />} />
                <Route
                  path="DocumentManagement"
                  element={<DocumentManagement />}
                />
                <Route
                  path="ITActivitiesManagement"
                  element={<ITActivitiesManagement />}
                />
                <Route
                  path="AdminActivityManagement"
                  element={<AdminActivityManagement />}
                />

                <Route
                  path="FinanceActivityManagement"
                  element={<FinanceActivityManagement />}
                />
              </Route>

              <Route path="*" element={<Navigate to="/Home" />} />
            </Routes>
          </div>
        </FluentProvider>
      </div>
    </div>
  );
};

// Main component that wraps everything with the router
const ResponsiveSidebar = () => {
  return (
    <FluentProvider
      theme={teamsLightTheme}
      className="flex flex-col h-screen w-full bg-[var(--colorBrandBackground2Pressed)] text-[var(--colorNeutralForeground1)]"
    >
      <Router>
        <SidebarContent />
      </Router>
    </FluentProvider>
  );
};

export default ResponsiveSidebar;
