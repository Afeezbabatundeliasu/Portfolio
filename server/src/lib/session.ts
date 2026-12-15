import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { keys } from "../config/keys.js";

export const SESSION_COOKIE = "babs_admin";
export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const MIN_PASSWORD = 12;

const sha = (s: string) => createHash("sha256").update(s).digest();

export const adminConfigured = () => keys.adminPassword.length >= MIN_PASSWORD;

// Hashing first gives equal lengths, so the comparison leaks nothing about the password.
export const passwordMatches = (input: string) => adminConfigured() && timingSafeEqual(sha(input), sha(keys.adminPassword));

// The signing key comes from the password, so changing the password signs everyone out.
const sign = (expires: string) =>
  createHmac("sha256", sha(`session:${keys.adminToken}:${keys.adminPassword}`)).update(expires).digest("base64url");

// Stateless session ("<expiry>.<signature>"): works on serverless with nothing to store.
export function createSession() {
  const expires = String(Date.now() + SESSION_MS);
  return `${expires}.${sign(expires)}`;
}

export function sessionValid(token: string) {
  if (!adminConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires)));
}
