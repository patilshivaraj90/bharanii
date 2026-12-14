import { NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db";
import { createSessionToken, verifyPassword } from "@/lib/auth";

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

  const email = clean((body as Record<string, unknown>)?.email);
  const password = clean((body as Record<string, unknown>)?.password);

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const user = await getUserByEmail(email);
  if (!user) {
    return NextResponse.json(
      { error: "Wrong email or password" },
      { status: 401 }
    );
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { error: "Wrong email or password" },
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
}
