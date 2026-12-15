import { Router } from "express";
import { reviewSchema, submitReview } from "../controllers/review.controller.js";
import { tryCatch } from "../lib/tryCatchWrapper.js";
import { reviewLimiter } from "../middlewares/rateLimit.middleware.js";
import { validateBody } from "../middlewares/schema.middleware.js";

const router = Router();
router.post("/", reviewLimiter, validateBody(reviewSchema), tryCatch(submitReview));

export default router;
