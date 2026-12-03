import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 mt-20">
      <div className="container mx-auto py-14 grid grid-cols-1 gap-10 md:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500 text-slate-950 font-black text-lg">
              SV
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight">
              SHOEVERSE
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Curated performance runners, court legends, and verified streetwear silhouettes from the world&apos;s top 10 athletic houses.
          </p>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm uppercase tracking-wider mb-4">
            Shop
          </h4>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/products" className="hover:text-foreground">All Sneakers</Link></li>
            <li><Link href="/products?is_trending=true" className="hover:text-foreground">Trending Heat</Link></li>
            <li><Link href="/products?is_new_arrival=true" className="hover:text-foreground">New Arrivals</Link></li>
            <li><Link href="/brands" className="hover:text-foreground">Featured Brands</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm uppercase tracking-wider mb-4">
            Account
          </h4>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/profile" className="hover:text-foreground">Member Profile</Link></li>
            <li><Link href="/orders" className="hover:text-foreground">Order Tracking</Link></li>
            <li><Link href="/wishlist" className="hover:text-foreground">Saved Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-foreground">Shopping Bag</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm uppercase tracking-wider mb-4">
            Authenticity Guarantee
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Every pair ships verified with multi-point inspection, global US/UK/EU sizing accuracy, and 30-day returns.
          </p>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ShoeVerse Commerce Platform. All rights reserved.
      </div>
    </footer>
  );
}
