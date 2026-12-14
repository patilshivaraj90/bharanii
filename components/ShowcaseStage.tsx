"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

export default function ShowcaseStage({ products }: { products: Product[] }) {
  const [index, setIndex] = useState(0);
  const [scene, setScene] = useState(false);
  const { add } = useCart();

  const product = products[index % products.length];
  if (!product) return null;

  const glow = scene && product.sceneImage ? product.sceneImage : undefined;

  function move(delta: number) {
    setScene(false);
    setIndex((current) => (current + delta + products.length) % products.length);
  }

  function handleMove(e: React.MouseEvent<HTMLElement>) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", String(((e.clientX - rect.left) / rect.width - 0.5) * 2));
    el.style.setProperty("--my", String(((e.clientY - rect.top) / rect.height - 0.5) * 2));
  }

  return (
    <>
      <section
        className={`stage${scene ? " sc" : ""}`}
        style={
          {
            "--ac": product.accent,
            backgroundImage: glow ? `url(${glow})` : undefined,
            backgroundPosition: glow ? `${product.scenePosition}% 50%` : undefined,
          } as React.CSSProperties
        }
        onMouseMove={handleMove}
      >
        <div key={`bw-${product.id}`} className="bw swap">
          {product.word}
        </div>
        <div key={`hp-${product.id}`} className="hp swap">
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
          <button
            className="gal"
            onClick={() => setScene((v) => !v)}
            type="button"
          >
            {scene ? "🫙 Back to studio" : "📷 See in kitchen"}
          </button>
        )}
        <div className="hint">
          {product.sceneImage
            ? "Move your mouse · click “See in kitchen” for the real shot"
            : "Move your mouse across the stage"}
        </div>
      </section>
      <div className="sel">
        <button className="arw" aria-label="Previous" onClick={() => move(-1)}>
          ‹
        </button>
        <div className="nm">
          <small
            style={{
              color: "var(--g3)",
              letterSpacing: ".14em",
              textTransform: "uppercase",
              fontSize: ".75rem",
            }}
          >
            {product.category}
          </small>
          <h3 className="pf">{product.name}</h3>
          <div className="row" style={{ justifyContent: "center" }}>
            <span className="price">₹{product.price}</span>
            <button
              className="btn"
              style={{ padding: "8px 18px" }}
              onClick={() => add(product)}
            >
              Add to cart
            </button>
            <Link
              className="btn ghost"
              style={{ padding: "8px 18px" }}
              href={`/products/${product.slug}`}
            >
              Details
            </Link>
          </div>
        </div>
        <button className="arw" aria-label="Next" onClick={() => move(1)}>
          ›
        </button>
        <div className="pills">
          {products.map((p, i) => (
            <button
              key={p.id}
              className={`pill${i === index ? " on" : ""}`}
              title={p.name}
              aria-label={p.name}
              onClick={() => {
                setScene(false);
                setIndex(i);
              }}
            >
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" />
              ) : (
                p.emoji
              )}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
