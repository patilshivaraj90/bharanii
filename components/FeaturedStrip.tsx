"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/seed-data";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

export default function FeaturedStrip({ products }: { products: Product[] }) {
  const [category, setCategory] = useState("all");
  const track = useRef<HTMLDivElement>(null);
  const filtered =
    category === "all"
      ? products
      : products.filter((p) => p.category === category);

  const scrollBy = (amount: number) =>
    track.current?.scrollBy({ left: amount, behavior: "smooth" });

  return (
    <section style={{ paddingTop: 30 }}>
      <div className="head">
        <div>
          <span className="eyebrow">Shop the range</span>
          <h2 className="pf" style={{ margin: 0 }}>
            Everything from our <span className="gt">kitchen</span>
          </h2>
        </div>
        <div className="tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`ht${c === category ? " on" : ""}`}
              onClick={() => {
                setCategory(c);
                if (track.current) track.current.scrollLeft = 0;
              }}
            >
              {c === "all" ? "All" : CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>
      <div className="track" ref={track}>
        {filtered.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
      <div className="tc">
        <button className="arw" aria-label="Scroll left" onClick={() => scrollBy(-560)}>
          ‹
        </button>
        <button className="arw" aria-label="Scroll right" onClick={() => scrollBy(560)}>
          ›
        </button>
        <Link href="/products" className="btn ghost">
          View all products
        </Link>
      </div>
    </section>
  );
}
