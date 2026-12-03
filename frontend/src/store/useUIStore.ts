"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  theme: "dark" | "light";
  sizeSystem: "US" | "UK" | "EU";
  searchOpen: boolean;
  toastMessage: string | null;
  toggleTheme: () => void;
  setTheme: (theme: "dark" | "light") => void;
  setSizeSystem: (system: "US" | "UK" | "EU") => void;
  setSearchOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: "dark",
      sizeSystem: "US",
      searchOpen: false,
      toastMessage: null,

      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setTheme: (theme) => set({ theme }),
      setSizeSystem: (sizeSystem) => set({ sizeSystem }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      showToast: (msg) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          set((state) => (state.toastMessage === msg ? { toastMessage: null } : state));
        }, 3200);
      },
    }),
    {
      name: "shoeverse-ui",
      partialize: (state) => ({ theme: state.theme, sizeSystem: state.sizeSystem }),
    }
  )
);
