import type { Request, Response } from "express";
import { z } from "zod";
import { logger } from "../config/logger.js";
import { sendSuccess } from "../lib/responseHandler.js";
import { saveReview } from "../models/review.model.js";
import { sendReviewEmail } from "../services/email.service.js";

export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  role: z.string().trim().max(100).transform((v) => v || null),
  email: z.string().trim().email("Please enter a valid email").max(120),
  rating: z.number().int().min(1, "Please choose a rating").max(5),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(1000),
  website: z.string().max(200).optional(), // honeypot: real people leave it empty
});

const THANKS = "Thanks! Your review will appear once it's approved.";

// POST /api/v1/reviews: always saved as pending; only the admin page can approve it.
export async function submitReview(req: Request, res: Response) {
  const { website, ...review } = req.body as z.infer<typeof reviewSchema>;
  if (website) return sendSuccess(res, { received: true }, THANKS, 201); // bot

  await saveReview(review);
  await sendReviewEmail(review).catch((err) => logger.error({ err }, "review: notification email failed"));
  return sendSuccess(res, { received: true }, THANKS, 201);
}
