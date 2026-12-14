import { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    id: { type: Number, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["spices", "chutney", "bakery", "chocolates"],
      index: true,
    },
    emoji: { type: String, default: "" },
    price: { type: Number, required: true },
    image: { type: String, default: null },
    sceneImage: { type: String, default: null },
    scenePosition: { type: Number, default: 50 },
    word: { type: String, default: "" },
    accent: { type: String, default: "#d4a73a" },
    badges: [
      {
        _id: false,
        icon: { type: String, default: "" },
        label: { type: String, default: "" },
      },
    ],
    description: { type: String, default: "" },
    ingredients: { type: String, default: "" },
    usage: { type: String, default: "" },
    sizes: [
      {
        _id: false,
        label: { type: String, required: true },
        multiplier: { type: Number, required: true },
      },
    ],
    shelfLife: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ProductModel =
  models.Product || model("Product", ProductSchema, "products");
