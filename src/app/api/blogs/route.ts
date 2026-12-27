import { requireApiAdmin } from "@/lib/api-auth";
import { connectToDB } from "@/lib/connectDB";
import { getBlogList } from "@/lib/blog-data";
import { Blog } from "@/models/blog.model";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const blogSchema = z.object({
  title: z.string().min(1),
  date: z.string().min(1),
  author: z.string().min(1),
  excerpt: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  coverImage: z.string().optional(),
  content: z.string().optional(),
  readTime: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  description: z.string().optional(),
  image: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin();
  if (auth.response) return auth.response;

  // Connect to the database with explicit error handling
  try {
    await connectToDB();
  } catch (dbError) {
    console.error("DB Connection Error:", dbError);
    return NextResponse.json(
      { success: false, message: "Database connection failed" },
      { status: 503 }
    );
  }

  try {
    const parsedBody = blogSchema.safeParse(await request.json().catch(() => null));
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, message: "Invalid blog data" },
        { status: 400 }
      );
    }

    const newBlog = await Blog.create(parsedBody.data);

    // Return a success response
    return NextResponse.json({ success: true, data: newBlog }, { status: 201 });
  } catch (err) {
    // Handle Mongoose validation errors
    const error = err as Error;
    if (error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: "Validation Error",
          error: error.message,
        },
        { status: 400 }
      );
    }

    // Log the error and return a failure response
    console.error("Error inserting blog:", { error });
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const blogs = await getBlogList();

    // Return a success response
    return NextResponse.json(
      { success: true, data: blogs },
      { status: 200 }
    );
  } catch (err) {
    // Handle errors
    const error = err as Error;
    console.error("Error fetching blogs:", error);

    // Return a failure response with a meaningful error message
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch blogs",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}