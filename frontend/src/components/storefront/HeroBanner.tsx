import Link from "next/link";
import { ArrowRight, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden border-b border-border gradient-mesh">
      <div className="container mx-auto py-14 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-lime-500/30 bg-lime-400/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-lime-600 dark:text-lime-400">
            <Sparkles className="h-3.5 w-3.5" />
            Season 2026 Verified Drops
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.98]">
            STEP INTO THE{" "}
            <span className="bg-gradient-to-r from-lime-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              FUTURE
            </span>{" "}
            OF SNEAKERS.
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            Shop verified heat and performance silhouettes across Nike, Jordan, Adidas, New Balance, Asics, and 5 more iconic footwear houses — precision-fitted in US, UK, and EU sizing.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href="/products">
              <Button variant="accent" size="lg">
                Shop All Drops
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/products?is_trending=true">
              <Button variant="outline" size="lg">
                <Flame className="h-4 w-4 text-orange-500" />
                Explore Trending
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/60 max-w-lg">
            <div>
              <p className="font-display text-2xl font-black">10+</p>
              <p className="text-xs text-muted-foreground">Global Brands</p>
            </div>
            <div>
              <p className="font-display text-2xl font-black">US/UK/EU</p>
              <p className="text-xs text-muted-foreground">Precision Sizing</p>
            </div>
            <div>
              <p className="font-display text-2xl font-black">100%</p>
              <p className="text-xs text-muted-foreground">Verified Authentic</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative">
          <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-br from-slate-900 to-slate-950 p-4 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=85"
              alt="ShoeVerse Featured Drop"
              className="w-full aspect-[4/3] object-cover rounded-2xl animate-float"
            />
            <div className="mt-4 glass-panel rounded-2xl p-4 flex items-center justify-between">
              <div>
                <Badge variant="accent" className="mb-1">SPOTLIGHT DROP</Badge>
                <p className="font-display font-bold text-base">Nike Air Max Pulse Carbon</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Authenticated & Ready to Ship
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-black text-lime-500 dark:text-lime-400">
                  $139
                </p>
                <p className="text-xs text-muted-foreground line-through">$165</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
