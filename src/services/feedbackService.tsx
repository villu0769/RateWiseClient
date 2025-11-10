import { parseApiError } from "./errorService";

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export const submitFeedback = async (templateName:string,answers:string[]): Promise<void> => {
  const url = new URL(`https://localhost:7095/api/Feedback/`);
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      templateName:templateName,
      answers: answers
    }),
  });

  if (!response.ok) {
     const errorMessage = await parseApiError(response);
    throw new Error(
      errorMessage || "Feedback submition failed"
    );
  }
};
