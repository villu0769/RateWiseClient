

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export async function parseApiError(response: Response): Promise<string> {
  let errorMessage = "An unknown error occurred";

  try {
    const errorData: ProblemDetails = await response.json();

    if (errorData.errors) {
      const firstKey = Object.keys(errorData.errors)[0];
      errorMessage = errorData.errors[firstKey][0];
    } else if (errorData.title) {
      errorMessage = errorData.title;
    }
  } catch (err) {
    console.error("Failed to parse error response", err);
  }

  return errorMessage;
}