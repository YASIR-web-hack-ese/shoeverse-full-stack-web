"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Chrome, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function LoginPage() {
  const router = useRouter();
  const { login, googleDemoLogin, loading } = useAuthStore();
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);
  const showToast = useUIStore((s) => s.showToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const completeSignIn = async (role: string) => {
    await Promise.all([fetchCart(), fetchWishlist()]);
    showToast("Welcome back to ShoeVerse!");
    router.push(role === "admin" ? "/admin" : "/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      await completeSignIn(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const handleGoogleOAuth = async () => {
    setError("");
    try {
      const user = await googleDemoLogin(
        "google.sneakerhead@shoeverse.com",
        "Taylor",
        "Swiftfoot"
      );
      await completeSignIn(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    }
  };

  return (
    <div className="container mx-auto py-16 flex justify-center">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-3xl font-black">Welcome Back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to access your bag, wishlist, and order tracking.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-medium text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Email</label>
            <div className="relative mt-1">
              <Mail className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@shoeverse.com"
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Password</label>
            <div className="relative mt-1">
              <Lock className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9"
              />
            </div>
          </div>

          <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={loading}
          onClick={handleGoogleOAuth}
        >
          <Chrome className="h-4 w-4" /> Continue with Google
        </Button>

        {/* Quick Demo Fill */}
        <div className="rounded-2xl border border-border bg-secondary/40 p-3.5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Demo Credentials
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setEmail("alex@shoeverse.com");
                setPassword("Customer@123");
              }}
            >
              Fill Customer
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setEmail("admin@shoeverse.com");
                setPassword("Admin@123");
              }}
            >
              Fill Admin
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          New to ShoeVerse?{" "}
          <Link href="/register" className="font-bold text-lime-500 hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
