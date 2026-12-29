"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR, formatPrice } from "@/data/store";

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, categories, brands } = useStore();
  const [query, setQuery] = useState("");

  const popularSearches = useMemo(
    () => [...categories.map((c) => c.shortName), ...brands.slice(0, 4).map((b) => b.name)].slice(0, 8),
    [categories, brands]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    const words = q.split(/\s+/);
    return products.filter((p) => {
      const categoryNames = categories
        .filter((c) => c.slug === p.category)
        .flatMap((c) => [c.name, c.shortName]);
      const haystack = [
        p.name,
        p.brand,
        p.category,
        ...categoryNames,
        p.subcategory,
        ...p.certifications,
        ...p.compatibleBikes,
      ]
        .join(" ")
        .toLowerCase();
      return words.every((w) => haystack.includes(w));
    }).slice(0, 8);
  }, [query, products, categories]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20">
      <div className="absolute inset-0" onClick={() => setIsSearchOpen(false)} />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-card bg-white shadow-lift">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Search className="h-5 w-5 text-brand-700" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands, categories..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted outline-none sm:text-base"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="rounded p-1 text-muted hover:bg-mist hover:text-ink"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-mist px-5 py-3">
          <span className="text-xs font-medium text-muted">Popular:</span>
          {popularSearches.map((term) => (
            <button
              key={term}
              onClick={() => setQuery(term)}
              className="rounded-full border border-line bg-white px-3 py-1 text-xs text-ink transition hover:border-brand-700 hover:text-brand-700"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted">
              No products found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                onClick={() => setIsSearchOpen(false)}
                className="flex items-center gap-3 rounded p-2.5 transition hover:bg-brand-50"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-14 w-14 shrink-0 rounded bg-surface object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                  <p className="text-xs text-muted">{product.brand}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-brand-700">
                  {formatPrice(product.price)}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
