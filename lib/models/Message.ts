import { Schema, model, models } from "mongoose";

const MessageSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, default: "" },
    topic: { type: String, default: "General enquiry" },
    message: { type: String, default: "" },
  },
  { timestamps: true }
);

export const MessageModel =
  models.Message || model("Message", MessageSchema, "messages");
