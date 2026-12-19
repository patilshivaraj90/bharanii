import fs from "node:fs/promises";
import path from "node:path";
import { connectDB, hasDatabase } from "./mongodb";
import { ProductModel } from "./models/Product";
import { OrderModel } from "./models/Order";
import { MessageModel } from "./models/Message";
import { UserModel } from "./models/User";
import { PRODUCTS } from "./seed-data";
import type { Message, Order, OrderRecord, Product } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");

type StoredOrder = OrderRecord;
type StoredMessage = Message & { _id: string };

// On Vercel the project folder is read-only. Keep entries in memory then,
// so auth and forms still work while MongoDB is not reachable.
const memHolder = globalThis as unknown as {
  __bharaniiMem?: Record<string, unknown[]>;
};
const mem: Record<string, unknown[]> = (memHolder.__bharaniiMem ??= {});

function memList(file: string): unknown[] {
  return (mem[file] ??= []);
}

async function readJson<T>(file: string): Promise<T[]> {
  let disk: T[] = [];
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) disk = parsed;
  } catch {
    // No file yet.
  }
  return [...disk, ...(memList(file) as T[])];
}

async function appendJson<T extends object>(file: string, entry: T): Promise<T> {
  const list = await readJson<T>(file);
  list.push(entry);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(list, null, 2));
    mem[file] = [];
  } catch (error) {
    console.warn("Local file write failed, keeping entry in memory:", error);
    memList(file).push(entry);
  }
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

const PRODUCTS_TTL_MS = 60_000;
type ProductCache = { at: number; items: Product[] | null };
const cacheHolder = globalThis as unknown as { __products?: ProductCache };
const productCache: ProductCache = (cacheHolder.__products ??= {
  at: 0,
  items: null,
});

export async function getProducts(): Promise<Product[]> {
  if (productCache.items && Date.now() - productCache.at < PRODUCTS_TTL_MS) {
    return productCache.items;
  }
  const items = await loadProducts();
  productCache.items = items;
  productCache.at = Date.now();
  return items;
}

async function loadProducts(): Promise<Product[]> {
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
    try {
      await connectDB();
      const doc = await OrderModel.create(order);
      return { ...order, _id: String(doc._id) };
    } catch (error) {
      console.warn("MongoDB order write failed, using local order data:", error);
    }
  }
  const entry: StoredOrder = {
    ...order,
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  await appendJson("orders.json", entry);
  return entry;
}

function toOrderRecord(doc: Record<string, unknown>): OrderRecord {
  const created = doc.createdAt;
  return {
    _id: String(doc._id ?? ""),
    items: (doc.items as OrderRecord["items"]) ?? [],
    total: Number(doc.total ?? 0),
    name: typeof doc.name === "string" ? doc.name : "",
    phone: typeof doc.phone === "string" ? doc.phone : "",
    userId: typeof doc.userId === "string" ? doc.userId : "",
    email: typeof doc.email === "string" ? doc.email : "",
    status: typeof doc.status === "string" ? doc.status : "new",
    createdAt: created
      ? new Date(created as string | Date).toISOString()
      : undefined,
  };
}

