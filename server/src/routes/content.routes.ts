import { Router } from "express";
import { getContent } from "../controllers/content.controller.js";
import { tryCatch } from "../lib/tryCatchWrapper.js";

const router = Router();
router.get("/", tryCatch(getContent));

export default router;
