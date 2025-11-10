import React, { useState, useMemo, useCallback } from "react";
import {
  GridRowModes,
  GridActionsCellItem,
  type GridRowModesModel,
  type GridRowId,
  type GridColDef,
} from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import EditCell from "./EditCell";

import GenericDataGrid from "./GenericTable";
import {
  usePlaces,
  useAddPlace,
  useUpdatePlace,
  useDeletePlace,
} from "../services/placeService";

interface PlaceRow {
  id: number;
  name: string;
  city: string;
  address: string;
  organisationName: string;
  isNew?: boolean;
}

const PlacesTable: React.FC = () => {
  const [unsavedRows, setUnsavedRows] = useState<PlaceRow[]>([]);
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});
  const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const { data = { items: [], totalCount: 0 }, isLoading } = usePlaces(
    pagination.page + 1,
    pagination.pageSize
  );

  const addPlace = useAddPlace();
  const updatePlace = useUpdatePlace();
  const deletePlace = useDeletePlace();

  const rows = useMemo(() => {
    const fetched = data.items.map((place) => ({
      id: place.id,
      name: place.name,
      city: place.city,
      address: place.address,
      organisationName: place.organisationName,
      isNew: false,
    }));
    return [...unsavedRows, ...fetched];
  }, [data.items, unsavedRows]);

  const handleEditClick = useCallback((id: GridRowId) => {
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: "name" },
    }));
  }, []);

  const handleSaveClick = useCallback((id: GridRowId) => {
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.View },
    }));
  }, []);

  const handleCancelClick = useCallback(
    (id: GridRowId) => {
      const isNew = unsavedRows.find((r) => r.id === id)?.isNew;
      if (isNew) {
        setUnsavedRows((prev) => prev.filter((r) => r.id !== id));
      }
      setRowModesModel((prev) => ({
        ...prev,
        [id]: { mode: GridRowModes.View, ignoreModifications: true },
      }));
    },
    [unsavedRows]
  );

  const processRowUpdate = useCallback(
    async (newRow: PlaceRow) => {
      const payload = {
        name: newRow.name.trim(),
        city: newRow.city.trim(),
        address: newRow.address.trim(),
        organisationName: newRow.organisationName.trim(),
      };

      if (newRow.isNew) {
        await addPlace.mutateAsync(payload);
        setUnsavedRows((prev) => prev.filter((r) => r.id !== newRow.id));
        setSnackbar({
          open: true,
          message: "Place added successfully",
          severity: "success",
        });
      } else {
        await updatePlace.mutateAsync({ id: newRow.id, ...payload });
        setSnackbar({
          open: true,
          message: "Place updated successfully",
          severity: "success",
        });
      }

      return { ...newRow, isNew: false };
    },
    [addPlace, updatePlace]
  );

  const onProcessRowUpdateError = useCallback((error: Error) => {
    setSnackbar({ open: true, message: error.message, severity: "error" });
  }, []);

  const handleAddClick = useCallback(() => {
    const id = -Math.floor(Math.random() * 1000000);
    const newRow: PlaceRow = {
      id,
      name: "",
      city: "",
      address: "",
      organisationName: "",
      isNew: true,
    };
    setUnsavedRows((prev) => [newRow, ...prev]);
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: "name" },
    }));
  }, []);

  const handleDelete = useCallback(
    async (id: GridRowId) => {
      try {
        await deletePlace.mutateAsync(id);
        setSnackbar({
          open: true,
          message: "Place deleted successfully",
          severity: "success",
        });
      } catch (error: any) {
        setSnackbar({
          open: true,
          message: error.message || "Delete failed",
          severity: "error",
        });
      }
    },
    [deletePlace]
  );

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handlePaginationChange = useCallback((page: number, pageSize: number) => {
    setPagination({ page, pageSize });
  }, []);

  const columns: GridColDef<PlaceRow>[] = useMemo(
    () => [
      {
        field: "name",
        headerName: "Name",
        flex: 1,
        editable: true,
        headerAlign: "center" as const,
        renderEditCell: (params) => (
          <EditCell field="name" id={params.id} value={params.value} api={params.api} />
        ),
      },
      {
        field: "city",
        headerName: "City",
        flex: 1,
        editable: true,
        headerAlign: "center" as const,
        renderEditCell: (params) => (
          <EditCell field="city" id={params.id} value={params.value} api={params.api} />
        ),
      },
      {
        field: "address",
        headerName: "Address",
        flex: 1,
        editable: true,
        headerAlign: "center" as const,
        renderEditCell: (params) => (
          <EditCell field="address" id={params.id} value={params.value} api={params.api} />
        ),
      },
      {
        field: "organisationName",
        headerName: "Organisation",
        flex: 1,
        editable: true,
        headerAlign: "center" as const,
        renderEditCell: (params) => (
          <EditCell field="organisationName" id={params.id} value={params.value} api={params.api} />
        ),
      },
      {
        field: "actions",
        type: "actions",
        headerName: "Actions",
        flex: 1,
        headerAlign: "center" as const,
        getActions: ({ id }) => {
          const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;
          return isInEditMode
            ? [
                <GridActionsCellItem
                  key="save"
                  icon={<SaveIcon color="primary" />}
                  label="Save"
                  onClick={() => handleSaveClick(id)}
                />,
                <GridActionsCellItem
                  key="cancel"
                  icon={<CancelIcon color="error" />}
                  label="Cancel"
                  onClick={() => handleCancelClick(id)}
                />,
              ]
            : [
                <GridActionsCellItem
                  key="edit"
                  icon={<EditIcon color="primary" />}
                  label="Edit"
                  onClick={() => handleEditClick(id)}
                />,
                <GridActionsCellItem
                  key="delete"
                  icon={<DeleteIcon color="error" />}
                  label="Delete"
                  onClick={() => handleDelete(id)}
                />,
              ];
        },
      },
    ],
    [rowModesModel, handleSaveClick, handleCancelClick, handleEditClick, handleDelete]
  );

  return (
    <GenericDataGrid
      title="All Places"
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      rowCount={data.totalCount + unsavedRows.length}
      loading={isLoading}
      onPaginationChange={handlePaginationChange}
      showAddButton
      onAddClick={handleAddClick}
      deleteItem={handleDelete}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      processRowUpdate={processRowUpdate}
      onProcessRowUpdateError={onProcessRowUpdateError}
      disableRowSelectionOnClick
      snackbar={snackbar}
      onCloseSnackbar={handleCloseSnackbar}
    />
  );
};

export default PlacesTable;
