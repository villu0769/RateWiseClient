import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  Paper,
  Typography,
  Snackbar,
  Alert,
} from "@mui/material";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";
import PasswordField from "./PasswordField";
import "../index.scss";
import { passwordRegex } from "../Constants/ValidationConstants";

interface ResetFormData {
  password: string;
  confirmPassword: string;
}

interface ResetPasswordResponse {
  message: string;
}

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetFormData>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [shouldRedirect, setShouldRedirect] = useState(false);

  const handleSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const mutation: UseMutationResult<
    ResetPasswordResponse,
    Error,
    ResetFormData,
    void
  > = useMutation({
    mutationFn: async (data) => {
      if (!token) throw new Error("Reset token is missing");
      return await resetPassword(token, data.password);
    },
    onSuccess: (response) => {
      handleSnackbar(response.message, "success");
      setShouldRedirect(true);
    },
    onError: (error) => {
      handleSnackbar(error.message, "error");
    },
  });

  const onSubmit: SubmitHandler<ResetFormData> = (data) => {
    mutation.mutate(data);
  };

  useEffect(() => {
    if (!snackbarOpen && shouldRedirect) {
      navigate("/login");
    }
  }, [snackbarOpen, shouldRedirect, navigate]);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      ml={{ xs: "7.5vw", sm: "12vw", xl: "34vw" }}
    >
      <Grid width={{ xs: "85vw", sm: "76vw", xl: "32vw" }}>
        <Paper elevation={24} sx={{ padding: 4, borderRadius: 2 }}>
          <Box textAlign="center" mb={2}>
            <img src="big logo.png" alt="Logo" className="logo" />
          </Box>

          <Typography
            className="title"
            sx={{ fontSize: { xs: 27, sm: 32, xl: 37 } }}
            align="center"
            gutterBottom
          >
            Reset Password
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box display="flex" flexDirection="column" gap={2}>
              <PasswordField
                name="password"
                control={control}
                label="New Password"
                rules={{
                  required: "New password is required",
                  pattern: {
                    value: passwordRegex,
                    message:
                      "Password must include uppercase, lowercase, number,special character and must be at least 8 characters long",
                  },
                }}
                error={errors.password}
                helperText={errors.password?.message}
              />

              <PasswordField
                name="confirmPassword"
                control={control}
                label="Confirm Password"
                rules={{
                  required: "Please confirm your password",
                  validate: (value: string) =>
                    value === watch("password") || "Passwords do not match",
                }}
                error={errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
              />

              <Button
                sx={{ border: 2, borderColor: "transparent" }}
                variant="contained"
                fullWidth
                type="submit"
                className="btn-auth"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Reset Password"
                )}
              </Button>
            </Box>
          </form>
        </Paper>
      </Grid>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason === "clickaway") return;
          setSnackbarOpen(false);
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbarSeverity} sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Grid>
  );
};

export default ResetPassword;
