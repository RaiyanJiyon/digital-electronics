import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import type { Product as ProductView } from "@/app/types/types";
import { connectToDB } from "@/lib/connectDB";
import { Product } from "@/models/product.model";
import ProductDetailsClient from "./product-details-client";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

const getProduct = cache(async (id: string): Promise<ProductView | null> => {
  if (!Types.ObjectId.isValid(id)) return null;

  await connectToDB();
  const product = await Product.findOne({ _id: id, status: "accept" }).lean();
  if (!product) return null;

  return {
    _id: product._id.toString(),
    productName: product.productName,
    category: product.category,
    price: product.price,
    availability: product.availability,
    rating: product.rating,
    description: product.description,
    quantity: product.quantity,
    details: product.details,
    color: product.color,
    size: product.size,
    manufacturer: product.manufacturer,
    productTypes: product.productTypes,
    images: product.images,
    email: product.email,
    phoneNumber: product.phoneNumber,
    address: product.address,
    status: product.status,
  };
});

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product not found | Digital Electronics" };

  return {
    title: product.productName,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.productName,
      description: product.description.slice(0, 160),
      ...(product.images[0] ? { images: [product.images[0]] } : {}),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return <ProductDetailsClient product={product} />;
}
