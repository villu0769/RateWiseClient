import type { GridRowId } from "@mui/x-data-grid/models";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { emailRegex } from "../Constants/ValidationConstants";
import { TextField } from "@mui/material";

const EditCell: React.FC<{
  field:
    | "name"
    | "bossEmail"
    | "city"
    | "address"
    | "organisationName"
    | "id"
    | "isNew";
  id: GridRowId;
  value: string;
  api: any;
}> = ({ field, id, value, api }) => {
  const row = api.getRow(id);

  if (field === "organisationName" && !row?.isNew) {
    return <span>{value}</span>;
  }
  const {
    control,
    watch,
    formState: { errors },
  } = useForm<{ [key: string]: string }>({
    defaultValues: { [field]: value || "" },

    mode: "onChange",
  });

  const watchedValue = watch(field);

  useEffect(() => {
    api.setEditCellValue(
      { id, field, value: watchedValue },
      (e: { defaultMuiPrevented: any }) => {
        if (e.defaultMuiPrevented) return false;
        return true;
      }
    );
  }, [watchedValue, api, id, field]);

  const rulesMap: Record<string, any> = {
    name: {
      required: "Name is required",
    },
    city: {
      required: "City is required",
    },
    address: {
      required: "Address is required",
    },
    organisationName: {
      required: "Organisation name is required",
    },
    bossEmail: {
      required: "Email is required",
      validate: (val: string) => {
        if (!val) return true;
        const emails = val.split(",").map((e) => e.trim());
        return emails.some((e) => !emailRegex.test(e))
          ? "Invalid email(s) detected"
          : true;
      },
    },
  };

  const rules = rulesMap[field] || {};

  return (
    <Controller
      name={field}
      control={control}
      rules={rules}
      render={({ field: controllerField }) => (
        <TextField
          {...controllerField}
          error={!!errors[field]}
          helperText={errors[field]?.message}
          variant="standard"
          fullWidth
          autoFocus={field === "name"}
        />
      )}
    />
  );
};
export default EditCell;
