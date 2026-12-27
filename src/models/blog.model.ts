import mongoose, { Document, Schema, Types } from "mongoose";

// Define the Blog interface extending Mongoose Document
export interface IBlog extends Document<Types.ObjectId> {
  title: string;
  date: string;
  author: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  coverImage?: string;
  content?: string;
  readTime?: string;
  status?: "draft" | "published";
  description?: string;
  image?: string;
}

// Create the schema
const blogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true },
    date: { type: String, required: true },
    author: { type: String, required: true },
    excerpt: { type: String },
    category: { type: String },
    tags: { type: [String], default: [] },
    coverImage: { type: String },
    content: { type: String },
    readTime: { type: String },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    description: { type: String },
    image: { type: String },
  },
  {
    timestamps: true,
  }
);

// Create and export the model
export const Blog =
  (mongoose.models.Blog as mongoose.Model<IBlog> | undefined) ??
  mongoose.model<IBlog>("Blog", blogSchema);
