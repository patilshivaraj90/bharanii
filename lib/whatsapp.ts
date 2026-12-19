// WhatsApp messages are sent with the Sent API (sent.dm).
// Set SENT_API_KEY and SENT_PROJECT_ID in the environment.
const SENT_API_KEY = process.env.SENT_API_KEY;
const SENT_PROJECT_ID = process.env.SENT_PROJECT_ID;

export function whatsappConfigured(): boolean {
  return Boolean(SENT_API_KEY && SENT_PROJECT_ID);
}

export async function sendWhatsAppText(
  toDigits: string,
  body: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!whatsappConfigured()) {
    return { ok: false, error: "WhatsApp messages are not set up yet." };
  }
  try {
    const response = await fetch(
      `https://api.sent.dm/v1/projects/${SENT_PROJECT_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SENT_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: `+${toDigits}`,
          channel: "whatsapp",
          body,
        }),
      }
    );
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
