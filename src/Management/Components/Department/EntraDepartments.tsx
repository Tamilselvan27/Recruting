import {
  Card,
  CardHeader,
  Button,
  Spinner,
  SearchBox,
  Badge,
  Label,
  Text,
  Switch,
  Caption1,
  Subtitle2,
  Body1,
  Body1Strong,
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
  FluentProvider,
} from "@fluentui/react-components";
import {
  CloudSync20Regular,
  ArrowSync20Regular,
  Building20Regular,
  Location48Regular,
  CheckmarkCircle20Regular,
  ErrorCircle20Regular,
  ChevronUpRegular,
  ChevronDownRegular,
  CalendarRegular,
} from "@fluentui/react-icons";
import { useState, useEffect } from "react";
import {
  EntraDepartment,
  getEntraDepartments,
  updateEntraDepartmentStatus,
  syncEntraDepartments,
  SyncResult,
} from "../../../Services/Department"; // Adjust path as needed

interface SortConfig {
  key: keyof EntraDepartment;
  direction: "asc" | "desc";
}

const EntraDepartments: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [departments, setDepartments] = useState<EntraDepartment[]>([]);

  // Loading states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Toast controller
  const { dispatchToast } = useToastController();

  // Load departments on component mount
  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const data = await getEntraDepartments();
      setDepartments(data);
    } catch (error) {
      console.error("Error loading departments:", error);
      showToast(
        "error",
        "Error",
        "Failed to load departments. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleSync = async (): Promise<void> => {
    setIsSyncing(true);

    try {
      const syncResult: SyncResult = await syncEntraDepartments();

      // Reload departments after successful sync
      await loadDepartments();

      showToast(
        "success",
        "Sync Completed Successfully",
        `Processed ${syncResult.RecordsProcessed} records: ${syncResult.RecordsAdded} added, ${syncResult.RecordsUpdated} updated, ${syncResult.RecordsDeactivated} deactivated`
      );
    } catch (error) {
      console.error("Sync error:", error);
      showToast(
        "error",
        "Sync Failed",
        "Unable to sync departments from EntraID. Please try again."
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleStatusToggle = async (
    departmentId: string,
    newStatus: boolean
  ): Promise<void> => {
    setUpdatingStatusId(departmentId);

    try {
      const status: "active" | "inactive" = newStatus ? "active" : "inactive";
      const updatedDepartment = await updateEntraDepartmentStatus(
        departmentId,
        status
      );

      // Update local state
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.Id === departmentId ? { ...dept, Status: status } : dept
        )
      );

      showToast("success", "Success", `Department status updated to ${status}`);
    } catch (error) {
      console.error("Status update error:", error);
      showToast(
        "error",
        "Error",
        "Unable to update department status. Please try again."
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleSort = (key: keyof EntraDepartment) => {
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

  const getSortedDepartments = () => {
    if (!sortConfig) return filteredDepartments;

    return [...filteredDepartments].sort((a, b) => {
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

  const filteredDepartments = departments.filter((department) =>
    department.Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedDepartments = getSortedDepartments();

  if (isLoading) {
    return (
      <div className="space-y-4 py-4">
        <Toaster />
        <div className="flex items-center justify-center py-8">
          <Spinner />
          <Text className="ml-2">Loading Entra departments...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 ">
      <Toaster />

      {/* Header Actions */}
      <div className="flex items-center justify-between w-full">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Subtitle2>
              Departments &nbsp; ({filteredDepartments.length})
            </Subtitle2>
          </div>
          <Caption1 className="text-gray-600">
            These departments are synced from EntraID. You can toggle their
            active/inactive status here, but other changes must be made in the
            Microsoft Admin Center.
          </Caption1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            appearance="primary"
            onClick={handleSync}
            disabled={isLoading || isSyncing}
            className="bg-green-600 hover:bg-green-700"
            icon={isSyncing ? <Spinner size="tiny" /> : <ArrowSync20Regular />}
          >
            {isSyncing ? "Syncing..." : "Sync Now"}
          </Button>
        </div>
      </div>

      <div className="gap-4 flex justify-end align-baseline">
        <div>
          <SearchBox
            placeholder="Search by name..."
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
                        Department
                      </Body1Strong>
                      {sortConfig?.key === "Name" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-green-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-green-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  {/* <TableHeaderCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Description
                      </Body1Strong>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Source
                      </Body1Strong>
                    </div>
                  </TableHeaderCell> */}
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
                          <ChevronUpRegular className="w-4 h-4 text-green-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-green-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell
                    className="cursor-pointer hover:bg-gray-100/80 transition-colors px-6 py-4"
                    onClick={() => handleSort("LastSynced")}
                  >
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Last Synced
                      </Body1Strong>
                      {sortConfig?.key === "LastSynced" &&
                        (sortConfig.direction === "asc" ? (
                          <ChevronUpRegular className="w-4 h-4 text-green-600" />
                        ) : (
                          <ChevronDownRegular className="w-4 h-4 text-green-600" />
                        ))}
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Body1Strong className="text-gray-700">
                        Created At
                      </Body1Strong>
                    </div>
                  </TableHeaderCell>
                  <TableHeaderCell className="px-6 py-4">
                    <Body1Strong className="text-gray-700">Actions</Body1Strong>
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDepartments.map((department: any, index) => (
                  <TableRow
                    key={department.Id}
                    className={`hover:bg-green-50/50 transition-all duration-200 border-b border-gray-100 ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                    }`}
                  >
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building20Regular className="text-green-600" />
                        <Body1Strong>{department.Name}</Body1Strong>
                      </div>
                    </TableCell>
                    {/* <TableCell className="px-6 py-4">
                      <Text size={200} className="text-gray-600">
                        {department.Description || "No description"}
                      </Text>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge
                        appearance="filled"
                        color="success"
                        className="bg-green-600 text-white"
                      >
                        EntraID
                      </Badge>
                    </TableCell> */}
                    <TableCell className="px-6 py-4">
                      <Badge
                        {...getStatusBadgeAppearance(department.Status)}
                        className="font-medium"
                      >
                        {department.Status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarRegular className="w-4 h-4 text-gray-400" />
                        <Text size={200} className="text-gray-600">
                          {formatDate(department.LastSynced)}
                        </Text>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarRegular className="w-4 h-4 text-gray-400" />
                        <Text size={200} className="text-gray-600">
                          {formatDate(department.CreatedAt)}
                        </Text>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Label
                          htmlFor={`switch-${department.Id}`}
                          className="text-sm"
                        >
                          Active:
                        </Label>
                        <div className="flex items-center gap-2">
                          {updatingStatusId === department.Id && (
                            <Spinner size="tiny" />
                          )}
                          <Switch
                            id={`switch-${department.Id}`}
                            checked={department.Status === "active"}
                            onChange={(ev, data) => {
                              handleStatusToggle(department.Id, data.checked);
                            }}
                            disabled={updatingStatusId === department.Id}
                          />
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Footer Section */}
          {filteredDepartments.length > 0 && (
            <div className="border-t border-gray-200 px-2 py-4">
              <div className="flex items-center justify-between">
                <Caption1 className="text-gray-700 font-semibold">
                  Showing {filteredDepartments.length} departments
                </Caption1>
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredDepartments.length === 0 && (
            <div className="text-center py-20 flex flex-col items-center bg-gradient-to-br from-gray-50 to-white">
              <div className="bg-gray-100 rounded-full p-6 mb-6">
                <Building20Regular className="w-16 h-16 text-gray-400" />
              </div>
              <Subtitle2 className="mb-3 text-gray-700 font-semibold">
                No departments found
              </Subtitle2>
              <div className="flex flex-col items-center justify-center text-center">
                <div className="text-gray-500 max-w-md leading-relaxed">
                  {searchTerm
                    ? "Try adjusting your search criteria."
                    : "No Entra departments are currently synced. Try syncing now."}
                </div>
              </div>
              {!searchTerm && (
                <Button
                  appearance="primary"
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="mt-4 bg-green-600 hover:bg-green-700"
                  icon={
                    isSyncing ? <Spinner size="tiny" /> : <ArrowSync20Regular />
                  }
                >
                  {isSyncing ? "Syncing..." : "Sync Entra Departments"}
                </Button>
              )}
            </div>
          )}
        </Card>
      </FluentProvider>
    </div>
  );
};

export default EntraDepartments;
