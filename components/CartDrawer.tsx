"use client";

import { useState } from "react";
import { ensureLoggedIn } from "@/lib/client-auth";
import { lineKey, useCart } from "./CartProvider";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919538010770";

function openWhatsApp(text: string) {
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
    "_blank"
  );
}

export default function CartDrawer() {
  const { lines, count, total, drawerOpen, closeDrawer, remove, showToast } =
    useCart();
  const [sending, setSending] = useState(false);

  async function checkout() {
    if (lines.length === 0 || sending) return;
    const win = window.open("about:blank", "_blank");
    if (!(await ensureLoggedIn())) {
      win?.close();
      return;
    }
    setSending(true);
    try {
      const postOrder = () =>
        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: lines.map((l) => ({
              productId: l.productId,
              sizeIndex: l.sizeIndex,
              quantity: l.quantity,
            })),
          }),
        });
      let response = await postOrder();
      if (response.status === 401) {
        // The session expired. Ask to log in again in the popup, then retry.
        if (!(await ensureLoggedIn())) {
          win?.close();
          return;
        }
        response = await postOrder();
      }
      if (response.status === 401) {
        win?.close();
        showToast("Please log in or register first");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save order");

      const summary = lines
        .map(
          (l) =>
            `• ${l.name} (${l.sizeLabel}) × ${l.quantity} — ₹${
              l.unitPrice * l.quantity
            }`
        )
        .join("\n");
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hi Bharanii! I'd like to order:\n${summary}\nTotal: ₹${total}`
      )}`;
      if (win) win.location.href = url;
      else openWhatsApp(`Hi Bharanii! I'd like to order:\n${summary}\nTotal: ₹${total}`);
      showToast("Order saved. Opening WhatsApp…");
      closeDrawer();
    } catch (error) {
      win?.close();
      showToast(
        error instanceof Error ? error.message : "Could not save order"
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div
        className={`ov${drawerOpen ? " open" : ""}`}
        onClick={closeDrawer}
        aria-hidden={!drawerOpen}
      />
      <aside
        className={`drawer${drawerOpen ? " open" : ""}`}
        aria-label="Cart"
        aria-hidden={!drawerOpen}
      >
        <div className="row">
          <h3 className="pf">Your cart</h3>
          <button className="x" onClick={closeDrawer} aria-label="Close cart">
            ×
          </button>
        </div>
        <div className="items">
          {lines.length === 0 ? (
            <p style={{ color: "var(--mut)", padding: "20px 0" }}>
              Your cart is empty.
            </p>
          ) : (
            lines.map((l) => {
              const key = lineKey(l.productId, l.sizeIndex);
              return (
                <div className="li" key={key}>
                  <span>
                    {l.emoji} {l.name} · {l.sizeLabel} × {l.quantity}
                  </span>
                  <span>
                    ₹{l.unitPrice * l.quantity}{" "}
                    <button
                      className="x"
                      style={{ fontSize: "1rem" }}
                      onClick={() => remove(key)}
                      aria-label={`Remove ${l.name}`}
                    >
                      ✕
                    </button>
                  </span>
                </div>
              );
            })
          )}
        </div>
        <div className="row">
          <b>Total ({count})</b>
          <b className="price">₹{total}</b>
        </div>
        <button className="btn" onClick={checkout} disabled={sending}>
          {sending ? "Saving order…" : "Checkout on WhatsApp"}
        </button>
      </aside>
    </>
  );
}
