import { NextResponse } from "next/server";
import { getUserByPhone } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import {
  checkSendLimit,
  createOtpToken,
  generateOtp,
  OTP_TTL_MS,
  recordSend,
} from "@/lib/otp";
import { sendWhatsAppText, whatsappConfigured } from "@/lib/whatsapp";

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

  const phone = normalizePhone((body as Record<string, unknown>)?.phone);
  if (!phone) {
    return fieldError("phone", "Enter a valid 10-digit mobile number");
  }

  const limit = checkSendLimit(phone);
  if (!limit.ok) {
    return NextResponse.json({ error: limit.error }, { status: 429 });
  }

  try {
    const existing = await getUserByPhone(phone);
    const code = generateOtp();
    const { token, expiresAt } = createOtpToken(phone, code);
    const message = `Your Bharanii verification code is ${code}. It is valid for 5 minutes. Do not share this code.`;

    const isProduction = process.env.NODE_ENV === "production";
    let devCode: string | undefined;

    if (whatsappConfigured()) {
      const sent = await sendWhatsAppText(phone, message);
      if (!sent.ok) {
        return NextResponse.json({ error: sent.error }, { status: 502 });
      }
    } else if (isProduction) {
      return NextResponse.json(
        {
          error:
            "WhatsApp OTP is not available right now. Please log in with your password.",
        },
        { status: 503 }
      );
    } else {
      // Local testing without WhatsApp keys: show the code on screen.
      devCode = code;
      console.info(`[OTP] ${phone}: ${code}`);
    }

    recordSend(phone);

    return NextResponse.json({
      sent: true,
      phone,
      isNew: !existing,
      token,
      expiresIn: Math.round(OTP_TTL_MS / 1000),
      ...(devCode ? { devCode } : {}),
    });
  } catch (error) {
    console.error("OTP send failed:", error);
    return NextResponse.json(
      { error: "Could not send the code. Please try again." },
      { status: 503 }
    );
  }
}
