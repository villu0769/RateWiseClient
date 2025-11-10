import * as React from "react";
import "./TemplateBuilderStyle.scss";
import "../index.scss";
import "./DashboardStyle.scss";
import { Alert, Box, Button, CircularProgress, ListItem, Paper, Snackbar } from "@mui/material";
import { type TemplateResponse } from "../services/templateService";
import { FormProvider } from "react-hook-form";
import { submitFeedback } from "../services/feedbackService";
import EmployeeQuestion from "./EmployeeQuestion";
import { useTemplate } from "../hooks/useTemplate";
import { useState } from "react";

const Template: React.FC<{
  templateData: TemplateResponse;
}> = ({ templateData }) => {
  const {
    isLoading,
    setIsLoading,
    error,
    setError,
    navigate,
    methods,
    fetchedQuestions,
  } = useTemplate(templateData);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const handleSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      const answers: string[] = Object.values(data.answers).map((answer) =>
        String(answer)
      );
      await submitFeedback(templateData.name, answers);
      navigate("/thank-you");
    } catch (err: any) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <FormProvider {...methods}>
        <Paper
          component="form"
          onSubmit={methods.handleSubmit(handleSubmit)}
          className="templatePaper"
          sx={{
            p: 2.9,
            paddingTop: 2,
            borderRadius: 3,
            backgroundColor: "rgba(255,255,255,0.65)",
            width: { xl: "60%", sm: "79%", xs: "92%" },
            marginLeft: { xl: "20%", sm: "10%", xs: 0 },
          }}
        >
          <Box
            display="flex"
            gap={{ xl: 4, sm: 3, xs: 1.8 }}
            sx={{
              alignItems: "center",
            }}
          >
            <Box
              className="questionBox"
              sx={{
                borderTop: "10px solid rgb(0, 80, 152)",
              }}
            >
              <Box p={{ xl: 2.1, xs: 1.8 }} className="innerQuestionBox">
                <h2>{templateData.name}</h2>
              </Box>
            </Box>
          </Box>
          {isLoading && <CircularProgress />}
          {fetchedQuestions.map((question) => (
            <Box
              key={question.id}
              display="flex"
              gap={{ xl: 4, sm: 3, xs: 1.8 }}
              sx={{
                alignItems: "center",
              }}
            >
              <Box className="questionBox" sx={{ maxHeight: "none" }}>
                <Box
                  p={{ xl: 2.6, xs: 2 }}
                  className="innerQuestionBox"
                  component="div"
                >
                  {isLoading && (
                    <ListItem sx={{ justifyContent: "center" }}>
                      <CircularProgress />
                    </ListItem>
                  )}
                  <EmployeeQuestion question={question} />
                </Box>
              </Box>
            </Box>
          ))}
          <Button
            sx={{
              border: 2,
              borderColor: "transparent",
            }}
            type="submit"
            className="btn-auth"
            variant="contained"
          >
            {"Send"}
          </Button>
        </Paper>
      </FormProvider>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" sx={{ width: "100%" }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Template;
