import type { Request, Response } from "express";
import { z } from "zod";
import { logger } from "../config/logger.js";
import { AppError, sendSuccess } from "../lib/responseHandler.js";
import { markMessageEmailed, saveContactMessage } from "../models/content.model.js";
import { sendContactEmail } from "../services/email.service.js";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(120),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(2000),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

// POST /api/v1/contact: saves first (so nothing is lost), then emails you.
// If one step fails the other still delivers the message; it only errors if both fail.
export async function submitContact(req: Request, res: Response) {
  const { name, email, message, website } = req.body as z.infer<typeof contactSchema>;
  if (website) return sendSuccess(res, { received: true }, "Thanks! I'll get back to you soon.", 201); // bot

  let id: string | null = null;
  try {
    id = await saveContactMessage({ name, email, message });
  } catch (err) {
    logger.error({ err, hint: dbHint(err) }, "contact: could not save message to Supabase");
  }

  const emailed = await sendContactEmail({ name, email, message }).catch((err) => {
    logger.error({ err }, "contact: Brevo email failed");
    return false;
  });

  if (!id && !emailed) {
    throw new AppError("Your message couldn't be sent right now. Please try again later or reach me on WhatsApp.", 503);
  }
  if (id && emailed) await markMessageEmailed(id).catch(() => undefined);
  return sendSuccess(res, { received: true }, "Thanks! I'll get back to you soon.", 201);
}

// Turns common Supabase errors into a plain next step in the server log.
function dbHint(err: unknown) {
  const e = err as { code?: string; message?: string };
  const msg = `${e?.code ?? ""} ${e?.message ?? ""}`;
  if (/42P01|PGRST205|does not exist|schema cache/i.test(msg))
    return "Table contact_messages is missing: run server/supabase/migrations/0001_init.sql in the Supabase SQL Editor.";
  if (/Invalid API key|JWT|401|permission denied|42501/i.test(msg))
    return "Wrong key: SUPABASE_SERVICE_ROLE_KEY must be the service_role key (Supabase -> Project Settings -> API), not the anon key.";
  if (/fetch failed|ENOTFOUND|getaddrinfo|YOUR-PROJECT/i.test(msg))
    return "Can't reach Supabase: check SUPABASE_URL in server/.env (https://<project-ref>.supabase.co).";
  return "Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env, and that 0001_init.sql has been run.";
}
