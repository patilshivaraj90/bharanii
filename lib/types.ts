export type Category = "spices" | "chutney" | "bakery" | "chocolates";

export type Size = { label: string; multiplier: number };

export type Badge = { icon: string; label: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  emoji: string;
  price: number;
  image: string | null;
  sceneImage: string | null;
  scenePosition: number;
  word: string;
  accent: string;
  badges: Badge[];
  description: string;
  ingredients: string;
  usage: string;
  sizes: Size[];
  shelfLife: string;
};

export type CartLine = {
  productId: number;
  sizeIndex: number;
  quantity: number;
};

export type OrderItem = {
  productId: number;
  name: string;
  size: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  items: OrderItem[];
  total: number;
  name?: string;
  phone?: string;
  userId?: string;
  email?: string;
  status?: string;
  createdAt?: string;
};

export type Message = {
  name: string;
  phone: string;
  topic: string;
  message: string;
  createdAt?: string;
};

export type OrderRecord = Order & { _id: string };
export type MessageRecord = Message & { _id: string };
