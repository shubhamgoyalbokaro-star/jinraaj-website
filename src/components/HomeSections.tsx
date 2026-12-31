"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { HeroSlide } from "@/sanity/fetchers";

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    eyebrow: "2-Wheeler Accessories & EV Parts",
    title: "EV 2-Wheeler Parts & Accessories",
    subtitle: "Chargers, BLDC controllers, throttles & brake pads for Ola, Ather, iQube & Chetak.",
    cta: { label: "Shop EV Parts", href: "/shop?category=ev-parts" },
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1920&q=80",
  },
  {
    eyebrow: "Authorised O2 · 3 ACES · ASHO · Kaiser",
    title: "ISI Certified Helmets & Gear",
    subtitle: "Full-face, modular and open-face helmets, riding jackets and armoured gloves.",
    cta: { label: "Shop Helmets", href: "/shop?category=helmets" },
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1920&q=80",
  },
  {
    eyebrow: "Retail & Wholesale",
    title: "2-Wheeler Accessories",
    subtitle: "Crash guards, mirrors, footrests and everyday fittings for scooters and motorcycles.",
    cta: { label: "Shop Accessories", href: "/shop?category=accessories" },
    image:
      "https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=1920&q=80",
  },
];

export function HeroCarousel({ slides }: { slides?: HeroSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % activeSlides.length), 6000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const go = (delta: number) =>
    setIndex((i) => (i + delta + activeSlides.length) % activeSlides.length);

  return (
    <section className="relative h-[360px] overflow-hidden bg-brand-900 sm:h-[460px]">
      {activeSlides.map((slide, i) => (
        <div
          key={`${slide.title}-${i}`}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <img src={slide.image} alt={slide.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/90 via-brand-800/60 to-transparent" />
          <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6 sm:px-10">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
              {slide.eyebrow}
            </span>
            <h1 className="mt-3 max-w-xl text-3xl font-bold uppercase leading-tight text-white sm:text-5xl">
              {slide.title}
            </h1>
            <p className="mt-3 max-w-md text-sm text-white/85 sm:text-base">{slide.subtitle}</p>
            <Link
              href={slide.cta.href}
              className="mt-6 inline-flex w-fit rounded bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              {slide.cta.label}
            </Link>
          </div>
        </div>
      ))}

      <button
        onClick={() => go(-1)}
        className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-card hover:bg-white sm:flex"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => go(1)}
        className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-card hover:bg-white sm:flex"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {activeSlides.map((slide, i) => (
          <button
            key={`${slide.title}-dot-${i}`}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/50"}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

export function CuratedCollections({ title = "Shop 2-Wheeler & EV Gear" }: { title?: string }) {
  const { categories, products } = useStore();
  const hasTrending = products.some((p) => p.collections.includes("trending"));
  const tabs = [
    ...(hasTrending ? [{ id: "trending", label: "Rider Favourites" }] : []),
    ...categories.map((c) => ({ id: `cat:${c.slug}`, label: c.shortName })),
  ];
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "");

  const items =
    activeTab === "trending"
      ? products.filter((p) => p.collections.includes("trending"))
      : products.filter((p) => p.category === activeTab.replace("cat:", ""));

  if (tabs.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        <Link href="/shop" className="text-sm font-medium text-brand-700 hover:underline">
          View all
        </Link>
      </div>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto border-b border-line">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              activeTab === tab.id
                ? "border-brand-700 text-brand-700"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function ShopByBikeSection({ title = "Parts & Accessories by Model" }: { title?: string }) {
  const { vehicles, products } = useStore();
  const [selectedSlug, setSelectedSlug] = useState(vehicles[0]?.slug || "ola-electric");

  const selectedBike = vehicles.find((v) => v.slug === selectedSlug) || vehicles[0];

  const compatibleProducts = products
    .filter(
      (p) =>
        selectedBike &&
        (p.compatibleBikes.includes(selectedBike.slug) ||
          p.compatibleBikes.includes("universal"))
    )
    .slice(0, 4);

  if (!selectedBike) return null;

  return (
    <section className="bg-mist py-12">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="section-title">{title}</h2>
        <p className="mt-1 text-sm text-muted">
          Pick your EV scooter or 2-wheeler to see parts &amp; accessories that fit it.
        </p>

        <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-1">
          {vehicles.map((bike) => {
            const active = selectedBike.slug === bike.slug;
            return (
              <button
                key={bike.slug}
                onClick={() => setSelectedSlug(bike.slug)}
                className={`flex w-28 shrink-0 flex-col items-center gap-2 rounded-card border bg-white px-2 py-4 text-center transition ${
                  active ? "border-brand-700 shadow-lift" : "border-line hover:border-brand-200"
                }`}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold ${
                    active ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  {bike.name
                    .split(/[\s-]+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <span className={`text-xs font-medium ${active ? "text-brand-700" : "text-ink"}`}>
                  {bike.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink">
            <span className="font-semibold text-brand-700">{selectedBike.name}</span>
            {selectedBike.popularModels && (
              <span className="text-muted"> · {selectedBike.popularModels}</span>
            )}
          </p>
          <Link
            href={`/shop?bike=${selectedBike.slug}`}
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            View all {selectedBike.name} parts
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {compatibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
