"use client";

import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useUIStore((s) => s.theme);
  const toastMessage = useUIStore((s) => s.toastMessage);
  const token = useAuthStore((s) => s.token);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (token) {
      refreshProfile();
      fetchCart();
      fetchWishlist();
    }
  }, [token, refreshProfile, fetchCart, fetchWishlist]);

  return (
    <>
      {children}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="glass-panel flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl">
            <CheckCircle2 className="h-4 w-4 text-lime-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </>
  );
}
