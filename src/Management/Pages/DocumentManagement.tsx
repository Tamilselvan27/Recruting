import React, { useState, useEffect, useId } from "react";
import {
  Button,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Input,
  makeStyles,
  Switch,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Body1Strong,
  Toast,
  ToastTitle,
  ToastBody,
  useToastController,
  Toaster,
  Body1,
  Spinner,
  tokens,
  Field,
  Card,
  Text,
  Badge,
  Subtitle2,
  Caption1,
  FluentProvider,
  Textarea,
  Checkbox,
} from "@fluentui/react-components";
import {
  DismissFilled,
  AddCircle20Regular,
  Save20Regular,
  Home20Regular,
  CheckmarkCircle20Regular,
  ErrorCircle20Regular,
  ChevronUpRegular,
  ChevronDownRegular,
  CalendarRegular,
  DocumentRegular,
  TextDescriptionRegular,
  ImportantRegular,
  ShieldCheckmarkRegular,
} from "@fluentui/react-icons";
import { nanoid } from "nanoid";
import { useAuth } from "../../Auth/AuthProvider";

// Import the API functions
import {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  Document as APIDocument,
  DocumentStatus,
  CreateDocumentData,
  UpdateDocumentData,
} from "../../Services/DocumentManagement"; // Adjust path as needed

// Extend the API Document interface for local state management
interface Document
  extends Omit<APIDocument, "id" | "createdByUserId" | "modifiedByUserId"> {
  id: string;
  title: string;
  description: string;
  status: DocumentStatus | undefined;
  isRequired?: boolean; // New field
  createdByUserId?: string;
  modifiedByUserId?: string;
  createdAt: string;
  modifiedAt?: string;
  isNew?: boolean;
}

interface DocumentError {
  title?: string;
}

interface Props {
  renderHamburger: () => React.ReactNode;
  navDrawerType: string;
}

interface SortConfig {
  key: keyof Document;
  direction: "asc" | "desc";
}

