// Local dev entry. On Vercel, api/index.ts is used instead.
import app from "./app.js";
import { keys } from "./config/keys.js";
import { logger } from "./config/logger.js";

app.listen(keys.port, () => {
  logger.info(`API running on http://localhost:${keys.port}`);
});
