import type { NextFunction, Request, Response } from "express";
import { timingSafeEqual } from "node:crypto";
import { keys } from "../config/keys.js";
import { sendError } from "../lib/responseHandler.js";
import { SESSION_COOKIE, sessionValid } from "../lib/session.js";

// Simple bearer-token check for owner-only endpoints (e.g. clearing the cache).
export function requireAdminToken(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const expected = keys.adminToken;
  const ok =
    expected.length > 0 &&
    token.length === expected.length &&
    timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  if (!ok) {
    sendError(res, "Unauthorised", 401);
    return;
  }
  next();
}

// Admin page: checks the signed session cookie set at login.
export function requireAdminSession(req: Request, res: Response, next: NextFunction) {
  const token = (req.headers.cookie ?? "")
    .split(/;\s*/)
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!token || !sessionValid(decodeURIComponentSafe(token))) {
    sendError(res, "Please sign in.", 401);
    return;
  }
  next();
}

function decodeURIComponentSafe(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}
