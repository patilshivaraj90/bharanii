import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

// Keep connection attempts short. A cold function must not hang for 30 seconds.
const SERVER_SELECTION_TIMEOUT_MS = 4000;
const RETRY_AFTER_MS = 60_000;

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failedAt: number;
};

const globalCache = globalThis as unknown as { __mongoose?: Cache };
const cached: Cache = globalCache.__mongoose ?? {
  conn: null,
  promise: null,
  failedAt: 0,
};
globalCache.__mongoose = cached;

export function hasDatabase(): boolean {
  return Boolean(MONGODB_URI);
}

export async function connectDB(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }
  if (cached.conn) return cached.conn;

  // After a failed connect, wait one minute before trying the network again.
  // Until then the caller uses the bundled data at once.
  if (cached.failedAt && Date.now() - cached.failedAt < RETRY_AFTER_MS) {
    throw new Error("MongoDB is not reachable. Will retry soon.");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: "bharanii",
        bufferCommands: false,
        serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
        connectTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
        maxPoolSize: 5,
      })
      .catch((error) => {
        cached.promise = null;
        cached.failedAt = Date.now();
        throw error;
      });
  }

  cached.conn = await cached.promise;
  cached.failedAt = 0;
  return cached.conn;
}
