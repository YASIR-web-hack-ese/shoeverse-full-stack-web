"use client";

import Link from "next/link";
import type { Brand } from "@/lib/types";

export function BrandCarousel({ brands }: { brands: Brand[] }) {
  if (!brands.length) return null;
  const doubled = [...brands, ...brands];

  return (
    <section className="py-12 border-b border-border overflow-hidden">
      <div className="container mx-auto mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-lime-600 dark:text-lime-400">
            Official Roster
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Featured Footwear Houses
          </h2>
        </div>
        <Link
          href="/brands"
          className="text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          View all 10 brands →
        </Link>
      </div>

      {/* Infinite Marquee Strip */}
      <div className="relative flex overflow-hidden py-3">
        <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
          {doubled.map((brand, idx) => (
            <Link
              key={`${brand.id}-${idx}`}
              href={`/products?brand_slug=${brand.slug}`}
              className="group flex min-w-[200px] items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 transition-all hover:border-lime-400/60 hover:shadow-lg"
            >
              <div>
                <p className="font-display font-bold text-base group-hover:text-lime-500 transition-colors">
                  {brand.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {brand.product_count} styles
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-xs font-black uppercase">
                {brand.name.slice(0, 2)}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
