import { NextResponse } from "next/server";
import { createUser, getUserByEmail, getUserByPhone } from "@/lib/db";
import { createSessionToken, hashPassword } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function fieldError(field: string, message: string) {
  return NextResponse.json({ message, field }, { status: 400 });
}

export async function GET() {
  return NextResponse.json(
    { message: "Use POST to create an account" },
    { status: 405 }
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const name = clean(payload.name);
  const phone = normalizePhone(payload.phone);
  const email = clean(payload.email).toLowerCase();
  const password = clean(payload.password);

  if (name.length < 2) {
    return fieldError("name", "Name needs at least 2 characters");
  }
  if (!phone) {
    return fieldError("phone", "Enter a valid 10-digit mobile number");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fieldError("email", "Enter a valid email");
  }
  if (password.length < 8) {
    return fieldError("password", "Password needs at least 8 characters");
  }

  try {
    if (await getUserByPhone(phone)) {
      return fieldError(
        "phone",
        "An account with this mobile number already exists"
      );
    }
    if (email && (await getUserByEmail(email))) {
      return fieldError("email", "An account with this email already exists");
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({ name, phone, email, passwordHash });
    const session = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };
    const token = createSessionToken(session);

    const response = NextResponse.json({ user: session });
    response.cookies.set("bharanii_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Register failed:", error);
    return NextResponse.json(
      { error: "Could not create the account. Please try again." },
      { status: 503 }
    );
  }
}
