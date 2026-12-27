import { connectToDB } from "@/lib/connectDB";
import { requireApiAdmin } from "@/lib/api-auth";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/options";
import { Product } from "@/models/product.model";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Connect to the database
    await connectToDB();

    // Extract the `id` parameter from the URL
    const { id } = await params;

    // Validate the `id`
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    // Fetch the product by ID
    const session = await getServerSession(authOptions);
    const product = await Product.findOne({
      _id: id,
      ...(session?.user?.role === "admin" ? {} : { status: "accept" }),
    });

    // If no product is found, return a 404 response
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Return the product data
    return NextResponse.json(product);
  } catch (error) {
    // Log the error for debugging
    console.error("Error fetching product:", error);

    // Return a generic error message with a 500 status code
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.response) return auth.response;

  try {
    // Connect to the database
    await connectToDB();

    // Extract the `id` parameter from the URL
    const { id } = await params;

    // Validate the `id`
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    // Delete the product by ID
    const deletedProduct = await Product.findByIdAndDelete(id);

    // If no product is found, return a 404 response
    if (!deletedProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // Return a success response
    return NextResponse.json(
      { success: true, message: "Product deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    // Log the error for debugging
    console.error("Error deleting product:", error);

    // Return a generic error message with a 500 status code
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete product",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
