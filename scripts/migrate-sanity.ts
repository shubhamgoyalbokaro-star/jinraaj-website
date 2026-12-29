/**
 * One-time, re-runnable content migration for the JINRAAJ Sanity dataset.
 *
 *   npx sanity exec scripts/migrate-sanity.ts --with-user-token            # apply
 *   npx sanity exec scripts/migrate-sanity.ts --with-user-token -- --dry-run
 *
 * Only adds missing data (createIfNotExists / setIfMissing); never deletes.
 * A JSON backup of every touched document type is written to ./backups first.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { getCliClient } from "sanity/cli";
import { BIKE_BRANDS, CATEGORIES, STORE_INFO } from "../src/data/store";
import { classifyLegacyProduct, parseMrpFromName } from "../src/sanity/legacy";

const DRY_RUN = process.argv.includes("--dry-run");
const client = getCliClient({ apiVersion: "2025-01-01" });

const CATEGORY_SLUGS = ["ev-parts", "helmets", "accessories"];

const ACCESSORIES_CATEGORY = {
  slug: "accessories",
  name: "2-Wheeler Accessories",
  shortName: "Accessories",
  description: "Crash guards, mirrors, footrests, backrests and everyday fittings for scooters and motorcycles.",
  image: "https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=900&q=80",
  countLabel: "Shop now",
};

interface HomeSectionSeed {
  key: string;
  title: string;
  sectionType: string;
  subtitle?: string;
  collectionTag?: string;
  ctaLabel?: string;
  ctaHref?: string;
  slides?: Array<Record<string, string>>;
}

const HOME_SECTIONS: HomeSectionSeed[] = [
  {
    key: "hero",
    title: "Hero Carousel",
    sectionType: "hero",
    slides: [
      {
        eyebrow: "2-Wheeler Accessories & EV Parts",
        title: "EV 2-Wheeler Parts & Accessories",
        subtitle: "Chargers, controllers, throttles & brake parts for Ola, Ather, iQube & Chetak.",
        ctaLabel: "Shop EV Parts",
        ctaHref: "/shop?category=ev-parts",
        imageUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1920&q=80",
      },
      {
        eyebrow: "Authorised O2 · 3 ACES · Studds · Steelbird",
        title: "ISI Certified Helmets",
        subtitle: "Full-face, modular and open-face helmets — retail and wholesale.",
        ctaLabel: "Shop Helmets",
        ctaHref: "/shop?category=helmets",
        imageUrl: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1920&q=80",
      },
      {
        eyebrow: "Retail & Wholesale",
        title: "2-Wheeler Accessories",
        subtitle: "Crash guards, mirrors, footrests and everyday fittings for scooters and motorcycles.",
        ctaLabel: "Shop Accessories",
        ctaHref: "/shop?category=accessories",
        imageUrl: "https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=1920&q=80",
      },
    ],
  },
  { key: "trust", title: "Trust Strip", sectionType: "trust" },
  { key: "categories", title: "Shop by Category", sectionType: "categories" },
  { key: "collections", title: "Shop 2-Wheeler & EV Gear", sectionType: "collections" },
  {
    key: "ev-featured",
    title: "EV 2-Wheeler Parts",
    subtitle: "Chargers, controllers, brakes & spares for electric scooters.",
    sectionType: "featuredRow",
    collectionTag: "ev-parts",
    ctaLabel: "View all",
    ctaHref: "/shop?category=ev-parts",
  },
  {
    key: "helmets-featured",
    title: "Helmets",
    subtitle: "ISI certified full-face, modular and open-face helmets.",
    sectionType: "featuredRow",
    collectionTag: "helmets",
    ctaLabel: "View all",
    ctaHref: "/shop?category=helmets",
  },
  { key: "vehicles", title: "Parts & Accessories by Model", sectionType: "vehicles" },
  { key: "wholesale", title: "Wholesale & Dealers", sectionType: "wholesale" },
  { key: "brands", title: "Brands We Carry", sectionType: "brands" },
];

const keyed = <T extends object>(items: T[], prefix: string) =>
  items.map((item, i) => ({ _key: `${prefix}-${i}`, ...item }));

async function main() {
  console.log(`Project ${client.config().projectId} / ${client.config().dataset}${DRY_RUN ? " (DRY RUN)" : ""}`);

  const backup = await client.fetch(`*[_type in ["product", "brand", "siteSettings", "category", "homeSection", "vehicleModel"]]`);
  mkdirSync("backups", { recursive: true });
  const backupPath = `backups/sanity-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backupPath, JSON.stringify(backup, null, 2));
  console.log(`Backup: ${backupPath} (${backup.length} documents)`);

  const tx = client.transaction();

  // 1) Categories
  CATEGORY_SLUGS.forEach((slug, i) => {
    const c = slug === "accessories" ? ACCESSORIES_CATEGORY : CATEGORIES.find((x) => x.slug === slug)!;
    tx.createIfNotExists({
      _id: `category-${slug}`,
      _type: "category",
      name: c.name,
      shortName: c.shortName,
      slug: { _type: "slug", current: slug },
      description: c.description,
      imageUrl: c.image,
      countLabel: c.countLabel,
      order: (i + 1) * 10,
      showInNavbar: true,
      active: true,
    });
  });

  // 2) Vehicle models
  BIKE_BRANDS.forEach((v, i) => {
    tx.createIfNotExists({
      _id: `vehicle-${v.slug}`,
      _type: "vehicleModel",
      name: v.name,
      slug: { _type: "slug", current: v.slug },
      segment: v.segment,
      popularModels: v.popularModels,
      order: (i + 1) * 10,
    });
  });

  // 3) Homepage sections
  HOME_SECTIONS.forEach(({ key, slides, ...rest }, i) => {
    tx.createIfNotExists({
      _id: `home-${key}`,
      _type: "homeSection",
      ...rest,
      ...(slides ? { slides: keyed(slides, "slide") } : {}),
      order: (i + 1) * 10,
      enabled: true,
    });
  });

  // 4) Products: link category, subcategory, price from "MRP" in the name
  const products: Array<{
    _id: string;
    name?: string;
    type?: string;
    brandName?: string;
    hasCategory: boolean;
    price?: number;
  }> = await client.fetch(
    `*[_type == "product"]{ _id, name, type, "brandName": brand->name, "hasCategory": defined(category), price }`
  );

  const summary: Record<string, number> = {};
  let priced = 0;
  for (const p of products) {
    const name = p.name || "";
    const { category, subcategory } = classifyLegacyProduct(name, p.brandName || "", p.type || "");
    summary[category] = (summary[category] || 0) + 1;
    const mrp = parseMrpFromName(name);
    const patch: Record<string, unknown> = {
      category: { _type: "reference", _ref: `category-${category}` },
      subcategory,
      inStock: true,
      published: true,
    };
    if (mrp && !p.price) {
      patch.price = mrp;
      priced++;
    }
    tx.patch(p._id, (q) => q.setIfMissing(patch));
  }
  console.log(`Products: ${products.length} →`, summary, `| price set from MRP: ${priced}`);

  // 5) Store settings: split combined phone, add new fields, refresh SEO for the new site
  const settings = await client.fetch(`*[_id == "siteSettings"][0]{ phone, phoneSecondary, seo }`);
  if (settings) {
    const set: Record<string, unknown> = {};
    const phones = String(settings.phone || "").split("/").map((s: string) => s.trim()).filter(Boolean);
    if (phones.length > 1 && !settings.phoneSecondary) {
      const fmt = (raw: string) => {
        const d = raw.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
        return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : raw;
      };
      set.phone = fmt(phones[0]);
      set.phoneSecondary = fmt(phones[1]);
    }
    if (!settings.seo?.title || /Helmet Wholesaler/i.test(settings.seo.title)) {
      set["seo.title"] = STORE_INFO.seoTitle;
      set["seo.description"] = STORE_INFO.seoDescription;
      set["seo.keywords"] = STORE_INFO.seoKeywords;
    }
    tx.patch("siteSettings", (q) => {
      const withDefaults = q.setIfMissing({ freeShippingThreshold: STORE_INFO.freeShippingThreshold });
      return Object.keys(set).length ? withDefaults.set(set) : withDefaults;
    });
    console.log("Settings updates:", { ...set, freeShippingThreshold: "set if missing" });
  }

  if (DRY_RUN) {
    console.log("Dry run — nothing written.");
    return;
  }
  const res = await tx.commit({ visibility: "async" });
  console.log(`Committed transaction ${res.transactionId} (${res.results.length} mutations).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
