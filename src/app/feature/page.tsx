import FeatureProducts from "./components/feature-product";
import { getProductPageData } from "@/lib/product-catalog";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Featured Products",
  description: "Browse featured electronics selected for Digital Electronics customers.",
};

export default async function FeaturePage() {
  const { products } = await getProductPageData(
    new URLSearchParams("rating=4.5&limit=60")
  );

  return (
    <div>
      <h1 className="container mx-auto px-4 pt-8 text-3xl font-bold">Featured Products</h1>
      <FeatureProducts initialProducts={products} />
    </div>
  );
}
