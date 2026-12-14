import fs from "node:fs/promises";
import path from "node:path";
import { connectDB, hasDatabase } from "./mongodb";
import { ProductModel } from "./models/Product";
import { OrderModel } from "./models/Order";
import { MessageModel } from "./models/Message";
import { PRODUCTS } from "./seed-data";
import type { Message, Order, Product } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");

type StoredOrder = Order & { _id: string };
type StoredMessage = Message & { _id: string };

async function readJson<T>(file: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function appendJson<T extends object>(file: string, entry: T): Promise<T> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const list = await readJson<T>(file);
  list.push(entry);
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(list, null, 2));
  return entry;
}

function toProduct(doc: Record<string, unknown>): Product {
  return {
    id: doc.id as number,
    slug: doc.slug as string,
    name: doc.name as string,
    category: doc.category as Product["category"],
    emoji: doc.emoji as string,
    price: doc.price as number,
    image: (doc.image as string | null) ?? null,
    sceneImage: (doc.sceneImage as string | null) ?? null,
    scenePosition: (doc.scenePosition as number) ?? 50,
    word: doc.word as string,
    accent: doc.accent as string,
    badges: (doc.badges as Product["badges"]) ?? [],
    description: doc.description as string,
    ingredients: doc.ingredients as string,
    usage: doc.usage as string,
    sizes: (doc.sizes as Product["sizes"]) ?? [],
    shelfLife: doc.shelfLife as string,
  };
}

export async function getProducts(): Promise<Product[]> {
  if (hasDatabase()) {
    try {
      await connectDB();
      const count = await ProductModel.estimatedDocumentCount();
      if (count === 0) {
        await ProductModel.insertMany(PRODUCTS);
      }
      const docs = await ProductModel.find({}).sort({ id: 1 }).lean();
      return docs.map((d) => toProduct(d as unknown as Record<string, unknown>));
    } catch (error) {
      console.warn("MongoDB read failed, using bundled product data:", error);
      return PRODUCTS;
    }
  }
  return PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function createOrder(order: Order): Promise<StoredOrder> {
  if (hasDatabase()) {
    await connectDB();
    const doc = await OrderModel.create(order);
    return { ...order, _id: String(doc._id) };
  }
  const entry: StoredOrder = {
    ...order,
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  await appendJson("orders.json", entry);
  return entry;
}

export async function createMessage(message: Message): Promise<StoredMessage> {
  if (hasDatabase()) {
    await connectDB();
    const doc = await MessageModel.create(message);
    return { ...message, _id: String(doc._id) };
  }
  const entry: StoredMessage = {
    ...message,
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  await appendJson("messages.json", entry);
  return entry;
}
