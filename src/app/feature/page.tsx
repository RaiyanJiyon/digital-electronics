import PageCover from "@/components/shared/page-cover";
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
    <>
      {/* Page Cover */}
      <PageCover prev="Home" next="Feature" />
      <FeatureProducts initialProducts={products} />
    </>
  );
}
