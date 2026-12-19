import crypto from "node:crypto";

const OTP_SECRET = process.env.AUTH_SECRET ?? "bharanii-local-secret-change-me";

export const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_MS = 30 * 1000;
const MAX_SENDS_PER_HOUR = 5;
const MAX_VERIFY_ATTEMPTS = 5;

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

function sign(data: string): string {
  return toBase64Url(
    crypto.createHmac("sha256", OTP_SECRET).update(data).digest()
  );
}

export function generateOtp(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

function hashCode(phone: string, code: string): string {
  return sign(`otp:${phone}:${code}`);
}

type OtpPayload = {
  phone: string;
  codeHash: string;
  exp: number;
  nonce: string;
};

export function createOtpToken(
  phone: string,
  code: string
): { token: string; expiresAt: number } {
  const payload: OtpPayload = {
    phone,
    codeHash: hashCode(phone, code),
    exp: Date.now() + OTP_TTL_MS,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const data = toBase64Url(Buffer.from(JSON.stringify(payload)));
  return { token: `${data}.${sign(data)}`, expiresAt: payload.exp };
}

function readOtpToken(token: string): OtpPayload | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = sign(data);
  if (expected.length !== signature.length) return null;
  if (
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(
      fromBase64Url(data).toString("utf8")
    ) as OtpPayload;
    if (!payload.phone || !payload.codeHash || !payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

const holder = globalThis as unknown as {
  __bharaniiOtpAttempts?: Map<string, number>;
};
const attempts: Map<string, number> = (holder.__bharaniiOtpAttempts ??=
  new Map());

export function verifyOtpCode(
  token: string,
  code: string
): { ok: true; phone: string } | { ok: false; error: string } {
  const payload = readOtpToken(token);
  if (!payload) {
    return { ok: false, error: "This code is no longer valid. Ask for a new code." };
  }
  if (payload.exp < Date.now()) {
    return { ok: false, error: "This code has expired. Ask for a new code." };
  }
  const used = attempts.get(payload.nonce) ?? 0;
  if (used >= MAX_VERIFY_ATTEMPTS) {
    return { ok: false, error: "Too many wrong tries. Ask for a new code." };
  }
  const expected = Buffer.from(payload.codeHash);
  const actual = Buffer.from(hashCode(payload.phone, code));
  const same =
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual);
  if (!same) {
    attempts.set(payload.nonce, used + 1);
    return { ok: false, error: "Wrong code. Check the code and try again." };
  }
  attempts.delete(payload.nonce);
  return { ok: true, phone: payload.phone };
}

type SendHolder = {
  __bharaniiOtpSends?: Map<string, number[]>;
};
const sendHolder = globalThis as unknown as SendHolder;
const sends: Map<string, number[]> = (sendHolder.__bharaniiOtpSends ??=
  new Map());

export function checkSendLimit(
  phone: string
): { ok: true } | { ok: false; error: string } {
  const now = Date.now();
  const list = (sends.get(phone) ?? []).filter(
    (at) => now - at < 60 * 60 * 1000
  );
  sends.set(phone, list);
  const last = list[list.length - 1];
  if (last && now - last < RESEND_MS) {
    const wait = Math.ceil((RESEND_MS - (now - last)) / 1000);
    return { ok: false, error: `Please wait ${wait} seconds before a new code.` };
  }
  if (list.length >= MAX_SENDS_PER_HOUR) {
    return {
      ok: false,
      error: "Too many codes requested. Please try again after one hour.",
    };
  }
  return { ok: true };
}

export function recordSend(phone: string) {
  const now = Date.now();
  const list = (sends.get(phone) ?? []).filter(
    (at) => now - at < 60 * 60 * 1000
  );
  list.push(now);
  sends.set(phone, list);
}

export function clearSendLimit(phone: string) {
  sends.delete(phone);
}
