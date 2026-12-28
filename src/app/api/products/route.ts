import { getProductPageData } from "@/lib/product-catalog";
import { Product as ProductType } from "@/app/types/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/options";
import { requireApiAdmin } from "@/lib/api-auth";
import { connectToDB } from "@/lib/connectDB";
import { Product } from "@/models/product.model";
import { NextRequest, NextResponse } from "next/server";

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
    // Parse the incoming JSON payload
    const body: ProductType = await request.json();
    body.images = Array.isArray(body.images)
      ? body.images.map((image) => image.trim()).filter(Boolean)
      : body.images;

    // Create a new product using Mongoose (no manual validation needed)
    const newProduct = await Product.create(body);

    // Return a success response
    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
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
    console.error("Error inserting product:", { error });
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const session = await getServerSession(authOptions);
    const result = await getProductPageData(
      searchParams,
      session?.user?.role === "admin"
    );

    return NextResponse.json(
      {
        success: true,
        data: result.products,
        total: result.total,
        page: result.page,
        limit: result.limit,
        hasMore: (result.page - 1) * result.limit + result.products.length < result.total,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching products:", err);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}
