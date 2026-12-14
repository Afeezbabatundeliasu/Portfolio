import memjs from "memjs";
import { keys } from "../config/keys.js";
import { logger } from "../config/logger.js";

// Memcachier client. If no servers are set (local dev), caching is skipped.
const client = keys.memcachier.servers
  ? memjs.Client.create(keys.memcachier.servers, {
      username: keys.memcachier.username,
      password: keys.memcachier.password,
      failover: true,
      timeout: 1,
      keepAlive: true,
    })
  : null;

// Namespace versioning: keys look like "content:v3:all". Bumping the version
// makes every old key unreachable at once, without deleting them one by one.
async function namespaceVersion(ns: string): Promise<number> {
  if (!client) return 0;
  try {
    const { value } = await client.get(`ns:${ns}`);
    return value ? Number(value.toString()) : 0;
  } catch {
    return 0;
  }
}

export async function cacheKey(ns: string, key: string) {
  return `${ns}:v${await namespaceVersion(ns)}:${key}`;
}

export async function cacheGet<T>(fullKey: string): Promise<T | null> {
  if (!client) return null;
  try {
    const { value } = await client.get(fullKey);
    return value ? (JSON.parse(value.toString()) as T) : null;
  } catch (err) {
    logger.warn({ err }, "cache get failed");
    return null;
  }
}

export async function cacheSet(fullKey: string, data: unknown, ttlSeconds = 600) {
  if (!client) return;
  try {
    await client.set(fullKey, JSON.stringify(data), { expires: ttlSeconds });
  } catch (err) {
    logger.warn({ err }, "cache set failed");
  }
}

export async function bumpNamespace(ns: string) {
  if (!client) return;
  const next = (await namespaceVersion(ns)) + 1;
  await client.set(`ns:${ns}`, String(next), { expires: 0 });
}
