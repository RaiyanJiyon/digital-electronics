"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Trash2, ShoppingCart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Wishlist } from "../types/types";
import { useSession } from "next-auth/react";
import Loading from "../loading";
import {
  getLocalWishlist,
  removeFromLocalWishlist,
  addToLocalCart,
} from "@/lib/localStorage";

export default function WishlistPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [wishlistItems, setWishlistItems] = useState<Wishlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingItems, setRemovingItems] = useState<Record<string, boolean>>(
    {}
  );
  const [addingToCart, setAddingToCart] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchWishlistItems = async () => {
      if (status === "loading") return; // Wait until session is loaded
      setIsLoading(true);

      if (!session?.user?.id) {
        // Guest: read from localStorage and map to Wishlist shape
        const local = getLocalWishlist();
        const mapped: Wishlist[] = local.map((i) => ({
          _id: i.productId,
          productId: i.productId,
          productName: i.productName,
          productImage: i.productImage,
          userId: "guest",
          createdAt: i.addedAt,
          updatedAt: i.addedAt,
        }));
        setWishlistItems(mapped);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/wishlist/${session.user.id}`);

        if (!response.ok) {
          throw new Error(response.statusText || "Failed to fetch wishlist");
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Invalid data format received");
        }

        setWishlistItems(data);
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWishlistItems();

    const onWishlistUpdated = () => fetchWishlistItems();
    const onCartUpdated = () => fetchWishlistItems();
    if (typeof window !== "undefined") {
      window.addEventListener("wishlistUpdated", onWishlistUpdated as EventListener);
      window.addEventListener("cartUpdated", onCartUpdated as EventListener);
      window.addEventListener("focus", onWishlistUpdated as EventListener);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("wishlistUpdated", onWishlistUpdated as EventListener);
        window.removeEventListener("cartUpdated", onCartUpdated as EventListener);
        window.removeEventListener("focus", onWishlistUpdated as EventListener);
      }
    };
  }, [session, status]);

  const removeFromWishlist = async (wishlistItemId: string) => {
    setRemovingItems((prev) => ({ ...prev, [wishlistItemId]: true }));

    try {
      if (!session?.user?.id) {
        // Guest: remove from localStorage by productId
        removeFromLocalWishlist(wishlistItemId);
        setWishlistItems((prev) => prev.filter((item) => item._id !== wishlistItemId));
        toast.success("Item removed from wishlist");
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("wishlistUpdated"));
        }
        return;
      }

      const response = await fetch(`/api/wishlist/${wishlistItemId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setWishlistItems((prev) =>
        prev.filter((item) => item._id !== wishlistItemId)
      );
      toast.success("Item removed from wishlist");
      // Notify header to refresh wishlist count
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("wishlistUpdated"));
      }
    } catch (err) {
      console.error("Error removing from wishlist:", err);
      toast.error("Failed to remove item from wishlist");
    } finally {
      setRemovingItems((prev) => ({ ...prev, [wishlistItemId]: false }));
    }
  };

  const addToCart = async (productId: string, productName: string) => {
    setAddingToCart((prev) => ({ ...prev, [productId]: true }));

    try {
      if (!session?.user?.id) {
        // Guest: get product details from local wishlist and add to local cart
        const local = getLocalWishlist();
        const found = local.find((i) => i.productId === productId);
        addToLocalCart({
          productId,
          quantity: 1,
          productName: found?.productName || productName,
          productImage: found?.productImage || "",
          productPrice: found?.productPrice || 0,
        });
        toast.success(`${productName} added to cart`);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("cartUpdated"));
        }
        return;
      }

      const response = await fetch("/api/carts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      toast.success(`${productName} added to cart`);
      // Notify header to refresh cart count
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      toast.error("Failed to add item to cart");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [productId]: false }));
    }
  };

  if (status === "loading" || isLoading) {
    return <Loading />;
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <Heart className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground mb-6">
            Items added to your wishlist will appear here.
          </p>
          <Button onClick={() => router.push("/shop")}>
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
        {wishlistItems.map((item) => (
          <Card key={item._id} className="flex h-full min-w-0 flex-col overflow-hidden">
            <Link
              href={`/shop/${item.productId}`}
              className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              aria-label={`View ${item.productName} details`}
            >
              <div className="relative h-48 w-full cursor-pointer sm:h-56 lg:h-64">
                <Image
                  src={item.productImage || "/placeholder.svg"}
                  alt={item.productName}
                  fill
                  className="object-contain"
                  sizes="(max-width: 359px) 100vw, (max-width: 1023px) 50vw, 25vw"
                />
              </div>
            </Link>
            <CardContent className="flex flex-1 flex-col p-4">
              <Link href={`/shop/${item.productId}`}>
                <h3 className="mb-2 min-h-12 break-words text-base font-semibold leading-6 transition-colors hover:text-red-600 sm:text-lg">
                  {item.productName}
                </h3>
              </Link>
              <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                <Button
                  className="min-w-0 gap-1 bg-red-600 px-2 text-xs hover:bg-red-700 sm:text-sm"
                  onClick={() => addToCart(item.productId, item.productName)}
                  disabled={addingToCart[item.productId]}
                >
                  {addingToCart[item.productId] ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <ShoppingCart className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">Add to Cart</span>
                </Button>
                <Button
                  variant="outline"
                  className="min-w-0 gap-1 px-2 text-xs sm:text-sm"
                  onClick={() => removeFromWishlist(item._id)}
                  disabled={removingItems[item._id]}
                >
                  {removingItems[item._id] ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">Remove</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
