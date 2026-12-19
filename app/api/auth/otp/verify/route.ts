import { NextResponse } from "next/server";
import { createUser, getUserByPhone } from "@/lib/db";
import { createSessionToken } from "@/lib/auth";
import { clearSendLimit, verifyOtpCode } from "@/lib/otp";
import { formatPhone } from "@/lib/phone";

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function fieldError(field: string, message: string) {
  return NextResponse.json({ message, field }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const token = clean(payload.token);
  const code = clean(payload.code);
  const name = clean(payload.name);

  if (!token) {
    return NextResponse.json(
      { error: "Ask for a new code first." },
      { status: 400 }
    );
  }
  if (!/^\d{6}$/.test(code)) {
    return fieldError("code", "Enter the 6-digit code");
  }

  const result = verifyOtpCode(token, code);
  if (!result.ok) {
    return fieldError("code", result.error);
  }

  try {
    let user = await getUserByPhone(result.phone);
    if (!user) {
      if (name.length < 2) {
        return fieldError("name", "Enter your name");
      }
      user = await createUser({ name, phone: result.phone });
    }

    clearSendLimit(result.phone);

    const session = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || result.phone,
    };
    const sessionToken = createSessionToken(session);

    const response = NextResponse.json({
      user: {
        id: session.id,
        name: session.name,
        email: session.email,
        phone: formatPhone(session.phone),
      },
    });
    response.cookies.set("bharanii_session", sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("OTP verify failed:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 503 }
    );
  }
}
