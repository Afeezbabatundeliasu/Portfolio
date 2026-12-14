import axios, { AxiosError } from "axios";

// Browser API client. Same-origin: next.config.ts forwards /api/v1/* to the API.
export const api = axios.create({ baseURL: "/api/v1", timeout: 15000 });

// Unwrap the { success, message, data } envelope; turn errors into a readable message.
api.interceptors.response.use(
  (res) => res.data,
  (err: AxiosError<{ message?: string }>) => {
    const message =
      err.response?.data?.message ??
      (err.code === "ECONNABORTED" ? "The request took too long. Please try again." : "Couldn't reach the server. Check your connection.");
    return Promise.reject(new Error(message));
  },
);

export type ApiEnvelope<T> = { success: boolean; message: string; data: T };
