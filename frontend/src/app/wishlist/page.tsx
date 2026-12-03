"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function WishlistPage() {
  const { user } = useAuthStore();
  const { items, toggleWishlist } = useWishlistStore();

  if (!user) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <Heart className="h-12 w-12 mx-auto text-muted-foreground" />
        <h1 className="font-display text-2xl font-bold">Sign in to view your wishlist</h1>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-black">Saved Wishlist</h1>

      {items.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <p className="text-lg font-semibold">No saved sneakers yet.</p>
          <Link href="/products">
            <Button variant="accent">Discover Drops</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((w) => (
            <Card key={w.id} className="overflow-hidden flex flex-col">
              <Link href={`/products/${w.product.slug}`} className="aspect-[4/3] bg-secondary">
                <img
                  src={getPrimaryImage(w.product.images)}
                  alt={w.product.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <Link href={`/products/${w.product.slug}`} className="font-display font-bold hover:underline">
                    {w.product.name}
                  </Link>
                  <p className="font-display text-lg font-black mt-1">
                    {formatPrice(w.product.discount_price || w.product.price)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/products/${w.product.slug}`} className="flex-1">
                    <Button variant="accent" size="sm" className="w-full">
                      Pick Size
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => toggleWishlist(w.product_id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
