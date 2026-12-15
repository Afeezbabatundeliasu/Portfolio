import type { Request, Response } from "express";
import { z } from "zod";
import { keys } from "../config/keys.js";
import { logger } from "../config/logger.js";
import { bumpNamespace } from "../lib/cache.js";
import { AppError, sendSuccess } from "../lib/responseHandler.js";
import { MIN_PASSWORD, SESSION_COOKIE, SESSION_MS, adminConfigured, createSession, passwordMatches } from "../lib/session.js";
import * as admin from "../models/admin.model.js";

// strict + httpOnly: other sites can't use the session, and page scripts can't read it.
const cookieOptions = { httpOnly: true, sameSite: "strict", secure: keys.nodeEnv === "production", path: "/" } as const;

export async function login(req: Request, res: Response) {
  if (!adminConfigured()) throw new AppError(`Admin isn't set up: add ADMIN_PASSWORD (${MIN_PASSWORD}+ characters) to the API's environment.`, 503);
  if (!passwordMatches(req.body.password)) throw new AppError("That password isn't right.", 401);
  res.cookie(SESSION_COOKIE, createSession(), { ...cookieOptions, maxAge: SESSION_MS });
  return sendSuccess(res, { signedIn: true });
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  return sendSuccess(res, { signedIn: false });
}

export const session = async (_req: Request, res: Response) => sendSuccess(res, { signedIn: true });

export const getData = async (_req: Request, res: Response) => sendSuccess(res, await admin.getAdminData());

const idOf = (req: Request) => {
  const id = z.string().uuid().safeParse(req.params.id);
  if (!id.success) throw new AppError("Not found", 404);
  return id.data;
};

// Every change clears the content cache. A cache outage must not make a saved change look failed.
async function saved(res: Response, data: unknown = { saved: true }, status = 200) {
  await bumpNamespace("content").catch((err) => logger.warn({ err }, "cache clear failed"));
  return sendSuccess(res, data, "Saved", status);
}

export async function putProfile(req: Request, res: Response) {
  await admin.updateProfile(req.body);
  return saved(res);
}

export const postProject = async (req: Request, res: Response) => saved(res, { id: await admin.saveProject(req.body) }, 201);
export const putProject = async (req: Request, res: Response) => saved(res, { id: await admin.saveProject(req.body, idOf(req)) });
export const postExperience = async (req: Request, res: Response) => saved(res, { id: await admin.saveExperience(req.body) }, 201);
export const putExperience = async (req: Request, res: Response) => saved(res, { id: await admin.saveExperience(req.body, idOf(req)) });

export async function patchReview(req: Request, res: Response) {
  await admin.setReviewStatus(idOf(req), req.body.status);
  return saved(res);
}

export const remove = (table: Parameters<typeof admin.removeRow>[0]) => async (req: Request, res: Response) => {
  await admin.removeRow(table, idOf(req));
  return saved(res);
};

// Checks the file's own first bytes, not the type the browser claims.
function imageType(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

export async function postImage(req: Request, res: Response) {
  const type = Buffer.isBuffer(req.body) ? imageType(req.body) : null;
  if (!type) throw new AppError("Use a JPG, PNG or WebP image.", 400);
  return sendSuccess(res, { url: await admin.uploadImage(req.body, type) }, "Uploaded", 201);
}
