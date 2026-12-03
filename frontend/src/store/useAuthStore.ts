"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<User>;
  googleDemoLogin: (email: string, firstName: string, lastName: string) => Promise<User>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      loading: false,

      setSession: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),

      login: async (email, password) => {
        set({ loading: true });
        try {
          const res = await api.login({ email, password });
          set({ token: res.access_token, user: res.user, loading: false });
          return res.user;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      register: async (payload) => {
        set({ loading: true });
        try {
          const res = await api.register(payload);
          set({ token: res.access_token, user: res.user, loading: false });
          return res.user;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      googleDemoLogin: async (email, firstName, lastName) => {
        set({ loading: true });
        try {
          const res = await api.googleLogin({
            email,
            first_name: firstName,
            last_name: lastName,
          });
          set({ token: res.access_token, user: res.user, loading: false });
          return res.user;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      refreshProfile: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const user = await api.getProfile(token);
          set({ user });
        } catch {
          set({ token: null, user: null });
        }
      },

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "shoeverse-auth",
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
