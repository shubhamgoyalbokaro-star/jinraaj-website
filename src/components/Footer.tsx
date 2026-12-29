"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, Clock, MapPin } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { telHref } from "@/data/store";

const HELMETS_BY_PRICE = [
  { label: "Helmets under ₹1,500", max: 1500 },
  { label: "Helmets under ₹2,000", max: 2000 },
  { label: "Helmets under ₹3,000", max: 3000 },
  { label: "Helmets under ₹15,000", max: 15000 },
  { label: "Carbon helmets", max: 50000 },
];

const GEAR_BY_PRICE = [
  { label: "Riding gloves under ₹2,000", href: "/shop?category=gloves&max=2000" },
  { label: "Riding jackets under ₹6,000", href: "/shop?category=riding-gear&max=6000" },
  { label: "Riding jackets under ₹10,000", href: "/shop?category=riding-gear&max=10000" },
  { label: "Riding boots under ₹12,000", href: "/shop?category=boots&max=12000" },
  { label: "GPS & CarPlay under ₹8,000", href: "/shop?category=gps-intercoms&max=8000" },
];

export function Footer() {
  const { categories, settings } = useStore();
  return (
    <footer className="mt-8 bg-brand-700 text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Helmets by Price</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {HELMETS_BY_PRICE.map((item) => (
                <li key={item.label}>
                  <Link href={`/shop?category=helmets&max=${item.max}`} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Riding Gear by Price</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {GEAR_BY_PRICE.map((item) => (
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
              {categories.slice(0, 6).map((cat) => (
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
          <Link href="/" className="inline-flex items-center">
            <div className="overflow-hidden rounded-md bg-black px-3 py-1.5 shadow-card">
              <img
                src="/logo.png"
                alt="JinRaaj Accessories"
                className="h-11 w-auto object-contain"
              />
            </div>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
            Genuine ISI and ECE certified helmets, riding gear and touring accessories for riders —
            and authorised wholesale supply for dealers across India.
          </p>
        </div>

        <ul className="space-y-3 text-sm text-white/80">
          <li className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{settings.address}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{settings.hours}</span>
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
