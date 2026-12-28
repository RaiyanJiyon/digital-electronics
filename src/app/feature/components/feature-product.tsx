"use client";

import { useState } from "react";
import SortDropdown from "./sort-dropdown";
import ProductCard from "@/components/shared/product-card";
import { Product } from "@/app/types/types";

export default function FeatureProducts({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [sortOption, setSortOption] = useState("featured");

  const sorted = [...initialProducts].sort((a, b) => {
    switch (sortOption) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "name":
        return a.productName.localeCompare(b.productName);
      default:
        return 0;
    }
  });

  return (
    <div className="container px-4 mx-auto">
      <SortDropdown option={sortOption} setOption={setSortOption} />
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
        {sorted.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
