import { sanityClient, urlFor } from "./client";
import { CATEGORIES, BIKE_BRANDS, STORE_INFO, type CategoryInfo, type BikeBrand } from "@/data/store";
import { PRODUCTS, type Product } from "@/data/catalog";

export interface HeroSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: { label: string; href: string };
  image: string;
}

export interface HomeSectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  sectionType:
    | "hero"
    | "trust"
    | "categories"
    | "collections"
    | "vehicles"
    | "featuredRow"
    | "wholesale"
    | "brands";
  collectionTag?: string;
  ctaLabel?: string;
  ctaHref?: string;
  slides?: HeroSlide[];
}

export interface StorefrontData {
  categories: CategoryInfo[];
  navbarCategories: CategoryInfo[];
  products: Product[];
  vehicles: BikeBrand[];
  sections: HomeSectionConfig[];
  settings: typeof STORE_INFO;
}

export const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  { id: "hero", title: "Hero Carousel", sectionType: "hero" },
  { id: "trust", title: "Trust Strip", sectionType: "trust" },
  { id: "categories", title: "Shop by Category", sectionType: "categories" },
  { id: "collections", title: "Shop 2-Wheeler & EV Gear", sectionType: "collections" },
  { id: "vehicles", title: "Parts & Accessories by Model", sectionType: "vehicles" },
  {
    id: "ev-featured",
    title: "EV 2-Wheeler Parts",
    subtitle: "Chargers, controllers, brake pads & accessories for Ola, Ather, iQube & Chetak.",
    sectionType: "featuredRow",
    collectionTag: "ev-parts",
    ctaLabel: "View all",
    ctaHref: "/shop?category=ev-parts",
  },
  { id: "wholesale", title: "Wholesale & Dealers", sectionType: "wholesale" },
  { id: "brands", title: "Brands We Carry", sectionType: "brands" },
];

/* ------------------------------------------------------------------ */
/*  Legacy mapping for products created on the previous JinRaaj site  */
/*  Old format: brand = reference, type = full-face|modular|open-face,*/
/*  MRP written inside the name ("STUDDS RAIDER SUPER MRP 1375/-"),   */
/*  featured / published flags, finish[], skuPrefix.                  */
/*  New-format fields (price, category, ...) always win when present. */
/* ------------------------------------------------------------------ */

const HELMET_BRANDS = new Set([
  "STUDDS",
  "STEELBIRD",
  "O2",
  "3 ACES",
  "ASHO",
  "KAISER",
  "AMPLE",
  "4U SUPREME",
  "GENERAL",
]);

const EV_SLUGS = ["ola-electric", "ather", "tvs-iqube", "bajaj-chetak", "hero-vida", "universal"];

