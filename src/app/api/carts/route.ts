import { connectToDB } from "@/lib/connectDB";
import { Cart } from "@/models/cart.model";
import { Product } from "@/models/product.model";
import { requireApiUser } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";

const cartItemSchema = z.object({
  productId: z.string().refine(Types.ObjectId.isValid, "Invalid product ID"),
  quantity: z.number().int().min(1).max(100),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  try {
    await connectToDB();

    const parsedBody = cartItemSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const { productId, quantity } = parsedBody.data;
    const product = await Product.findById(productId).lean();
    if (!product || product.status !== "accept") {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const cartItem = await Cart.create({
      productId,
      quantity,
      productName: product.productName,
      productImage: product.images[0] ?? "",
      productPrice: product.price,
      userId: auth.session.user.id,
    });

    return NextResponse.json(cartItem, { status: 201 });
  } catch (error) {
    console.error("Failed to create cart item:", error);
    return NextResponse.json(
      { message: "Failed to create cart item" },
      { status: 500 }
    );
  }
}
