"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

export default function ProductCard({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { add } = useCart();

  function handleMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <div
      ref={ref}
      className="card"
      style={{ "--d": index } as React.CSSProperties}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <Link href={`/products/${product.slug}`} className="art" aria-label={product.name}>
        <b>
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} />
          ) : (
            product.emoji
          )}
        </b>
      </Link>
      <div className="info">
        <small>{product.category}</small>
        <h3>
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="row">
          <span className="price">₹{product.price}</span>
          <button
            className="add"
            aria-label={`Add ${product.name} to cart`}
            onClick={() => add(product)}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
