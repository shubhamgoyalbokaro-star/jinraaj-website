import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, BadgeCheck, Headphones, Building2, MessageCircle } from "lucide-react";
import { formatINR, getWhatsAppUrl } from "@/data/store";
import { getStorefrontData } from "@/sanity/fetchers";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/data/catalog";
import { CuratedCollections, HeroCarousel, ShopByBikeSection } from "@/components/HomeSections";

const trustPoints = (freeShippingThreshold: number) => [
  { icon: ShieldCheck, title: "100% Genuine", text: "ISI, BIS & OEM grade parts" },
  { icon: Truck, title: "Pan-India Delivery", text: `Free above ${formatINR(freeShippingThreshold)}` },
  { icon: BadgeCheck, title: "2-Wheeler & EV", text: "Petrol & Electric spares" },
  { icon: Headphones, title: "Rider & Dealer Support", text: "Call or WhatsApp us" },
];

type FeaturedRowProps = {
  id: string;
  title: string;
  subtitle?: string;
  ctaHref: string;
  ctaLabel?: string;
  items: Product[];
};

function FeaturedRow({ title, subtitle, ctaHref, ctaLabel, items }: FeaturedRowProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        <Link href={ctaHref} className="shrink-0 text-sm font-medium text-brand-700 hover:underline">
          {ctaLabel || "View all"}
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { categories, products, sections, settings, brands } = await getStorefrontData();

  const rowItemsFor = (tag: string) =>
    products.filter((p) => p.collections.includes(tag) || p.category === tag);

  const coveredCategories = new Set(
    sections
      .filter((s) => s.sectionType === "featuredRow" && s.collectionTag)
      .map((s) => s.collectionTag as string)
  );
  const autoRows: FeaturedRowProps[] = categories
    .filter((c) => !coveredCategories.has(c.slug))
    .map((c) => ({
      id: `auto-${c.slug}`,
      title: c.name,
      subtitle: c.description,
      ctaHref: `/shop?category=${c.slug}`,
      items: products.filter((p) => p.category === c.slug),
    }))
    .filter((row) => row.items.length > 0);

  const lastRowIndex = sections.map((s) => s.sectionType).lastIndexOf("featuredRow");
  const categoriesIndex = sections.findIndex((s) => s.sectionType === "categories");
  const autoRowsAfter =
    lastRowIndex >= 0 ? lastRowIndex : categoriesIndex >= 0 ? categoriesIndex : sections.length - 1;

  return (
    <div className="flex min-w-0 flex-col">
      {sections.map((section, index) => (
        <React.Fragment key={section.id}>
          {renderSection(section)}
          {index === autoRowsAfter && autoRows.map((row) => <FeaturedRow key={row.id} {...row} />)}
        </React.Fragment>
      ))}
    </div>
  );

  function renderSection(section: (typeof sections)[number]) {
        switch (section.sectionType) {
          case "hero":
            return <HeroCarousel key={section.id} slides={section.slides} />;

          case "trust":
            return (
              <section key={section.id} className="border-b border-line">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 md:grid-cols-4">
                  {trustPoints(settings.freeShippingThreshold).map(({ icon: Icon, title, text }) => (
                    <div key={title} className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink">{title}</p>
                        <p className="text-xs text-muted">{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case "categories":
            return (
              <section key={section.id} className="mx-auto w-full max-w-7xl px-4 py-12">
                <h2 className="section-title">{section.title || "Shop by Category"}</h2>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/shop?category=${cat.slug}`}
                      className="group overflow-hidden rounded-card border border-line bg-white transition hover:shadow-lift"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-surface">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3.5 text-center">
                        <h3 className="text-sm font-semibold text-ink sm:text-base">{cat.shortName}</h3>
                        <span className="mt-1 inline-block text-xs font-medium text-brand-700 group-hover:underline">
                          View collection
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );

          case "collections":
            return <CuratedCollections key={section.id} title={section.title} />;

          case "vehicles":
            return <ShopByBikeSection key={section.id} title={section.title} />;

          case "featuredRow": {
            const tag = section.collectionTag || "trending";
            const rowItems = rowItemsFor(tag);
            if (rowItems.length === 0) return null;
            return (
              <FeaturedRow
                id={section.id}
                title={section.title}
                subtitle={section.subtitle}
                ctaHref={section.ctaHref || "/shop"}
                ctaLabel={section.ctaLabel}
                items={rowItems}
              />
            );
          }

          case "wholesale":
            return (
              <section key={section.id} className="mx-auto w-full max-w-7xl px-4 pb-12">
                <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-card bg-brand-700 p-8 text-white sm:p-10 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/75">
                      <Building2 className="h-4 w-4" />
                      Wholesale &amp; Dealers
                    </span>
                    <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                      Run a 2-wheeler accessories or EV parts shop?
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm text-white/80">
                      Get dealer pricing, low MOQs and mixed cartons across EV spare parts, helmets
                      and 2-wheeler accessories — GST invoice and pan-India dispatch included.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/wholesale"
                      className="inline-flex items-center justify-center rounded bg-white px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      Get wholesale prices
                    </Link>
                    <a
                      href={getWhatsAppUrl(
                        "Hi JinRaaj! Please share your latest dealer price list and MOQ details.",
                        settings.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded border border-white/40 px-5 py-3 text-sm font-semibold hover:bg-white/10"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp {settings.phonePrimary}
                    </a>
                  </div>
                </div>
              </section>
            );

          case "brands":
            return (
              <section key={section.id} className="border-t border-line bg-mist py-10">
                <div className="mx-auto max-w-7xl px-4">
                  <h2 className="section-title text-center">{section.title || "Brands We Carry"}</h2>
                  <div className="mt-6 overflow-hidden">
                    <div className="flex w-max animate-marquee gap-3">
                      {[...brands, ...brands].map((brand, idx) => (
                        <Link
                          key={`${brand.name}-${idx}`}
                          href={`/shop?brand=${encodeURIComponent(brand.name)}`}
                          className="flex h-16 w-40 shrink-0 items-center justify-center rounded-card border border-line bg-white text-sm font-semibold tracking-wide text-brand-700 transition hover:border-brand-700"
                        >
                          {brand.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );

          default:
            return null;
        }
  }
}
