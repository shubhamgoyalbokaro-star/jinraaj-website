"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, Clock, MapPin, Navigation } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { telHref } from "@/data/store";

const QUICK_LINKS = [
  { label: "All products", href: "/shop" },
  { label: "On sale", href: "/shop?sale=true" },
  { label: "Dealer / bulk orders", href: "/wholesale" },
  { label: "My wishlist", href: "/shop?wishlist=true" },
];

export function Footer() {
  const { categories, brands, settings } = useStore();
  return (
    <footer className="mt-8 bg-brand-700 text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Top Brands</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {brands.slice(0, 8).map((b) => (
                <li key={b.name}>
                  <Link href={`/shop?brand=${encodeURIComponent(b.name)}`} className="hover:text-white">
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Shop Categories</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/shop?category=${cat.slug}`} className="hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="shrink-0 overflow-hidden rounded-md bg-black px-3 py-1.5 shadow-card">
              <img
                src="/logo.png"
                alt="JinRaaj Accessories"
                className="h-11 w-auto object-contain"
              />
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold uppercase tracking-wide">{settings.legalName}</p>
              <p className="text-xs text-white/70">{settings.brandName}</p>
            </div>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
            {settings.tagline}
          </p>
          {settings.gst && <p className="mt-2 text-xs text-white/60">GSTIN: {settings.gst}</p>}
        </div>

        <ul className="space-y-3 text-sm text-white/80">
          <li className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="block font-semibold text-white">{settings.legalName}</span>
              {settings.address.toLowerCase().startsWith(settings.legalName.toLowerCase())
                ? settings.address.slice(settings.legalName.length).replace(/^,?\s*/, "")
                : settings.address}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{settings.hours}</span>
          </li>
          <li>
            <div className="overflow-hidden rounded-card border border-white/15">
              <iframe
                src={settings.mapEmbedUrl}
                title={`${settings.legalName} location map`}
                className="h-40 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={settings.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded border border-white/40 px-3 py-1.5 text-xs font-semibold hover:bg-white hover:text-brand-700"
            >
              <Navigation className="h-3.5 w-3.5" />
              Get directions
            </a>
          </li>
        </ul>

        <ul className="space-y-3 text-sm text-white/80">
          <li className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Phone:{" "}
              <a href={telHref(settings.phonePrimary)} className="hover:text-white">
                {settings.phonePrimary}
              </a>
              {settings.phoneSecondary && (
                <>
                  {" / "}
                  <a href={telHref(settings.phoneSecondary)} className="hover:text-white">
                    {settings.phoneSecondary}
                  </a>
                </>
              )}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-all">
              Mail:{" "}
              <a href={`mailto:${settings.email}`} className="hover:text-white">
                {settings.email}
              </a>
            </span>
          </li>
          <li className="flex flex-wrap gap-2">
            <Link
              href="/wholesale"
              className="inline-flex rounded border border-white/40 px-4 py-2 text-xs font-semibold uppercase tracking-wide hover:bg-white hover:text-brand-700"
            >
              Become a dealer
            </Link>
            <Link
              href="/studio"
              className="inline-flex rounded border border-white/25 px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white"
            >
              Admin Studio
            </Link>
          </li>
        </ul>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {settings.legalName}. All rights reserved.
      </div>
    </footer>
  );
}
