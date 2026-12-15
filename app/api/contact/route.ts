import { NextResponse } from "next/server";
import { createMessage } from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = (body ?? {}) as {
    name?: unknown;
    phone?: unknown;
    topic?: unknown;
    message?: unknown;
  };

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const topic =
    typeof payload.topic === "string" && payload.topic.trim()
      ? payload.topic.trim()
      : "General enquiry";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your name" },
      { status: 400 }
    );
  }
  if (message.length > 2000) {
    return NextResponse.json(
      { error: "Message is too long (2000 characters max)" },
      { status: 400 }
    );
  }

  try {
    const saved = await createMessage({
      name: name.slice(0, 120),
      phone: phone.slice(0, 40),
      topic: topic.slice(0, 80),
      message: message.slice(0, 2000),
    });

    return NextResponse.json({ message: saved }, { status: 201 });
  } catch (error) {
    console.error("Contact message failed:", error);
    return NextResponse.json(
      { error: "Could not send the message. Please try again." },
      { status: 503 }
    );
  }
}
