import React, { useState, useMemo, useCallback} from "react";
import {
  GridRowModes,
  type GridRowModesModel,
  type GridRowId,
  type GridColDef,
  GridActionsCellItem,
} from "@mui/x-data-grid";
import {
  useOrganisations,
  useAddOrganisation,
  useUpdateOrganisation,
  useDeleteOrganisation,
} from "../services/organisationService";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import GenericDataGrid from "./GenericTable";
import EditCell from "./EditCell";

interface OrganisationRow {
  companyId: number;
  name: string;
  bossEmail?: string;
  isNew?: boolean;
}

const OrganisationTable: React.FC = () => {
  const [unsavedRows, setUnsavedRows] = useState<OrganisationRow[]>([]);
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});
  const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const { data = { items: [], totalCount: 0 }, isLoading } = useOrganisations(
    pagination.page + 1,
    pagination.pageSize
  );
  const addOrganisation = useAddOrganisation();
  const updateOrganisation = useUpdateOrganisation();
  const deleteOrganisation = useDeleteOrganisation();

  const rows = useMemo(() => {
    const fetched = data.items.map((org) => ({
      companyId: org.id,
      name: org.name,
      bossEmail: org.bossEmails?.[0] ?? "",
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
      const isNew = unsavedRows.find((r) => r.companyId === id)?.isNew;
      if (isNew) {
        setUnsavedRows((prev) => prev.filter((r) => r.companyId !== id));
      }
      setRowModesModel((prev) => ({
        ...prev,
        [id]: { mode: GridRowModes.View, ignoreModifications: true },
      }));
    },
    [unsavedRows]
  );

  const processRowUpdate = useCallback(
    async (newRow: OrganisationRow) => {
      const emails = newRow.bossEmail
        ? newRow.bossEmail
            .split(",")
            .map((e) => e.trim())
            .filter((e) => e.length > 0)
        : [];
      if (newRow.isNew) {
        await addOrganisation.mutateAsync({
          name: newRow.name.trim(),
          bossEmails: emails,
        });
        setUnsavedRows((prev) =>
          prev.filter((r) => r.companyId !== newRow.companyId)
        );
        setSnackbar({
          open: true,
          message: "Organisation added successfully",
          severity: "success",
        });
      } else {
        await updateOrganisation.mutateAsync({
          id: newRow.companyId,
          name: newRow.name.trim(),
          bossEmails: emails,
        });
        setSnackbar({
          open: true,
          message: "Organisation updated successfully",
          severity: "success",
        });
      }

      return { ...newRow, isNew: false };
    },
    [addOrganisation, updateOrganisation]
  );

  const onProcessRowUpdateError = useCallback((error: Error) => {
    setSnackbar({ open: true, message: error.message, severity: "error" });
  }, []);

  const onRowEditStop = useCallback(() => {}, []);

  const handleAddClick = useCallback(() => {
    const id = -Math.floor(Math.random() * 1000000);
    const newRow: OrganisationRow = {
      companyId: id,
      name: "",
      bossEmail: "",
      isNew: true,
    };
    setUnsavedRows((prev) => [newRow, ...prev]);
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: "name" },
    }));
  }, []);

  const handleDelete = useCallback(
    async (id: GridRowId): Promise<void> => {
      try {
        await deleteOrganisation.mutateAsync(id);
        setSnackbar({
          open: true,
          message: "Organisation deleted successfully",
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
    [deleteOrganisation]
  );

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const columns: GridColDef<OrganisationRow>[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      editable: true,
      headerAlign: "center",
      renderEditCell: (params) => (
        <EditCell
          field="name"
          id={params.id}
          value={params.value}
          api={params.api}
        />
      ),
    },
    {
      field: "bossEmail",
      headerName: "Boss Email",
      flex: 1,
      editable: true,
      headerAlign: "center",
      renderEditCell: (params) => (
        <EditCell
          field="bossEmail"
          id={params.id}
          value={params.value}
          api={params.api}
        />
      ),
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      headerAlign: "center",
      flex: 1,
      getActions: ({ id }) => {
        const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;

        if (isInEditMode) {
          return [
            <GridActionsCellItem
              key="save"
              icon={<SaveIcon color="primary" />}
              label="Save"
              onClick={() => handleSaveClick(id)}
              showInMenu={false}
            />,
            <GridActionsCellItem
              key="cancel"
              icon={<CancelIcon color="error" />}
              label="Cancel"
              onClick={() => handleCancelClick(id)}
              showInMenu={false}
            />,
          ];
        } else {
          return [
            <GridActionsCellItem
              key="edit"
              icon={<EditIcon color="primary" />}
              label="Edit"
              onClick={() => handleEditClick(id)}
              showInMenu={false}
            />,
            <GridActionsCellItem
              key="delete"
              icon={<DeleteIcon color="error" />}
              label="Delete"
              onClick={() => handleDelete(id)}
              showInMenu={false}
            />,
          ];
        }
      },
    },
  ];

  return (
    <GenericDataGrid
      title="All Organisations"
      rows={rows}
      columns={columns}
      getRowId={(row) => row.companyId}
      rowCount={data.totalCount + unsavedRows.length}
      loading={isLoading}
      onPaginationChange={(page, pageSize) => setPagination({ page, pageSize })}
      showAddButton
      onAddClick={handleAddClick}
      deleteItem={handleDelete}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      onRowEditStop={onRowEditStop}
      processRowUpdate={processRowUpdate}
      onProcessRowUpdateError={onProcessRowUpdateError}
      disableRowSelectionOnClick
      snackbar={snackbar}
      onCloseSnackbar={handleCloseSnackbar}
    />
  );
};
export default OrganisationTable;