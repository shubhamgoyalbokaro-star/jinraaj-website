"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Heart, Menu, X, Phone, Building2, ChevronDown, User, MapPin } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Navbar() {
  const {
    categories,
    navbarCategories,
    settings,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    isWholesaleMode,
    setIsWholesaleMode,
    showToast,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMode = () => {
    const next = !isWholesaleMode;
    setIsWholesaleMode(next);
    showToast(next ? "Wholesale pricing on — showing dealer rates & MOQ" : "Retail pricing on");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_#E5E7EB]">
      <div className="bg-brand-700 text-xs text-white sm:text-[13px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2">
          <a
            href={settings.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-w-0 items-center gap-1.5"
            title={settings.address}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{settings.shortAddress}</span>
            <span className="hidden shrink-0 font-semibold underline-offset-2 group-hover:underline md:inline">
              · Get directions
            </span>
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`tel:${settings.phonePrimary.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 font-semibold underline-offset-2 hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              {settings.phonePrimary}
            </a>
            <span className="hidden opacity-50 lg:inline">|</span>
            <span className="hidden lg:inline">
              Free shipping above ₹{settings.freeShippingThreshold.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded p-2 text-brand-700 hover:bg-brand-50 lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link
          href="/"
          className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 md:flex-none md:shrink-0"
          aria-label={`${settings.legalName} home`}
        >
          <div className="shrink-0 overflow-hidden rounded-md bg-black px-1.5 py-1 shadow-card sm:px-2.5">
            <img
              src="/logo.png"
              alt="JinRaaj Accessories"
              className="h-7 w-auto object-contain sm:h-10"
            />
          </div>
          <div className="min-w-0 border-l border-line pl-2 leading-tight sm:pl-3">
            <p className="text-[10.5px] font-bold uppercase leading-[1.15] text-brand-700 sm:text-[15px] sm:tracking-wide">
              {settings.legalName}
            </p>
            <p className="hidden text-[11px] text-muted sm:block">
              2-Wheeler Accessories &amp; EV Parts · Retail &amp; Wholesale
            </p>
          </div>
        </Link>

        <button
          onClick={() => setIsSearchOpen(true)}
          className="mx-auto hidden h-11 w-full max-w-md items-center gap-2.5 rounded border border-line bg-mist px-4 text-left text-sm text-muted transition hover:border-brand-200 md:flex"
        >
          <Search className="h-4 w-4 text-brand-700" />
          Search products, brands, categories...
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2 md:ml-0">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded text-brand-700 hover:bg-brand-50 md:hidden"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          <Link
            href="/wholesale"
            className="hidden h-10 w-10 items-center justify-center rounded text-brand-700 hover:bg-brand-50 sm:flex"
            aria-label="Dealer account"
          >
            <User className="h-5 w-5" />
          </Link>
          <Link
            href="/shop?wishlist=true"
            className="relative flex h-10 w-10 items-center justify-center rounded text-brand-700 hover:bg-brand-50"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sale px-1 text-[10px] font-semibold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded text-brand-700 hover:bg-brand-50"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sale px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <nav className="hidden border-t border-line lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
          <div className="flex items-center">
            {navbarCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-ink transition hover:border-brand-700 hover:text-brand-700"
              >
                {cat.shortName}
              </Link>
            ))}
            <div className="group relative">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 border-b-2 border-transparent px-4 py-3 text-sm font-medium text-ink transition hover:border-brand-700 hover:text-brand-700"
              >
                All Categories
                <ChevronDown className="h-4 w-4" />
              </Link>
              <div className="invisible absolute left-0 top-full z-50 max-h-[70vh] w-72 overflow-y-auto rounded-card border border-line bg-white p-2 opacity-0 shadow-lift transition group-hover:visible group-hover:opacity-100">
                {categories.map((cat) => (
                  <div key={cat.slug} className="py-0.5">
                    <Link
                      href={`/shop?category=${cat.slug}`}
                      className="block rounded px-3 py-2 text-sm font-semibold text-ink hover:bg-brand-50 hover:text-brand-700"
                    >
                      {cat.name}
                    </Link>
                    {cat.subcategories?.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/shop?category=${cat.slug}&sub=${sub.slug}`}
                        className="block rounded py-1.5 pl-6 pr-3 text-[13px] text-muted hover:bg-brand-50 hover:text-brand-700"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/wholesale" className="text-sm font-semibold text-brand-700 hover:underline">
              Dealer / Bulk Orders
            </Link>
            <button
              onClick={toggleMode}
              className="flex items-center gap-2 text-xs font-medium text-muted"
              aria-label="Toggle wholesale pricing"
            >
              Wholesale prices
              <span
                className={`relative h-5 w-9 rounded-full transition ${
                  isWholesaleMode ? "bg-brand-700" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    isWholesaleMode ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-line bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="divide-y divide-line">
            {categories.map((cat) => (
              <div key={cat.slug} className="py-1">
                <Link
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-medium text-ink"
                >
                  {cat.name}
                </Link>
                {(cat.subcategories?.length ?? 0) > 0 && (
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
                    {cat.subcategories!.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/shop?category=${cat.slug}&sub=${sub.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="shrink-0 rounded-full border border-line px-3 py-1 text-xs text-ink"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded bg-mist px-3 py-2.5">
            <span className="text-sm text-ink">Wholesale prices</span>
            <button
              onClick={toggleMode}
              className={`relative h-5 w-9 rounded-full transition ${
                isWholesaleMode ? "bg-brand-700" : "bg-gray-300"
              }`}
              aria-label="Toggle wholesale pricing"
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                  isWholesaleMode ? "left-[18px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
          <Link
            href="/wholesale"
            onClick={() => setMobileOpen(false)}
            className="btn-primary mt-3 w-full"
          >
            <Building2 className="h-4 w-4" />
            Dealer / Bulk Orders
          </Link>
          <a
            href={settings.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-start gap-2 rounded bg-mist px-3 py-2.5 text-sm text-ink"
          >
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            <span>
              <span className="block font-semibold">{settings.legalName}</span>
              <span className="text-xs text-muted">{settings.address}</span>
              <span className="mt-1 block text-xs font-semibold text-brand-700">Get directions →</span>
            </span>
          </a>
        </div>
      )}
    </header>
  );
}
