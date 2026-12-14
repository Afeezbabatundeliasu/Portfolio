import type { Response } from "express";

// Every response uses the same envelope, so the client can unwrap it in one place.
export function sendSuccess<T>(res: Response, data: T, message = "OK", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function sendError(res: Response, message: string, status = 500, errors?: unknown) {
  return res.status(status).json({ success: false, message, errors });
}

export class AppError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}
