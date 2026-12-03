"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";
import { FALLBACK_SHOE_IMAGE, formatPrice, getDiscountPercent, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export function ProductCard({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false);
  const { user } = useAuthStore();
  const { isWishlisted, toggleWishlist } = useWishlistStore();
  const showToast = useUIStore((s) => s.showToast);

  const primaryImg = getPrimaryImage(product.images);
  const secondaryImg = product.images[1]?.image_url || primaryImg;
  const activeImg = hovered ? secondaryImg : primaryImg;
  const discountPct = getDiscountPercent(product.price, product.discount_price);
  const wishlisted = isWishlisted(product.id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast("Sign in to save sneakers to your wishlist");
      return;
    }
    const added = await toggleWishlist(product.id);
    showToast(added ? "Added to wishlist" : "Removed from wishlist");
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-lime-400/5"
    >
      {/* Image Canvas */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/50">
        <img
          src={activeImg}
          alt={product.name}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_SHOE_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discountPct > 0 && <Badge variant="accent">-{discountPct}%</Badge>}
          {product.is_new_arrival && (
            <Badge variant="secondary" className="backdrop-blur-md bg-black/60 text-white border-0">
              NEW
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all ${
            wishlisted
              ? "bg-rose-500 text-white"
              : "bg-black/40 text-white hover:bg-black/70"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span className="font-semibold uppercase tracking-wider">{product.brand.name}</span>
            <span className="capitalize">{product.gender}</span>
          </div>
          <h3 className="font-display font-bold text-base leading-snug line-clamp-1 group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Color Dots & Rating */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {product.product_colors.slice(0, 4).map((pc) => (
              <span
                key={pc.id}
                title={pc.color.name}
                className="h-3.5 w-3.5 rounded-full border border-black/20 dark:border-white/25"
                style={{ backgroundColor: pc.color.hex_code }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.average_rating > 0 ? product.average_rating.toFixed(1) : "5.0"}</span>
          </div>
        </div>

        {/* Price Row */}
        <div className="flex items-baseline justify-between pt-2 border-t border-border/60">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-extrabold">
              {formatPrice(product.discount_price || product.price)}
            </span>
            {product.discount_price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">
            {product.stock_quantity > 0 ? `${product.stock_quantity} left` : "Sold Out"}
          </span>
        </div>
      </div>
    </Link>
  );
}
