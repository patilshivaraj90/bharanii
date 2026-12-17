import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createOrder, getProducts } from "@/lib/db";
import { readSessionToken } from "@/lib/auth";
import type { OrderItem } from "@/lib/types";

type IncomingItem = {
  productId?: unknown;
  sizeIndex?: unknown;
  quantity?: unknown;
};

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("bharanii_session")?.value;
  const session = token ? readSessionToken(token) : null;
  if (!session) {
    return NextResponse.json(
      { error: "Please log in or register first" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = (body ?? {}) as {
    items?: IncomingItem[];
    name?: string;
    phone?: string;
  };

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const products = await getProducts();
  const items: OrderItem[] = [];

  for (const raw of payload.items) {
    const productId = Number(raw.productId);
    const sizeIndex = Number(raw.sizeIndex ?? 0);
    const quantity = Number(raw.quantity ?? 0);
    const product = products.find((p) => p.id === productId);

    if (!product) {
      return NextResponse.json(
        { error: `Unknown product: ${raw.productId}` },
        { status: 400 }
      );
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return NextResponse.json(
        { error: "Quantity must be a whole number between 1 and 99" },
        { status: 400 }
      );
    }
    if (!Number.isInteger(sizeIndex) || !product.sizes[sizeIndex]) {
      return NextResponse.json(
        { error: `Invalid size for ${product.name}` },
        { status: 400 }
      );
    }

    const size = product.sizes[sizeIndex];
    items.push({
      productId: product.id,
      name: product.name,
      size: size.label,
      quantity,
      unitPrice: Math.round(product.price * size.multiplier),
    });
  }

  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  try {
    const order = await createOrder({
      items,
      total,
      userId: session.id,
      email: session.email,
      name:
        typeof payload.name === "string" && payload.name.trim()
          ? payload.name.trim().slice(0, 120)
          : session.name,
      phone: typeof payload.phone === "string" ? payload.phone.slice(0, 40) : "",
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Order failed:", error);
    return NextResponse.json(
      { error: "Could not save the order. Please try again." },
      { status: 503 }
    );
  }
}
