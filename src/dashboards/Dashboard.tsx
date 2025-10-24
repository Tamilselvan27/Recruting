import {
  Card,
  CardPreview,
  CardHeader,
  Button,
  Avatar,
} from "@fluentui/react-components";

import { useAuth } from "../Auth/AuthProvider";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Get the username/display name from currentUser
  const userName = currentUser?.displayName || "User";

  // Check permissions
  const hasRecruitingAccess =
    currentUser?.permissions?.dashboards?.recruitDashboard !== "none" ||
    currentUser?.permissions?.dashboards?.hiringDashboard !== "none";

  const hasBGVAccess =
    currentUser?.permissions?.dashboards?.backgroundVerificationDashboard !==
    "none";

  // Check if user has any admin control permissions that are not 'none'
  const hasAdminAccess =
    currentUser?.permissions?.adminControls &&
    Object.values(currentUser.permissions.adminControls).some(
      (permission) => permission !== "none"
    );

  return (
    <div>
      {/* Welcome Card */}
      <Card className="mb-4 p-6 bg-[url(/background.png)] bg-no-repeat bg-cover relative overflow-hidden !rounded-xl ">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2 p-4">
              <Avatar
                className="hover:cursor-pointer hover:shadow-md transition-shadow duration-200"
                name={currentUser.displayName}
                image={{
                  src: currentUser.image,
                }}
                size={48}
              />
              <div>
                <h2 className="text-xl font-bold ">
                  Welcome back, {userName}!
                </h2>
                <p className="text-sm  text-opacity-90">
                  Navigate to any module to manage your HR operations
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white bg-opacity-10 rounded-full -mr-16 -mt-16"></div>
        <img
          className="absolute top-0 right-0 w-10 h-10 mr-75 mt-5"
          src="/Helix.png"
        />
        <img
          className="absolute top-0 right-0 w-10 h-10 mr-50 mt-18"
          src="/Icosahedron.png"
        />
        <img
          className="absolute top-0 right-0 w-10 h-10 mr-20 mt-12"
          src="/ThorusKnot.png"
        />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white bg-opacity-10 rounded-full -ml-12 -mb-12"></div>
      </Card>

      <div className="py-2">
        <div className="font-semibold text-base">Featured</div>

        <div className="flex flex-col items-stretch md:w-full gap-2 py-2 sm:flex-row sm:flex-wrap ">
          {/* Recruiting Card - Only show if user has access */}
          {hasRecruitingAccess && (
            <Card
              className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 xl:w-1/6 p-0 relative overflow-hidden hover:cursor-pointer !rounded-lg hover:!shadow-lg"
              onClick={() => navigate("/recruit/Dashboard")}
            >
              <CardPreview className="h-25">
                <img
                  loading="lazy"
                  src="/Recruiting.jpg"
                  className="h-10 object-cover "
                  alt="Sales Presentation Preview"
                />
              </CardPreview>

              <CardHeader
                header={<div className="text-base">Recruiting</div>}
              />

              <p className="text-xs">
                Streamline your talent acquisition process with tools designed
                to enhance recruitment efficiency and collaboration.
              </p>
            </Card>
          )}

          {/* Background Verification Card - Only show if user has access */}
          {hasBGVAccess && (
            <Card
              className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 xl:w-1/6 p-0 relative overflow-hidden hover:cursor-pointer !rounded-lg hover:!shadow-lg"
              onClick={() => navigate("/BGV")}
            >
              <CardPreview className="h-25">
                <img
                  loading="lazy"
                  src="/verification.jpg"
                  className="h-10 object-cover "
                  alt="Sales Presentation Preview"
                />
              </CardPreview>

              <CardHeader
                header={
                  <div className="text-base ">Background Verifications</div>
                }
              />

              <p className="text-xs">
                Conduct thorough background verifications quickly with our
                integrated, reliable screening tools.
              </p>
            </Card>
          )}

          {/* Management Hub Card - Only show if user has admin access */}

          {/* Keep Onboarding and Offboarding cards as they don't have permission checks yet */}
          <Card
            className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 xl:w-1/6 p-0 relative overflow-hidden  hover:cursor-pointer !rounded-lg hover:!shadow-lg"
            onClick={() => navigate("/Induction")}
          >
            <CardPreview className="h-25 ">
              <img
                loading="lazy"
                src="/Onboarding.jpg"
                className="h-10 object-cover "
                alt="Sales Presentation Preview"
              />
            </CardPreview>

            <CardHeader header={<div className="text-base">Onboarding</div>} />

            <p className="text-xs">
              Welcome new hires with a seamless onboarding experience that
              integrates training and orientation effortlessly.
            </p>
          </Card>

          <Card
            onClick={() => navigate("/offboard")}
            className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 xl:w-1/6 p-0 relative overflow-hidden hover:cursor-pointer !rounded-lg hover:!shadow-lg"
          >
            <CardPreview className="h-25">
              <img
                loading="lazy"
                src="/offboard.jpg"
                className="h-10 object-cover "
                alt="Sales Presentation Preview"
              />
            </CardPreview>

            <CardHeader
              header={<div className="text-base ">Offboarding</div>}
            />

            <p className="text-xs">
              Handle employee departures professionally and securely with our
              streamlined offboarding module.
            </p>
          </Card>
        </div>
      </div>

      <div className="py-2">
        {hasAdminAccess && (
          <div className="font-semibold text-base">Administration</div>
        )}

        <div className="flex flex-col items-stretch md:w-full gap-2 py-2 sm:flex-row sm:flex-wrap ">
          {hasAdminAccess && (
            <Card
              className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 xl:w-1/6 p-0 relative overflow-hidden hover:cursor-pointer !rounded-lg hover:!shadow-lg"
              onClick={() => navigate("/ManagementHub")}
            >
              <CardPreview className="h-25">
                <img
                  loading="lazy"
                  src="/homecard.png"
                  className="h-10 object-cover "
                  alt="Management Hub Preview"
                />
              </CardPreview>

              <CardHeader
                header={<div className="text-base">Management Hub</div>}
              />

              <p className="text-xs">
                Configure and manage your organization's settings, permissions,
                and administrative controls.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