const useStyles = makeStyles({
  truncatedText: {
    overflowX: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  container: {
    overflowX: "auto",
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1vw",
    marginBottom: "1rem",
  },
  table: {
    width: "100%",
    minWidth: "600px",
  },
  cell: {
    padding: "8px",
    verticalAlign: "left",
    textAlign: "left",
  },
  input: {
    width: "100%",
    minWidth: "100px",
  },
  mobileRow: {
    display: "flex",
    flexDirection: "column",
    borderBottom: "1px solid #ccc",
    padding: "10px 0",
    minWidth: "250px",
  },
  mobileCell: {
    display: "flex",
    padding: "5px 0",
  },
  mobileLabel: {
    fontWeight: "bold",
    marginRight: "10px",
    minWidth: "40%",
  },
  mobileContent: {
    flex: 1,
  },
  mobileButtonContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "1rem",
  },
  loadingOverlay: {
    backgroundColor: tokens.colorNeutralBackground4,
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
});

function DocumentManagement() {
  const styles = useStyles();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: DocumentError }>({});
  const [isEditMode, setIsEditMode] = useState(false);

  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const toastId = useId();
  const { dispatchToast } = useToastController(toastId);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isFormValid, setIsFormValid] = useState(true);
  const { accessToken, currentUser }: any = useAuth();

  useEffect(() => {
    fetchDocuments();
  }, [accessToken]);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const response: any = await getDocuments({
        pageSize: 100, // Get all documents for now
        sortBy: "CreatedAt",
        sortDirection: "DESC",
      });
      console.log(response);
      if (response.success && response.data) {
        const documentsWithTimestamps = response.data.documents.map(
          (doc: any) => ({
            ...doc,
            createdByUserID: doc.createdByUserId,
            modifiedByUserID: doc.modifiedByUserId,
            createdAt: doc.createdAt || new Date().toISOString(),
            modifiedAt: doc.modifiedAt || new Date().toISOString(),
            status: doc.status || ("Active" as DocumentStatus),
            isRequired: doc.isRequired || false, // Add default value
          })
        );
        setDocuments(documentsWithTimestamps);
      } else {
        showToast("error", "Error fetching documents", response.message);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
      showToast("error", "Error fetching documents", "Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const addDocument = () => {
    const newDocument: Document = {
      id: nanoid(),
      title: "",
      description: "",
      isNew: true,
      isRequired: false, // Default to false for new documents
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      status: "Draft" as DocumentStatus,
    };
    setDocuments([...documents, newDocument]);
  };

  const showToast = (
    intent: "success" | "error" = "success",
    title: string,
    body?: string
  ) => {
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
      { intent, toastId, timeout: 5000 }
    );
  };

  const validateDocumentTitle = (id: string, title: string): boolean => {
    if (!title.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: { ...prevErrors[id], title: "Document name cannot be empty" },
      }));
      return false;
    }

    const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
    if (specialCharRegex.test(title)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: {
          ...prevErrors[id],
          title: "Special characters are not allowed in the document name",
        },
      }));
      return false;
    }

    const isDuplicate = documents.some(
      (document) =>
        document.id !== id &&
        document.title.toLowerCase() === title.toLowerCase()
    );

    if (isDuplicate) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [id]: { ...prevErrors[id], title: "Document name already exists" },
      }));
      showToast("error", "Duplicate document name", title);
      return false;
    }

    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (newErrors[id]) {
        delete newErrors[id].title;
        if (Object.keys(newErrors[id]).length === 0) {
          delete newErrors[id];
        }
      }
      return newErrors;
    });

    return true;
  };

  const validateAllDocuments = () => {
    let isValid = true;
    documents.forEach((document) => {
      if (!validateDocumentTitle(document.id, document.title)) {
        isValid = false;
      }
    });
    setIsFormValid(isValid);
    return isValid;
  };

  useEffect(() => {
    validateAllDocuments();
  }, [documents]);

  const handleInputChange = (
    id: string,
    field: keyof Document,
    value: string | boolean
  ) => {
    console.log(value);
    console.log(field);
    const updatedDocuments = documents.map((document) =>
      document.id === id
        ? {
            ...document,
            [field]: value,
            modifiedAt: new Date().toISOString(),
          }
        : document
    );
    setDocuments(updatedDocuments);

    if (field === "title") {
      validateDocumentTitle(id, value as string);
    }
  };

  const saveAllDocuments = async () => {
    if (!validateAllDocuments()) {
      showToast(
        "error",
        "Validation Error",
        "Please fix the errors before saving."
      );
      return;
    }

    setIsSaving(true);
    let hasErrors = false;

    // ✅ Ensure you're using the latest snapshot of state
    const documentsToSave = [...documents];

    for (const document of documentsToSave) {
      try {
        if (document.isNew) {
          const createData: CreateDocumentData = {
            title: document.title,
            description: document.description || "",
            status: "Active" as DocumentStatus,
            isRequired: document.isRequired || false,
            createdByUserId: currentUser?.userID || "",
          };
          console.log(createData);
          const response = await createDocument(createData);

          if (response.success) {
            showToast("success", "Success", "Document added successfully.");
          } else {
            throw new Error(response.message);
          }
        } else {
          const updateData: UpdateDocumentData = {
            title: document.title,
            description: document.description || "",
            status: document.status || ("Active" as DocumentStatus),
            isRequired: document.isRequired || false,
            modifiedByUserId: currentUser?.userID || "",
          };
          console.log(updateData);
          const response = await updateDocument(document.id, updateData);

          if (response.success) {
            showToast("success", "Success", "Document updated successfully.");
          } else {
            throw new Error(response.message);
          }
        }
      } catch (error) {
        showToast(
          "error",
          "Error",
          `Error saving document "${document.title}": ${error}`
        );
        console.error("Error saving document:", error);
        hasErrors = true;
      }
    }

    if (!hasErrors) {
      showToast("success", "Success", "All documents saved successfully.");
    }
    await fetchDocuments();
    setIsSaving(false);
  };

  const handleDeleteDocument = async (id: string) => {
    setDeletingId(id);
    const documentToDelete = documents.find((document) => document.id === id);

    if (documentToDelete?.isNew) {
      setDocuments((prevDocuments) =>
        prevDocuments.filter((document) => document.id !== id)
      );
      showToast("success", "Success", "New document removed successfully.");
    } else {
      try {
        const response = await deleteDocument(id, currentUser?.userID || "");

        if (response.success) {
          await fetchDocuments();
          showToast("success", "Success", "Document deleted successfully.");
        } else {
          throw new Error(response.message);
        }
      } catch (error) {
        console.error("Error deleting document:", error);
        showToast("error", "Error", `Error deleting document: ${error}`);
      }
    }
    setDeletingId(null);
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const handleSort = (key: keyof Document) => {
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

  const getSortedDocuments = () => {
    if (!sortConfig) return documents;

    return [...documents].sort((a, b) => {
      const aValue: any = a[sortConfig.key];
      const bValue: any = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const getRequiredCount = () => {
    return documents.filter((doc) => doc.isRequired).length;
  };

  const getOptionalCount = () => {
    return documents.filter((doc) => !doc.isRequired).length;
  };

  if (isLoading) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Spinner />
          <Text style={{ marginTop: "16px", color: "#666" }}>
            Loading documents...
          </Text>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className="px-2">
        <div className="space-y-4">
          {/* Header */}

          <div className="flex items-center justify-between w-full">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Subtitle2>
                  Document Management &nbsp; ({documents.length})
                </Subtitle2>
                <div className="flex items-center gap-2 ml-4">
                  <Badge appearance="filled" color="danger" size="small">
                    Required: {getRequiredCount()}
                  </Badge>
                  <Badge appearance="filled" color="informative" size="small">
                    Optional: {getOptionalCount()}
                  </Badge>
                </div>
              </div>
              <Caption1 className="text-gray-600">
                Manage documents for your organization
              </Caption1>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  checked={isEditMode}
                  onChange={toggleEditMode}
                  label={
                    <span className="text-sm font-medium">
                      {isEditMode ? "Edit Mode" : "View Mode"}
                    </span>
                  }
                />
              </div>
              <Button
                icon={<AddCircle20Regular />}
                appearance="primary"
                onClick={addDocument}
                disabled={!isEditMode}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Add Document
              </Button>
            </div>
          </div>

          <div></div>

          {/* Table */}

          <Card className="shadow-lg rounded-xl border-0 overflow-hidden bg-white">
            <div className="max-h-[600px] overflow-auto">
              <Table sortable className="w-full">
                <TableHeader className="sticky top-0 z-10 bg-white border-b border-gray-200">
                  <TableRow className="bg-gray-50/80 backdrop-blur-sm">
                    <TableHeaderCell className="px-6 py-4 w-16">
                      <Body1Strong className="text-gray-700">#</Body1Strong>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4 min-w-[200px]"
                      onClick={() => handleSort("title")}
                    >
                      <div className="flex items-center gap-2">
                        <DocumentRegular className="w-4 h-4 text-blue-600" />
                        <Body1Strong className="text-gray-700">
                          Name
                        </Body1Strong>
                        {sortConfig?.key === "title" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4 min-w-[300px]"
                      onClick={() => handleSort("description")}
                    >
                      <div className="flex items-center gap-2">
                        <TextDescriptionRegular className="w-4 h-4 text-green-600" />
                        <Body1Strong className="text-gray-700">
                          Description
                        </Body1Strong>
                        {sortConfig?.key === "description" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4"
                      onClick={() => handleSort("isRequired")}
                    >
                      <div className="flex items-center gap-2">
                        <ImportantRegular className="w-4 h-4 text-red-600" />
                        <Body1Strong className="text-gray-700">
                          Required
                        </Body1Strong>
                        {sortConfig?.key === "isRequired" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell
                      className="cursor-pointer hover:bg-blue-100/50 transition-colors px-6 py-4"
                      onClick={() => handleSort("modifiedAt")}
                    >
                      <div className="flex items-center gap-2">
                        <CalendarRegular className="w-4 h-4 text-gray-400" />
                        <Body1Strong className="text-gray-700">
                          Updated
                        </Body1Strong>
                        {sortConfig?.key === "modifiedAt" &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUpRegular className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDownRegular className="w-4 h-4 text-blue-600" />
                          ))}
                      </div>
                    </TableHeaderCell>
                    <TableHeaderCell className="px-6 py-4 w-20">
                      <Body1Strong className="text-gray-700">
                        Actions
                      </Body1Strong>
                    </TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getSortedDocuments().map(
                    (document: Document, index: number) => (
                      <TableRow
                        key={document.id}
                        className={`hover:bg-blue-50/30 transition-all duration-200 border-b border-gray-100 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                        } ${document.isNew ? "bg-yellow-50/50" : ""}`}
                      >
                        <TableCell className="px-6 py-4">
                          <Badge
                            appearance="filled"
                            color={document.isNew ? "warning" : "brand"}
                            size="medium"
                            className={`font-semibold ${
                              document.isNew
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {document.isNew ? "NEW" : index + 1}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {isEditMode ? (
                            <Field
                              validationState={
                                errors[document.id]?.title ? "error" : "none"
                              }
                              validationMessage={errors[document.id]?.title}
                            >
                              <Textarea
                                value={document.title}
                                onChange={(e) =>
                                  handleInputChange(
                                    document.id,
                                    "title",
                                    e.target.value
                                  )
                                }
                                className={styles.input}
                              />
                            </Field>
                          ) : (
                            <div className="flex flex-col gap-1">
                              <Text className="text-gray-800 font-medium">
                                {document.title || "No title"}
                              </Text>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {isEditMode ? (
                            <Textarea
                              value={document.description}
                              placeholder="Description"
                              onChange={(e) =>
                                handleInputChange(
                                  document.id,
                                  "description",
                                  e.target.value
                                )
                              }
                              className={styles.input}
                            />
                          ) : (
                            <Body1>
                              {document.description
                                ? document.description
                                : "-"}
                            </Body1>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {isEditMode ? (
                            <div className="flex items-center gap-2">
                              <Checkbox
                                checked={document.isRequired || false}
                                onChange={(e, data) =>
                                  handleInputChange(
                                    document.id,
                                    "isRequired",
                                    !!data.checked
                                  )
                                }
                              />
                              <Text size={200} className="text-gray-600">
                                Required
                              </Text>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {document.isRequired ? (
                                <>
                                  <ShieldCheckmarkRegular className="w-4 h-4 text-red-600" />
                                  <Badge
                                    appearance="filled"
                                    color="danger"
                                    size="small"
                                  >
                                    Yes
                                  </Badge>
                                </>
                              ) : (
                                <>
                                  <ImportantRegular className="w-4 h-4 text-gray-400" />
                                  <Badge
                                    appearance="outline"
                                    color="subtle"
                                    size="small"
                                  >
                                    No
                                  </Badge>
                                </>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <CalendarRegular className="w-4 h-4 text-gray-400" />
                            <Text size={200} className="text-gray-600">
                              {formatDate(document.modifiedAt)}
                            </Text>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Button
                            onClick={() => handleDeleteDocument(document.id)}
                            icon={
                              deletingId === document.id ? (
                                <Spinner size="tiny" />
                              ) : (
                                <DismissFilled />
                              )
                            }
                            size="small"
                            disabled={!isEditMode || deletingId === document.id}
                            appearance="subtle"
                            className="w-8 h-8 hover:bg-red-100 hover:text-red-700 transition-all duration-200 rounded-lg"
                          />
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Footer Section */}
            {documents.length > 0 && (
              <div className="border-t border-gray-200 px-2 py-4">
                <div className="flex items-center justify-between">
                  <Caption1 className="text-gray-700 font-semibold">
                    Showing {documents.length} documents
                  </Caption1>
                </div>
              </div>
            )}

            {/* Empty State */}
            {documents.length === 0 && (
              <div className="text-center py-20 flex flex-col items-center bg-gradient-to-br from-gray-50 to-white">
                <div className="bg-blue-100 rounded-full p-6 mb-6">
                  <DocumentRegular className="w-16 h-16 text-blue-600" />
                </div>
                <Subtitle2 className="mb-3 text-gray-700 font-semibold">
                  No documents found
                </Subtitle2>
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="text-gray-500 max-w-md leading-relaxed mb-6">
                    Get started by creating your first document to manage your
                    organization's documentation.
                  </div>
                  <Button
                    appearance="primary"
                    onClick={addDocument}
                    className="bg-blue-600 hover:bg-blue-700"
                    icon={<AddCircle20Regular />}
                  >
                    Add Your First Document
                  </Button>
                </div>
              </div>
            )}
          </Card>
          <br />

          {/* Save Button */}
          {isEditMode && documents.length > 0 && (
            <div className="flex justify-end">
              <Button
                icon={isSaving ? <Spinner size="tiny" /> : <Save20Regular />}
                appearance="primary"
                onClick={saveAllDocuments}
                disabled={!isEditMode || isSaving || !isFormValid}
                className="bg-green-600 hover:bg-green-700 px-8 py-3"
              >
                {isSaving ? "Saving..." : "Save All Documents"}
              </Button>
            </div>
          )}
        </div>
      </div>
      <Toaster toasterId={toastId} />
      {isLoading && (
        <div className={styles.loadingOverlay}>
          <Spinner />
        </div>
      )}
    </div>
  );
}

export default DocumentManagement;
