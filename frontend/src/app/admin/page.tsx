"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Boxes,
  DollarSign,
  Download,
  Layers,
  Package,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type {
  AdminDashboardStats,
  Brand,
  Category,
  Color,
  Order,
  Product,
  SalesReport,
  Size,
  User,
} from "@/lib/types";
import { formatPrice, getPrimaryImage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";

type AdminTab =
  | "overview"
  | "products"
  | "brands"
  | "categories"
  | "orders"
  | "users"
  | "reports";

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const showToast = useUIStore((s) => s.showToast);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [report, setReport] = useState<SalesReport | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Product Form
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pBrandId, setPBrandId] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pPrice, setPPrice] = useState("150");
  const [pDiscount, setPDiscount] = useState("");
  const [pGender, setPGender] = useState<"men" | "women" | "unisex" | "kids">("unisex");
  const [pDesc, setPDesc] = useState("");
  const [pImageUrl, setPImageUrl] = useState(
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85"
  );
  const [pStock, setPStock] = useState("25");
  const [pFeatured, setPFeatured] = useState(true);

  // Brand & Category quick forms
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDesc, setNewBrandDesc] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, rep, prods, brs, cats, szs, cols, ords, usrs] =
        await Promise.all([
          api.getAdminDashboard(),
          api.getSalesReport(),
          api.listProducts({ page_size: 50 }),
          api.listBrands(),
          api.listCategories(),
          api.listSizes(),
          api.listColors(),
          api.listOrders(),
          api.listAdminUsers(),
        ]);
      setStats(dash);
      setReport(rep);
      setProducts(prods.items);
      setBrands(brs);
      setCategories(cats);
      setSizes(szs);
      setColors(cols);
      setOrders(ords);
      setUsers(usrs);
      if (brs[0] && !pBrandId) setPBrandId(brs[0].id);
      if (cats[0] && !pCategoryId) setPCategoryId(cats[0].id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [pBrandId, pCategoryId, showToast]);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [user, loadAll]);

  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 mx-auto text-amber-500" />
        <h1 className="font-display text-3xl font-black">Admin Access Required</h1>
        <p className="text-sm text-muted-foreground">
          Sign in with an administrator account to manage inventory, orders, and analytics.
        </p>
        <Link href="/login">
          <Button variant="accent">Go to Sign In</Button>
        </Link>
      </div>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadImage(file);
      setPImageUrl(res.url);
      showToast(`Uploaded via ${res.provider}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const defaultSizes = sizes
        .filter((s) => s.size_type === "US")
        .slice(0, 5)
        .map((s) => ({
          size_id: s.id,
          stock: Math.max(1, Math.floor(Number(pStock) / 5)),
        }));

      await api.createProduct({
        brand_id: pBrandId,
        category_id: pCategoryId,
        name: pName,
        sku: pSku,
        description: pDesc,
        price: Number(pPrice),
        discount_price: pDiscount ? Number(pDiscount) : null,
        gender: pGender,
        stock_quantity: Number(pStock),
        featured: pFeatured,
        is_new_arrival: true,
        is_trending: pFeatured,
        images: [{ image_url: pImageUrl, is_primary: true }],
        sizes: defaultSizes,
        color_ids: colors[0] ? [colors[0].id] : [],
      });
      showToast("Sneaker created!");
      setShowNewProduct(false);
      setPName("");
      setPSku("");
      setPDesc("");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      showToast("Product deleted");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleUpdateStock = async (id: string, stock: number) => {
    try {
      await api.updateProduct(id, { stock_quantity: Math.max(0, stock) });
      showToast("Inventory updated");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Stock update failed");
    }
  };

  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createBrand({ name: newBrandName, description: newBrandDesc });
      setNewBrandName("");
      setNewBrandDesc("");
      showToast("Brand created");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create brand");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCategory({ name: newCategoryName });
      setNewCategoryName("");
      showToast("Category created");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create category");
    }
  };

  const handleOrderUpdate = async (
    orderId: string,
    status: string,
    paymentStatus: string
  ) => {
    try {
      await api.updateOrderStatus(orderId, {
        status,
        payment_status: paymentStatus,
      });
      showToast("Order updated");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  const handleUserToggle = async (u: User, patch: { role?: string; is_active?: boolean }) => {
    try {
      await api.updateAdminUser(u.id, patch);
      showToast("User updated");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update user");
    }
  };

  const exportSalesCsv = () => {
    if (!report) return;
    const rows = [
      ["Order Number", "Transaction ID", "Method", "Amount", "Status", "Date"],
      ...report.recent_transactions.map((t) => [
        t.order_number,
        t.transaction_id,
        t.payment_method,
        String(t.amount),
        t.status,
        t.created_at,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shoeverse-sales-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "products", label: "Products & Stock", icon: Boxes },
    { id: "brands", label: "Brands", icon: Tag },
    { id: "categories", label: "Categories", icon: Layers },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "users", label: "Users", icon: Users },
    { id: "reports", label: "Sales Reports", icon: DollarSign },
  ];

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-lime-500">
            Control Center
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black">
            ShoeVerse Admin Console
          </h1>
        </div>
        <Button variant="outline" onClick={loadAll} disabled={loading}>
          Refresh Data
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                tab === t.id
                  ? "bg-lime-400 text-slate-950 shadow-md"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {tab === "overview" && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="p-6 space-y-2">
              <p className="text-xs font-bold uppercase text-muted-foreground">Total Revenue</p>
              <p className="font-display text-3xl font-black text-lime-500">
                {formatPrice(stats.total_revenue)}
              </p>
              <p className="text-xs text-muted-foreground">{stats.total_orders} total orders</p>
            </Card>
            <Card className="p-6 space-y-2">
              <p className="text-xs font-bold uppercase text-muted-foreground">Active Customers</p>
              <p className="font-display text-3xl font-black">{stats.total_customers}</p>
              <p className="text-xs text-muted-foreground">{stats.pending_orders} pending fulfillment</p>
            </Card>
            <Card className="p-6 space-y-2">
              <p className="text-xs font-bold uppercase text-muted-foreground">Catalog SKUs</p>
              <p className="font-display text-3xl font-black">{stats.total_products}</p>
              <p className="text-xs text-muted-foreground">{brands.length} active brands</p>
            </Card>
            <Card className="p-6 space-y-2">
              <p className="text-xs font-bold uppercase text-muted-foreground">Low Stock Alerts</p>
              <p className="font-display text-3xl font-black text-amber-500">
                {stats.low_stock_products}
              </p>
              <p className="text-xs text-muted-foreground">SKUs with ≤ 10 pairs</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Top Performing Brands</h2>
              {stats.top_brands.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sales recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {stats.top_brands.map((b) => (
                    <div key={b.brand} className="space-y-1">
                      <div className="flex justify-between text-sm font-semibold">
                        <span>{b.brand}</span>
                        <span>
                          {formatPrice(b.revenue)} ({b.units} pairs)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full bg-lime-400 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              (b.revenue / (stats.top_brands[0]?.revenue || 1)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Orders By Status</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(stats.orders_by_status).map(([st, count]) => (
                  <div key={st} className="rounded-xl border border-border p-4 text-center">
                    <p className="font-display text-2xl font-black">{count}</p>
                    <p className="text-xs font-semibold uppercase text-muted-foreground mt-1">
                      {st}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS & INVENTORY */}
      {tab === "products" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              Products & Inventory ({products.length})
            </h2>
            <Button variant="accent" onClick={() => setShowNewProduct((v) => !v)}>
              <Plus className="h-4 w-4" /> Add New Sneaker
            </Button>
          </div>

          {showNewProduct && (
            <Card className="p-6">
              <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Sneaker Name</label>
                  <Input required value={pName} onChange={(e) => setPName(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">SKU</label>
                  <Input required value={pSku} onChange={(e) => setPSku(e.target.value)} placeholder="SV-NEW-001" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Brand</label>
                  <select
                    value={pBrandId}
                    onChange={(e) => setPBrandId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Category</label>
                  <select
                    value={pCategoryId}
                    onChange={(e) => setPCategoryId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Price ($)</label>
                  <Input type="number" step="0.01" required value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Discount Price ($)</label>
                  <Input type="number" step="0.01" value={pDiscount} onChange={(e) => setPDiscount(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Gender</label>
                  <select
                    value={pGender}
                    onChange={(e) => setPGender(e.target.value as typeof pGender)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value="unisex">Unisex</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Initial Stock</label>
                  <Input type="number" required value={pStock} onChange={(e) => setPStock(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Image URL / Upload</label>
                  <div className="flex gap-2">
                    <Input required value={pImageUrl} onChange={(e) => setPImageUrl(e.target.value)} />
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 hover:bg-secondary">
                      <Upload className="h-4 w-4" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-muted-foreground">Description</label>
                  <Input required minLength={5} value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
                </div>
                <div className="md:col-span-3 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                    Mark as Featured & Trending
                  </label>
                  <Button type="submit" variant="accent">Publish Product</Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-3">
            {products.map((prod) => (
              <Card key={prod.id} className="p-4 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={getPrimaryImage(prod.images)}
                  alt={prod.name}
                  className="h-16 w-20 rounded-xl object-cover bg-secondary"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-bold truncate">{prod.name}</p>
                    <Badge variant="outline">{prod.brand.name}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    SKU: {prod.sku} · {formatPrice(prod.discount_price || prod.price)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground font-semibold">Stock:</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateStock(prod.id, prod.stock_quantity - 5)}
                    >
                      -5
                    </Button>
                    <span className="font-bold w-8 text-center">{prod.stock_quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateStock(prod.id, prod.stock_quantity + 5)}
                    >
                      +5
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteProduct(prod.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. BRANDS */}
      {tab === "brands" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-4 p-6 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold">Create Brand</h2>
            <form onSubmit={handleCreateBrand} className="space-y-3">
              <Input
                required
                placeholder="Brand name"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
              />
              <Input
                placeholder="Description"
                value={newBrandDesc}
                onChange={(e) => setNewBrandDesc(e.target.value)}
              />
              <Button type="submit" variant="accent" className="w-full">
                Add Brand
              </Button>
            </form>
          </Card>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {brands.map((b) => (
              <Card key={b.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-display font-bold">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.product_count} products</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={b.product_count > 0}
                  onClick={async () => {
                    await api.deleteBrand(b.id);
                    await loadAll();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. CATEGORIES */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-4 p-6 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold">Create Category</h2>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <Input
                required
                placeholder="Category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
              />
              <Button type="submit" variant="accent" className="w-full">
                Add Category
              </Button>
            </form>
          </Card>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((c) => (
              <Card key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-display font-bold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.product_count} products</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={c.product_count > 0}
                  onClick={async () => {
                    await api.deleteCategory(c.id);
                    await loadAll();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 5. ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((o) => (
            <Card key={o.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <Package className="h-4 w-4 text-lime-500" />
                  <span className="font-display font-black">{o.order_number}</span>
                  <span className="text-xs text-muted-foreground">
                    {o.customer_name} ({o.customer_email})
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(o.created_at).toLocaleString()} · {o.items.length} item(s) · Total:{" "}
                  <strong className="text-foreground">{formatPrice(o.total_amount)}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={o.status}
                  onChange={(e) => handleOrderUpdate(o.id, e.target.value, o.payment_status)}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold capitalize"
                >
                  {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={o.payment_status}
                  onChange={(e) => handleOrderUpdate(o.id, o.status, e.target.value)}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold capitalize"
                >
                  {["pending", "paid", "failed", "refunded"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 6. USERS */}
      {tab === "users" && (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold">
                  {u.first_name} {u.last_name}
                </p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.role === "admin" ? "accent" : "secondary"}>
                  {u.role}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    handleUserToggle(u, {
                      role: u.role === "admin" ? "customer" : "admin",
                    })
                  }
                >
                  Toggle Role
                </Button>
                <Button
                  size="sm"
                  variant={u.is_active ? "destructive" : "default"}
                  onClick={() => handleUserToggle(u, { is_active: !u.is_active })}
                >
                  {u.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 7. SALES REPORTS */}
      {tab === "reports" && report && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Financial & Sales Report</h2>
            <Button variant="accent" onClick={exportSalesCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Card className="p-6">
              <p className="text-xs font-bold uppercase text-muted-foreground">Paid Revenue</p>
              <p className="font-display text-3xl font-black mt-1">
                {formatPrice(report.total_revenue)}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-xs font-bold uppercase text-muted-foreground">Paid Orders</p>
              <p className="font-display text-3xl font-black mt-1">{report.paid_orders_count}</p>
            </Card>
            <Card className="p-6">
              <p className="text-xs font-bold uppercase text-muted-foreground">Avg Order Value</p>
              <p className="font-display text-3xl font-black mt-1">
                {formatPrice(report.average_order_value)}
              </p>
            </Card>
          </div>

          <Card className="p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">Recent Payment Transactions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                  <tr>
                    <th className="py-2">Order</th>
                    <th className="py-2">Transaction ID</th>
                    <th className="py-2">Method</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {report.recent_transactions.map((t) => (
                    <tr key={t.transaction_id}>
                      <td className="py-2.5 font-bold">{t.order_number}</td>
                      <td className="py-2.5 font-mono text-xs">{t.transaction_id}</td>
                      <td className="py-2.5 uppercase text-xs">{t.payment_method}</td>
                      <td className="py-2.5 font-semibold">{formatPrice(t.amount)}</td>
                      <td className="py-2.5">
                        <Badge variant="success" className="capitalize">{t.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
