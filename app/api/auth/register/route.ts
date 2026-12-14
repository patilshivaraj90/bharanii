import { NextResponse } from "next/server";
import { createUser, getUserByEmail } from "@/lib/db";
import { createSessionToken, hashPassword } from "@/lib/auth";

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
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
    return NextResponse.json(
      { error: "Name must have at least 2 characters" },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must have at least 8 characters" },
      { status: 400 }
    );
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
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
}
