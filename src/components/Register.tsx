import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Snackbar,
  Alert,
  CircularProgress,
  Grid,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  registerUser,
  type RegisterData,
  type RegisterResponse,
} from "../services/authService";
import { emailRegex } from "../Constants/ValidationConstants";
import "./LoginStyle.scss";
import "../index.scss";

type RegisterFormData = {
  name: string;
  email: string;
  workplaceName?: string; 
};

interface RegisterProps {
  role: number;
}

const Register: React.FC<RegisterProps> = ({ role }) => {
  const navigate = useNavigate();

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [shouldRedirect, setShouldRedirect] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: { name: "", email: "", workplaceName: "" },
  });

  const registerMutation = useMutation<RegisterResponse, Error, RegisterData>({
    mutationFn: registerUser,
    onSuccess: (data) => {
    
      localStorage.setItem("role", data.role);
      localStorage.setItem("email", data.email);
      localStorage.setItem("name", data.name);

      setSnackbarMessage("User registered successfully!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      setShouldRedirect(true);
    },
    onError: (error) => {
      setSnackbarMessage(error.message || "Registration failed");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    },
  });

  const onSubmit: SubmitHandler<RegisterFormData> = (formData) => {
    const payload: RegisterData = {
      name: formData.name,
      email: formData.email,
      role,
      ...(role === 2 && formData.workplaceName
        ? { workplaceName: formData.workplaceName }
        : {}),
    };
    registerMutation.mutate(payload);
  };

  useEffect(() => {
    if (!snackbarOpen && shouldRedirect) {
      if (role === 1) navigate("/boss-dashboard");
      else if (role === 2) navigate("/employee-dashboard");
      else if (role === 0) navigate("/admin-dashboard");
    }
  }, [snackbarOpen, shouldRedirect, navigate, role]);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      className="box-login"
      ml={{ xs: "6vw", sm: "6vw", xl: "3vw" }}
    >
      <Grid>
        <Paper elevation={24} sx={{ padding: 4, borderRadius: 2 }}>
          <Box textAlign="center" mb={2}>
            <Typography
              className="title"
              sx={{ fontSize: { xs: 30, sm: 35, xl: 42 } }}
              align="center"
            >
              {role === 1
                ? "Create Boss"
                : role === 2
                ? "Create Employee"
                : "Create Admin"}
            </Typography>
          </Box>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box display="flex" flexDirection="column" gap={2}>
              <Controller
                name="name"
                control={control}
                rules={{ required: "Name is required" }}
                render={({ field }) => (
                  <TextField
                    required
                    {...field}
                    label="Name"
                    variant="outlined"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
              <Controller
                name="email"
                control={control}
                rules={{
                  required: "Email is required",
                  pattern: {
                    value: emailRegex,
                    message: "Invalid email format",
                  },
                }}
                render={({ field }) => (
                  <TextField
                    required
                    {...field}
                    label="Email"
                    variant="outlined"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />

              {role === 2 && (
                <Controller
                  name="workplaceName"
                  control={control}
                  rules={{ required: "Workplace is required for Employees" }}
                  render={({ field }) => (
                    <TextField
                      required
                      {...field}
                      label="Workplace"
                      variant="outlined"
                      fullWidth
                      error={!!errors.workplaceName}
                      helperText={errors.workplaceName?.message}
                    />
                  )}
                />
              )}

              <Button
                sx={{ border: 2, borderColor: "transparent" }}
                variant="contained"
                fullWidth
                type="submit"
                disabled={registerMutation.isPending}
                className="btn-auth"
              >
                {registerMutation.isPending ? (
                  <CircularProgress size={24} color="inherit" />
                ) : role === 1 ? (
                  "Create Boss"
                ) : role === 2 ? (
                  "Create Employee"
                ) : (
                  "Create Admin"
                )}
              </Button>
            </Box>
          </form>
        </Paper>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={(_, reason) => {
            if (reason === "clickaway") return;
            setSnackbarOpen(false);
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarSeverity}
            sx={{ width: "100%" }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Grid>
    </Grid>
  );
};

export default Register;