function sortNewestFirst(orders: OrderRecord[]): OrderRecord[] {
  return [...orders].sort((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
  );
}

export async function getUserOrders(userId: string): Promise<OrderRecord[]> {
  if (hasDatabase()) {
    try {
      await connectDB();
      const docs = await OrderModel.find({ userId })
        .sort({ createdAt: -1 })
        .lean();
      return docs.map((d) =>
        toOrderRecord(d as unknown as Record<string, unknown>)
      );
    } catch (error) {
      console.warn("MongoDB order read failed, using local order data:", error);
    }
  }
  const local = await readJson<OrderRecord>("orders.json");
  return sortNewestFirst(local.filter((order) => order.userId === userId));
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  if (hasDatabase()) {
    try {
      await connectDB();
      const docs = await OrderModel.find({}).sort({ createdAt: -1 }).lean();
      return docs.map((d) =>
        toOrderRecord(d as unknown as Record<string, unknown>)
      );
    } catch (error) {
      console.warn("MongoDB order read failed, using local order data:", error);
    }
  }
  return sortNewestFirst(await readJson<OrderRecord>("orders.json"));
}

export async function createMessage(message: Message): Promise<StoredMessage> {
  if (hasDatabase()) {
    try {
      await connectDB();
      const doc = await MessageModel.create(message);
      return { ...message, _id: String(doc._id) };
    } catch (error) {
      console.warn("MongoDB message write failed, using local message data:", error);
    }
  }
  const entry: StoredMessage = {
    ...message,
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  await appendJson("messages.json", entry);
  return entry;
}

export type StoredUser = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt?: string;
};

function toStoredUser(doc: Record<string, unknown>): StoredUser {
  const created = doc.createdAt;
  return {
    _id: String(doc._id ?? ""),
    name: typeof doc.name === "string" ? doc.name : "",
    email: typeof doc.email === "string" ? doc.email : "",
    phone: typeof doc.phone === "string" ? doc.phone : "",
    passwordHash: typeof doc.passwordHash === "string" ? doc.passwordHash : "",
    createdAt: created
      ? new Date(created as string | Date).toISOString()
      : undefined,
  };
}

// Locally changed passwords are kept in memory, so they work even when the
// project folder is read-only (Vercel).
function withPasswordOverride(user: StoredUser | null): StoredUser | null {
  if (!user) return null;
  const list = memList("user-passwords") as { id: string; hash: string }[];
  const found = list.find((entry) => entry.id === user._id);
  return found ? { ...user, passwordHash: found.hash } : user;
}

function isObjectId(value: string): boolean {
  return /^[0-9a-f]{24}$/i.test(value);
}

export async function getUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  if (hasDatabase()) {
    try {
      await connectDB();
      const doc = await UserModel.findOne({ email: normalized }).lean();
      if (doc) return toStoredUser(doc as unknown as Record<string, unknown>);
    } catch (error) {
      console.warn("MongoDB user read failed, using local user data:", error);
    }
  }
  const users = await readJson<StoredUser>("users.json");
  const found = users.find((user) => user.email === normalized) ?? null;
  return withPasswordOverride(found);
}

export async function getUserByPhone(phone: string): Promise<StoredUser | null> {
  const normalized = phone.trim();
  if (!normalized) return null;
  if (hasDatabase()) {
    try {
      await connectDB();
      const doc = await UserModel.findOne({ phone: normalized }).lean();
      if (doc) return toStoredUser(doc as unknown as Record<string, unknown>);
    } catch (error) {
      console.warn("MongoDB user read failed, using local user data:", error);
    }
  }
  const local = await readJson<StoredUser>("users.json");
  const found = local.find((user) => user.phone === normalized) ?? null;
  return withPasswordOverride(found);
}

export async function getUserById(id: string): Promise<StoredUser | null> {
  if (!id) return null;
  if (hasDatabase() && isObjectId(id)) {
    try {
      await connectDB();
      const doc = await UserModel.findById(id).lean();
      if (doc) return toStoredUser(doc as unknown as Record<string, unknown>);
    } catch (error) {
      console.warn("MongoDB user read failed, using local user data:", error);
    }
  }
  const users = await readJson<StoredUser>("users.json");
  const found = users.find((user) => user._id === id) ?? null;
  return withPasswordOverride(found);
}

export async function createUser(input: {
  name: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
}): Promise<StoredUser> {
  const normalizedEmail = (input.email ?? "").trim().toLowerCase();
  const normalizedPhone = (input.phone ?? "").trim();
  const passwordHash = input.passwordHash ?? "";

  // Try MongoDB first if it is reachable.
  if (hasDatabase()) {
    try {
      await connectDB();
      const doc = await UserModel.create({
        name: input.name.trim(),
        email: normalizedEmail || undefined,
        phone: normalizedPhone || undefined,
        passwordHash,
      });
      return toStoredUser(doc.toObject() as unknown as Record<string, unknown>);
    } catch (error) {
      console.warn("MongoDB user write failed, using local user data:", error);
      // fall through to local JSON fallback
    }
  }

  // Local JSON fallback. Works on the local server and as a backup on Vercel.
  const entry: StoredUser = {
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  await appendJson("users.json", entry);
  return entry;
}

export async function updateUserPassword(
  id: string,
  passwordHash: string
): Promise<boolean> {
  if (!id) return false;
  if (hasDatabase() && isObjectId(id)) {
    try {
      await connectDB();
      const doc = await UserModel.findByIdAndUpdate(id, { passwordHash });
      if (doc) return true;
    } catch (error) {
      console.warn("MongoDB user update failed, using local user data:", error);
    }
  }
  const users = await readJson<StoredUser>("users.json");
  const index = users.findIndex((user) => user._id === id);
  if (index === -1) return false;
  users[index] = { ...users[index], passwordHash };
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      path.join(DATA_DIR, "users.json"),
      JSON.stringify(users, null, 2)
    );
    mem["users.json"] = [];
  } catch {
    const list = memList("user-passwords") as { id: string; hash: string }[];
    const existing = list.find((entry) => entry.id === id);
    if (existing) existing.hash = passwordHash;
    else list.push({ id, hash: passwordHash });
  }
  return true;
}
