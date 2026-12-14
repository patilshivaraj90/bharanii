import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readSessionToken } from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  if (!token) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const session = readSessionToken(token);
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}
