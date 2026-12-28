"use client";

import Image from "next/image";
import Link from "next/link";
import { Product } from "@/app/types/types";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  // Render star rating
  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <span
        key={i}
        className={`text-sm min-[400px]:text-xl ${i < rating ? "text-yellow-400" : "text-gray-300"}`}
      >
        ★
      </span>
    ));
  };

  return (
    <div className="min-w-0 border border-gray-200 rounded-md p-2 min-[400px]:p-4 transition-all duration-300 hover:shadow-md">
      <Link
        href={`/shop/${product._id}`}
        className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        aria-label={`View ${product.productName} details`}
      >
        {/* Product Image */}
        <div className="relative h-48 min-[400px]:h-64 mb-3 min-[400px]:mb-4 cursor-pointer">
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={product.productName}
            fill
            className="object-contain"
            sizes="(max-width: 359px) 100vw, (max-width: 767px) 50vw, 33vw"
          />
        </div>

        {/* Product Information */}
        <div>
        <h3 className="h-10 min-[400px]:h-12 text-sm min-[400px]:text-base leading-5 min-[400px]:leading-6 text-gray-800 font-medium mb-3 min-[400px]:mb-4 line-clamp-2">
          {product.productName}
        </h3>
        <div className="border-t border-gray-300 pt-2 mt-2"></div>
        <div className="flex flex-wrap justify-between items-center gap-x-1">
          <span className="text-red-500 font-semibold">
            ${product.price.toFixed(2)}
          </span>
          <div className="flex">{renderStars(product.rating)}</div>
        </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
