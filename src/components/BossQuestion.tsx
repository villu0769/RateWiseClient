import * as React from "react";
import "./TemplateBuilderStyle.scss";
import "../index.scss";
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Rating,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import ClearIcon from "@mui/icons-material/Clear";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { useEffect, useRef, useState } from "react";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import DeleteIcon from "@mui/icons-material/Delete";

export type QuestionProps = {
  id: number;
  text: string;
  questionType: QuestionTypeProps;
  options?: string[];
};

export type QuestionTypeProps = {
  id: number;
  type: string;
};

const debounce_delay = 400;

const BossQuestion: React.FC<{
  question: QuestionProps;
  opened: boolean;
  onChange: Function;
  onDelete: Function;
}> = ({ question, opened, onChange, onDelete }) => {
  const [questionText, setQuestionText] = useState(question?.text);
  const [selectedType, setSelectedType] = useState(question?.questionType.id);
  const [options, setOptions] = useState(question?.options || ["Option 1"]);
  const [selectedOption, setSelectedOption] = useState(options[0]);

  const debounceTimerRef = useRef<number | null>(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
  });
  useEffect(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    if (selectedType !== 3 && options.length > 1) {
      setOptions(["Option 1"]);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      const updatedQuestion = {
        ...question,
        text: questionText,
        questionType: {
          ...question.questionType,
          id: selectedType,
        },
        options,
      };
      onChange(updatedQuestion);
    }, debounce_delay);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [questionText, selectedType, options]);

  const addOption = () => {
    setOptions([...options, "Option " + (options.length + 1).toString()]);
  };
  const updateOption = (index: number, newValue: string) => {
    const newOptions = [...options];
    newOptions[index] = newValue;
    if (selectedOption === options[index]) setSelectedOption(newValue);
    setOptions(newOptions);
  };
  const deleteOption = (index: number) => {
    const newOptions = [...options];
    newOptions.splice(index, 1);
    if (selectedOption == options[index])
      setSelectedOption(options[index == 0 ? 1 : 0]);
    setOptions(newOptions);
  };

  const openedQuestionContent = () => {
    switch (selectedType) {
      case 3:
        return (
          <FormControl
            component="fieldset"
            sx={{ mt: 1.1, width: "96%", p: 0.5, ml: 2 }}
          >
            <>
              <RadioGroup
                aria-label="options"
                name="options"
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value)}
              >
                {options.map((option, index) => (
                  <Box
                    key={index}
                    sx={{ display: "flex", alignItems: "center", mb: 1 }}
                  >
                    <FormControlLabel
                      value={option}
                      control={<Radio />}
                      sx={{ marginRight: 0 }}
                      label={
                        <Box display="flex">
                          <TextField
                            value={option}
                            onChange={(e) =>
                              updateOption(index, e.target.value)
                            }
                            variant="standard"
                            size="small"
                            sx={{
                              mt: 1,
                              ml: 1,
                              minWidth: {
                                xl: "200%",
                                sm: "120%",
                                xs: "120%",
                              },
                              "& .MuiInput-underline:before": {
                                borderColor: "rgb(255, 255, 255)",
                              },
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <IconButton
                            aria-label="delete"
                            onClick={() => deleteOption(index)}
                          >
                            <ClearIcon />
                          </IconButton>
                        </Box>
                      }
                    />
                  </Box>
                ))}
              </RadioGroup>

              <Button
                variant="text"
                onClick={addOption}
                sx={{
                  backgroundColor: "white",
                  color: "rgb(0,15,25)",
                  width: "fit-content",
                  p: 1.2,
                }}
              >
                + Add option
              </Button>
            </>
          </FormControl>
        );
      case 1:
        return (
          <Box sx={{ mt: 4 }}>
            <Rating name="question-rating" sx={{ fontSize: "4.5rem" }} />
          </Box>
        );
      case 2:
        return (
          <>
            <ToggleButtonGroup exclusive aria-label="Feedback toggle">
              <ToggleButton value="Yes" size="large">
                <ThumbUpIcon fontSize="large" />
              </ToggleButton>
              <ToggleButton value="No" size="large">
                <ThumbDownIcon fontSize="large" />
              </ToggleButton>
            </ToggleButtonGroup>
          </>
        );
      default:
        return null;
    }
  };
  const closedQuestionContent = () => {
    switch (selectedType) {
      case 3:
        return (
          <Box>
            {options.map((option) => (
              <Box sx={{ mt: 0.4 }}>
                <RadioButtonUncheckedIcon
                  className="radioButton"
                  color="disabled"
                  fontSize="small"
                />{" "}
                {option}
              </Box>
            ))}
          </Box>
        );
      case 1:
        return (
          <Box width="95%" textAlign={"center"}>
            <StarBorderIcon sx={{ fontSize: 40 }} />
            <StarBorderIcon sx={{ fontSize: 40 }} />
            <StarBorderIcon sx={{ fontSize: 40 }} />
            <StarBorderIcon sx={{ fontSize: 40 }} />
            <StarBorderIcon sx={{ fontSize: 40 }} />
          </Box>
        );
      case 2:
        return (
          <Box justifyContent="center" display="flex">
            <ToggleButton value="Yes" size="large">
              <ThumbUpIcon fontSize="large" />
            </ToggleButton>
            <ToggleButton value="No" size="large">
              <ThumbDownIcon fontSize="large" />
            </ToggleButton>
          </Box>
        );
      default:
        return null;
    }
  };
  if (opened)
    return (
      <>
        <Box textAlign="right" mb={1.2}>
          <IconButton
            edge="end"
            aria-label="delete"
            onClick={() => onDelete(question.id)}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
        <Box
          display="flex"
          gap={{ xl: 8, sm: 3, xs: 1.8 }}
          sx={{
            alignItems: "center",
            mb: 1,
            p: 0.9,
          }}
        >
          <TextField
            id="standard-basic"
            variant="standard"
            placeholder="Question"
            value={questionText}
            onChange={(e) => {
              setQuestionText(e.target.value);
            }}
            fullWidth
          />

          <Select
            sx={{
              backgroundColor: "white",
              border: "none",
              textAlign: "left",
              maxHeight: 47,
            }}
            id="dropdown"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <MenuItem value={3}>
              <RadioButtonCheckedIcon className="typeIcon" />
              Multiple choice
            </MenuItem>
            <MenuItem value={1}>
              <StarBorderIcon className="typeIcon" />
              Rating
            </MenuItem>
            <MenuItem value={2}>
              <ThumbUpOffAltIcon className="typeIcon" />
              Yes/No
            </MenuItem>
          </Select>
        </Box>
        {openedQuestionContent()}
      </>
    );
  else
    return (
      <>
        <Box
          sx={{
            textAlign: "left",
            pt:2
          }}
        >
          <Typography sx={{ mb: 1 }}>{questionText}</Typography>
          {closedQuestionContent()}
        </Box>
      </>
    );
};

export default BossQuestion;
