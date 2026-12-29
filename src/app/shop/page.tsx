"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { getDiscountPercent } from "@/data/catalog";
import { formatINR } from "@/data/store";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

const PRICE_CEILING = 50000;

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-4 last:border-b-0">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { wishlist, isWholesaleMode, categories, products, vehicles } = useStore();

  const [category, setCategoryState] = useState("all");
  const [subcategory, setSubcategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [bike, setBike] = useState("all");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(PRICE_CEILING);
  const [sortBy, setSortBy] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const setCategory = (slug: string) => {
    setCategoryState(slug);
    setSubcategory("all");
  };

  useEffect(() => {
    setCategoryState(searchParams.get("category") || "all");
    setSubcategory(searchParams.get("sub") || "all");
    setBrand(searchParams.get("brand") || "all");
    setBike(searchParams.get("bike") || "all");
    setWishlistOnly(searchParams.get("wishlist") === "true");
    setSaleOnly(searchParams.get("sale") === "true");
    const max = Number(searchParams.get("max"));
    setMaxPrice(max > 0 ? Math.min(max, PRICE_CEILING) : PRICE_CEILING);
  }, [searchParams]);

  const allBrands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);

  const filteredProducts = useMemo(() => {
    const priceOf = (p: (typeof products)[number]) => (isWholesaleMode ? p.wholesalePrice : p.price);
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (subcategory !== "all" && p.subcategorySlug !== subcategory) return false;
      if (brand !== "all" && p.brand.toLowerCase() !== brand.toLowerCase()) return false;
      if (bike !== "all" && !p.compatibleBikes.includes(bike) && !p.compatibleBikes.includes("universal"))
        return false;
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (saleOnly && getDiscountPercent(p.price, p.originalPrice) === 0) return false;
      return priceOf(p) <= maxPrice;
    }).sort((a, b) => {
      if (sortBy === "price-asc") return priceOf(a) - priceOf(b);
      if (sortBy === "price-desc") return priceOf(b) - priceOf(a);
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "discount")
        return getDiscountPercent(b.price, b.originalPrice) - getDiscountPercent(a.price, a.originalPrice);
      return 0;
    });
  }, [category, subcategory, brand, bike, wishlistOnly, saleOnly, maxPrice, sortBy, wishlist, isWholesaleMode, products]);

  const resetFilters = () => {
    setCategory("all");
    setSubcategory("all");
    setBrand("all");
    setBike("all");
    setWishlistOnly(false);
    setMaxPrice(PRICE_CEILING);
    setSaleOnly(false);
    setSortBy("featured");
    router.replace("/shop");
  };

  const activeCategory = categories.find((c) => c.slug === category);
  const subcategoryOptions = activeCategory?.subcategories ?? [];
  const activeSubcategory = subcategoryOptions.find((s) => s.slug === subcategory);
  const activeBike = vehicles.find((b) => b.slug === bike);
  const heading = wishlistOnly
    ? "My Wishlist"
    : activeSubcategory?.name ??
      activeCategory?.name ??
      (activeBike ? `${activeBike.name} Accessories` : brand !== "all" ? brand : "All Accessories");

  const chips = [
    category !== "all" && { label: activeCategory?.shortName ?? category, clear: () => setCategory("all") },
    subcategory !== "all" && { label: activeSubcategory?.name ?? subcategory, clear: () => setSubcategory("all") },
    brand !== "all" && { label: brand, clear: () => setBrand("all") },
    bike !== "all" && { label: activeBike?.name ?? bike, clear: () => setBike("all") },
    maxPrice < PRICE_CEILING && { label: `Under ${formatINR(maxPrice)}`, clear: () => setMaxPrice(PRICE_CEILING) },
    saleOnly && { label: "On sale", clear: () => setSaleOnly(false) },
    wishlistOnly && { label: "Wishlist", clear: () => setWishlistOnly(false) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const radioClass = (active: boolean) =>
    `flex w-full items-center gap-2.5 py-1 text-left text-sm transition ${active ? "font-medium text-brand-700" : "text-ink hover:text-brand-700"}`;
  const dot = (active: boolean) => (
    <span
      className={`h-4 w-4 shrink-0 rounded-full border ${active ? "border-[5px] border-brand-700" : "border-gray-300"}`}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="flex items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-brand-700">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {activeCategory && activeSubcategory ? (
          <>
            <button onClick={() => setSubcategory("all")} className="hover:text-brand-700">
              {activeCategory.shortName}
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        ) : null}
        <span className="text-ink">{heading}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold uppercase tracking-wide text-brand-700">{heading}</h1>
          <p className="mt-0.5 text-sm text-muted">
            {filteredProducts.length} products{isWholesaleMode && " · showing dealer prices"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="inline-flex items-center gap-1.5 rounded border border-line px-3 py-2 text-sm text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand-700"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Discount</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </div>

      {subcategoryOptions.length > 0 && (
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSubcategory("all")}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              subcategory === "all"
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-line bg-white text-ink hover:border-brand-700 hover:text-brand-700"
            }`}
          >
            All {activeCategory?.shortName}
          </button>
          {subcategoryOptions.map((s) => (
            <button
              key={s.slug}
              onClick={() => setSubcategory(s.slug)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                subcategory === s.slug
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-line bg-white text-ink hover:border-brand-700 hover:text-brand-700"
              }`}
            >
              {s.name} <span className="opacity-70">({s.productCount})</span>
            </button>
          ))}
        </div>
      )}

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.label}
              onClick={chip.clear}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button onClick={resetFilters} className="text-xs font-medium text-muted underline hover:text-ink">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <aside className={`${filtersOpen ? "block" : "hidden"} h-fit rounded-card border border-line bg-white px-4 lg:block`}>
          <FilterGroup title="Category">
            <button onClick={() => setCategory("all")} className={radioClass(category === "all")}>
              {dot(category === "all")}
              All
            </button>
            {categories.map((c) => (
              <div key={c.slug}>
                <button onClick={() => setCategory(c.slug)} className={radioClass(category === c.slug)}>
                  {dot(category === c.slug)}
                  {c.shortName}
                  <span className="ml-auto text-xs text-muted">{c.productCount}</span>
                </button>
                {category === c.slug && (c.subcategories?.length ?? 0) > 0 && (
                  <div className="mb-1 ml-6 border-l border-line pl-3">
                    {c.subcategories!.map((s) => (
                      <button
                        key={s.slug}
                        onClick={() => setSubcategory(subcategory === s.slug ? "all" : s.slug)}
                        className={`flex w-full items-center justify-between py-1 text-left text-[13px] transition ${
                          subcategory === s.slug ? "font-semibold text-brand-700" : "text-muted hover:text-brand-700"
                        }`}
                      >
                        <span>{s.name}</span>
                        <span className="text-xs">{s.productCount}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </FilterGroup>

          <FilterGroup title="Price">
            <div className="flex justify-between text-xs text-muted">
              <span>₹0</span>
              <span className="font-medium text-ink">Up to {formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={500}
              max={PRICE_CEILING}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-2 w-full accent-brand-700"
            />
          </FilterGroup>

          <FilterGroup title="Brand">
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input py-2">
              <option value="all">All brands</option>
              {allBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup title="Your 2-Wheeler / EV">
            <select value={bike} onChange={(e) => setBike(e.target.value)} className="input py-2">
              <option value="all">All 2-Wheelers &amp; EVs</option>
              {vehicles.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup title="More">
            <label className="flex cursor-pointer items-center gap-2 py-1 text-sm text-ink">
              <input
                type="checkbox"
                checked={saleOnly}
                onChange={(e) => setSaleOnly(e.target.checked)}
                className="h-4 w-4 accent-brand-700"
              />
              On sale
            </label>
            <label className="flex cursor-pointer items-center gap-2 py-1 text-sm text-ink">
              <input
                type="checkbox"
                checked={wishlistOnly}
                onChange={(e) => setWishlistOnly(e.target.checked)}
                className="h-4 w-4 accent-brand-700"
              />
              Wishlist ({wishlist.length})
            </label>
          </FilterGroup>
        </aside>

        <div>
          {filteredProducts.length === 0 ? (
            <div className="rounded-card border border-line bg-mist p-12 text-center">
              <h3 className="text-lg font-semibold text-ink">No products found</h3>
              <p className="mt-1 text-sm text-muted">Try removing a filter or raising the price limit.</p>
              <button onClick={resetFilters} className="btn-primary mt-5">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted">Loading…</div>}>
      <ShopCatalogInner />
    </Suspense>
  );
}
