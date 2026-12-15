import { Router, raw } from "express";
import * as c from "../controllers/admin.controller.js";
import { tryCatch } from "../lib/tryCatchWrapper.js";
import { requireAdminSession } from "../middlewares/auth.middleware.js";
import { loginLimiter } from "../middlewares/rateLimit.middleware.js";
import { validateBody } from "../middlewares/schema.middleware.js";
import { experienceSchema, loginSchema, profileSchema, projectSchema, reviewStatusSchema } from "../schemas/admin.schema.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.post("/login", loginLimiter, validateBody(loginSchema), tryCatch(c.login));
router.post("/logout", tryCatch(c.logout));

// Everything below needs a signed-in owner.
router.use(requireAdminSession);

router.get("/session", tryCatch(c.session));
router.get("/data", tryCatch(c.getData));
router.put("/profile", validateBody(profileSchema), tryCatch(c.putProfile));
router.post("/projects", validateBody(projectSchema), tryCatch(c.postProject));
router.put("/projects/:id", validateBody(projectSchema), tryCatch(c.putProject));
router.delete("/projects/:id", tryCatch(c.remove("projects")));
router.post("/experiences", validateBody(experienceSchema), tryCatch(c.postExperience));
router.put("/experiences/:id", validateBody(experienceSchema), tryCatch(c.putExperience));
router.delete("/experiences/:id", tryCatch(c.remove("experiences")));
router.patch("/reviews/:id", validateBody(reviewStatusSchema), tryCatch(c.patchReview));
router.delete("/reviews/:id", tryCatch(c.remove("reviews")));
router.delete("/messages/:id", tryCatch(c.remove("contact_messages")));
router.post("/images", raw({ type: "image/*", limit: "4mb" }), tryCatch(c.postImage));

export default router;
