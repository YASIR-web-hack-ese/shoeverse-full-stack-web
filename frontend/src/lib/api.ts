import type {
  Address,
  AdminDashboardStats,
  Brand,
  Cart,
  Category,
  Color,
  Order,
  PaginatedProducts,
  Product,
  Review,
  SalesReport,
  Size,
  TokenResponse,
  User,
  WishlistItem,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("shoeverse-auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const authToken = token !== undefined ? token : getStoredToken();
  const isFormData = rest.body instanceof FormData;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData.detail === "string") {
        message = errData.detail;
      } else if (Array.isArray(errData.detail) && errData.detail[0]?.msg) {
        message = errData.detail[0].msg;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export interface ProductQueryParams {
  search?: string;
  brand_id?: string[];
  brand_slug?: string;
  category_id?: string[];
  category_slug?: string;
  gender?: string;
  min_price?: number;
  max_price?: number;
  size_type?: string;
  size_name?: string;
  color_id?: string;
  featured?: boolean;
  is_new_arrival?: boolean;
  is_trending?: boolean;
  in_stock?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "featured" | "rating";
  page?: number;
  page_size?: number;
}

function buildProductQuery(params: ProductQueryParams = {}): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((v) => qs.append(key, String(v)));
    } else {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const api = {
  // Auth
  register: (payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone?: string;
  }) => request<TokenResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request<TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),

  googleLogin: (payload: {
    id_token?: string;
    access_token?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
  }) => request<TokenResponse>("/auth/google", { method: "POST", body: JSON.stringify(payload) }),

  getProfile: (token?: string) => request<User>("/auth/profile", { token }),

  updateProfile: (payload: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    shipping_address?: Address;
    billing_address?: Address;
  }) => request<User>("/auth/profile", { method: "PATCH", body: JSON.stringify(payload) }),

  // Brands & Categories
  listBrands: () => request<Brand[]>("/brands"),
  createBrand: (payload: Partial<Brand>) =>
    request<Brand>("/brands", { method: "POST", body: JSON.stringify(payload) }),
  updateBrand: (id: string, payload: Partial<Brand>) =>
    request<Brand>(`/brands/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteBrand: (id: string) =>
    request<{ message: string }>(`/brands/${id}`, { method: "DELETE" }),

  listCategories: () => request<Category[]>("/categories"),
  createCategory: (payload: Partial<Category>) =>
    request<Category>("/categories", { method: "POST", body: JSON.stringify(payload) }),
  updateCategory: (id: string, payload: Partial<Category>) =>
    request<Category>(`/categories/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteCategory: (id: string) =>
    request<{ message: string }>(`/categories/${id}`, { method: "DELETE" }),

  // Sizes & Colors
  listSizes: (sizeType?: string) =>
    request<Size[]>(`/sizes${sizeType ? `?size_type=${sizeType}` : ""}`),
  listColors: () => request<Color[]>("/colors"),

  // Products
  listProducts: (params?: ProductQueryParams) =>
    request<PaginatedProducts>(`/products${buildProductQuery(params)}`),
  getProduct: (idOrSlug: string) => request<Product>(`/products/${idOrSlug}`),
  createProduct: (payload: Record<string, unknown>) =>
    request<Product>("/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    request<Product>(`/products/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteProduct: (id: string) =>
    request<{ message: string }>(`/products/${id}`, { method: "DELETE" }),

  // Cart
  getCart: () => request<Cart>("/cart"),
  addToCart: (payload: { product_id: string; size_id: string; quantity: number }) =>
    request<Cart>("/cart/add", { method: "POST", body: JSON.stringify(payload) }),
  updateCartItem: (itemId: string, quantity: number) =>
    request<Cart>(`/cart/item/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),
  removeFromCart: (itemId: string) =>
    request<Cart>(`/cart/remove/${itemId}`, { method: "DELETE" }),

  // Wishlist
  listWishlist: () => request<WishlistItem[]>("/wishlist"),
  addToWishlist: (productId: string) =>
    request<WishlistItem>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ product_id: productId }),
    }),
  removeFromWishlist: (productId: string) =>
    request<{ message: string }>(`/wishlist/${productId}`, { method: "DELETE" }),

  // Orders
  listOrders: () => request<Order[]>("/orders"),
  getOrder: (id: string) => request<Order>(`/orders/${id}`),
  checkout: (payload: {
    shipping_address: Address;
    billing_address?: Address;
    payment_method: "card" | "apple_pay" | "google_pay" | "cod";
  }) => request<Order>("/orders", { method: "POST", body: JSON.stringify(payload) }),
  updateOrderStatus: (id: string, payload: { status?: string; payment_status?: string }) =>
    request<Order>(`/orders/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  // Reviews
  listReviews: (productId: string) => request<Review[]>(`/reviews?product_id=${productId}`),
  createReview: (payload: { product_id: string; rating: number; comment: string }) =>
    request<Review>("/reviews", { method: "POST", body: JSON.stringify(payload) }),

  // Admin
  getAdminDashboard: () => request<AdminDashboardStats>("/admin/dashboard"),
  getSalesReport: () => request<SalesReport>("/admin/reports/sales"),
  listAdminUsers: (search?: string) =>
    request<User[]>(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  updateAdminUser: (id: string, payload: { role?: string; is_active?: boolean }) =>
    request<User>(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return request<{ url: string; public_id: string; provider: string }>("/uploads/image", {
      method: "POST",
      body: fd,
    });
  },
};
