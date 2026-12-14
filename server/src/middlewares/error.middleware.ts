import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";
import { AppError, sendError } from "../lib/responseHandler.js";

export function notFound(_req: Request, res: Response) {
  sendError(res, "Not found", 404);
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    sendError(res, err.message, err.status);
    return;
  }
  logger.error({ err }, "unhandled error");
  sendError(res, "Something went wrong. Please try again.", 500);
}
