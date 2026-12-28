"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import ProductCard from "../shared/product-card";
import { Product } from "@/app/types/types";
import Loading from "@/app/loading";

// Define props for the FeatureProducts component
const DEFAULT_FEATURE_CATEGORIES = [
  "SMARTPHONES",
  "LAPTOP",
  "COMPUTERS",
  "SMART TELEVISIONS",
  "DIGITAL CAMERAS",
];

interface CategoryTabsProps {
  title?: string;
  categories?: string[];
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
  className?: string;
}

const FeatureProducts: React.FC<CategoryTabsProps> = ({
  title = "Feature Products", // Default title
  categories: providedCategories,
  activeCategory,
  onCategoryChange,
  className,
}) => {
  const categories = providedCategories ?? DEFAULT_FEATURE_CATEGORIES;
  const [active, setActive] = useState(activeCategory || categories[0]);
  const [isOpen, setIsOpen] = useState(false); // Dropdown visibility state
  const [products, setProducts] = useState<Product[]>([]); // Products fetched from the API
  const [loading, setLoading] = useState(true); // Loading state

  // Handle category change
  const handleCategoryChange = (category: string) => {
    setActive(category); // Update the active category
    setIsOpen(false); // Close the dropdown after selection
    if (onCategoryChange) {
      onCategoryChange(category); // Trigger parent callback if provided
    }
  };

  // Fetch products from the API
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/feature`); // Fetch products with pagination
      if (!res.ok) {
        console.error("Failed to fetch products");
        return;
      }
      const data = await res.json();
      const fetchedProducts: Product[] = Array.isArray(data.data) ? data.data : [];
      setProducts(fetchedProducts);
      const availableCategories = Array.from(
        new Set(fetchedProducts.map((product) => product.category).filter(Boolean))
      );
      setActive((current) =>
        availableCategories.some(
          (category) => category.toLowerCase() === current.toLowerCase()
        )
          ? current
          : availableCategories[0] ?? categories[0]
      );
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [categories]);

  const availableCategories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean))
  );
  const visibleCategories = availableCategories.length ? availableCategories : categories;
  const visibleProducts = products.filter(
    (product) => product.category?.toLowerCase() === active.toLowerCase()
  );

  // Fetch products on component mount
  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 mr-4">{title}</h2>

        {/* Horizontal Line */}
        <div className="border-b-2 border-gray-300 flex-grow mr-4"></div>

        {/* Mobile Dropdown (visible on small/medium screens) */}
        <div className="relative xl:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            className="min-h-11 w-full flex items-center justify-between border border-gray-300 rounded-md px-4 py-2 bg-white"
          >
            <span className="font-medium">{active}</span>
            <ChevronDown
              className={`h-5 w-5 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">
              {visibleCategories.map((category) => (
                <button
                  key={category}
                  className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                    category === active ? "font-semibold" : ""
                  }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Tabs (visible on large screens) */}
        <div className="hidden xl:flex space-x-2">
          {visibleCategories.map((category) => (
            <button
              key={category}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                category === active
                  ? "bg-red-500 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Render Filtered Products */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mt-6">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <div className="text-center text-gray-500 col-span-full mt-10 mb-3">
            No products available for this category.
          </div>
        )}
      </div>
    </div>
  );
};

export default FeatureProducts;
