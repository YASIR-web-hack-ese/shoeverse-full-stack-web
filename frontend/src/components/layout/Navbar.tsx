"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Heart,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const { user, logout } = useAuthStore();
  const { cart, openDrawer, clearLocal: clearCart } = useCartStore();
  const { items: wishlistItems, clearLocal: clearWishlist } = useWishlistStore();
  const { theme, toggleTheme, sizeSystem, setSizeSystem } = useUIStore();

  const totalCartItems = cart?.total_items ?? 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    clearCart();
    clearWishlist();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4">
        {/* Brand Mark */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500 text-slate-950 font-black text-lg tracking-tighter shadow-md group-hover:scale-105 transition-transform">
              SV
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight">
              SHOE<span className="text-lime-500 dark:text-lime-400">VERSE</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-foreground transition-colors">
              All Sneakers
            </Link>
            <Link href="/products?is_trending=true" className="hover:text-foreground transition-colors">
              Trending
            </Link>
            <Link href="/products?is_new_arrival=true" className="hover:text-foreground transition-colors">
              New Drops
            </Link>
            <Link href="/brands" className="hover:text-foreground transition-colors">
              Brands
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-lime-600 dark:text-lime-400 font-semibold"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Size Standard Switcher */}
          <div className="hidden sm:flex items-center rounded-xl border border-border bg-secondary/50 p-0.5 text-xs font-semibold">
            {(["US", "UK", "EU"] as const).map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => setSizeSystem(sys)}
                className={`rounded-lg px-2 py-1 transition-all ${
                  sizeSystem === sys
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {sys}
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Search sneakers"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Link href="/wishlist" className="relative">
            <Button variant="ghost" size="icon" aria-label="Wishlist">
              <Heart className="h-4 w-4" />
              {wishlistItems.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {wishlistItems.length}
                </span>
              )}
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Open cart"
            onClick={openDrawer}
          >
            <ShoppingBag className="h-4 w-4" />
            {totalCartItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-lime-400 text-[10px] font-extrabold text-slate-950">
                {totalCartItems}
              </span>
            )}
          </Button>

          {user ? (
            <div className="hidden md:flex items-center gap-1.5 pl-1">
              <Link href="/profile">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>{user.first_name}</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign out"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 pl-1">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="accent" size="sm">
                  Join
                </Button>
              </Link>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border bg-background/95 py-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <form onSubmit={handleSearch} className="container mx-auto flex items-center gap-2">
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Nike Air Max, Jordan 1, Ultraboost, SKU..."
              className="flex-1"
            />
            <Button type="submit" variant="accent">
              Search
            </Button>
          </form>
        </div>
      )}

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background p-4 lg:hidden space-y-3">
          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link href="/products" onClick={() => setMobileOpen(false)} className="py-1.5">
              All Sneakers
            </Link>
            <Link
              href="/products?is_trending=true"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Trending Drops
            </Link>
            <Link
              href="/products?is_new_arrival=true"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              New Arrivals
            </Link>
            <Link href="/brands" onClick={() => setMobileOpen(false)} className="py-1.5">
              Brands
            </Link>
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="py-1.5">
              Orders
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-lime-500 font-bold"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
          <div className="pt-2 border-t border-border flex items-center gap-2">
            {user ? (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Profile ({user.first_name})
                  </Button>
                </Link>
                <Button variant="destructive" onClick={handleLogout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="accent" className="w-full">
                    Create Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
