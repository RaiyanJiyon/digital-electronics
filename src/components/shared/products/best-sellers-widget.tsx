import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/app/types/types";
import { getProductPageData } from "@/lib/product-catalog";

interface BestsellersWidgetProps {
  title?: string;
  className?: string;
}

const ProductItem = ({ product }: { product: Product }) => (
  <Link
    href={`/shop/${product._id}`}
    className="group flex items-center gap-4 p-4 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
  >
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gray-200">
      <Image
        src={product.images[0] || "/placeholder.svg"}
        alt={product.productName}
        fill
        className="object-contain"
        sizes="80px"
      />
    </div>

    <div className="min-w-0 flex-1">
      <h3 className="line-clamp-2 font-medium text-gray-800 transition-colors group-hover:text-red-500">
        {product.productName}
      </h3>
      <p className="mt-1 font-semibold text-red-500">
        ${product.price.toFixed(2)}
      </p>
    </div>
  </Link>
);

const BestSellersWidget = async ({
  title = "TOP RATED",
  className = "",
}: BestsellersWidgetProps) => {
  let products: Product[] = [];

  try {
    ({ products } = await getProductPageData(
      new URLSearchParams("sortBy=rating&limit=4")
    ));
  } catch (error) {
    console.error("Failed to load top rated products:", error);
  }

  if (products.length === 0) return null;

  return (
    <section className={`overflow-hidden rounded-md border border-gray-200 ${className}`}>
      <h2 className="bg-red-500 px-4 py-3 font-bold text-white">{title}</h2>
      <div className="divide-y divide-gray-200">
        {products.map((product) => (
          <ProductItem key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default BestSellersWidget;
