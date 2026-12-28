"use client";

import Image from "next/image";
import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Product } from "@/app/types/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { addToLocalCart, addToLocalWishlist } from "@/lib/localStorage";
import Link from "next/link";

export default function TrendingProducts() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistedProducts, setWishlistedProducts] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    let active = true;

    fetch("/api/products?limit=6&sortBy=rating")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load products");
        return response.json();
      })
      .then((result) => {
        if (active && Array.isArray(result.data)) setProducts(result.data);
      })
      .catch((error) => console.error("Failed to load trending products:", error));

    return () => {
      active = false;
    };
  }, []);
  const quantity = 1;

  const handleWishlist = async (
    productId: string,
    productName: string,
    productImage: string
  ) => {
    if (!session?.user) {
      // Add to localStorage for guest users
      const product = products.find(p => p._id === productId);
      const success = addToLocalWishlist({
        productId,
        productName,
        productImage,
        productPrice: product?.price || 0,
      });
      
      if (success) {
        setWishlistedProducts((current) => new Set(current).add(productId));
        toast.success("Product added to wishlist");
        // Notify listeners that wishlist has changed
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("wishlistUpdated"));
        }
      } else {
        toast.error("Product already in wishlist");
      }
      return;
    }

    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        throw new Error("Failed to add to wishlist");
      }

      setWishlistedProducts((current) => new Set(current).add(productId));
      // Show success message
      toast.success("Product added to wishlist");

      // Notify listeners (e.g., header) that wishlist has changed
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("wishlistUpdated"));
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      // Show error message
      toast.error("Failed to add product to wishlist");
    }
  };

  const handleAddToCart = async (
    productId: string,
    quantity: number,
    productName: string,
    productImage: string,
    price: number
  ) => {
    if (!session?.user?.id) {
      // Guest: add to localStorage
      addToLocalCart({
        productId,
        quantity,
        productName,
        productImage,
        productPrice: price,
      });
      toast.success(`${productName} added to cart`);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cartUpdated"));
      }
      return;
    }

    try {
      const response = await fetch("/api/carts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add to cart");
      }

      toast.success(`${productName} added to cart`);
      // Notify listeners (e.g., header) that cart has changed
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to add item to cart"
      );
    }
  };

  const renderStarRating = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={cn(
            "text-xl",
            i <= rating ? "text-yellow-400" : "text-gray-300"
          )}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 gap-0 border border-gray-200">
      {products.map((product) => (
        <div
          key={product._id}
          className="min-w-0 p-2 min-[400px]:p-4 flex flex-col items-center border border-gray-200 relative"
        >
          <Link
            href={`/shop/${product._id}`}
            className="flex w-full flex-col items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            aria-label={`View ${product.productName} details`}
          >
            <div className="w-full h-48 flex items-center justify-center mb-4">
              <Image
                src={product.images[0].trim() || "/placeholder.svg"}
                alt={product.productName}
                width={150}
                height={150}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <h3 className="h-10 min-[400px]:h-12 w-full shrink-0 text-sm min-[400px]:text-base leading-5 min-[400px]:leading-6 font-medium text-gray-800 mb-2 text-center line-clamp-2 transition-colors hover:text-red-500">
              {product.productName}
            </h3>
            <p className="text-lg min-[400px]:text-xl font-bold text-red-500 mb-2">
              ${product.price.toFixed(2)}
            </p>
            <div className="flex mb-4">{renderStarRating(product.rating)}</div>
          </Link>
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              className="min-w-0 flex-1 flex items-center justify-center gap-1 px-1 text-xs min-[400px]:text-sm h-10"
              onClick={() =>
                handleAddToCart(
                  product._id,
                  quantity,
                  product.productName,
                  product.images[0],
                  product.price
                )
              }
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() =>
                      handleWishlist(
                        product._id,
                        product.productName,
                        product.images[0]
                      )
                    }
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-gray-300 bg-white transition hover:bg-gray-50"
                    aria-label={
                      wishlistedProducts.has(product._id)
                        ? "Added to wishlist"
                        : "Add to wishlist"
                    }
                  >
                    <Heart
                      className={`h-5 w-5 transition-colors ${
                        wishlistedProducts.has(product._id)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-800"
                      }`}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {wishlistedProducts.has(product._id)
                      ? "Added to wishlist"
                      : "Add to wishlist"}
                  </p>
                </TooltipContent>
              </Tooltip>

            </TooltipProvider>
          </div>
        </div>
      ))}
    </div>
  );
}
