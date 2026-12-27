
import PageCover from "@/components/shared/page-cover";
import ProductCard from "@/components/shared/product-card";
import { getProductPageData } from "@/lib/product-catalog";
import type { Metadata } from "next";

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Smartphones",
  description: "Browse smartphones available from Digital Electronics.",
};

export default async function SmartphonesPage() {
  const { products: smartphones } = await getProductPageData(
    new URLSearchParams("category=smartphones&limit=60")
  );
  return (
    <div>
      {/* Page Cover */}
      <PageCover prev="Shop" next="Smartphones" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 container px-4 mx-auto my-14">
        {smartphones.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
