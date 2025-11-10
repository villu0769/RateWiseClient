import * as React from "react";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import "./DashboardStyle.scss";
import "../index.scss";
import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  MenuItem,
  Pagination,
  Select,
  Snackbar,
  Typography,
} from "@mui/material";
import TemplateBuilder from "./TemplateBuilder";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addNewTemplate,
  deleteTemplateById,
  fetchTemplates,
  type PaginatedTemplates,
  type TemplateResponse,
} from "../services/templateService";
import DeleteIcon from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";

const pages = ["Templates", "TemplateBuilder"] as const;
type Page = (typeof pages)[number];

const TemplatesList: React.FC<{ role: string }> = ({ role }) => {
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState<Page>("Templates");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [currentTemplates, setCurrentTemplates] = useState<TemplateResponse[]>(
    []
  );
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
  });
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { data, isLoading, error, isFetching } = useQuery<PaginatedTemplates>({
    queryKey: ["templates", pageNumber, pageSize],
    queryFn: () => fetchTemplates(pageNumber, pageSize),
  });

  const handlePageChange = (newPage: number) => {
    setPageNumber(newPage);
  };
  const handlePageSizeChange = (value: number) => {
    const newSize = Number(value);
    setPageSize(newSize);
    setPageNumber(1);
  };
  const handleBackFromBuilder = () => {
    setSelectedPage("Templates");
  };
  useEffect(() => {
    if (data) {
      setCurrentTemplates(data.templates);
    }
  }, [data]);
  const totalPages = data?.totalCount
    ? Math.ceil(data.totalCount / pageSize)
    : 0;

  const showingFrom = data ? (pageNumber - 1) * pageSize + 1 : 0;
  const showingTo = data ? Math.min(pageNumber * pageSize, data.totalCount) : 0;
  const totalItems = data?.totalCount || 0;
  const [templateToOpen, setTemplateToOpen] = useState<TemplateResponse>({
    id: 0,
    name: "",
    questionIds: [],
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (templateId: number) => deleteTemplateById(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
    },
    onError: (error) => {
      setSnackbar({
        open: true,
        message: "Error deleting template: " + error.message,
      });
    },
  });

  const addNewTemplateMutation = useMutation<TemplateResponse, Error>({
    mutationFn: addNewTemplate,
    onSuccess: (createdTemplate) => {
      setTemplateToOpen(createdTemplate);
      setSelectedPage("TemplateBuilder");
      queryClient.invalidateQueries({ queryKey: ["templates"] });
    },
    onError: (error) => {
      alert("Error creating template: " + error.message);
    },
  });

  const askToDeleteTemplate = (id: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPendingDeleteId(id);
    setSnackbar({
      open: true,
      message: "Are you sure you want to delete this template?",
    });
  };

  const handleAddNewTemplate = () => {
    addNewTemplateMutation.mutate();
  };

  const confirmDeleteTemplate = () => {
    if (!pendingDeleteId) return;
    deleteTemplateMutation.mutate(pendingDeleteId, {
      onSuccess: () => {
        setSnackbar({
          open: false,
          message: "",
        });
        setPendingDeleteId(null);
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error?.message || "Failed to delete template.",
        });
      },
    });
  };

  const openTemplate = (index: number) => {
    if (role == "Boss") {
      setTemplateToOpen(currentTemplates[index]);
      setSelectedPage("TemplateBuilder");
    } else {
      navigate("/template", {
        state: {
          templateData: currentTemplates[index],
        },
      });
    }
  };

  const undoDelete = () => {
    setSnackbar({
      open: false,
      message: "",
    });
    setPendingDeleteId(null);
  };

  const pageContent: Record<Page, React.ReactNode> = {
    Templates: (
      <>
        {" "}
        {role == "Boss" && (
          <Box sx={{ width: "100%", paddingLeft: "9%", textAlign: "left" }}>
            <Button
              sx={{
                border: 2,
                borderColor: "transparent",
                width: "fit-content",
                marginBottom: 3,
              }}
              className="btn-auth"
              variant="contained"
              onClick={handleAddNewTemplate}
              disabled={addNewTemplateMutation.isPending}
            >
              {addNewTemplateMutation.isPending
                ? "Creating..."
                : "+ Add a new template"}
            </Button>
          </Box>
        )}
        <Box
          sx={{
            width: "82%",
            marginLeft: "9%",
            bgcolor: "background.paper",
            borderRadius: 3,
          }}
        >
          <nav>
            <List sx={{ paddingLeft: "2%", paddingRight: "2%" }}>
              {isLoading && (
                <ListItem sx={{ justifyContent: "center" }}>
                  <CircularProgress />
                </ListItem>
              )}

              {error && (
                <ListItem>
                  <Alert severity="error">{error.message}</Alert>
                </ListItem>
              )}
              {currentTemplates.map((template, index) => (
                <ListItem
                  key={template.id}
                  sx={{
                    borderBottom: "1px solid rgba(0,26,50,0.4)",
                    padding: 0.7,
                  }}
                >
                  <ListItemButton
                    component="div"
                    onClick={() => openTemplate(index)}
                  >
                    <ListItemText primary={template.name} />
                  </ListItemButton>
                  {role == "Boss" && (
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={askToDeleteTemplate(template.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </ListItem>
              ))}
            </List>
          </nav>
          {data && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
                p: 2,
                mt: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Page {pageNumber} of {totalPages}
              </Typography>

              <Pagination
                count={totalPages}
                page={pageNumber}
                onChange={(_, page) => handlePageChange(page)}
                color="primary"
                disabled={isFetching}
              />
              <Typography variant="body2" color="text.secondary">
                Showing {showingFrom}-{showingTo} of {totalItems} templates
                {isFetching && " (Loading...)"}
              </Typography>
              <Select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(e.target.value)}
                size="small"
                sx={{
                  width: "fit-content",
                  height: "32px",
                }}
                disabled={isFetching}
              >
                <MenuItem value={5}>5</MenuItem>
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={25}>25</MenuItem>
                <MenuItem value={50}>50</MenuItem>
              </Select>
            </Box>
          )}
        </Box>
      </>
    ),
    TemplateBuilder: (
      <>
        <TemplateBuilder
          templateData={templateToOpen}
          onBack={handleBackFromBuilder}
        />
      </>
    ),
  };

  return (
    <>
      {pageContent[selectedPage]}
      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        sx={{
          "& .MuiSnackbarContent-root": {
            backgroundColor: "rgb(245,245,255)",
            color: "black",
            border: "1px solid #143a81a2",
          },
        }}
        onClose={undoDelete}
        autoHideDuration={6000}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        action={
          <>
            <Button
              sx={{ color: "#018b2fff" }}
              size="small"
              onClick={confirmDeleteTemplate}
            >
              Yes
            </Button>
            <Button
              sx={{ color: "#ff1919ff" }}
              size="small"
              onClick={undoDelete}
            >
              No
            </Button>
          </>
        }
      />
    </>
  );
};

export default TemplatesList;
