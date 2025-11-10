import { parseApiError } from "./apiErrors";

export type HelpFormData = {
  email: string;
  name: string;
  message: string;
};

export const submitHelpRequest = async (data: HelpFormData): Promise<void> => {
  const response = await fetch(
    "https://localhost:7095/api/Support/login-issue",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage || "Submission failed.");
  }
};
