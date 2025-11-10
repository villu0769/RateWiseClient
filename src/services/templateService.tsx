import { parseApiError } from "./apiErrors";

export type TemplateResponse = {
  id: number;
  name: string;
  questionIds: number[];
};

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export type PaginatedTemplates = {
  totalCount: number;
  templates: TemplateResponse[];
};

export const addNewTemplate = async (): Promise<TemplateResponse> => {
  const response = await fetch("https://localhost:7095/api/Template", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      name: "Untitled Template",
      questionIds: []
    }),
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage||"Template creation failed"
    );
  }

  const result = await response.json();
  return result.data;
};

export const updateTemplateById = async (
  id: number,
  name: string,
  questionIds: number[]
): Promise<TemplateResponse> => {
  const url = new URL(`https://localhost:7095/api/Template/${id}`);
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      id: id,
      name: name,
      questionIds: questionIds
    }),
  });
  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage|| "Template update failed"
    );
  }
  const result = await response.json();
  return result.data;
};

export const fetchTemplates = async (
  pageNumber: number,
  pageSize: number
): Promise<PaginatedTemplates> => {
  const url = new URL("https://localhost:7095/api/Template");
  url.searchParams.append("pageNumber", pageNumber.toString());
  url.searchParams.append("pageSize", pageSize.toString());

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage|| "Failed to fetch templates");
  }

  const result = await response.json();
  return result.data;
};

export const deleteTemplateById = async (id: number): Promise<void> => {
  const url = new URL(`https://localhost:7095/api/Template/${id}`);
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    const errorMessage = await parseApiError(response);
    throw new Error(errorMessage || "Template deletion failed"
    );
  }
};
