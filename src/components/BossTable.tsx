import React, { useState } from "react";
import { type GridColDef, type GridRowId } from "@mui/x-data-grid";
import { useBosses, useDeleteBoss, type Boss } from "../services/bossService";
import GenericDataGrid from "./GenericTable";
import { useQueryClient } from "@tanstack/react-query";
const BossTable: React.FC = () => {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });
const queryClient = useQueryClient();
  const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });

  const { data, isLoading, isError, error } = useBosses(
    pagination.page + 1,
    pagination.pageSize
  );
  const deleteBoss = useDeleteBoss();

  const handleDelete = async (id: GridRowId) => {
    return new Promise<void>((resolve, reject) => {
      deleteBoss.mutate(id, {
        onSuccess: () => {
        queryClient.invalidateQueries({

          queryKey: ["boss", pagination.page + 1, pagination.pageSize],

        });
          setSnackbar({
            open: true,
            message: "Boss deleted",
            severity: "success",
          });
          resolve();
        },
        onError: (err: any) => {
          setSnackbar({
            open: true,
            message: err.message || "Delete failed",
            severity: "error",
          });
          reject();
        },
      });
    });
  };

  const columns: GridColDef<Boss>[] = [
    { field: "name", headerName: "Name", flex: 1, headerAlign: "center" },
    { field: "email", headerName: "Email", flex: 1, headerAlign: "center" },
    {
      field: "organisationName",
      headerName: "Organisation",
      flex: 1,
      headerAlign: "center",
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      flex: 1,
      headerAlign: "center",
    },
  ];

  if (isError) return <div>Error: {error?.message}</div>;

  return (
    <GenericDataGrid<Boss>
      title="All Bosses"
      rows={data?.data.items ?? []}
      columns={columns}
      rowCount={data?.data.totalCount ?? 0}
      loading={isLoading}
      getRowId={(r) => r.id}
      onPaginationChange={(page, size) =>
        setPagination({ page, pageSize: size })
      }
      deleteItem={handleDelete}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar((prev) => ({ ...prev, open: false }))}
    />
  );
};

export default BossTable;
