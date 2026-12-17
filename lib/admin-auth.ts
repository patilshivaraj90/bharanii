import crypto from "node:crypto";

const SECRET = process.env.AUTH_SECRET ?? "bharanii-local-secret-change-me";
const ADMIN_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export const ADMIN_COOKIE = "bharanii_admin";

function adminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "admin@bharanii.com").trim().toLowerCase();
}

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "bharanii@123";
}

function safeEqual(a: string, b: string): boolean {
  const left = crypto.createHash("sha256").update(a).digest();
  const right = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(left, right);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const emailOk = safeEqual(email.trim().toLowerCase(), adminEmail());
  const passOk = safeEqual(password, adminPassword());
  return emailOk && passOk;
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

export function createAdminToken(): string {
  const payload = {
    role: "admin",
    email: adminEmail(),
    exp: Date.now() + ADMIN_MAX_AGE_MS,
  };
  const data = toBase64Url(Buffer.from(JSON.stringify(payload)));
  const signature = crypto
    .createHmac("sha256", `${SECRET}:admin`)
    .update(data)
    .digest();
  return `${data}.${toBase64Url(signature)}`;
}

export function readAdminToken(token: string): { email: string } | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = crypto
    .createHmac("sha256", `${SECRET}:admin`)
    .update(data)
    .digest();
  const actual = fromBase64Url(signature);
  if (actual.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(fromBase64Url(data).toString("utf8")) as {
      role?: string;
      email?: string;
      exp?: number;
    };
    if (payload.role !== "admin" || !payload.email || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}
