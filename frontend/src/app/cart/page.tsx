"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";

export default function CartPage() {
  const { user } = useAuthStore();
  const { cart, updateItem, removeItem, loading } = useCartStore();

  if (!user) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground" />
        <h1 className="font-display text-2xl font-bold">Sign in to view your bag</h1>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-black">Shopping Bag</h1>

      {!cart || cart.items.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <p className="text-lg font-semibold">Your bag is currently empty.</p>
          <Link href="/products">
            <Button variant="accent">Explore Sneakers</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map((item) => (
              <Card key={item.id} className="p-4 flex flex-col sm:flex-row gap-4 items-center">
                <img
                  src={getPrimaryImage(item.product.images)}
                  alt={item.product.name}
                  className="h-24 w-28 rounded-xl object-cover bg-secondary"
                />
                <div className="flex-1 space-y-1">
                  <Link href={`/products/${item.product.slug}`} className="font-display font-bold text-lg hover:underline">
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    Size: {item.size.size_type} {item.size.size_name} · Unit: {formatPrice(item.unit_price)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 rounded-xl border border-border px-2 py-1">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => updateItem(item.id, item.quantity - 1)}
                      className="p-1"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                      className="p-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-display font-bold w-20 text-right">
                    {formatPrice(item.line_total)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={loading}
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="lg:col-span-4 p-6 h-fit space-y-4">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items ({cart.total_items})</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-emerald-500 font-semibold">
                  {Number(cart.subtotal) >= 150 ? "FREE" : "$12"}
                </span>
              </div>
            </div>
            <div className="border-t border-border pt-4 flex justify-between font-display text-lg font-black">
              <span>Estimated Total</span>
              <span>
                {formatPrice(
                  Number(cart.subtotal) + (Number(cart.subtotal) >= 150 ? 0 : 12)
                )}
              </span>
            </div>
            <Link href="/checkout" className="block">
              <Button variant="accent" size="lg" className="w-full">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
