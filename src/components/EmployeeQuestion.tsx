import * as React from "react";
import "./TemplateBuilderStyle.scss";
import "../index.scss";
import {
  Box,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  Rating,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";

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

const EmployeeQuestion: React.FC<{
  question: QuestionProps;
}> = ({ question }) => {
  const { control } = useFormContext();
  const options=question.options??[];
  const questionContent = () => {
    switch (question.questionType.id) {
      case 3:
        return (
          <FormControl
            component="fieldset"
            sx={{ mt: 1.1, width: "96%", p: 0.5, ml: 2 }}
          >
            <Controller
              name={`answers.${question.id}`}
              control={control}
              rules={{
                required: "Please choose an option",
              }}
              render={({ field, fieldState }) => (
                <>
                  <RadioGroup {...field}>
                    {options.map((option, index) => (
                      <FormControlLabel
                        key={index}
                        value={option}
                        control={<Radio />}
                        label={option}
                      />
                    ))}
                  </RadioGroup>
                  {fieldState.error && (
                    <Typography color="error" variant="caption">
                      {fieldState.error.message}
                    </Typography>
                  )}
                </>
              )}
            />
          </FormControl>
        );
      case 1:
        return (
          <Box sx={{ mt: 4 }}>
            <Controller
              name={`answers.${question.id}`}
              control={control}
              rules={{
                min: {
                  value: 1,
                  message: "Please select at least one star",
                },
                required: "Please select at least one star",
              }}
              render={({ field, fieldState }) => (
                <>
                  <Rating
                    {...field}
                    value={field.value ?? 0}
                    onChange={(_, value) => field.onChange(value ?? 0)}
                    sx={{ fontSize: "4.5rem" }}
                  />
                  <br />
                  {fieldState.error && (
                    <Typography color="error" variant="caption">
                      {fieldState.error.message}
                    </Typography>
                  )}
                </>
              )}
            />
          </Box>
        );
      case 2:
        return (
          <>
            <Controller
              name={`answers.${question.id}`}
              control={control}
              defaultValue=""
              rules={{
                required: "Please select an option",
              }}
              render={({ field, fieldState }) => (
                <>
                  <ToggleButtonGroup
                    value={field.value}
                    exclusive
                    onChange={(_, newValue) => {
                      if (newValue !== null) {
                        field.onChange(newValue);
                      }
                    }}
                  >
                    <ToggleButton value="Yes" size="large">
                      <ThumbUpIcon fontSize="large" />
                    </ToggleButton>
                    <ToggleButton value="No" size="large">
                      <ThumbDownIcon fontSize="large" />
                    </ToggleButton>
                  </ToggleButtonGroup>
                  {fieldState.error && (
                    <FormHelperText error sx={{ ml: "42.5%" }}>
                      {fieldState.error.message}
                    </FormHelperText>
                  )}
                </>
              )}
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Box
        display="flex"
        gap={{ xl: 8, sm: 3, xs: 1.8 }}
        sx={{
          alignItems: "center",
          mb: 1,
          p: 0.9,
        }}
      >
        <Typography>{question.text}</Typography>
      </Box>
      {questionContent()}
    </>
  );
};

export default EmployeeQuestion;
