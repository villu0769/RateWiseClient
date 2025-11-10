
import { parseApiError } from "./errorService";

export type LoginData = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  email: string;
  name: string;
  role: string;
};

export interface RegisterData {
  name: string;
  email: string;
  role: number;
  workplaceName?: string;
}

export interface RegisterResponse {
  id: number;
  email: string;
  name: string;
  role: string;
}

export const registerUser = async (
  data: RegisterData
): Promise<RegisterResponse> => {
  const token = localStorage.getItem("token");

  const response = await fetch("https://localhost:7095/api/Auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const message = await parseApiError(response);
    throw new Error(message);
  }

  const result = await response.json();
  return result.data;
};

export const loginUser = async (data: LoginData): Promise<LoginResponse> => {
  const response = await fetch("https://localhost:7095/api/Auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const message = await parseApiError(response);
    throw new Error(message);
  }

  const result = await response.json();
  const { token, email, name, role } = result.data;
  return { token, email, name, role };
};

export const forgottenPassword = async (email: string): Promise<string> => {
  const response = await fetch(
    "https://localhost:7095/api/Notification/forgotten-password",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }
  );

  if (!response.ok) {

    const message = await parseApiError(response);
    throw new Error(message);
  }

  const result = await response.json();
  return result.data?.message || "Password reset request succeeded.";
};

export interface ResetPasswordResponse {
  message: string;
}

export const resetPassword = async (
  token: string,
  newPassword: string
): Promise<ResetPasswordResponse> => {
  const response = await fetch(
    "https://localhost:7095/api/Notification/reset-password",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, newPassword }),
    }
  );

  if (!response.ok) {
    const message = await parseApiError(response);
    throw new Error(message);
  }

  const result = await response.json();
  return { message: result.data?.message || "Password reset successful." };
};
