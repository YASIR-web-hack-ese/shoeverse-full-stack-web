"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { formatPrice, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { cart, fetchCart } = useCartStore();
  const showToast = useUIStore((s) => s.showToast);

  const [fullName, setFullName] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "apple_pay" | "google_pay" | "cod"
  >("card");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      const addr = user.customer_profile?.shipping_address;
      setFullName(addr?.full_name || `${user.first_name} ${user.last_name}`);
      setStreet(addr?.street || "");
      setCity(addr?.city || "");
      setStateCode(addr?.state || "");
      setPostalCode(addr?.postal_code || "");
      setCountry(addr?.country || "United States");
      setPhone(addr?.phone || user.phone || "");
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign in to check out</h1>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await api.checkout({
        shipping_address: {
          full_name: fullName,
          street,
          city,
          state: stateCode,
          postal_code: postalCode,
          country,
          phone,
        },
        payment_method: paymentMethod,
      });
      await fetchCart();
      showToast(`Order ${order.order_number} confirmed!`);
      router.push(`/orders/${order.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-12 space-y-8">
      <div className="flex items-center gap-3">
        <Lock className="h-6 w-6 text-lime-500" />
        <h1 className="font-display text-3xl sm:text-4xl font-black">Secure Checkout</h1>
      </div>

      {!cart || cart.items.length === 0 ? (
        <Card className="p-10 text-center space-y-4">
          <p className="text-lg font-semibold">Your bag is empty</p>
          <Link href="/products">
            <Button variant="accent">Browse Sneakers</Button>
          </Link>
        </Card>
      ) : (
        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
                  <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground">Street Address</label>
                  <Input required value={street} onChange={(e) => setStreet(e.target.value)} placeholder="742 Mercer St, Apt 4B" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">City</label>
                  <Input required value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">State / Region</label>
                  <Input required value={stateCode} onChange={(e) => setStateCode(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Postal Code</label>
                  <Input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Phone</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-lime-500" />
                Payment Method
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: "card", label: "Credit Card" },
                  { id: "apple_pay", label: "Apple Pay" },
                  { id: "google_pay", label: "Google Pay" },
                  { id: "cod", label: "Cash on Delivery" },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                    className={`rounded-xl border p-3 text-xs font-bold transition-all ${
                      paymentMethod === pm.id
                        ? "border-lime-400 bg-lime-400/15 text-lime-600 dark:text-lime-400"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-5 p-6 h-fit space-y-5">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={getPrimaryImage(item.product.images)}
                    alt={item.product.name}
                    className="h-14 w-16 rounded-xl object-cover bg-secondary"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.size.size_type} {item.size.size_name} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold">{formatPrice(item.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Authentication & Shipping</span>
                <span className="text-emerald-500 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between font-display text-xl font-black pt-2 border-t border-border">
                <span>Total</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Processing Order..." : `Pay ${formatPrice(cart.subtotal)}`}
            </Button>
            <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Encrypted transaction & authenticity protection
            </p>
          </Card>
        </form>
      )}
    </div>
  );
}
