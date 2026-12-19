import { NextResponse } from "next/server";
import { getUserByEmail, getUserByPhone } from "@/lib/db";
import { createSessionToken, verifyPassword } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";

function fieldError(field: string, message: string, status = 400) {
  return NextResponse.json({ message, field }, { status });
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET() {
  return NextResponse.json({ message: "Use POST to log in" }, { status: 405 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  // Accept "identifier" (mobile number or email), "email" or "phone".
  const identifier =
    clean(payload.identifier) || clean(payload.email) || clean(payload.phone);
  const password = clean(payload.password);

  if (!identifier) {
    return fieldError("identifier", "Enter your mobile number or email");
  }
  if (!password) return fieldError("password", "Password is required");

  const isEmail = identifier.includes("@");
  if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
    return fieldError("identifier", "Enter a valid mobile number or email");
  }

  try {
    let user = null;
    if (isEmail) {
      user = await getUserByEmail(identifier);
    } else {
      const phone = normalizePhone(identifier);
      if (!phone) {
        return fieldError("identifier", "Enter a valid mobile number or email");
      }
      user = await getUserByPhone(phone);
    }

    if (!user) {
      return fieldError(
        "identifier",
        isEmail ? "Wrong email or password" : "Wrong mobile number or password",
        401
      );
    }

    if (!user.passwordHash) {
      return fieldError(
        "password",
        "No password is set for this account. Log in with WhatsApp OTP.",
        401
      );
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return fieldError("password", "Wrong password", 401);
    }

    const session = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };
    const token = createSessionToken(session);

    const response = NextResponse.json({
      user: session,
    });
    response.cookies.set("bharanii_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 503 }
    );
  }
}
