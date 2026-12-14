import rateLimit from "express-rate-limit";

// 5 contact messages per IP per hour: stops spam without bothering real visitors.
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please try again in an hour." },
});
