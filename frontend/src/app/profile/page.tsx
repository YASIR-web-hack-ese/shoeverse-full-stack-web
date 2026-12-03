"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, ShieldCheck, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const showToast = useUIStore((s) => s.showToast);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name);
      setLastName(user.last_name);
      setPhone(user.phone || "");
      const addr = user.customer_profile?.shipping_address;
      setStreet(addr?.street || "");
      setCity(addr?.city || "");
      setStateCode(addr?.state || "");
      setPostalCode(addr?.postal_code || "");
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign in to view your profile</h1>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        first_name: firstName,
        last_name: lastName,
        phone,
        shipping_address: street
          ? {
              full_name: `${firstName} ${lastName}`,
              street,
              city,
              state: stateCode,
              postal_code: postalCode,
              country: "United States",
              phone,
            }
          : undefined,
      });
      setUser(updated);
      showToast("Profile updated successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mx-auto py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400/20 text-lime-500">
            <UserIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-black">
              {user.first_name} {user.last_name}
            </h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="uppercase">{user.role}</Badge>
          <Link href="/orders">
            <Button variant="outline" size="sm">
              <Package className="h-4 w-4" /> My Orders
            </Button>
          </Link>
          {user.role === "admin" && (
            <Link href="/admin">
              <Button variant="accent" size="sm">
                <ShieldCheck className="h-4 w-4" /> Admin Console
              </Button>
            </Link>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Account Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">First Name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Last Name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Default Shipping Address</h2>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Street</label>
            <Input value={street} onChange={(e) => setStreet(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">City</label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">State</label>
              <Input value={stateCode} onChange={(e) => setStateCode(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">ZIP</label>
              <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
            </div>
          </div>
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </Card>
      </form>
    </div>
  );
}
