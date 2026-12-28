import { cache } from "react";
import { Types } from "mongoose";
import type { Blog as BlogView } from "@/app/types/types";
import { connectToDB } from "@/lib/connectDB";
import { Blog, type IBlog } from "@/models/blog.model";

type BlogRecord = Pick<
  IBlog,
  | "_id"
  | "title"
  | "date"
  | "author"
  | "excerpt"
  | "category"
  | "tags"
  | "coverImage"
  | "content"
  | "readTime"
  | "status"
  | "description"
  | "image"
>;

function toBlogView(record: BlogRecord): BlogView {
  const cleanText = (value: string | undefined) =>
    (value ?? "").replace(/\s*\[Full article content here\]/gi, "").trim();
  const excerpt = cleanText(record.excerpt ?? record.description);
  return {
    _id: record._id.toString(),
    title: record.title,
    excerpt,
    author: record.author,
    date: record.date,
    category: record.category ?? "Technology",
    tags: record.tags ?? [],
    coverImage: record.coverImage ?? record.image ?? "/assets/images/cover.jpg",
    content: cleanText(record.content) || excerpt,
    readTime: record.readTime ?? "",
    status: record.status ?? "published",
  };
}

export async function getBlogList(): Promise<BlogView[]> {
  await connectToDB();
  const records = await Blog.find({ status: { $ne: "draft" } })
    .sort({ createdAt: -1 })
    .lean();
  return records.map(toBlogView);
}

export const getBlogById = cache(
  async (id: string): Promise<BlogView | null> => {
    if (!Types.ObjectId.isValid(id)) return null;

    await connectToDB();
    const record = await Blog.findOne({
      _id: id,
      status: { $ne: "draft" },
    }).lean();
    return record ? toBlogView(record) : null;
  }
);
