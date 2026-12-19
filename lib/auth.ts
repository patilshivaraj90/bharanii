import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);

const SESSION_SECRET =
  process.env.AUTH_SECRET ?? "bharanii-local-secret-change-me";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const hash = Buffer.from(hashHex, "hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  if (derived.length !== hash.length) return false;
  return crypto.timingSafeEqual(derived, hash);
}

function toBase64Url(value: Buffer): string {
  return value
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(value: string): Buffer {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLength), "base64");
}

export function createSessionToken(user: SessionUser): string {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    exp: Date.now() + SESSION_MAX_AGE_MS,
  };
  const data = toBase64Url(Buffer.from(JSON.stringify(payload)));
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest();
  return `${data}.${toBase64Url(signature)}`;
}

export function readSessionToken(token: string): SessionUser | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest();
  const actual = fromBase64Url(signature);
  if (actual.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(fromBase64Url(data).toString("utf8")) as {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      exp: number;
    };
    if (!payload.id || payload.exp < Date.now()) return null;
    return {
      id: payload.id,
      name: payload.name ?? "",
      email: payload.email ?? "",
      phone: payload.phone ?? "",
    };
  } catch {
    return null;
  }
}
