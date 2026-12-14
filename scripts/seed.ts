import mongoose from "mongoose";
import { PRODUCTS } from "../lib/seed-data";
import { ProductModel } from "../lib/models/Product";

const uri = process.env.MONGODB_URI;

async function main() {
  if (!uri) {
    console.error(
      "MONGODB_URI is not set. Add it to .env.local, then run: bun run seed"
    );
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName: "bharanii" });
  console.log("Connected to MongoDB");

  await ProductModel.deleteMany({});
  await ProductModel.insertMany(PRODUCTS);
  const count = await ProductModel.countDocuments();
  console.log(`Seeded ${count} products into the "products" collection.`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
