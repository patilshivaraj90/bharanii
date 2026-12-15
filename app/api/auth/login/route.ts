import { NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db";
import { createSessionToken, verifyPassword } from "@/lib/auth";

function fieldError(field: string, message: string) {
  return NextResponse.json({ message, field }, { status: 400 });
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

  const email = clean((body as Record<string, unknown>)?.email);
  const password = clean((body as Record<string, unknown>)?.password);

  if (!email) return fieldError("email", "Email is required");
  if (!password) return fieldError("password", "Password is required");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return fieldError("email", "Enter a valid email");

  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { message: "Wrong email or password", field: "email" },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { message: "Wrong email or password", field: "password" },
        { status: 401 }
      );
    }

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
    console.error("Login failed:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 503 }
    );
  }
}
