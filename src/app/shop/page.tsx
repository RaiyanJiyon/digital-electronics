import { getProductPageData } from "@/lib/product-catalog";
import type { Metadata } from "next";
import ShopClient from "./shop-client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop Electronics",
  description:
    "Browse and compare smartphones, computers, cameras, and other electronics.",
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams = await searchParams;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedParams)) {
    if (typeof value === "string") {
      params.set(key, value);
    } else if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry);
    }
  }

  const data = await getProductPageData(params);

  return (
    <ShopClient
      key={params.toString()}
      initialProducts={data.products}
      initialTotal={data.total}
      availableBrands={data.brands}
    />
  );
}
