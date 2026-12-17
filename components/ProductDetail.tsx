"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { ensureLoggedIn } from "@/lib/client-auth";
import { useCart } from "./CartProvider";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919538010770";

type Tab = "Description" | "Ingredients" | "How to use";

export default function ProductDetail({ product }: { product: Product }) {
  const [sizeIndex, setSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<Tab>("Description");
  const [scene, setScene] = useState(false);
  const { add } = useCart();

  const size = product.sizes[sizeIndex];
  const price = Math.round(product.price * size.multiplier);
  const glow = scene && product.sceneImage ? product.sceneImage : undefined;

  const tabs: Record<Tab, string> = {
    Description: `${product.description} Made in small batches in Hubballi and packed fresh to order.`,
    Ingredients: product.ingredients,
    "How to use": product.usage,
  };

  async function buyOnWhatsApp() {
    const text = `Hi Bharanii! I'd like to order ${quantity} × ${product.name} (${size.label}), total ₹${
      price * quantity
    }`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    if (!(await ensureLoggedIn())) return;
    const postOrder = () =>
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ productId: product.id, sizeIndex, quantity }],
        }),
      });
    try {
      let response = await postOrder();
      if (response.status === 401) {
        if (!(await ensureLoggedIn())) return;
        response = await postOrder();
      }
    } catch {
      // Still open WhatsApp if saving the order fails.
    }
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url;
  }

  return (
    <div className="pdg">
      <section
        className={`stage mini${scene ? " sc" : ""}`}
        style={
          {
            "--ac": product.accent,
            backgroundImage: glow ? `url(${glow})` : undefined,
            backgroundPosition: glow ? `${product.scenePosition}% 50%` : undefined,
          } as React.CSSProperties
        }
        onMouseMove={(e) => {
          const el = e.currentTarget;
          const rect = el.getBoundingClientRect();
          el.style.setProperty(
            "--mx",
            String(((e.clientX - rect.left) / rect.width - 0.5) * 2)
          );
          el.style.setProperty(
            "--my",
            String(((e.clientY - rect.top) / rect.height - 0.5) * 2)
          );
        }}
      >
        <div className="bw">{product.word}</div>
        <div className="hp">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} />
          ) : (
            product.emoji
          )}
        </div>
        {product.badges.map((badge, i) => (
          <div className={`top t${i}`} key={badge.label}>
            <span>{badge.icon}</span>
            {badge.label}
          </div>
        ))}
        {product.sceneImage && (
          <button className="gal" onClick={() => setScene((v) => !v)} type="button">
            {scene ? "🫙 Back to studio" : "📷 See in kitchen"}
          </button>
        )}
      </section>

      <div className="pdi">
        <small
          style={{
            color: "var(--g3)",
            letterSpacing: ".16em",
            textTransform: "uppercase",
          }}
        >
          {product.category}
        </small>
        <h1 className="pf">{product.name}</h1>
        <p className="lead">{product.description}</p>
        <div className="pp">₹{price}</div>

        <b style={{ fontSize: ".85rem", color: "var(--mut)" }}>SIZE</b>
        <div className="opts">
          {product.sizes.map((option, i) => (
            <button
              key={option.label}
              className={`opt${i === sizeIndex ? " on" : ""}`}
              onClick={() => setSizeIndex(i)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="bar">
          <div className="qty">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <b>{quantity}</b>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <button
            className="btn"
            onClick={() => add(product, sizeIndex, quantity)}
          >
            Add to cart
          </button>
          <button className="btn ghost" onClick={buyOnWhatsApp}>
            Buy on WhatsApp
          </button>
        </div>

        <div className="ptabs">
          {(Object.keys(tabs) as Tab[]).map((key) => (
            <button
              key={key}
              className={`ptab${tab === key ? " on" : ""}`}
              onClick={() => setTab(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="pbody">{tabs[tab]}</div>

        <div className="badges">
          <div>
            <b>🌿 100% natural</b>No additives
          </div>
          <div>
            <b>⏳ Shelf life</b>
            {product.shelfLife}
          </div>
          <div>
            <b>🚚 Fast dispatch</b>Within 24 hours
          </div>
        </div>
      </div>
    </div>
  );
}
