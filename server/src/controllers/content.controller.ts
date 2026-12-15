import type { Request, Response } from "express";
import { cacheGet, cacheKey, cacheSet } from "../lib/cache.js";
import { sendSuccess } from "../lib/responseHandler.js";
import { getExperiences, getProfile, getProjects } from "../models/content.model.js";
import { getApprovedReviews } from "../models/review.model.js";

// GET /api/v1/content: everything the home page and archive need, in one call.
// Cached in Memcachier for 10 minutes; clear it with POST /api/v1/cache/clear.
export async function getContent(_req: Request, res: Response) {
  const key = await cacheKey("content", "all-v2");
  const cached = await cacheGet(key);
  if (cached) {
    res.setHeader("x-cache", "HIT");
    return sendSuccess(res, cached);
  }

  const [profile, experiences, projects, reviews] = await Promise.all([
    getProfile(),
    getExperiences(),
    getProjects(),
    getApprovedReviews(),
  ]);
  const data = { profile, experiences, projects, reviews };
  await cacheSet(key, data, 600);
  res.setHeader("x-cache", "MISS");
  return sendSuccess(res, data);
}
