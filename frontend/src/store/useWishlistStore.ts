"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { WishlistItem } from "@/lib/types";
import { useAuthStore } from "./useAuthStore";

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
  clearLocal: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  loading: false,

  fetchWishlist: async () => {
    const token = useAuthStore.getState().token;
    if (!token) {
      set({ items: [] });
      return;
    }
    set({ loading: true });
    try {
      const items = await api.listWishlist();
      set({ items, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  toggleWishlist: async (productId) => {
    const exists = get().items.some((i) => i.product_id === productId);
    if (exists) {
      await api.removeFromWishlist(productId);
      set({ items: get().items.filter((i) => i.product_id !== productId) });
      return false;
    } else {
      const added = await api.addToWishlist(productId);
      set({ items: [added, ...get().items] });
      return true;
    }
  },

  isWishlisted: (productId) => get().items.some((i) => i.product_id === productId),
  clearLocal: () => set({ items: [] }),
}));
