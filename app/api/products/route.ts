import { NextResponse } from "next/server";
import { getProducts } from "@/lib/db";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORIES: Category[] = ["spices", "chutney", "bakery", "chocolates"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  if (category && category !== "all" && !CATEGORIES.includes(category as Category)) {
    return NextResponse.json(
      { error: `Unknown category. Use one of: all, ${CATEGORIES.join(", ")}` },
      { status: 400 }
    );
  }

  const products = await getProducts();
  const filtered =
    category && category !== "all"
      ? products.filter((p) => p.category === category)
      : products;

  return NextResponse.json(
    { count: filtered.length, products: filtered },
    {
      // Let the edge keep this list for a minute. It rarely changes.
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
