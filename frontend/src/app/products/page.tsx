"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductSkeleton } from "@/components/storefront/ProductSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Brand, Category, Color, PaginatedProducts, Size } from "@/lib/types";
import { useUIStore } from "@/store/useUIStore";

function ProductsCatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const globalSizeSystem = useUIStore((s) => s.sizeSystem);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [catalog, setCatalog] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter state synced with URL params
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedBrandSlug, setSelectedBrandSlug] = useState(
    searchParams.get("brand_slug") || ""
  );
  const [selectedCategorySlug, setSelectedCategorySlug] = useState(
    searchParams.get("category_slug") || ""
  );
  const [gender, setGender] = useState(searchParams.get("gender") || "");
  const [sizeType, setSizeType] = useState<string>(
    searchParams.get("size_type") || globalSizeSystem
  );
  const [selectedSizeName, setSelectedSizeName] = useState(
    searchParams.get("size_name") || ""
  );
  const [selectedColorId, setSelectedColorId] = useState(
    searchParams.get("color_id") || ""
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get("max_price") || 300)
  );
  const [inStockOnly, setInStockOnly] = useState(
    searchParams.get("in_stock") === "true"
  );
  const [sort, setSort] = useState<
    "newest" | "price_asc" | "price_desc" | "featured" | "rating"
  >((searchParams.get("sort") as "newest") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const isTrending = searchParams.get("is_trending") === "true" ? true : undefined;
  const isNewArrival =
    searchParams.get("is_new_arrival") === "true" ? true : undefined;

  useEffect(() => {
    Promise.all([
      api.listBrands(),
      api.listCategories(),
      api.listSizes(),
      api.listColors(),
    ]).then(([b, c, s, col]) => {
      setBrands(b);
      setCategories(c);
      setSizes(s);
      setColors(col);
    });
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listProducts({
        search: search || undefined,
        brand_slug: selectedBrandSlug || undefined,
        category_slug: selectedCategorySlug || undefined,
        gender: gender || undefined,
        max_price: maxPrice < 300 ? maxPrice : undefined,
        size_type: selectedSizeName ? sizeType : undefined,
        size_name: selectedSizeName || undefined,
        color_id: selectedColorId || undefined,
        in_stock: inStockOnly || undefined,
        is_trending: isTrending,
        is_new_arrival: isNewArrival,
        sort,
        page,
        page_size: 12,
      });
      setCatalog(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    selectedBrandSlug,
    selectedCategorySlug,
    gender,
    maxPrice,
    sizeType,
    selectedSizeName,
    selectedColorId,
    inStockOnly,
    isTrending,
    isNewArrival,
    sort,
    page,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetFilters = () => {
    setSearch("");
    setSelectedBrandSlug("");
    setSelectedCategorySlug("");
    setGender("");
    setSelectedSizeName("");
    setSelectedColorId("");
    setMaxPrice(300);
    setInStockOnly(false);
    setSort("newest");
    setPage(1);
    router.push("/products");
  };

  const filteredSizes = sizes.filter((s) => s.size_type === sizeType);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-lime-500" />
          Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Brands */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Brand
        </p>
        <div className="flex flex-wrap gap-1.5">
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSelectedBrandSlug(selectedBrandSlug === b.slug ? "" : b.slug);
                setPage(1);
              }}
              className={`rounded-xl px-2.5 py-1 text-xs font-semibold border transition-all ${
                selectedBrandSlug === b.slug
                  ? "border-lime-400 bg-lime-400 text-slate-950"
                  : "border-border bg-background hover:bg-secondary"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Category
        </p>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCategorySlug(selectedCategorySlug === c.slug ? "" : c.slug);
                setPage(1);
              }}
              className={`rounded-xl px-2.5 py-1 text-xs font-semibold border transition-all ${
                selectedCategorySlug === c.slug
                  ? "border-lime-400 bg-lime-400 text-slate-950"
                  : "border-border bg-background hover:bg-secondary"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Gender
        </p>
        <div className="grid grid-cols-2 gap-2">
          {["men", "women", "unisex", "kids"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGender(gender === g ? "" : g);
                setPage(1);
              }}
              className={`rounded-xl py-1.5 text-xs font-semibold capitalize border transition-all ${
                gender === g
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-secondary"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <span>Max Price</span>
          <span className="text-foreground">${maxPrice}</span>
        </div>
        <input
          type="range"
          min={60}
          max={300}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-lime-400"
        />
      </div>

      {/* Size System & Sizes */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Size ({sizeType})
          </p>
          <div className="flex gap-1 text-[10px] font-bold">
            {(["US", "UK", "EU"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setSizeType(t);
                  setSelectedSizeName("");
                }}
                className={`rounded-md px-1.5 py-0.5 ${
                  sizeType === t ? "bg-primary text-primary-foreground" : "bg-secondary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {filteredSizes.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSizeName(
                  selectedSizeName === s.size_name ? "" : s.size_name
                );
                setPage(1);
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold border transition-all ${
                selectedSizeName === s.size_name
                  ? "border-lime-400 bg-lime-400 text-slate-950"
                  : "border-border hover:bg-secondary"
              }`}
            >
              {s.size_name}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Colorway
        </p>
        <div className="flex flex-wrap gap-2">
          {colors.map((col) => (
            <button
              key={col.id}
              type="button"
              title={col.name}
              onClick={() => {
                setSelectedColorId(selectedColorId === col.id ? "" : col.id);
                setPage(1);
              }}
              className={`h-7 w-7 rounded-full border-2 transition-transform ${
                selectedColorId === col.id
                  ? "scale-110 border-lime-400 ring-2 ring-lime-400/40"
                  : "border-border"
              }`}
              style={{ backgroundColor: col.hex_code }}
            />
          ))}
        </div>
      </div>

      {/* In Stock Toggle */}
      <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => {
            setInStockOnly(e.target.checked);
            setPage(1);
          }}
          className="h-4 w-4 rounded accent-lime-400"
        />
        In stock only
      </label>
    </div>
  );

  return (
    <div className="container mx-auto py-10">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-border">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
            Sneaker Catalog
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {catalog ? `${catalog.total} verified pairs available` : "Loading drops..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search model, brand, SKU..."
              className="pl-9"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-medium"
          >
            <option value="newest">Sort: Newest</option>
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <Filter className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(selectedBrandSlug || selectedCategorySlug || gender || selectedSizeName || isTrending || isNewArrival) && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          {selectedBrandSlug && (
            <Badge variant="secondary" className="gap-1.5">
              Brand: {selectedBrandSlug}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedBrandSlug("")} />
            </Badge>
          )}
          {selectedCategorySlug && (
            <Badge variant="secondary" className="gap-1.5">
              Category: {selectedCategorySlug}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCategorySlug("")} />
            </Badge>
          )}
          {gender && (
            <Badge variant="secondary" className="gap-1.5 capitalize">
              {gender}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setGender("")} />
            </Badge>
          )}
          {selectedSizeName && (
            <Badge variant="secondary" className="gap-1.5">
              Size: {sizeType} {selectedSizeName}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedSizeName("")} />
            </Badge>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-border bg-card p-5 h-fit sticky top-24">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : !catalog || catalog.items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-14 text-center space-y-4">
              <p className="font-display text-xl font-bold">No sneakers match those filters</p>
              <p className="text-sm text-muted-foreground">
                Try clearing a brand, size, or price filter to explore more drops.
              </p>
              <Button variant="accent" onClick={resetFilters}>
                Reset All Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {catalog.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {catalog.total_pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-sm font-medium px-3">
                    Page {catalog.page} of {catalog.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= catalog.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-full bg-card h-full overflow-y-auto p-6">
            <div className="flex justify-end mb-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-12">Loading catalog...</div>}>
      <ProductsCatalogInner />
    </Suspense>
  );
}
