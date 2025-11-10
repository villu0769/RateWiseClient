import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getQuestionById, type QuestionData } from "../services/questionsService";
import type { TemplateResponse } from "../services/templateService";

export const useTemplate= (templateData: TemplateResponse) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const methods = useForm();

  const { data: fetchedQuestions = [] } = useQuery<QuestionData[]>({
    queryKey: ["template-questions", templateData.id],
    queryFn: async () => {
      if (!templateData.questionIds?.length) return [];
      return Promise.all(
        templateData.questionIds.map((id) => getQuestionById(id))
      );
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    isLoading,
    setIsLoading,
    error,
    setError,
    navigate,
    methods,
    fetchedQuestions,
  };
};
