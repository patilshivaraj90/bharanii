import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserById, updateUserPassword } from "@/lib/db";
import { hashPassword, readSessionToken, verifyPassword } from "@/lib/auth";

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function fieldError(field: string, message: string) {
  return NextResponse.json({ message, field }, { status: 400 });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  const session = token ? readSessionToken(token) : null;
  if (!session) {
    return NextResponse.json(
      { error: "Please log in or register first" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const currentPassword = clean(payload.currentPassword);
  const newPassword = clean(payload.newPassword);

  if (newPassword.length < 8) {
    return fieldError("newPassword", "Password needs at least 8 characters");
  }

  try {
    const user = await getUserById(session.id);
    if (!user) {
      return NextResponse.json(
        { error: "Account not found" },
        { status: 404 }
      );
    }

    if (user.passwordHash) {
      if (!currentPassword) {
        return fieldError("currentPassword", "Enter your current password");
      }
      const ok = await verifyPassword(currentPassword, user.passwordHash);
      if (!ok) {
        return fieldError("currentPassword", "Current password is wrong");
      }
    }

    const passwordHash = await hashPassword(newPassword);
    const saved = await updateUserPassword(user._id, passwordHash);
    if (!saved) {
      return NextResponse.json(
        { error: "Could not save the password. Please try again." },
        { status: 503 }
      );
    }
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Password save failed:", error);
    return NextResponse.json(
      { error: "Could not save the password. Please try again." },
      { status: 503 }
    );
  }
}
