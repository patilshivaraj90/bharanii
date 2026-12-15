import { NextResponse } from "next/server";
import { createUser, getUserByEmail } from "@/lib/db";
import { createSessionToken, hashPassword } from "@/lib/auth";

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function fieldError(field: string, message: string) {
  return NextResponse.json({ message, field }, { status: 400 });
}

export async function GET() {
  return NextResponse.json({ message: "Use POST to create an account" }, { status: 405 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = clean((body as Record<string, unknown>)?.name);
  const email = clean((body as Record<string, unknown>)?.email);
  const password = clean((body as Record<string, unknown>)?.password);

  if (name.length < 2) {
    return fieldError("name", "Name needs at least 2 characters");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fieldError("email", "Enter a valid email");
  }
  if (password.length < 8) {
    return fieldError("password", "Password needs at least 8 characters");
  }

  try {
    const existing = await getUserByEmail(email);
    if (existing) {
      return fieldError("email", "An account with this email already exists");
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({ name, email, passwordHash });
    const token = createSessionToken({
      id: user._id,
      name: user.name,
      email: user.email,
    });

    const response = NextResponse.json({
      user: { id: user._id, name: user.name, email: user.email },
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
    console.error("Register failed:", error);
    return NextResponse.json(
      { error: "Could not create the account. Please try again." },
      { status: 503 }
    );
  }
}
