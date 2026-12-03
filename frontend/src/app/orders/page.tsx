"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .listOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign in to view your orders</h1>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-black">Order History</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track shipments, view receipts, and inspect delivery milestones.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <Package className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="font-semibold">You haven&apos;t placed any orders yet.</p>
          <Link href="/products">
            <Button variant="accent">Shop Sneakers</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-black">{order.order_number}</span>
                  <Badge variant="accent" className="capitalize">{order.status}</Badge>
                  <Badge variant={order.payment_status === "paid" ? "success" : "warning"} className="capitalize">
                    {order.payment_status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Placed on {new Date(order.created_at).toLocaleString()} · {order.items.length} item(s)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-display text-xl font-black">
                  {formatPrice(order.total_amount)}
                </span>
                <Link href={`/orders/${order.id}`}>
                  <Button variant="outline" size="sm">
                    Track Order <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
