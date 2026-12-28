import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { authOptions } from "@/app/api/auth/options";
import {
  buildCheckoutLineItems,
  CheckoutValidationError,
} from "@/lib/checkout-pricing";
import { connectToDB } from "@/lib/connectDB";
import { Product } from "@/models/product.model";
import { Types } from "mongoose";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().refine(Types.ObjectId.isValid),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1)
    .max(100),
});

export async function POST(request: Request) {
  try {
    const parsedBody = checkoutSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Invalid checkout items" }, { status: 400 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!secretKey || !/^sk_(test|live)_/.test(secretKey)) {
      console.error(
        "STRIPE_SECRET_KEY is missing or is not a Stripe secret key (expected sk_test_ or sk_live_ prefix)"
      );
      return NextResponse.json(
        {
          error:
            "Stripe checkout needs a secret key beginning with sk_test_ or sk_live_. Check STRIPE_SECRET_KEY in .env and restart the server.",
        },
        { status: 503 }
      );
    }

    const siteUrl =
      process.env.NEXTAUTH_URL ??
      (process.env.NODE_ENV === "development"
        ? new URL(request.url).origin
        : undefined);
    if (!siteUrl) {
      console.error("NEXTAUTH_URL is required for checkout redirects");
      return NextResponse.json(
        { error: "Checkout is not configured" },
        { status: 503 }
      );
    }

    await connectToDB();
    const { items } = parsedBody.data;
    const products = await Product.find({
      _id: { $in: items.map((item) => item.productId) },
      status: "accept",
    }).lean();

    let lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];
    try {
      lineItems = buildCheckoutLineItems(items, products);
    } catch (error) {
      if (error instanceof CheckoutValidationError) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      throw error;
    }

    const authSession = await getServerSession(authOptions);
    const stripe = new Stripe(secretKey);
    const checkoutSession = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: "payment",
      success_url: new URL("/checkout/success", siteUrl).toString(),
      cancel_url: new URL("/cart", siteUrl).toString(),
      metadata: {
        userId: authSession?.user.id ?? "guest",
      },
    });

    if (!checkoutSession.url) {
      throw new Error("Stripe did not return a checkout URL");
    }

    return NextResponse.json({ checkoutUrl: checkoutSession.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Error creating checkout session" },
      { status: 500 }
    );
  }
}
