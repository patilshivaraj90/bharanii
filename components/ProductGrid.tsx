"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/seed-data";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  initialCategory = "all",
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState<string>(initialCategory);

  // Read the filter from the address bar, e.g. /products?category=spices.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (wanted && (CATEGORIES as readonly string[]).includes(wanted)) {
      setCategory(wanted);
    }
  }, []);
  const filtered =
    category === "all"
      ? products
      : products.filter((p) => p.category === category);

  return (
    <>
      <div className="head">
        <div>
          <span className="eyebrow">Our range</span>
          <h2 className="pf" style={{ margin: 0 }}>
            The <span className="gt">Bharanii</span> collection
          </h2>
        </div>
        <div className="tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`tab${c === category ? " on" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c === "all" ? "All" : CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>
      <div className="grid">
        {filtered.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
    </>
  );
}
