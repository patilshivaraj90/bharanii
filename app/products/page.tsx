import type { Metadata } from "next";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/db";
import { CATEGORIES } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Shop freshly ground spices, chutneys, bakery treats and handcrafted chocolates from Bharanii.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const products = await getProducts();
  const initialCategory =
    category && (CATEGORIES as readonly string[]).includes(category)
      ? category
      : "all";

  return (
    <>
      <section>
        <ProductGrid products={products} initialCategory={initialCategory} />
      </section>
    </>
  );
}
