import {
  Card,
  CardHeader,
  Button,
  SearchBox,
  Badge,
  Text,
  Subtitle2,
  Caption1,
  Spinner,
  Toast,
  ToastTitle,
  ToastBody,
  Toaster,
  useToastController,
  ToastIntent,
  Table,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TableBody,
  TableCell,
  Body1Strong,
  Body1,
  FluentProvider,
} from "@fluentui/react-components";
import {
  Building20Regular,
  Add20Regular,
  Location20Regular,
  Edit20Regular,
  Delete20Regular,
  Location48Regular,
  ErrorCircle20Regular,
  CheckmarkCircle20Regular,
  ChevronUpRegular,
  ChevronDownRegular,
  CalendarRegular,
} from "@fluentui/react-icons";
import React, { useState, useEffect } from "react";
import {
  AppLocation,
  LocationFormData,
  getAppLocations,
  createAppLocation,
  updateAppLocation,
  deleteAppLocation,
} from "../../../Services/Location"; // Adjust import path as needed
import LocationForm from "./LocationForm"; // Adjust import path as needed
import { useAuth } from "../../../Auth/AuthProvider";

interface SortConfig {
  key: keyof AppLocation;
  direction: "asc" | "desc";
}

const AppLocations: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showLocationForm, setShowLocationForm] = useState<boolean>(false);
  const [editingLocation, setEditingLocation] = useState<AppLocation | null>(
    null
  );
  const [locations, setLocations] = useState<AppLocation[]>([]);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  // Loading states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { currentUser }: any = useAuth();

  // Toast controller
  const { dispatchToast } = useToastController();

  // Fetch locations on component mount
  useEffect(() => {
    fetchLocations();
  }, []);

  const showToast = (intent: ToastIntent, title: string, body?: string) => {
    dispatchToast(
      <Toast>
        <ToastTitle
          media={
            intent === "success" ? (
              <CheckmarkCircle20Regular />
            ) : (
              <ErrorCircle20Regular />
            )
          }
        >
          {title}
        </ToastTitle>
        {body && <ToastBody>{body}</ToastBody>}
      </Toast>,
      { intent, timeout: 5000 }
    );
  };

  const fetchLocations = async (): Promise<void> => {
    setIsLoading(true);

    try {
      const data = await getAppLocations();
      setLocations(data);
    } catch (err) {
      showToast("error", "Error", "Unable to get the location.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (location: AppLocation): void => {
    setEditingLocation(location);
    setShowLocationForm(true);
  };

  const handleDelete = async (locationId: string): Promise<void> => {
    if (!window.confirm("Are you sure you want to delete this location?")) {
      return;
    }

    setDeletingId(locationId);

    try {
      await deleteAppLocation(locationId, currentUser.userID);
      setLocations(locations.filter((loc) => loc.Id !== locationId));
      showToast("success", "Success", "Location deleted successfully");
    } catch (err) {
      showToast("error", "Error", "Unable to delete the location.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleFormClose = (): void => {
    setShowLocationForm(false);
    setEditingLocation(null);
  };

  const handleSave = async (locationData: LocationFormData): Promise<void> => {
    if (editingLocation) {
      // Update existing location
      setIsUpdating(true);

      try {
        const updatedLocation = await updateAppLocation(
          editingLocation.Id,
          locationData,
          currentUser.userID
        );

        setLocations(
          locations.map((loc) =>
            loc.Id === editingLocation.Id ? updatedLocation : loc
          )
        );

        showToast("success", "Success", "Location updated successfully");
        handleFormClose();
      } catch (err) {
        showToast("error", "Error", "Unable to update the location.");
      } finally {
        setIsUpdating(false);
      }
    } else {
      // Create new location
      setIsCreating(true);

      try {
        const newLocation = await createAppLocation(
          locationData,
          currentUser.userID
        );
        setLocations([...locations, newLocation]);
        showToast("success", "Success", "Location created successfully");
        handleFormClose();
      } catch (err) {
        showToast("error", "Error", "Unable to create the location.");
      } finally {
        setIsCreating(false);
      }
    }
  };

  const handleSort = (key: keyof AppLocation) => {
    let direction: "asc" | "desc" = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortedLocations = () => {
    if (!sortConfig) return filteredLocations;

    return [...filteredLocations].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const getStatusBadgeAppearance: any = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return { appearance: "filled" as const, color: "success" as const };
      case "inactive":
        return { appearance: "outline" as const, color: "warning" as const };
      default:
        return { appearance: "outline" as const, color: "neutral" as const };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredLocations = locations.filter(
    (location) =>
      location.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.Type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.Country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedLocations = getSortedLocations();

  if (isLoading) {
    return (
      <div className="space-y-4 py-4">
        <Toaster />
        <div className="flex items-center justify-center py-8">
          <Spinner />
          <Text className="ml-2">Loading locations...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Toaster />

      {/* Header Actions */}
      <div className="flex items-center justify-between w-full">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {/* <Building20Regular className="text-purple-600 text-xl" /> */}
            <Subtitle2>Locations &nbsp; ({filteredLocations.length})</Subtitle2>
          </div>
          <Caption1 className="text-gray-600">
            Locations that can be added, edited, and deleted within this
            application
          </Caption1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            appearance="primary"
            onClick={() => setShowLocationForm(true)}
            className="bg-purple-600 hover:bg-purple-700"
            icon={<Add20Regular />}
          >
            Add Location
          </Button>
        </div>
      </div>

      <div className="gap-4 flex justify-end align-baseline">
        <div>
          <SearchBox
            placeholder="Search by Name, Country, or Type..."
            value={searchTerm}
            onChange={(e: any) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {/* Table */}
      <FluentProvider>
        <Card className="shadow-lg rounded-xl border-0 overflow-hidden bg-white">
          <div className="max-h-96 overflow-auto">
            <Table sortable className="w-full">
              <TableHeader className="sticky top-0 z-10 bg-white border-b border-gray-200">
                <TableRow className="bg-gray-50/80 backdrop-blur-sm">
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("Name")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Location
                      </Body1Strong>
                      {sortConfig?.key === "Name" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-purple-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-purple-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("Country")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Country
                      </Body1Strong>
                      {sortConfig?.key === "Country" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-purple-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-purple-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("Type")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">Type</Body1Strong>
                      {sortConfig?.key === "Type" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-purple-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-purple-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("Status")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Status
                      </Body1Strong>
                      {sortConfig?.key === "Status" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-purple-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-purple-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="px-6 py-4">
                    <Body1Strong className="text-gray-700">
                      Description
                    </Body1Strong>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("CreatedAt")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Created
                      </Body1Strong>
                      {sortConfig?.key === "CreatedAt" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-purple-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-purple-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="px-6 py-4">
                    <Body1Strong className="text-gray-700">Actions</Body1Strong>
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedLocations.map((location, index) => (
                  <TableRow
                    key={location.Id}
                    className={`hover:bg-purple-50/50 transition-all duration-200 border-b border-gray-100 ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                    }`}
                  >
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-row  gap-1">
                        <Location20Regular className="text-purple-600" />
                        <Body1Strong>{location.Name}</Body1Strong>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <Body1Strong>{location.Country}</Body1Strong>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge
                        appearance="filled"
                        color="brand"
                        className="bg-purple-600 text-white"
                      >
                        {location.Type}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge
                        {...getStatusBadgeAppearance(location.Status)}
                        className="font-medium"
                      >
                        {location.Status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Text
                        size={300}
                        className="text-gray-600 max-w-48 truncate"
                      >
                        {location.Description || "No description"}
                      </Text>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarRegular className="w-4 h-4 text-gray-400" />
                        <Text size={200} className="text-gray-600">
                          {formatDate(location.CreatedAt)}
                        </Text>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          appearance="subtle"
                          onClick={() => handleEdit(location)}
                          icon={<Edit20Regular />}
                          className="w-8 h-8 hover:bg-blue-100 hover:text-blue-700 transition-all duration-200 rounded-lg"
                          disabled={isUpdating || deletingId === location.Id}
                        />
                        <Button
                          appearance="subtle"
                          onClick={() => handleDelete(location.Id)}
                          icon={
                            deletingId === location.Id ? (
                              <Spinner size="tiny" />
                            ) : (
                              <Delete20Regular />
                            )
                          }
                          className="w-8 h-8 hover:bg-red-100 hover:text-red-700 transition-all duration-200 rounded-lg"
                          disabled={isUpdating || deletingId === location.Id}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Footer Section */}
          {filteredLocations.length > 0 && (
            <div className=" border-t border-gray-200 px-2 py-4">
              <div className="flex items-center justify-between">
                <Caption1 className="text-gray-700 font-semibold">
                  Showing {filteredLocations.length} locations
                </Caption1>
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredLocations.length === 0 && (
            <div className="text-center py-20 flex flex-col items-center bg-gradient-to-br from-gray-50 to-white">
              <div className="bg-gray-100 rounded-full p-6 mb-6">
                <Location48Regular className="w-16 h-16 text-gray-400" />
              </div>
              <Subtitle2 className="mb-3 text-gray-700 font-semibold">
                No locations found
              </Subtitle2>
              <div className="flex flex-col items-center justify-center text-center">
                <div className="text-gray-500 max-w-md leading-relaxed">
                  {searchTerm
                    ? "Try adjusting your search criteria."
                    : "Get started by creating a new location."}
                </div>
              </div>
              {!searchTerm && (
                <Button
                  appearance="primary"
                  onClick={() => setShowLocationForm(true)}
                  className="mt-4 bg-purple-600 hover:bg-purple-700"
                  icon={<Add20Regular />}
                >
                  Add Your First Location
                </Button>
              )}
            </div>
          )}
        </Card>
      </FluentProvider>

      {/* Location Form Modal */}
      {showLocationForm && (
        <LocationForm
          isOpen={showLocationForm}
          onClose={handleFormClose}
          location={editingLocation}
          onSave={handleSave}
          isLoading={isCreating || isUpdating}
        />
      )}
    </div>
  );
};

export default AppLocations;
