"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  BadgeCheck,
  Minus,
  Plus,
  ZoomIn,
  ZoomOut,
  X,
  Maximize2,
} from "lucide-react";
import { Product, getDiscountPercent } from "@/data/catalog";
import { formatINR, getWhatsAppUrl, formatPrice } from "@/data/store";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addToCart, setIsCartOpen, toggleWishlist, wishlist, isWholesaleMode, settings, categories } = useStore();

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "Standard");
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "Standard");
  const [buyMode, setBuyMode] = useState<"retail" | "wholesale">(isWholesaleMode ? "wholesale" : "retail");
  const minQty = buyMode === "wholesale" ? product.moq : 1;
  const [quantity, setQuantity] = useState(minQty);
  const [tab, setTab] = useState<"specs" | "description">("specs");
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const selectedColorObj = product.colors.find((c) => c.name === selectedColor);
  const activeImage = selectedColorObj?.image || product.image;
  const colorImages = product.colors.filter((c) => c.image);

  const isWished = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const categoryName = categories.find((c) => c.slug === product.category)?.shortName ?? product.category;

  const switchMode = (mode: "retail" | "wholesale") => {
    setBuyMode(mode);
    setQuantity(mode === "wholesale" ? product.moq : 1);
  };

  const handleAdd = (openCart: boolean) => {
    addToCart(
      { ...product, image: activeImage },
      {
        size: selectedSize,
        color: selectedColor,
        quantity,
        wholesale: buyMode === "wholesale",
      }
    );
    if (openCart) setIsCartOpen(true);
  };

  const siteOrigin =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : "https://jinraaj-website-we37.vercel.app";
  const productUrl = `${siteOrigin}/product/${product.slug}`;
  const unitPrice = buyMode === "wholesale" ? product.wholesalePrice : product.price;
  const priceLine =
    unitPrice > 0
      ? `💰 *Qty:* ${quantity} × ${formatINR(unitPrice)} = *${formatINR(unitPrice * quantity)}*`
      : `💰 *Qty:* ${quantity} — _Price on request_`;

  const whatsappMessage = [
    `╔══════════════════════╗`,
    `  🛍️ *${settings.brandName}*`,
    `  ✨ *${buyMode === "wholesale" ? "WHOLESALE QUOTE REQUEST" : "PRODUCT ORDER REQUEST"}*`,
    `╚══════════════════════╝`,
    `▪ *${product.name}*`,
    `   🏷️ ${product.brand} · ${selectedSize} · ${selectedColor}`,
    `   ${priceLine}`,
    `   🔗 ${productUrl}`,
    `────────────────────────`,
    `🙏 Please confirm availability & pricing.`,
  ].join("\n");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-brand-700">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?category=${product.category}`} className="hover:text-brand-700">
          {categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.subcategorySlug && (
          <>
            <Link
              href={`/shop?category=${product.category}&sub=${product.subcategorySlug}`}
              className="hover:text-brand-700"
            >
              {product.subcategory}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="line-clamp-1 text-ink">{product.name}</span>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="lg:sticky lg:top-36 lg:h-fit">
          <div
            onMouseEnter={() => setIsHoverZoom(true)}
            onMouseLeave={() => setIsHoverZoom(false)}
            onMouseMove={handleMouseMove}
            onClick={() => {
              setLightboxScale(1);
              setLightboxOpen(true);
            }}
            className="group relative cursor-zoom-in overflow-hidden rounded-card border border-line bg-surface"
          >
            <img
              src={activeImage}
              alt={`${product.name} — ${selectedColor}`}
              className="aspect-square w-full object-cover transition-transform duration-200 ease-out"
              style={
                isHoverZoom
                  ? {
                      transform: "scale(2)",
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label="Save to wishlist"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-700 shadow-card"
            >
              <Heart className={`h-5 w-5 ${isWished ? "fill-sale text-sale" : ""}`} />
            </button>
            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-brand-700 shadow-card">
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="sm:hidden">Tap to zoom</span>
              <span className="hidden sm:inline">Hover or click to zoom</span>
            </span>
          </div>
          {colorImages.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {product.colors.map((c) => {
                const thumb = c.image || product.image;
                const isSelected = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`flex shrink-0 flex-col items-center gap-1 rounded border p-1 transition ${
                      isSelected ? "border-brand-700 ring-1 ring-brand-700" : "border-line hover:border-brand-700/60"
                    }`}
                  >
                    <img src={thumb} alt={c.name} className="h-14 w-14 rounded object-cover" />
                    <span className="max-w-[56px] truncate text-[10px] font-medium text-ink">{c.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{product.brand}</p>
          <h1 className="mt-1 text-xl font-semibold leading-snug text-ink sm:text-2xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-1.5 text-sm">
            <Star className="h-4 w-4 fill-[#FFA500] text-[#FFA500]" />
            <span className="font-medium text-ink">{product.rating}</span>
            <span className="text-muted">({product.reviewCount} reviews)</span>
          </div>

          <div className="mt-5 inline-flex rounded border border-line p-1">
            {(["retail", "wholesale"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => switchMode(mode)}
                className={`rounded px-4 py-1.5 text-xs font-semibold transition ${
                  buyMode === mode ? "bg-brand-700 text-white" : "text-muted hover:text-ink"
                }`}
              >
                {mode === "retail" ? "Retail" : `Wholesale (MOQ ${product.moq})`}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {buyMode === "retail" ? (
              <>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-semibold text-ink">{formatPrice(product.price)}</span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted">
                      MRP <span className="line-through">{formatINR(product.originalPrice)}</span>
                    </span>
                  )}
                  {discount > 0 && <span className="text-sm font-semibold text-sale">({discount}% off)</span>}
                </div>
                <p className="text-xs text-muted">(Inclusive of All Taxes)</p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-semibold text-brand-700">{formatPrice(product.wholesalePrice)}</span>
                  <span className="text-sm text-muted">per piece · min. {product.moq} pcs</span>
                </div>
                <p className="text-xs text-muted">GST invoice included · extra slab discounts on 50+ pcs</p>
              </>
            )}
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Size</span>
              <span className="text-xs text-muted">{selectedSize}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[48px] rounded border px-3.5 py-2 text-sm font-medium transition ${
                    selectedSize === size
                      ? "border-brand-700 bg-brand-700 text-white"
                      : "border-line text-ink hover:border-brand-700"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <span className="text-sm font-semibold text-ink">
              Colour: <span className="font-normal text-muted">{selectedColor}</span>
            </span>
            <div className="mt-2.5 flex items-center gap-3">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColor(c.name)}
                  title={c.name}
                  className={`h-8 w-8 rounded-full border transition ${
                    selectedColor === c.name ? "ring-2 ring-brand-700 ring-offset-2" : "border-line"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <span className="text-sm font-semibold text-ink">Quantity</span>
            <div className="mt-2.5 inline-flex items-center rounded border border-line">
              <button
                onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                className="px-3 py-2 text-muted hover:text-brand-700"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="px-3 py-2 text-muted hover:text-brand-700"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => handleAdd(false)} className="btn-outline py-3">
              Add to cart
            </button>
            <button onClick={() => handleAdd(true)} className="btn-primary py-3">
              Buy now
            </button>
          </div>
          <a
            href={getWhatsAppUrl(whatsappMessage, settings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded border border-[#25D366] py-3 text-sm font-semibold text-[#128C4A] transition hover:bg-[#25D366] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            {buyMode === "wholesale" ? "Get wholesale quote on WhatsApp" : "Order on WhatsApp"}
          </a>

          <div className="mt-6 grid grid-cols-3 gap-2 rounded-card bg-mist p-4 text-center text-xs text-ink">
            <div className="flex flex-col items-center gap-1.5">
              <Truck className="h-5 w-5 text-brand-700" />
              Free delivery above ₹2,999
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RotateCcw className="h-5 w-5 text-brand-700" />
              Easy size exchange
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <BadgeCheck className="h-5 w-5 text-brand-700" />
              100% genuine
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1 rounded bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {cert}
              </span>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex border-b border-line">
              {(["specs", "description"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                    tab === t ? "border-brand-700 text-brand-700" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t === "specs" ? "Specifications" : "Description"}
                </button>
              ))}
            </div>
            {tab === "specs" ? (
              <dl className="divide-y divide-line text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="grid grid-cols-3 gap-4 py-3">
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="col-span-2 text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="py-4 text-sm leading-relaxed text-ink">{product.description}</p>
            )}
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title">You May Also Like</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="mb-3 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))))}
              className="rounded-full p-1.5 text-brand-700 hover:bg-brand-50"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[48px] text-center text-xs font-semibold text-ink">
              {Math.round(lightboxScale * 100)}%
            </span>
            <button
              onClick={() => setLightboxScale((s) => Math.min(3, Number((s + 0.5).toFixed(1))))}
              className="rounded-full p-1.5 text-brand-700 hover:bg-brand-50"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setLightboxScale(1)}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
            >
              Reset
            </button>
            <button
              onClick={() => setLightboxOpen(false)}
              className="ml-1 rounded-full bg-brand-700 p-1.5 text-white hover:bg-brand-800"
              aria-label="Close zoom"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div
            className="max-h-[82vh] max-w-[92vw] overflow-auto rounded-card bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeImage}
              alt={`${product.name} — ${selectedColor}`}
              onClick={() => setLightboxScale((s) => (s >= 2.5 ? 1 : Number((s + 0.75).toFixed(2))))}
              className="max-h-[80vh] w-auto cursor-zoom-in object-contain transition-transform duration-200"
              style={{ transform: `scale(${lightboxScale})`, transformOrigin: "center center" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
