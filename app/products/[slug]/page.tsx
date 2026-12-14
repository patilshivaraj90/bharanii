import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import { getProductBySlug, getProducts } from "@/lib/db";

// Build every product page once. It is rebuilt in the background every minute.
export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const index = products.indexOf(product);
  const prev = products[(index - 1 + products.length) % products.length];
  const next = products[(index + 1) % products.length];
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .concat(products.filter((p) => p.category !== product.category))
    .slice(0, 4);

  return (
    <section className="pd">
      <Link href="/products" className="crumb">
        ← All products
      </Link>
      <ProductDetail product={product} />

      <div className="pn">
        <Link className="btn ghost" href={`/products/${prev.slug}`}>
          ← {prev.emoji} {prev.name}
        </Link>
        <Link className="btn ghost" href={`/products/${next.slug}`}>
          {next.emoji} {next.name} →
        </Link>
      </div>

      <span className="eyebrow">You may also like</span>
      <div className="grid">
        {related.map((item, i) => (
          <ProductCard key={item.id} product={item} index={i} />
        ))}
      </div>
    </section>
  );
}
