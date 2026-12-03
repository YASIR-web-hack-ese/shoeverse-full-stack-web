"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Flame, Sparkles, TrendingUp, Zap } from "lucide-react";
import { BrandCarousel } from "@/components/storefront/BrandCarousel";
import { HeroBanner } from "@/components/storefront/HeroBanner";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductSkeleton } from "@/components/storefront/ProductSkeleton";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Brand, Category, Product } from "@/lib/types";
import { FALLBACK_SHOE_IMAGE } from "@/lib/utils";

export default function HomePage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [b, c, t, n] = await Promise.all([
          api.listBrands(),
          api.listCategories(),
          api.listProducts({ is_trending: true, page_size: 4 }),
          api.listProducts({ is_new_arrival: true, page_size: 8 }),
        ]);
        if (!mounted) return;
        setBrands(b);
        setCategories(c);
        setTrending(t.items);
        setNewArrivals(n.items);
      } catch (err) {
        console.error("Failed to load storefront data", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <HeroBanner />
      <BrandCarousel brands={brands} />

      {/* Categories Section */}
      <section className="container mx-auto py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-lime-600 dark:text-lime-400">
              By Discipline
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Shop By Category
            </h2>
          </div>
          <Link href="/products" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
            Explore all →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category_slug=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-border aspect-[4/5] bg-secondary"
            >
              <img
                src={cat.image || FALLBACK_SHOE_IMAGE}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-display font-bold text-base leading-tight">{cat.name}</p>
                <p className="text-xs text-white/75">{cat.product_count} pairs</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Shoes */}
      <section className="container mx-auto py-10">
        <div className="flex items-end justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-500">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                Most Wanted
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                Trending Right Now
              </h2>
            </div>
          </div>
          <Link href="/products?is_trending=true">
            <Button variant="outline" size="sm">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
            : trending.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* Mid-page Spotlight Banner */}
      <section className="container mx-auto py-10">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-8 sm:p-12 text-white">
          <div className="max-w-xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-lime-400/20 px-3 py-1 text-xs font-bold text-lime-300">
              <Zap className="h-3.5 w-3.5" />
              GLOBAL SIZING INTELLIGENCE
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
              Instant US, UK & EU Size Matrix
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Switch size standards seamlessly across every silhouette with live stock availability per size.
            </p>
            <Link href="/products">
              <Button variant="accent" size="lg" className="mt-2">
                Find Your Pair
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container mx-auto py-10">
        <div className="flex items-end justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/15 text-lime-500">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-lime-500">
                Fresh Off The Line
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                New Arrivals
              </h2>
            </div>
          </div>
          <Link href="/products?is_new_arrival=true">
            <Button variant="outline" size="sm">
              View All <TrendingUp className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </div>
  );
}
