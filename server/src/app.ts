import express from "express";
import cors from "cors";
import helmet from "helmet";
import { keys } from "./config/keys.js";
import contentRoutes from "./routes/content.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import cacheRoutes from "./routes/cache.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();

app.set("trust proxy", 1); // Vercel sits in front; needed for rate limiting by IP
app.use(helmet());
app.use(cors({ origin: keys.clientUrl }));
app.use(express.json({ limit: "60kb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/v1/content", contentRoutes);
app.use("/api/v1/contact", contactRoutes);
app.use("/api/v1/cache", cacheRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
