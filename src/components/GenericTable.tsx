import React, { useState, useMemo } from "react";
import {
  DataGrid,
  type GridColDef,
  type GridRowId,
  type GridValidRowModel,
  type GridRowModesModel,
  GridRowModes,
  GridActionsCellItem,
  type GridRowEditStopParams,
  type MuiEvent,
} from "@mui/x-data-grid";
import {
  Paper,
  Typography,
  Snackbar,
  Alert,
  Button,
  type AlertColor,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import CustomToolbar from "./CustomToolbar";

interface GenericDataGridProps<T extends GridValidRowModel> {
  title: string;
  rows: T[];
  columns: GridColDef<T>[];
  rowCount: number;
  loading: boolean;
  getRowId: (row: T) => GridRowId;
  onPaginationChange: (page: number, pageSize: number) => void;

  deleteItem?: (id: GridRowId) => Promise<void>;

  snackbar?: {
    open: boolean;
    message: string;
    severity: AlertColor;
  };
  onCloseSnackbar?: () => void;

  showAddButton?: boolean;
  onAddClick?: () => void;

  extraActions?: (params: { id: GridRowId }) => React.ReactNode[];

  rowModesModel?: GridRowModesModel;
  setRowModesModel?: React.Dispatch<React.SetStateAction<GridRowModesModel>>;
  processRowUpdate?: (newRow: T) => Promise<T>;
  onProcessRowUpdateError?: (error: Error) => void;
  onRowEditStop?: (params: GridRowEditStopParams, event: MuiEvent) => void;

  pendingDeleteName?: string;
  confirmDelete?: () => void;
  cancelDelete?: () => void;

  disableRowSelectionOnClick?: boolean;
}

const GenericDataGrid = <T extends GridValidRowModel>({
  title,
  rows,
  columns,
  rowCount,
  loading,
  getRowId,
  onPaginationChange,
  deleteItem,
  snackbar,
  onCloseSnackbar,
  showAddButton,
  onAddClick,
  extraActions,
  rowModesModel,
  setRowModesModel,
  processRowUpdate,
  onProcessRowUpdateError,
  onRowEditStop,
  pendingDeleteName,
  confirmDelete,
  cancelDelete,
  disableRowSelectionOnClick = true,
}: GenericDataGridProps<T>) => {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [pendingDeleteId, setPendingDeleteId] = useState<GridRowId | null>(
    null
  );
  const [filterButtonEl, setFilterButtonEl] =
    useState<HTMLButtonElement | null>(null);

  const handlePaginationChange = (model: {
    page: number;
    pageSize: number;
  }) => {
    setPage(model.page);
    setPageSize(model.pageSize);
    onPaginationChange(model.page, model.pageSize);
  };

  const confirmDeleteAction = async () => {
    if (!pendingDeleteId || !deleteItem) return;
    try {
      await deleteItem(pendingDeleteId);
      confirmDelete && confirmDelete();
    } finally {
      setPendingDeleteId(null);
    }
  };

  const handleSnackbarClose = () => {
    onCloseSnackbar && onCloseSnackbar();
  };

  const updatedColumns = useMemo(() => {
    return columns.map((col) => {
      if (col.field === "actions") {
        return {
          ...col,
          getActions: ({ id }: { id: GridRowId }) => {
            const actions: React.ReactNode[] = [];

            if (rowModesModel && setRowModesModel) {
              const isEdit = rowModesModel[id]?.mode === GridRowModes.Edit;

              if (isEdit) {
                actions.push(
                  <GridActionsCellItem
                    key="save"
                    icon={<SaveIcon />}
                    label="Save"
                    onClick={() =>
                      setRowModesModel({
                        ...rowModesModel,
                        [id]: { mode: GridRowModes.View },
                      })
                    }
                  />,
                  <GridActionsCellItem
                    key="cancel"
                    icon={<CancelIcon />}
                    label="Cancel"
                    onClick={() =>
                      setRowModesModel({
                        ...rowModesModel,
                        [id]: {
                          mode: GridRowModes.View,
                          ignoreModifications: true,
                        },
                      })
                    }
                  />
                );
              } else {
                actions.push(
                  <GridActionsCellItem
                    key="edit"
                    icon={<EditIcon />}
                    label="Edit"
                    onClick={() =>
                      setRowModesModel({
                        ...rowModesModel,
                        [id]: { mode: GridRowModes.Edit },
                      })
                    }
                  />
                );
              }

              if (deleteItem && !isEdit) {
                actions.push(
                  <GridActionsCellItem
                    key="delete"
                    icon={<DeleteIcon />}
                    label="Delete"
                    onClick={() => setPendingDeleteId(id)}
                  />
                );
              }
            } else {
              if (deleteItem) {
                actions.push(
                  <GridActionsCellItem
                    key="delete"
                    icon={<DeleteIcon />}
                    label="Delete"
                    onClick={() => setPendingDeleteId(id)}
                  />
                );
              }
            }

            if (extraActions) {
              actions.push(...extraActions({ id }));
            }

            return actions;
          },
        };
      }
      return col;
    });
  }, [columns, rowModesModel, setRowModesModel, deleteItem, extraActions]);

  return (
    <Paper
      sx={{
        backgroundColor: "rgba(255,255,255,0.75)",
        padding: 5,
        borderRadius: 3,
      }}
    >
      <Typography variant="h4" sx={{ mb: 2.5, color: "#002072" }}>
        {title}
      </Typography>

      <DataGrid
        rows={rows}
        columns={updatedColumns}
        loading={loading}
        getRowId={getRowId}
        disableRowSelectionOnClick={disableRowSelectionOnClick}
        disableColumnMenu
        disableColumnResize
        paginationMode="server"
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={handlePaginationChange}
        rowCount={rowCount}
        pageSizeOptions={[5, 10, 25, 100]}
        {...(onRowEditStop && { onRowEditStop })}
        {...(rowModesModel && { rowModesModel })}
        {...(setRowModesModel && { onRowModesModelChange: setRowModesModel })}
        {...(processRowUpdate && { processRowUpdate })}
        {...(onProcessRowUpdateError && { onProcessRowUpdateError })}
        slots={{ toolbar: CustomToolbar as any }}
        slotProps={{
          toolbar: { showAddButton, onAddClick, setFilterButtonEl },
          panel: { target: filterButtonEl },
        }}
        showToolbar
        sx={{ borderRadius: 4.5 }}
      />

      {snackbar && (
        <Snackbar
          open={snackbar.open}
          onClose={handleSnackbarClose}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity={snackbar.severity}
            sx={{
              width: "100%",
              ...(snackbar.severity === "success" && {
                backgroundColor: "#a9e8c1ff",
                color: "#004d00",
              }),
            }}
            elevation={6}
            variant="filled"
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      )}

      {(pendingDeleteId || pendingDeleteName) && (
        <Snackbar
          sx={{
            "& .MuiSnackbarContent-root": {
              backgroundColor: "rgb(245,245,255)",
              color: "black",
              border: "1px solid #143a81a2",
            },
          }}
          open
          onClose={() => {
            setPendingDeleteId(null);
            cancelDelete && cancelDelete();
          }}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          message={`Delete ${pendingDeleteName ?? "this item"}?`}
          action={
            <>
              <Button
                sx={{ color: "#018b2fff" }}
                size="small"
                onClick={confirmDeleteAction}
              >
                Yes
              </Button>
              <Button
                sx={{ color: "#ff1919ff" }}
                size="small"
                onClick={() => {
                  setPendingDeleteId(null);
                  cancelDelete && cancelDelete();
                }}
              >
                No
              </Button>
            </>
          }
        />
      )}
    </Paper>
  );
};

export default GenericDataGrid;
