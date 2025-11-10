import * as React from "react";
import "./TemplateBuilderStyle.scss";
import "../index.scss";
import "./DashboardStyle.scss";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  ListItem,
  Paper,
  TextField,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import BossQuestion from "./BossQuestion";
import {
  updateTemplateById,
  type TemplateResponse,
} from "../services/templateService";
import {
  createQuestion,
  updateQuestionById,
  type QuestionData,
} from "../services/questionsService";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { FormProvider } from "react-hook-form";
import { useTemplate } from "../hooks/useTemplate";

const debounce_delay = 300;

const TemplateBuilder: React.FC<{
  templateData: TemplateResponse;
  onBack: Function;
}> = ({ templateData, onBack }) => {
  const { isLoading, error, setError, methods, fetchedQuestions } =
    useTemplate(templateData);

  const [templateName, setTemplateName] = useState(templateData.name);
  const [selectedBoxNumber, setSelectedBox] = useState(1);
  const [savingStatus, setSavingStatus] = useState("⠀");

  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateTemplateName = async () => {
      if (templateName.length === 0 || templateName === templateData.name) {
        return;
      }
      try {
        await updateTemplateById(
          templateData.id,
          templateName,
          templateData.questionIds
        );
        setSavingStatus("All changes saved.");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update template"
        );
      }
    };

    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
    }

    if (templateData.name !== templateName) {
      setSavingStatus("Saving changes...");
      debounceTimerRef.current = window.setTimeout(() => {
        updateTemplateName();
      }, debounce_delay);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [templateName]);

  const handleQuestionChange = async (
    updatedQuestion: QuestionData,
    index: number
  ) => {
    setSavingStatus("Saving changes...");

    try {
      fetchedQuestions[index] = updatedQuestion;
      await updateQuestionById(updatedQuestion);
      setSavingStatus("All changes saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update question"
      );
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    setSavingStatus("Saving changes...");
    try {
      const updatedQuestions = fetchedQuestions.filter(q => q.id !== id);
      const updatedQuestionIds = templateData.questionIds.filter(q => q !== id);
      await updateTemplateById(
        templateData.id,
        templateName,
        updatedQuestionIds
      );
      fetchedQuestions.length = 0;
      fetchedQuestions.push(...updatedQuestions);
      templateData.questionIds.length = 0;
      templateData.questionIds.push(...updatedQuestionIds);
      setSavingStatus("All changes saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update question"
      );
    }
  };
  const handleAddQuestion = async () => {
    setSavingStatus("Saving changes...");
    try {
      const newQuestion = await createQuestion();
      const updatedQuestionIds = [...templateData.questionIds, newQuestion.id];
      templateData.questionIds = updatedQuestionIds;
      await updateTemplateById(
        templateData.id,
        templateName,
        updatedQuestionIds
      );
      fetchedQuestions.push(newQuestion);
      setSelectedBox(fetchedQuestions.length + 2);
      setSavingStatus("All changes saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add question");
    }
  };

  return (
    <FormProvider {...methods}>
      <Paper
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
        <Box display="flex" justifyContent="space-between">
          <IconButton
            aria-label="back"
            sx={{ marginBottom: 1.3 }}
            onClick={() => onBack()}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box className="saving-status" sx={{ paddingTop: 1.3 }}>
            {error ? error : savingStatus}
          </Box>
        </Box>
        <Box
          display="flex"
          gap={{ xl: 4, sm: 3, xs: 1.8 }}
          sx={{
            alignItems: "center",
          }}
        >
          <Box
            className={`questionBox ${
              selectedBoxNumber === 1 ? "expanded" : ""
            }`}
            sx={{
              borderTop: "10px solid rgb(0, 80, 152)",
            }}
            onClick={() => setSelectedBox(1)}
          >
            <Box p={{ xl: 4, xs: 3 }} className="innerQuestionBox">
              <TextField
                id="standard-basic"
                variant="standard"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="input"
                fullWidth
              />
            </Box>
          </Box>
        </Box>
        {isLoading && <CircularProgress />}
        {fetchedQuestions.map((question, index) => (
          <Box
            key={question.id}
            display="flex"
            gap={{ xl: 4, sm: 3, xs: 1.8 }}
            sx={{
              alignItems: "center",
            }}
          >
            <Box
              className={`questionBox ${
                selectedBoxNumber === index + 2 ? "expanded" : ""
              }`}
              onClick={() => setSelectedBox(index + 2)}
              sx={{
                maxHeight: question.questionType.id == 1 ? "180px" : "250px",
              }}
            >
              <Box
                p={{ xl: 2.6, xs: 2 }}
                pt={{ xl: 0.5, xs: 0.5 }}
                pr={{ xl: 2, xs: 1 }}
                className="innerQuestionBox"
                component="div"
              >
                {isLoading && (
                  <ListItem sx={{ justifyContent: "center" }}>
                    <CircularProgress />
                  </ListItem>
                )}
                <BossQuestion
                  question={question}
                  opened={index + 2 === selectedBoxNumber}
                  onChange={(updatedQuestion: QuestionData) =>
                    handleQuestionChange(updatedQuestion, index)
                  }
                  onDelete={() => handleDeleteQuestion(question.id)}
                />
              </Box>
            </Box>
          </Box>
        ))}

        <Box
          gap={{ xl: 4, sm: 3, xs: 1.8 }}
          display="flex"
          sx={{
            textAlign: "left",
          }}
        >
          <Button
            variant="contained"
            onClick={handleAddQuestion}
            sx={{ backgroundColor: "white", color: "rgb(0,15,25)" }}
          >
            + Add a question
          </Button>
        </Box>
      </Paper>
    </FormProvider>
  );
};

export default TemplateBuilder;
