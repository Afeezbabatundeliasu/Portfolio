import { Router } from "express";
import { contactSchema, submitContact } from "../controllers/contact.controller.js";
import { tryCatch } from "../lib/tryCatchWrapper.js";
import { contactLimiter } from "../middlewares/rateLimit.middleware.js";
import { validateBody } from "../middlewares/schema.middleware.js";

const router = Router();
router.post("/", contactLimiter, validateBody(contactSchema), tryCatch(submitContact));

export default router;
