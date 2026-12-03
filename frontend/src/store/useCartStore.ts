"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { useAuthStore } from "./useAuthStore";

interface CartState {
  cart: Cart | null;
  isOpen: boolean;
  loading: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, sizeId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearLocal: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isOpen: false,
  loading: false,

  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
  toggleDrawer: () => set((s) => ({ isOpen: !s.isOpen })),

  fetchCart: async () => {
    const token = useAuthStore.getState().token;
    if (!token) {
      set({ cart: null });
      return;
    }
    set({ loading: true });
    try {
      const cart = await api.getCart();
      set({ cart, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addItem: async (productId, sizeId, quantity = 1) => {
    set({ loading: true });
    try {
      const cart = await api.addToCart({
        product_id: productId,
        size_id: sizeId,
        quantity,
      });
      set({ cart, loading: false, isOpen: true });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  updateItem: async (itemId, quantity) => {
    set({ loading: true });
    try {
      const cart = await api.updateCartItem(itemId, quantity);
      set({ cart, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  removeItem: async (itemId) => {
    set({ loading: true });
    try {
      const cart = await api.removeFromCart(itemId);
      set({ cart, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  clearLocal: () => set({ cart: null }),
}));
