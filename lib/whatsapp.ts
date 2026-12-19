// WhatsApp OTP messages are sent with the Sent API v3 (sent.dm).
// Required environment variables:
//   SENT_API_KEY      - API key from https://app.sent.dm/dashboard/api-keys
//   SENT_TEMPLATE_ID  - id of an approved WhatsApp OTP template
// Optional:
//   SENT_TEMPLATE_PARAM - name of the template variable (default "code")
const SENT_API_KEY = process.env.SENT_API_KEY;
const SENT_TEMPLATE_ID = process.env.SENT_TEMPLATE_ID;
const SENT_TEMPLATE_PARAM = process.env.SENT_TEMPLATE_PARAM || "code";

export function whatsappConfigured(): boolean {
  return Boolean(SENT_API_KEY && SENT_TEMPLATE_ID);
}

export async function sendWhatsAppOtp(
  toDigits: string,
  code: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!whatsappConfigured()) {
    return { ok: false, error: "WhatsApp messages are not set up yet." };
  }
  try {
    const response = await fetch("https://api.sent.dm/v3/messages", {
      method: "POST",
      headers: {
        "x-api-key": SENT_API_KEY as string,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: [`+${toDigits}`],
        channel: ["whatsapp"],
        template: {
          id: SENT_TEMPLATE_ID,
          parameters: { [SENT_TEMPLATE_PARAM]: code },
        },
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("WhatsApp send failed:", response.status, text.slice(0, 300));
      return {
        ok: false,
        error: "Could not send the code on WhatsApp. Please try again.",
      };
    }
    return { ok: true };
  } catch (error) {
    console.error("WhatsApp send failed:", error);
    return {
      ok: false,
      error: "Could not send the code on WhatsApp. Please try again.",
    };
  }
}
