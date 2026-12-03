"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, PackageCheck, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { FALLBACK_SHOE_IMAGE, formatPrice } from "@/lib/utils";

const STEPS = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "processing", label: "Authenticating", icon: PackageCheck },
  { key: "shipped", label: "In Transit", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

export default function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    api
      .getOrder(params.id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="container mx-auto py-12 space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Order Not Found</h1>
        <Link href="/orders">
          <Button variant="accent">Back to Orders</Button>
        </Link>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.status)
  );

  return (
    <div className="container mx-auto py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-lime-500">
            Live Order Tracking
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black mt-1">
            {order.order_number}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Placed {new Date(order.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="capitalize px-3 py-1">
            Status: {order.status}
          </Badge>
          <Badge variant="success" className="capitalize px-3 py-1">
            Payment: {order.payment_status}
          </Badge>
        </div>
      </div>

      {/* Stepper */}
      <Card className="p-6 sm:p-8">
        {order.status === "cancelled" ? (
          <p className="text-center font-bold text-destructive">
            This order has been cancelled.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = idx <= currentIdx;
              return (
                <div
                  key={step.key}
                  className={`flex flex-col items-center text-center p-4 rounded-2xl border transition-all ${
                    done
                      ? "border-lime-400/50 bg-lime-400/10"
                      : "border-border opacity-50"
                  }`}
                >
                  <Icon className={`h-6 w-6 mb-2 ${done ? "text-lime-500" : ""}`} />
                  <p className="font-display font-bold text-sm">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-8 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Items in Shipment</h2>
          <div className="divide-y divide-border">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center gap-4">
                <img
                  src={item.product_image || FALLBACK_SHOE_IMAGE}
                  alt={item.product_name}
                  className="h-16 w-20 rounded-xl object-cover bg-secondary"
                />
                <div className="flex-1">
                  <Link href={`/products/${item.product_slug}`} className="font-bold hover:underline">
                    {item.product_name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Size: {item.size_label} · Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-display font-bold">
                  {formatPrice(Number(item.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-6 space-y-5 h-fit">
          <h2 className="font-display text-xl font-bold">Delivery & Payment</h2>
          {order.shipping_address && (
            <div className="text-sm space-y-1">
              <p className="font-bold">{order.shipping_address.full_name}</p>
              <p className="text-muted-foreground">{order.shipping_address.street}</p>
              <p className="text-muted-foreground">
                {order.shipping_address.city}, {order.shipping_address.state}{" "}
                {order.shipping_address.postal_code}
              </p>
              <p className="text-muted-foreground">{order.shipping_address.country}</p>
            </div>
          )}
          <div className="border-t border-border pt-4 flex justify-between font-display text-xl font-black">
            <span>Total Paid</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
