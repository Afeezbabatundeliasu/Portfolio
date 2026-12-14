import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { sendError } from "../lib/responseHandler.js";

// Validates req.body with Zod and replaces it with the parsed (clean) value.
export const validateBody =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      sendError(res, "Please check the form and try again.", 400, result.error.flatten().fieldErrors);
      return;
    }
    req.body = result.data;
    next();
  };
