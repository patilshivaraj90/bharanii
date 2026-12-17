import { Schema, model, models } from "mongoose";

const OrderSchema = new Schema(
  {
    items: [
      {
        _id: false,
        productId: { type: Number, required: true },
        name: { type: String, required: true },
        size: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
      },
    ],
    total: { type: Number, required: true },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    userId: { type: String, default: "", index: true },
    email: { type: String, default: "" },
    status: { type: String, default: "new" },
  },
  { timestamps: true }
);

export const OrderModel =
  models.Order || model("Order", OrderSchema, "orders");
