import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Grid,
  Paper,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import "../index.scss";
import { submitHelpRequest } from "../services/helpFormService";
import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { emailRegex } from "../Constants/ValidationConstants";

export type HelpFormData = {
  email: string;
  name: string;
  message: string;
};

const HelpForm: React.FC = () => {
  const navigate = useNavigate();

  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState("");
  const [snackbarSeverity, setSnackbarSeverity] = React.useState<
    "success" | "error"
  >("success");

  const [shouldRedirect, setShouldRedirect] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<HelpFormData>({
    defaultValues: { email: "", name: "", message: "" },
  });

  const handleSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const helpFormMutation: UseMutationResult<void, Error, HelpFormData> =
    useMutation({
      mutationFn: submitHelpRequest,
      onSuccess: () => {
        handleSnackbar(
          "Thank you for your message! We'll get back to you soon!",
          "success"
        );
        setShouldRedirect(true);
      },
      onError: (error: Error) => {
        handleSnackbar(
          error.message || "Failed to submit form. Please try again.",
          "error"
        );
      },
    });

  const onSubmit: SubmitHandler<HelpFormData> = (data) => {
    helpFormMutation.mutate(data);
  };

  useEffect(() => {
    if (!snackbarOpen && shouldRedirect) {
      const role = localStorage.getItem("role");
      if (role == "Employee") navigate("/employee-dashboard");
      else if (role == "Boss") navigate("/boss-dashboard");
      else navigate("/admin-dashboard");
    }
  }, [snackbarOpen, shouldRedirect, navigate]);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      ml={{ xs: "6vw", sm: "14vw", xl: "22.5vw" }}
    >
      <Grid width={{ xs: "88vw", sm: "72vw", xl: "55vw" }}>
        <Paper sx={{ p: 3, borderRadius: 2 }} elevation={24}>
          <Box textAlign="center" mb={1.3}>
            <img src="big logo.png" alt="Logo" className="logo" />
          </Box>

          <Typography
            className="title"
            sx={{ fontSize: { xs: 27, sm: 32, xl: 37 } }}
            align="center"
          >
            Contact us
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
                    required
                    label="Email"
                    variant="outlined"
                    fullWidth
                    className="input"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    disabled={helpFormMutation.isPending}
                  />
                )}
              />
              <Controller
                name="name"
                control={control}
                rules={{
                  required: "Name is required",
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    required
                    label="Name"
                    variant="outlined"
                    fullWidth
                    className="input"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    disabled={helpFormMutation.isPending}
                  />
                )}
              />
              <Controller
                name="message"
                control={control}
                rules={{
                  required: "Message is required",
                  maxLength: {
                    value: 1000,
                    message: `Comment must be under 1000 characters.`,
                  },
                }}
                render={({ field }) => (
                  <TextField
                    label="Message"
                    required
                    multiline
                    rows={4}
                    fullWidth
                    {...field}
                    className="input"
                    error={!!errors.message}
                    helperText={
                      errors.message
                        ? errors.message.message
                        : `${
                            field.value ? field.value.length : 0
                          }/1000 characters`
                    }
                    disabled={helpFormMutation.isPending}
                  />
                )}
              />
              <Button
                sx={{ border: 2, borderColor: "transparent" }}
                variant="contained"
                fullWidth
                type="submit"
                className="btn-auth"
                disabled={helpFormMutation.isPending}
                startIcon={
                  helpFormMutation.isPending ? (
                    <CircularProgress size={20} />
                  ) : null
                }
              >
                {helpFormMutation.isPending ? "Sending..." : "Send"}
              </Button>
            </Box>
          </form>
        </Paper>
      </Grid>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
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

export default HelpForm;
