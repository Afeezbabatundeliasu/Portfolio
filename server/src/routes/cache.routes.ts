import { Router } from "express";
import { bumpNamespace } from "../lib/cache.js";
import { sendSuccess } from "../lib/responseHandler.js";
import { tryCatch } from "../lib/tryCatchWrapper.js";
import { requireAdminToken } from "../middlewares/auth.middleware.js";

const router = Router();

// POST /api/v1/cache/clear: run after editing content in Supabase so changes show at once.
router.post(
  "/clear",
  requireAdminToken,
  tryCatch(async (_req, res) => {
    await bumpNamespace("content");
    return sendSuccess(res, { cleared: true });
  }),
);

export default router;
