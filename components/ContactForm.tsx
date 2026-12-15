"use client";

import { useState } from "react";
import { ensureLoggedIn } from "@/lib/client-auth";
import { useCart } from "./CartProvider";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919538010770";

const TOPICS = [
  "General enquiry",
  "Bulk / wholesale order",
  "Gift boxes",
  "Feedback",
];

export default function ContactForm() {
  const { showToast } = useCart();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    topic: TOPICS[0],
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setError("");
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not send message");
      setStatus("sent");
      showToast("Message sent ✓");
      setForm({ name: "", phone: "", topic: TOPICS[0], message: "" });
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not send message");
    }
  }

  async function sendOnWhatsApp() {
    const text = `Hi Bharanii! I'm ${form.name || "a customer"} (${
      form.phone
    }). Topic: ${form.topic}. ${form.message}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    const win = window.open("about:blank", "_blank");
    if (!(await ensureLoggedIn())) {
      win?.close();
      showToast("Please log in or register first");
      return;
    }
    if (win) win.location.href = url;
    else window.open(url, "_blank");
  }

  return (
    <form className="fm" onSubmit={submit}>
      <h3 className="pf">Send a message</h3>
      <input
        placeholder="Your name"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
        required
        minLength={2}
      />
      <input
        placeholder="Phone number"
        value={form.phone}
        onChange={(e) => update("phone", e.target.value)}
      />
      <select value={form.topic} onChange={(e) => update("topic", e.target.value)}>
        {TOPICS.map((topic) => (
          <option key={topic}>{topic}</option>
        ))}
      </select>
      <textarea
        rows={5}
        placeholder="How can we help?"
        value={form.message}
        onChange={(e) => update("message", e.target.value)}
      />
      {error && <p className="note" style={{ color: "#a33" }}>{error}</p>}
      {status === "sent" && (
        <p className="note" style={{ color: "var(--g3)" }}>
          Thank you. Your message is saved and we will reply soon.
        </p>
      )}
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      <button className="btn ghost" type="button" onClick={sendOnWhatsApp}>
        Send via WhatsApp
      </button>
    </form>
  );
}
