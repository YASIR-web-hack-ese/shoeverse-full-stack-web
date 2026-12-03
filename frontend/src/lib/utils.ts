import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProductImage } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function getDiscountPercent(
  price: number | string,
  discountPrice?: number | string | null
): number {
  const p = Number(price);
  const d = Number(discountPrice ?? 0);
  if (!d || d >= p || p <= 0) return 0;
  return Math.round(((p - d) / p) * 100);
}

export const FALLBACK_SHOE_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80";

export function getPrimaryImage(images?: ProductImage[] | null): string {
  if (!images || images.length === 0) return FALLBACK_SHOE_IMAGE;
  const primary = images.find((img) => img.is_primary);
  return (primary ?? images[0]).image_url;
}
