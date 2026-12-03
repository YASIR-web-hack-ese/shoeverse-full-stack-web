"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Check,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Product, Review } from "@/lib/types";
import {
  FALLBACK_SHOE_IMAGE,
  formatPrice,
  getDiscountPercent,
} from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { addItem, loading: cartLoading } = useCartStore();
  const { isWishlisted, toggleWishlist } = useWishlistStore();
  const { sizeSystem, setSizeSystem, showToast } = useUIStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>("");
  const [selectedSizeId, setSelectedSizeId] = useState<string>("");
  const [selectedColorId, setSelectedColorId] = useState<string>("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const prod = await api.getProduct(params.id);
        if (!mounted) return;
        setProduct(prod);
        const primary =
          prod.images.find((i) => i.is_primary)?.image_url ||
          prod.images[0]?.image_url ||
          FALLBACK_SHOE_IMAGE;
        setActiveImage(primary);
        setSelectedColorId(prod.product_colors[0]?.color_id || "");
        const revs = await api.listReviews(prod.id);
        if (mounted) setReviews(revs);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [params?.id]);

  if (loading) {
    return (
      <div className="container mx-auto py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Skeleton className="lg:col-span-7 aspect-square rounded-3xl" />
        <div className="lg:col-span-5 space-y-5">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-black">Sneaker Not Found</h1>
        <Link href="/products">
          <Button variant="accent">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const sizesForType = product.product_sizes.filter(
    (ps) => ps.size.size_type === sizeSystem
  );
  const discountPct = getDiscountPercent(product.price, product.discount_price);
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!user) {
      showToast("Please sign in to add items to your bag");
      router.push("/login");
      return;
    }
    if (!selectedSizeId) {
      showToast(`Please select a ${sizeSystem} size first`);
      return;
    }
    try {
      await addItem(product.id, selectedSizeId, 1);
      showToast("Added to your ShoeVerse bag");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to add item");
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      showToast("Sign in to save to wishlist");
      router.push("/login");
      return;
    }
    const added = await toggleWishlist(product.id);
    showToast(added ? "Saved to wishlist" : "Removed from wishlist");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      const created = await api.createReview({
        product_id: product.id,
        rating,
        comment,
      });
      setReviews((prev) => [
        created,
        ...prev.filter((r) => r.customer_id !== created.customer_id),
      ]);
      setComment("");
      showToast("Review published!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container mx-auto py-10 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/40 aspect-[4/3]">
            <img
              src={activeImage || FALLBACK_SHOE_IMAGE}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_SHOE_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
            {discountPct > 0 && (
              <Badge variant="accent" className="absolute top-4 left-4 text-sm px-3 py-1">
                SAVE {discountPct}%
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImage(img.image_url)}
                className={`overflow-hidden rounded-2xl border-2 aspect-[4/3] transition-all ${
                  activeImage === img.image_url
                    ? "border-lime-400 ring-2 ring-lime-400/30"
                    : "border-border opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img.image_url}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Configurator */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <Link
                href={`/products?brand_slug=${product.brand.slug}`}
                className="text-xs font-extrabold uppercase tracking-widest text-lime-600 dark:text-lime-400 hover:underline"
              >
                {product.brand.name} · {product.category.name}
              </Link>
              <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mt-2">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < Math.round(product.average_rating || 5)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
                <span className="text-sm font-semibold ml-1">
                  {product.average_rating > 0 ? product.average_rating.toFixed(1) : "5.0"}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({reviews.length} reviews)
                </span>
              </div>
              <Badge variant="outline" className="capitalize">
                {product.gender}
              </Badge>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl font-black">
              {formatPrice(product.discount_price || product.price)}
            </span>
            {product.discount_price && (
              <span className="text-lg text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {/* Colors */}
          {product.product_colors.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Available Colorways
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.product_colors.map((pc) => (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => setSelectedColorId(pc.color_id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedColorId === pc.color_id
                        ? "border-lime-400 bg-secondary"
                        : "border-border hover:bg-secondary/50"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/20"
                      style={{ backgroundColor: pc.color.hex_code }}
                    />
                    {pc.color.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes (US / UK / EU) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Select Size ({sizeSystem})
              </p>
              <div className="flex rounded-xl border border-border p-0.5 text-xs font-bold">
                {(["US", "UK", "EU"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSizeSystem(t);
                      setSelectedSizeId("");
                    }}
                    className={`rounded-lg px-2.5 py-1 transition-all ${
                      sizeSystem === t
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {sizesForType.length === 0 ? (
                <p className="col-span-full text-xs text-muted-foreground">
                  No {sizeSystem} sizes listed; switch size system above.
                </p>
              ) : (
                sizesForType.map((ps) => {
                  const outOfStock = ps.stock <= 0;
                  const active = selectedSizeId === ps.size_id;
                  return (
                    <button
                      key={ps.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => setSelectedSizeId(ps.size_id)}
                      className={`flex flex-col items-center rounded-xl border py-2.5 text-sm font-bold transition-all ${
                        outOfStock
                          ? "opacity-40 cursor-not-allowed line-through border-border"
                          : active
                          ? "border-lime-400 bg-lime-400 text-slate-950 shadow-md"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      <span>{ps.size.size_name}</span>
                      <span className="text-[10px] font-normal opacity-75">
                        {ps.stock} left
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="accent"
              size="lg"
              className="flex-1"
              disabled={cartLoading}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleWishlist}
              aria-label="Save to wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2 rounded-xl border border-border p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>100% Verified Authentic</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-border p-3">
              <Truck className="h-4 w-4 text-lime-500 shrink-0" />
              <span>Free Shipping over $150</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-border pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-extrabold">Customer Reviews</h2>
          <p className="text-sm text-muted-foreground">
            Share fit, comfort, and sizing feedback for the {product.name}.
          </p>

          <form onSubmit={handleSubmitReview} className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <p className="font-semibold text-sm">Write a Review</p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How is the cushioning, lock-down, and true-to-size fit?"
              rows={3}
              className="w-full rounded-xl border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" variant="default" disabled={submittingReview}>
              {submittingReview ? "Submitting..." : "Publish Review"}
            </Button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No reviews yet — be the first sneakerhead to review this drop!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{rev.reviewer_name}</span>
                    <Badge variant="success" className="gap-1 text-[10px]">
                      <Check className="h-3 w-3" /> Verified
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
