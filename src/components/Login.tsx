import React, { useState, useEffect } from "react";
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
import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import PasswordField from "./PasswordField";
import "./LoginStyle.scss";
import "../index.scss";
import { emailRegex } from "../Constants/ValidationConstants";

type LoginFormData = {
  email: string;
  password: string;
};

interface LoginResponse {
  token: string;
  role: string;
}

const Login: React.FC = () => {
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
  } = useForm<LoginFormData>({
    defaultValues: { email: "", password: "" },
  });

  const handleSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const loginMutation: UseMutationResult<LoginResponse, Error, LoginFormData> =
    useMutation({
      mutationFn: loginUser,
      onSuccess: (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        handleSnackbar("Successfully logged in", "success");
        setShouldRedirect(true);
      },
      onError: (error) => {
        handleSnackbar(error.message || "Invalid email or password", "error");
      },
    });

  const onSubmit: SubmitHandler<LoginFormData> = (data) => {
    loginMutation.mutate(data);
  };

  useEffect(() => {
    if (!snackbarOpen && shouldRedirect) {
      const role = localStorage.getItem("role");
      if (role == "Employee") navigate("/employee-dashboard");
      else if (role == "Boss") navigate("/boss-dashboard");
      else if (role == "Admin") navigate("/admin-dashboard");
    }
  }, [snackbarOpen, shouldRedirect, navigate]);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      className="box-login"
    >
      <Grid>
        <Paper elevation={24} sx={{ padding: 4, borderRadius: 2 }}>
          <Box textAlign="center" mb={2}>
            <img src="big logo.png" alt="Logo" className="logo" />
          </Box>

          <Typography
            className="title"
            sx={{ fontSize: { xs: 30, sm: 35, xl: 42 } }}
            align="center"
            gutterBottom
          >
            Sign in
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
                    message: "Please enter a valid email",
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    variant="outlined"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    className="input"
                  />
                )}
              />

              <PasswordField
                name="password"
                control={control}
                label="Password"
                rules={{ required: "Password is required" }}
                error={errors.password}
                helperText={errors.password?.message}
              />

              <Button
                sx={{ border: 2, borderColor: "transparent" }}
                variant="contained"
                fullWidth
                type="submit"
                disabled={loginMutation.isPending}
                className="btn-auth"
              >
                {loginMutation.isPending ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Sign in"
                )}
              </Button>
            </Box>
          </form>
          <Box
            display="flex"
            justifyContent="space-between"
            width="100%"
            mt={1.7}
          >
            <Link
              component="button"
              variant="body2"
              onClick={() => {
                navigate("/help-form");
              }}
              sx={{
                textAlign: "left",
                fontSize: { xs: "0.75rem", xl: "1.05rem" },
              }}
              className="btn-pass"
            >
              Need help?
            </Link>

            <Link
              component="button"
              variant="body2"
              onClick={() => navigate("/forgot-password")}
              sx={{
                textAlign: "right",
                fontSize: { xs: "0.8rem", xl: "1.1rem" },
              }}
              className="btn-pass"
            >
              Forgotten password?
            </Link>
          </Box>
        </Paper>
      </Grid>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={1500}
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
  );
};

export default Login;
