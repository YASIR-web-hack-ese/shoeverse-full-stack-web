"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";

export function CartDrawer() {
  const { user } = useAuthStore();
  const { cart, isOpen, closeDrawer, updateItem, removeItem, loading } = useCartStore();

  if (!isOpen) return null;

  const subtotal = Number(cart?.subtotal ?? 0);
  const freeShippingThreshold = 150;
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-card border-l border-border shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-lime-500" />
            <h2 className="font-display text-lg font-bold">
              Your Bag ({cart?.total_items ?? 0})
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={closeDrawer}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Free shipping indicator */}
        <div className="border-b border-border bg-secondary/40 px-6 py-3">
          <div className="flex items-center justify-between text-xs font-medium mb-1.5">
            <span>
              {subtotal >= freeShippingThreshold
                ? "Unlocked Free Express Sneaker Shipping!"
                : `Add ${formatPrice(freeShippingThreshold - subtotal)} more for Free Express Shipping`}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!user ? (
            <div className="flex h-full flex-col items-center justify-center text-center gap-4">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/50" />
              <div>
                <p className="font-semibold">Sign in to sync your bag</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Save sizes, track drops, and check out seamlessly.
                </p>
              </div>
              <Link href="/login" onClick={closeDrawer}>
                <Button variant="accent">Sign In to Continue</Button>
              </Link>
            </div>
          ) : !cart || cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center gap-4">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/50" />
              <div>
                <p className="font-semibold">Your ShoeVerse bag is empty</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Explore trending pairs from Nike, Jordan, Adidas, and more.
                </p>
              </div>
              <Link href="/products" onClick={closeDrawer}>
                <Button variant="accent">Browse Sneakers</Button>
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-border bg-background/50 p-3"
              >
                <img
                  src={getPrimaryImage(item.product.images)}
                  alt={item.product.name}
                  className="h-20 w-20 rounded-xl object-cover bg-secondary shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.product.slug}`}
                        onClick={closeDrawer}
                        className="font-semibold text-sm hover:underline line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Size: {item.size.size_type} {item.size.size_name}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 rounded-lg border border-border px-1.5 py-0.5">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => updateItem(item.id, item.quantity - 1)}
                        className="p-1 hover:text-primary"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                        className="p-1 hover:text-primary"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-bold text-sm">{formatPrice(item.line_total)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="border-t border-border p-6 space-y-4 bg-background/80">
            <div className="flex items-center justify-between text-base font-bold">
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={closeDrawer}>
                <Button variant="outline" className="w-full">
                  View Bag
                </Button>
              </Link>
              <Link href="/checkout" onClick={closeDrawer}>
                <Button variant="accent" className="w-full">
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
