export interface Address {
  full_name: string;
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone?: string;
}

export interface CustomerProfile {
  id: string;
  shipping_address?: Address | null;
  billing_address?: Address | null;
}

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role: "customer" | "admin";
  is_active: boolean;
  created_at: string;
  customer_profile?: CustomerProfile | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  description?: string | null;
  created_at: string;
  product_count: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  created_at: string;
  product_count: number;
}

export interface Size {
  id: string;
  size_name: string;
  size_type: "US" | "UK" | "EU";
}

export interface Color {
  id: string;
  name: string;
  hex_code: string;
}

export interface ProductImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}

export interface ProductSize {
  id: string;
  size_id: string;
  stock: number;
  size: Size;
}

export interface ProductColor {
  id: string;
  color_id: string;
  color: Color;
}

export interface Product {
  id: string;
  brand_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price?: string | null;
  gender: "men" | "women" | "unisex" | "kids";
  stock_quantity: number;
  sku: string;
  featured: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  created_at: string;
  updated_at: string;
  brand: { id: string; name: string; slug: string; logo?: string | null };
  category: { id: string; name: string; slug: string };
  images: ProductImage[];
  product_sizes: ProductSize[];
  product_colors: ProductColor[];
  average_rating: number;
  review_count: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CartItem {
  id: string;
  product_id: string;
  size_id: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  size: Size;
  product: {
    id: string;
    name: string;
    slug: string;
    price: string;
    discount_price?: string | null;
    stock_quantity: number;
    images: ProductImage[];
  };
}

export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: string;
  total_items: number;
}

export interface WishlistItem {
  id: string;
  product_id: string;
  created_at: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: string;
    discount_price?: string | null;
    stock_quantity: number;
    images: ProductImage[];
  };
}

export interface OrderItem {
  id: string;
  product_id: string;
  size_id: string;
  quantity: number;
  price: string;
  product_name: string;
  product_slug: string;
  product_image?: string | null;
  size_label: string;
}

export interface Payment {
  id: string;
  payment_method: string;
  transaction_id?: string | null;
  amount: string;
  status: string;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  order_number: string;
  total_amount: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  payment_status: "pending" | "paid" | "failed" | "refunded";
  shipping_address?: Address | null;
  created_at: string;
  items: OrderItem[];
  payments: Payment[];
  customer_email?: string | null;
  customer_name?: string | null;
}

export interface Review {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer_name: string;
  reviewer_avatar?: string | null;
}

export interface AdminDashboardStats {
  total_revenue: string;
  total_orders: number;
  total_customers: number;
  total_products: number;
  low_stock_products: number;
  pending_orders: number;
  revenue_by_day: { date: string; revenue: number }[];
  orders_by_status: Record<string, number>;
  top_brands: { brand: string; revenue: number; units: number }[];
  top_products: { id: string; name: string; revenue: number; units: number }[];
}

export interface SalesReport {
  total_revenue: string;
  paid_orders_count: number;
  average_order_value: string;
  brand_breakdown: { name: string; revenue: number; units: number }[];
  category_breakdown: { name: string; revenue: number; units: number }[];
  recent_transactions: {
    order_number: string;
    transaction_id: string;
    payment_method: string;
    amount: number;
    status: string;
    created_at: string;
  }[];
}
