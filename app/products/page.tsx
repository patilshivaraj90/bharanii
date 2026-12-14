import type { Metadata } from "next";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/db";

// Serve a cached page. It is rebuilt in the background every minute.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Products",
  description:
    "Shop freshly ground spices, chutneys, bakery treats and handcrafted chocolates from Bharanii.",
};

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <section>
      <ProductGrid products={products} />
    </section>
  );
}
