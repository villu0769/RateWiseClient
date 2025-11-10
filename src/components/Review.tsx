import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Rating,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { submitFeedback, type FeedbackData } from "../services/feedbackService";
import { useForm, Controller } from "react-hook-form";
import "./ReviewStyle.scss";
import "../index.scss";

const MAX_COMMENT_LENGTH = 2000;

type FeedbackFormProps = {
  onSubmitSuccess: () => void;
};

const Review: React.FC<FeedbackFormProps> = ({ onSubmitSuccess }) => {
  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<FeedbackData>({
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const mutation = useMutation<void, Error, FeedbackData>({
    mutationFn: submitFeedback,
    onSuccess: () => {
      onSubmitSuccess();
      reset();
      setSnackbarMessage("Feedback submitted successfully.");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    },
    onError: (error) => {
      setSnackbarMessage(error.message || "An error occurred.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    },
  });

  const onSubmit = (data: FeedbackData) => {
    mutation.mutate(data);
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      ml={{ xs: "7.5vw", sm: "12vw", xl: "22.5vw" }}
    >
      <Grid width={{ xs: "85vw", sm: "76vw", xl: "55vw" }}>
        <Paper elevation={3} sx={{ padding: 4, borderRadius: 2 }}>
          <Typography
            className="title-review"
            p={0}
            sx={{ fontSize: { xs: 26, sm: 39.5, xl: 50 } }}
            textAlign="center"
          >
            Leave Your Feedback
          </Typography>

          <Box mb={2.5} mt={3} textAlign="center">
            <Controller
              name="rating"
              control={control}
              rules={{
                min: {
                  value: 1,
                  message: "Please select at least one star",
                },
              }}
              render={({ field }) => (
                <Rating
                  {...field}
                  value={field.value ?? 0}
                  onChange={(_, value) => field.onChange(value ?? 0)}
                  size="large"
                  className="star"
                />
              )}
            />
            {errors.rating && (
              <Typography color="error" fontSize={12}>
                {errors.rating.message}
              </Typography>
            )}
          </Box>

          <Controller
            name="comment"
            control={control}
            rules={{
              required: "Please write a comment.",
              maxLength: {
                value: MAX_COMMENT_LENGTH,
                message: `Comment must be under ${MAX_COMMENT_LENGTH} characters.`,
              },
            }}
            render={({ field }) => (
              <TextField
                label="Comment"
                required
                multiline
                rows={4}
                fullWidth
                {...field}
                error={!!errors.comment}
                helperText={
                  errors.comment
                    ? errors.comment.message
                    : `${field.value.length}/${MAX_COMMENT_LENGTH} characters`
                }
              />
            )}
          />

          <Button
            className="btn-auth"
            variant="contained"
            fullWidth
            sx={{ mt: 2 , border: 2, borderColor: "transparent" }}
            onClick={handleSubmit(onSubmit)}
            disabled={mutation.status === "pending"}
          >
            {mutation.status === "pending" ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Submit Feedback"
            )}
          </Button>
        </Paper>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity={snackbarSeverity} sx={{ width: "100%" }}>
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Grid>
    </Grid>
  );
};

export default Review;
