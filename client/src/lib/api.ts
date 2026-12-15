import axios, { AxiosError } from "axios";

// Browser API client. Same-origin: next.config.ts forwards /api/v1/* to the API.
export const api = axios.create({ baseURL: "/api/v1", timeout: 15000 });

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

// Unwrap the { success, message, data } envelope; turn errors into a readable message.
api.interceptors.response.use(
  (res) => res.data,
  (err: AxiosError<{ message?: string; errors?: Record<string, string[]> }>) => {
    const message =
      Object.values(err.response?.data?.errors ?? {})[0]?.[0] ?? // the exact field problem, when there is one
      err.response?.data?.message ??
      (err.code === "ECONNABORTED" ? "The request took too long. Please try again." : "Couldn't reach the server. Check your connection.");
    return Promise.reject(new ApiError(message, err.response?.status));
  },
);

export type ApiEnvelope<T> = { success: boolean; message: string; data: T };
