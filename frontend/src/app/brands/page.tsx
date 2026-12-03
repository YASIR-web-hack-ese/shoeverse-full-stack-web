"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Brand } from "@/lib/types";

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listBrands()
      .then(setBrands)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto py-12 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-lime-500">
          Partner Roster
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
          Featured Sneaker Brands
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          Explore official drops across all 10 iconic athletic and streetwear footwear brands on ShoeVerse.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((brand) => (
            <Link key={brand.id} href={`/products?brand_slug=${brand.slug}`}>
              <Card className="p-6 h-full flex flex-col justify-between hover:border-lime-400/60 transition-all hover:-translate-y-1">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-black">{brand.name}</h2>
                    <span className="rounded-xl bg-secondary px-3 py-1 text-xs font-bold">
                      {brand.product_count} styles
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {brand.description}
                  </p>
                </div>
                <div className="pt-5 flex items-center text-sm font-bold text-lime-500">
                  Shop {brand.name} <ArrowRight className="h-4 w-4 ml-1.5" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
