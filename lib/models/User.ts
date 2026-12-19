import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
    },
    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
    },
    passwordHash: { type: String, default: "" },
  },
  { timestamps: true }
);

export const UserModel = models.User || model("User", UserSchema, "users");
