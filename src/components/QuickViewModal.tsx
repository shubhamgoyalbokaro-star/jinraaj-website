"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, ShieldCheck, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getDiscountPercent } from "@/data/catalog";
import { formatINR, formatPrice } from "@/data/store";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, setIsCartOpen, isWholesaleMode } =
    useStore();

  const [size, setSize] = useState("");
  const [color, setColor] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSize(quickViewProduct.sizes[0] || "Standard");
      setColor(quickViewProduct.colors[0]?.name || "Standard");
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const discount = getDiscountPercent(quickViewProduct.price, quickViewProduct.originalPrice);
  const activeColorObj = quickViewProduct.colors.find((c) => c.name === color);
  const activeImage = activeColorObj?.image || quickViewProduct.image;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="absolute inset-0" onClick={() => setQuickViewProduct(null)} />
      <div className="relative z-10 grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-card bg-white shadow-lift md:grid-cols-2">
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-3 top-3 z-20 rounded-full bg-white p-1.5 text-ink shadow-card hover:text-brand-700"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-square bg-surface md:aspect-auto">
          <img
            src={activeImage}
            alt={`${quickViewProduct.name} — ${color}`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wide text-muted">
              {quickViewProduct.brand}
            </span>
            <span className="inline-flex items-center gap-1 text-ink">
              <Star className="h-3.5 w-3.5 fill-[#FFA500] text-[#FFA500]" />
              {quickViewProduct.rating} ({quickViewProduct.reviewCount})
            </span>
          </div>

          <h3 className="mt-1.5 text-lg font-semibold leading-snug text-ink">
            {quickViewProduct.name}
          </h3>

          <div className="mt-3">
            {isWholesaleMode ? (
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-semibold text-brand-700">
                  {formatPrice(quickViewProduct.wholesalePrice)}
                </span>
                <span className="text-xs text-muted">
                  / pc · MOQ {quickViewProduct.moq} pcs
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xl font-semibold text-ink">
                    {formatPrice(quickViewProduct.price)}
                  </span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-sm text-muted">
                      MRP{" "}
                      <span className="line-through">
                        {formatINR(quickViewProduct.originalPrice)}
                      </span>
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="text-sm font-semibold text-sale">({discount}% off)</span>
                  )}
                </div>
                <p className="text-xs text-muted">(Inclusive of All Taxes)</p>
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {quickViewProduct.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1 rounded bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700"
              >
                <ShieldCheck className="h-3 w-3" />
                {cert}
              </span>
            ))}
          </div>

          <div className="mt-5">
            <span className="text-xs font-semibold text-ink">Size</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {quickViewProduct.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`min-w-[44px] rounded border px-3 py-1.5 text-xs font-medium transition ${
                    size === s
                      ? "border-brand-700 bg-brand-700 text-white"
                      : "border-line text-ink hover:border-brand-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <span className="text-xs font-semibold text-ink">
              Colour: <span className="font-normal text-muted">{color}</span>
            </span>
            <div className="mt-2 flex items-center gap-2">
              {quickViewProduct.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setColor(c.name)}
                  title={c.name}
                  className={`h-7 w-7 rounded-full border transition ${
                    color === c.name ? "ring-2 ring-brand-700 ring-offset-2" : "border-line"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                addToCart(quickViewProduct, { size, color });
                setQuickViewProduct(null);
                setIsCartOpen(true);
              }}
              className="btn-primary"
            >
              {isWholesaleMode ? `Add ${quickViewProduct.moq} pcs` : "Add to cart"}
            </button>
            <Link
              href={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="btn-outline"
            >
              View details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
