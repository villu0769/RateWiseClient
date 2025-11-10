import { parseApiError } from "./apiErrors";

export type QuestionData = {
  id: number;
  text: string;
  questionType: QuestionTypeProps;
  options?: string[];
};

export type QuestionTypeProps = {
  id: number;
  type: string;
};

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export const getQuestionById = async (id: number): Promise<QuestionData> => {
  const url = new URL(`https://localhost:7095/api/Question/${id}`);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage|| "Template creation failed"
    );
  }

  const result = await response.json();

  return result.data;
};

export const updateQuestionById = async (
  question: QuestionData
): Promise<QuestionData> => {
  const url = new URL(
    `https://localhost:7095/api/Question/${question.id}`
  );

  const response = await fetch(url.toString(), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      id: question.id,
      questionTypeId: question.questionType.id,
      text: question.text,
      options: question.options,
    }),
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage|| "Template creation failed"
    );
  }

  const result = await response.json();

  return result.data;
};

export const createQuestion = async (): Promise<QuestionData> => {
  const url = new URL(`https://localhost:7095/api/Question`);

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      text: "Question",
      questionTypeId: 1,
    }),
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage || "Template creation failed"
    );
  }

  const result = await response.json();

  return result.data;
};
