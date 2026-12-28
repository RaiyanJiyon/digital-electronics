import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

type MongooseGlobal = typeof globalThis & {
  __mongooseConnectionPromise?: Promise<typeof mongoose>;
};

const globalMongoose = globalThis as MongooseGlobal;

export const connectToDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  if (!globalMongoose.__mongooseConnectionPromise) {
    globalMongoose.__mongooseConnectionPromise = mongoose
      .connect(MONGODB_URI, {
        dbName: "digital-electronics",
        bufferCommands: false,
      })
      .then((connection) => {
        console.log("MongoDB connected");
        return connection;
      })
      .catch((error: unknown) => {
        globalMongoose.__mongooseConnectionPromise = undefined;
        console.error("MongoDB connection error:", error);
        throw error;
      });
  }

  await globalMongoose.__mongooseConnectionPromise;
};
