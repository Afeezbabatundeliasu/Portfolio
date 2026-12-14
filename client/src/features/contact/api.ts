import { z } from "zod";
import { api, type ApiEnvelope } from "@/lib/api";

// Same rules as the server's contactSchema, so errors show before sending.
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(120),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactInput = z.infer<typeof contactSchema>;

export const sendContact = (body: ContactInput) =>
  api.post<never, ApiEnvelope<{ received: boolean }>>("/contact", body);
