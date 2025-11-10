import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Link,
  Grid,
  Paper,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { forgottenPassword } from "../services/authService";
import "../index.scss";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ForgotPasswordFormData = {
  email: string;
};

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: "",
    },
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const resetMutation = useMutation({
    mutationFn: (email: string) => forgottenPassword(email),
    onSuccess: () => {
      setSnackbar({
        open: true,
        message: "If this email is registered, a reset link has been sent.",
        severity: "success",
      });
    },
    onError: (error: any) => {
      setSnackbar({
        open: true,
        message: error.message || "Failed to send reset link",
        severity: "error",
      });
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    resetMutation.mutate(data.email);
  };

  return (
    <Grid
      className="box-forgot"
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      ml={{ xs: "7.5vw", sm: "12vw", xl: "34vw" }}
    >
      <Grid width={{ xs: "85vw", sm: "76vw", xl: "32vw" }}>
        <Paper sx={{ p: 4, borderRadius: 2 }} elevation={24}>
          <Box textAlign="center" mb={2}>
            <img src="big logo.png" alt="Logo" className="logo" />
          </Box>

          <Typography
            className="title"
            sx={{ fontSize: { xs: 27, sm: 32, xl: 37 } }}
            align="center"
            gutterBottom
          >
            Forgotten Password
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box display="flex" flexDirection="column" gap={2}>
              <Controller
                name="email"
                control={control}
                rules={{
                  required: "Email is required",
                  pattern: {
                    value: emailRegex,
                    message: "Enter a valid email",
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    variant="outlined"
                    fullWidth
                    className="input"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />

              <Button
                sx={{ border: 2, borderColor: "transparent" }}
                variant="contained"
                fullWidth
                type="submit"
                disabled={resetMutation.isPending}
                className="btn-auth"
              >
                {resetMutation.isPending ? (
                  <CircularProgress size={24} />
                ) : (
                  "Send Reset Link"
                )}
              </Button>

              <Link
                component="button"
                variant="body2"
                onClick={() => navigate("/login")}
                sx={{ alignSelf: "flex-end", fontSize: { xl: "1rem" } }}
                className="btn-back"
              >
                Back to Sign In
              </Link>
            </Box>
          </form>
        </Paper>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Grid>
  );
};

export default ForgotPassword;
