"use client";

import React from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { Product, getDiscountPercent } from "@/data/catalog";
import { formatINR, formatPrice } from "@/data/store";
import { useStore } from "@/context/StoreContext";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist, setQuickViewProduct, isWholesaleMode } = useStore();

  const isWished = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const needsVariant = product.sizes.length > 1 || product.colors.length > 1;
  const isFavourite = product.collections.includes("trending");

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-white transition hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-surface">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {isFavourite && (
            <span className="rounded bg-brand-700 px-2 py-0.5 text-[10px] font-medium text-white">
              Rider Favourite
            </span>
          )}
          {product.badge && (
            <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-brand-700 shadow-card">
              {product.badge}
            </span>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-700 shadow-card transition hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${isWished ? "fill-sale text-sale" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <div className="flex items-center justify-between gap-1 text-[11px]">
          <span className="truncate font-semibold uppercase tracking-wide text-muted">{product.brand}</span>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-ink">
            <Star className="h-3 w-3 fill-[#FFA500] text-[#FFA500]" />
            {product.rating}
            <span className="text-muted">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-2 min-h-[40px] text-sm font-medium leading-5 text-ink hover:text-brand-700"
        >
          {product.name}
        </Link>

        <div className="mt-2.5">
          {isWholesaleMode ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-base font-semibold text-brand-700">
                  {formatPrice(product.wholesalePrice)}
                </span>
                <span className="text-xs text-muted">/ pc</span>
              </div>
              <p className="text-[11px] text-muted">Dealer price · MOQ {product.moq} pcs</p>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-base font-semibold text-ink">{formatPrice(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-xs text-muted">
                    MRP <span className="line-through">{formatINR(product.originalPrice)}</span>
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-xs font-semibold text-sale">({discount}% off)</span>
                )}
              </div>
              <p className="text-[11px] text-muted">(Inclusive of All Taxes)</p>
            </>
          )}
        </div>

        <div className="mt-auto grid grid-cols-1 gap-1.5 pt-3 sm:grid-cols-2 sm:gap-2 sm:pt-3.5">
          <button
            onClick={() =>
              needsVariant && !isWholesaleMode
                ? setQuickViewProduct(product)
                : addToCart(product, { wholesale: isWholesaleMode })
            }
            className="rounded border border-brand-700 px-2 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-700 hover:text-white"
          >
            {isWholesaleMode ? "Add bulk" : needsVariant ? "Select Size" : "Add to cart"}
          </button>
          <Link
            href={`/product/${product.slug}`}
            className="rounded bg-brand-700 px-2 py-2 text-center text-xs font-semibold text-white transition hover:bg-brand-800"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}
