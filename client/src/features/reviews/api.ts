import { z } from "zod";
import { api, type ApiEnvelope } from "@/lib/api";

// Same rules as the server's reviewSchema, so errors show before sending.
export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  role: z.string().trim().max(100),
  email: z.string().trim().email("Please enter a valid email").max(120),
  rating: z.number().int().min(1, "Please choose a rating").max(5),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(1000),
  website: z.string().max(200).optional(), // honeypot
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export const sendReview = (body: ReviewInput) => api.post<never, ApiEnvelope<{ received: boolean }>>("/reviews", body);