function parseMrpFromName(name: string): number | undefined {
  const m = name.match(/MRP\s*₹?\s*([\d,]+)/i);
  if (!m) return undefined;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function cleanDisplayName(name: string): string {
  return name
    .replace(/\s*MRP\s*₹?\s*[\d,]+\s*\/?-?\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function evSubcategory(upper: string): string {
  if (/THROTTLE/.test(upper)) return "Throttles";
  if (/FLASHER/.test(upper)) return "Flashers & Indicators";
  if (/SWITCH|THIMBLE/.test(upper)) return "Switches";
  if (/BREAK|BRAKE|DISC|CALIPER/.test(upper)) return "Brakes";
  if (/SUSPENSION|SHOCKER/.test(upper)) return "Suspension";
  if (/BATTERY|MCB|LITHIUM|CHARGER|CONTROLLER|CONVERTER|SOCKET/.test(upper))
    return "Electricals & Cables";
  if (/CABLE|WIRE/.test(upper)) return "Cables & Wiring";
  if (/GUARD|FOOTREST|BACKREST|FENDER|MIRROR|CONE/.test(upper)) return "Body & Fittings";
  if (/HORN/.test(upper)) return "Horns";
  return "EV Spare Parts";
}

function classifyLegacyProduct(
  rawName: string,
  brandName: string,
  legacyType: string
): { category: string; subcategory: string } {
  const upper = rawName.toUpperCase();

  // 1) EV 2-wheeler spares — name carries the "EV" tag on the old site
  if (/\bEV\b/.test(upper)) {
    return { category: "ev-parts", subcategory: evSubcategory(upper) };
  }

  // 2) Helmets — known helmet brands, or a helmet "type" from non-EV brands
  const helmetTypes = ["full-face", "modular", "open-face", "half-face", "flip-up"];
  if (
    HELMET_BRANDS.has(brandName.toUpperCase()) ||
    (helmetTypes.includes(legacyType.toLowerCase()) && brandName.toUpperCase() !== "JINRAAJ")
  ) {
    const sub =
      legacyType === "open-face"
        ? "Open-Face Helmets"
        : legacyType === "modular" || legacyType === "flip-up"
          ? "Modular Helmets"
          : "Full-Face Helmets";
    return { category: "helmets", subcategory: sub };
  }

  // 3) Everything else = general 2-wheeler accessories (crash guards etc.)
  return { category: "accessories", subcategory: "2-Wheeler Accessories" };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSanityProduct(p: any): Product {
  const rawName: string = typeof p.name === "string" ? p.name : "Product";
  const brandFromRef: string = typeof p.brandRefName === "string" ? p.brandRefName : "";
  const brand: string =
    typeof p.brand === "string" && p.brand.trim() ? p.brand : brandFromRef || "JINRAAJ";

  const mrp = parseMrpFromName(rawName);
  const price = Number(p.price) > 0 ? Number(p.price) : mrp || 0;
  const originalPrice = p.originalPrice
    ? Number(p.originalPrice)
    : price > 0 && Number(p.price) > 0 && mrp && mrp > price
      ? mrp
      : undefined;
  const wholesalePrice =
    Number(p.wholesalePrice) > 0
      ? Number(p.wholesalePrice)
      : price > 0
        ? Math.round(price * 0.75)
        : 0;

  const classified = classifyLegacyProduct(rawName, brand, typeof p.type === "string" ? p.type : "");
  const category: string =
    typeof p.category === "string" && p.category && !p.category.startsWith("{")
      ? p.category
      : classified.category;
  const subcategory: string =
    typeof p.subcategory === "string" && p.subcategory ? p.subcategory : classified.subcategory;

  const isHelmet = category === "helmets";
  const isEV = category === "ev-parts";
  const featured = p.featured === true;

  const certifications: string[] = Array.isArray(p.certifications)
    ? p.certifications
    : isHelmet
      ? ["ISI IS:4151", ...(rawName.toUpperCase().includes("DOT") ? ["DOT Certified"] : [])]
      : [];

  const sizes: string[] =
    Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : isHelmet ? ["M", "L", "XL"] : ["Universal Fit"];

  const colors =
    Array.isArray(p.colors) && p.colors.length > 0
      ? p.colors
      : Array.isArray(p.finish) && p.finish.length > 0
        ? p.finish.map((f: string) => ({
            name: String(f).charAt(0).toUpperCase() + String(f).slice(1),
            hex: String(f).toLowerCase().includes("gloss") ? "#3F3F46" : "#18181B",
          }))
        : [{ name: "Standard", hex: "#18181B" }];

  const collections: string[] =
    Array.isArray(p.collections) && p.collections.length > 0
      ? p.collections
      : [
          ...(featured ? ["trending"] : []),
          ...(isEV ? ["ev-parts"] : []),
          ...(isHelmet ? ["jinraaj-signature"] : []),
        ];

  const specs: Product["specs"] = Array.isArray(p.specs) && p.specs.length > 0 ? p.specs : [
    ...(subcategory ? [{ label: "Type", value: subcategory }] : []),
    { label: "Brand", value: brand },
    ...(p.skuPrefix ? [{ label: "SKU", value: String(p.skuPrefix) }] : []),
    {
      label: "Compatibility",
      value: isEV ? "Electric 2-wheelers (universal fit)" : "Universal — fits all 2-wheelers",
    },
  ];

  const displayName = cleanDisplayName(rawName);
  const legacyDescription =
    typeof p.description === "string" && p.description.trim() && p.description !== rawName
      ? p.description
      : typeof p.tagline === "string" && p.tagline.trim() && p.tagline !== rawName
        ? p.tagline
        : "";
  const description =
    (typeof p.description === "string" && p.description && p.description !== rawName
      ? p.description
      : legacyDescription) ||
    (isHelmet
      ? `${displayName} by ${brand} — genuine ISI-certified helmet from JinRaaj authorised stock. WhatsApp us for size and colour availability.`
      : isEV
        ? `${displayName} by ${brand} — EV 2-wheeler spare part. Universal fit for electric scooters; WhatsApp us to confirm fitment for your model.`
        : `${displayName} by ${brand} — genuine 2-wheeler accessory from JinRaaj authorised stock.`);

  return {
    id: String(p._id),
    slug: String(p.slug),
    name: displayName,
    brand,
    category,
    subcategory,
    price,
    originalPrice,
    wholesalePrice,
    moq: Number(p.moq) || 10,
    rating: Number(p.rating) || 4.8,
    reviewCount: Number(p.reviewCount) || 12,
    image:
      urlFor(p.image) ||
      p.imageUrl ||
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80",
    badge: typeof p.badge === "string" && p.badge ? p.badge : featured ? "Rider Favourite" : undefined,
    certifications,
    sizes,
    colors,
    compatibleBikes:
      Array.isArray(p.compatibleBikes) && p.compatibleBikes.length > 0
        ? p.compatibleBikes
        : isEV
          ? EV_SLUGS
          : ["universal"],
    specs,
    description,
    collections,
    inStock: p.inStock !== false && p.published !== false,
  };
}

export async function getStorefrontData(): Promise<StorefrontData> {
  try {
    const [rawCategories, rawProducts, rawVehicles, rawSections, rawSettings] =
      await Promise.all([
        sanityClient.fetch(
          `*[_type == "category" && active != false] | order(order asc, name asc) {
            "slug": slug.current, name, shortName, description, image, imageUrl, countLabel, showInNavbar
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "product" && inStock != false && published != false] | order(_createdAt desc) {
            "_id": _id, "slug": slug.current, name, brand, "brandRefName": brand->name,
            "category": category->slug.current, subcategory,
            price, originalPrice, wholesalePrice, moq, rating, reviewCount,
            image, imageUrl, badge, certifications, sizes, colors,
            compatibleBikes, specs, description, collections, inStock,
            type, finish, featured, published, skuPrefix, tagline
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "vehicleModel"] | order(order asc, name asc) {
            "slug": slug.current, name, segment, popularModels
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "homeSection" && enabled != false] | order(order asc) {
            "_id": _id, title, subtitle, sectionType, collectionTag, ctaLabel, ctaHref, slides
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "siteSettings"][0]`,
          {},
          { next: { revalidate: 60 } }
        ),
      ]);

    const categories: CategoryInfo[] =
      Array.isArray(rawCategories) && rawCategories.length > 0
        ? rawCategories
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((c: any) => c.slug && c.name)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((c: any) => ({
              slug: c.slug,
              name: c.name,
              shortName: c.shortName || c.name,
              description: c.description || "",
              image:
                urlFor(c.image) ||
                c.imageUrl ||
                "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80",
              countLabel: c.countLabel || "Explore",
              showInNavbar: c.showInNavbar !== false,
            }))
        : CATEGORIES;

    const navbarCategories = categories
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((c: any) => c.showInNavbar !== false)
      .slice(0, 6);

    const products: Product[] =
      Array.isArray(rawProducts) && rawProducts.length > 0
        ? rawProducts
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((p: any) => p.slug && p.name)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map(mapSanityProduct)
        : PRODUCTS;

    const vehicles: BikeBrand[] =
      Array.isArray(rawVehicles) && rawVehicles.length > 0
        ? rawVehicles
            // eslint-disable-next-line @typescript-eslint/null
            .filter((v: any) => v.slug && v.name)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((v: any) => ({
              slug: v.slug,
              name: v.name,
              segment: v.segment || "2-Wheeler",
              popularModels: v.popularModels || "",
            }))
        : BIKE_BRANDS;

    const sections: HomeSectionConfig[] =
      Array.isArray(rawSections) && rawSections.length > 0
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          rawSections.map((s: any) => ({
            id: s._id,
            title: s.title,
            subtitle: s.subtitle,
            sectionType: s.sectionType,
            collectionTag: s.collectionTag,
            ctaLabel: s.ctaLabel,
            ctaHref: s.ctaHref,
            slides: Array.isArray(s.slides)
              ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
                s.slides.map((sl: any) => ({
                  eyebrow: sl.eyebrow || "",
                  title: sl.title || "",
                  subtitle: sl.subtitle || "",
                  cta: { label: sl.ctaLabel || "Shop Now", href: sl.ctaHref || "/shop" },
                  image:
                    urlFor(sl.image) ||
                    sl.imageUrl ||
                    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1920&q=80",
                }))
              : undefined,
          }))
        : DEFAULT_HOME_SECTIONS;

    const normalizeAddress = (addr: unknown): string => {
      if (typeof addr === "string" && addr.trim()) return addr;
      if (addr && typeof addr === "object") {
        const a = addr as Record<string, unknown>;
        if (typeof a.full === "string" && a.full.trim()) return a.full;
        const parts = [a.line1, a.line2, a.city].filter(
          (v): v is string => typeof v === "string" && v.trim().length > 0
        );
        if (parts.length > 0) return parts.join(", ");
      }
      return STORE_INFO.address;
    };

    const strOr = (v: unknown, fallback: string) =>
      typeof v === "string" && v.trim() ? v : fallback;

    const settings = rawSettings
      ? {
          brandName: strOr(rawSettings.brandName, STORE_INFO.brandName),
          legalName: strOr(rawSettings.legalName, STORE_INFO.legalName),
          tagline: strOr(rawSettings.tagline, STORE_INFO.tagline),
          phonePrimary: strOr(rawSettings.phonePrimary, STORE_INFO.phonePrimary),
          phoneSecondary: strOr(rawSettings.phoneSecondary, STORE_INFO.phoneSecondary),
          whatsappNumber: strOr(rawSettings.whatsappNumber, STORE_INFO.whatsappNumber),
          email: strOr(rawSettings.email, STORE_INFO.email),
          hours: strOr(rawSettings.hours, STORE_INFO.hours),
          address: normalizeAddress(rawSettings.address),
          freeShippingThreshold:
            typeof rawSettings.freeShippingThreshold === "number"
              ? rawSettings.freeShippingThreshold
              : STORE_INFO.freeShippingThreshold,
        }
      : STORE_INFO;

    return { categories, navbarCategories, products, vehicles, sections, settings };
  } catch {
    return {
      categories: CATEGORIES,
      navbarCategories: CATEGORIES.slice(0, 6),
      products: PRODUCTS,
      vehicles: BIKE_BRANDS,
      sections: DEFAULT_HOME_SECTIONS,
      settings: STORE_INFO,
    };
  }
}
