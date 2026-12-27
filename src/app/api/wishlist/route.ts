import { connectToDB } from "@/lib/connectDB";
import { Wishlist } from "@/models/wishlist.model";
import { Product } from "@/models/product.model";
import { requireApiUser } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";

const wishlistItemSchema = z.object({
  productId: z.string().refine(Types.ObjectId.isValid, "Invalid product ID"),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  try {
    await connectToDB();

    const parsedBody = wishlistItemSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Invalid wishlist item" }, { status: 400 });
    }

    const { productId } = parsedBody.data;
    const product = await Product.findById(productId).lean();
    if (!product || product.status !== "accept") {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    const userId = auth.session.user.id;

    const existingItem = await Wishlist.findOne({ productId, userId });

    if (existingItem) {
      return NextResponse.json(
        { message: "Item already in wishlist" },
        { status: 409 }
      );
    }

    const wishlistItem = await Wishlist.create({
      productId,
      productName: product.productName,
      productImage: product.images[0] ?? "",
      userId,
    });

    return NextResponse.json(wishlistItem, { status: 201 });
  } catch (error) {
    console.error("Failed to create wishlist item:", error);
    return NextResponse.json(
      { message: "Failed to create wishlist item" },
      { status: 500 }
    );
  }
}
