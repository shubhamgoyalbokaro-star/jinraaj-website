import { sanityClient, urlFor } from "./client";
import {
  CATEGORIES,
  BIKE_BRANDS,
  BRAND_PARTNERS,
  STORE_INFO,
  mapsEmbedUrl,
  mapsSearchUrl,
  type BrandPartner,
  type CategoryInfo,
  type BikeBrand,
  type StoreSettings,
  type SubcategoryInfo,
} from "@/data/store";
import { PRODUCTS, type Product } from "@/data/catalog";
import { EV_SLUGS, classifyLegacyProduct, cleanDisplayName, parseMrpFromName } from "./legacy";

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
  settings: StoreSettings;
  brands: BrandPartner[];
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
  const linkedSub =
    p.subcategoryInfo && p.subcategoryInfo.active !== false && p.subcategoryInfo.slug ? p.subcategoryInfo : null;
  const subcategory: string = linkedSub
    ? String(linkedSub.name)
    : p.subcategoryRefId
      ? ""
      : typeof p.subcategory === "string" && p.subcategory
        ? p.subcategory
        : classified.subcategory;
  const subcategorySlug: string = linkedSub ? String(linkedSub.slug) : "";

  const isHelmet = category === "helmets";
  const isEV = category === "ev-parts";
  const featured = p.featured === true;

  const certifications: string[] = Array.isArray(p.certifications)
    ? p.certifications
    : Array.isArray(p.badges) && p.badges.length > 0
      ? p.badges.filter((b: unknown) => typeof b === "string" && b.trim())
      : isHelmet
      ? ["ISI IS:4151", ...(rawName.toUpperCase().includes("DOT") ? ["DOT Certified"] : [])]
      : [];

  const sizes: string[] =
    Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : isHelmet ? ["M", "L", "XL"] : ["Universal Fit"];

  const definedColors = Array.isArray(p.colors)
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      p.colors
        .filter((c: any) => c && (c.label || c.name || c.hex))
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((c: any) => ({
          name: String(c.label || c.name || c.hex),
          hex: String(c.hex || "#18181B"),
          image: urlFor(c.image) || (typeof c.imageUrl === "string" && c.imageUrl ? c.imageUrl : undefined),
        }))
    : [];
  const colors =
    definedColors.length > 0
      ? definedColors
      : Array.isArray(p.finish) && p.finish.filter(Boolean).length > 0
        ? p.finish.filter(Boolean).map((f: string) => ({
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
    subcategorySlug,
    price,
    originalPrice,
    wholesalePrice,
    moq: Number(p.wholesaleMoq) || parseInt(String(p.moq ?? ""), 10) || 10,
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
    const [rawCategories, rawProducts, rawVehicles, rawSections, rawSettings, rawBrands, rawSubcategories] =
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
            "subcategoryRefId": subcategoryRef._ref,
            "subcategoryInfo": subcategoryRef->{ "slug": slug.current, name, active },
            price, originalPrice, wholesalePrice, wholesaleMoq, moq, rating, reviewCount,
            image, imageUrl, badge, certifications, badges, features, sizes, colors,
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
            "_id": _id, title, subtitle, sectionType, collectionTag, ctaLabel, ctaHref, slides,
            "categorySlug": category->slug.current
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `coalesce(*[_id == "siteSettings"][0], *[_type == "siteSettings"][0])`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "brand"] | order(name asc) { name, specialty, authorisedWholesale }`,
          {},
          { next: { revalidate: 60 } }
        ),
        sanityClient.fetch(
          `*[_type == "subcategory" && active != false] | order(order asc, name asc) {
            "slug": slug.current, name, "category": category->slug.current
          }`,
          {},
          { next: { revalidate: 60 } }
        ),
      ]);

    const products: Product[] = Array.isArray(rawProducts)
      ? rawProducts
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((p: any) => p.slug && p.name)
          .map(mapSanityProduct)
      : PRODUCTS;

    const countByCategory = new Map<string, number>();
    const countBySubcategory = new Map<string, number>();
    for (const p of products) {
      countByCategory.set(p.category, (countByCategory.get(p.category) || 0) + 1);
      if (p.subcategorySlug) {
        const key = `${p.category}/${p.subcategorySlug}`;
        countBySubcategory.set(key, (countBySubcategory.get(key) || 0) + 1);
      }
    }
    const subcategoriesFor = (categorySlug: string): SubcategoryInfo[] =>
      Array.isArray(rawSubcategories)
        ? rawSubcategories
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((s: any) => s.category === categorySlug && s.slug && s.name)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((s: any) => ({
              slug: s.slug,
              name: s.name,
              productCount: countBySubcategory.get(`${categorySlug}/${s.slug}`) || 0,
            }))
            .filter((s: SubcategoryInfo) => s.productCount > 0)
        : [];

    const categories: CategoryInfo[] =
      Array.isArray(rawCategories)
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
              productCount: countByCategory.get(c.slug) || 0,
              subcategories: subcategoriesFor(c.slug),
            }))
            .filter((c: CategoryInfo) => (c.productCount ?? 0) > 0)
        : CATEGORIES;

    const navbarCategories = categories.filter((c) => c.showInNavbar !== false).slice(0, 8);

    const vehicles: BikeBrand[] =
      Array.isArray(rawVehicles)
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
      Array.isArray(rawSections)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          rawSections.map((s: any) => ({
            id: s._id,
            title: s.title,
            subtitle: s.subtitle,
            sectionType: s.sectionType,
            collectionTag: s.categorySlug || s.collectionTag,
            ctaLabel: s.ctaLabel,
            ctaHref: s.ctaHref || (s.categorySlug ? `/shop?category=${s.categorySlug}` : undefined),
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

    const strOr = (v: unknown, fallback: string) =>
      typeof v === "string" && v.trim() ? v : fallback;

    const brands: BrandPartner[] =
      Array.isArray(rawBrands)
        ? rawBrands
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((b: any) => typeof b.name === "string" && b.name.trim())
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((b: any) => {
              const known = BRAND_PARTNERS.find((k) => k.name.toUpperCase() === b.name.toUpperCase());
              return {
                name: b.name,
                tier:
                  b.authorisedWholesale === false
                    ? ("Premium Retail" as const)
                    : b.authorisedWholesale === true
                      ? ("Authorised Wholesale" as const)
                      : known?.tier ?? ("Authorised Wholesale" as const),
                specialty: strOr(b.specialty, known?.specialty ?? "2-Wheeler Accessories"),
              };
            })
        : BRAND_PARTNERS;

    const isRealText = (v: unknown): v is string =>
      typeof v === "string" && v.trim().length > 0 && !/placeholder/i.test(v);

    const normalizeAddress = (addr: unknown): string => {
      if (isRealText(addr)) return addr;
      if (addr && typeof addr === "object") {
        const a = addr as Record<string, unknown>;
        if (isRealText(a.full)) return a.full;
        const parts = [a.line1, a.line2, a.city].filter(isRealText);
        if (parts.length > 0) return parts.join(", ");
      }
      return STORE_INFO.address;
    };

    const splitNumbers = (v: unknown): string[] =>
      typeof v === "string" ? v.split(/[\/,|]/).map((s) => s.trim()).filter(Boolean) : [];
    const formatIndianPhone = (raw: string): string => {
      const digits = raw.replace(/\D/g, "");
      const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
      return local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : raw;
    };

    let settings: StoreSettings = STORE_INFO;
    if (rawSettings) {
      const phones = splitNumbers(rawSettings.phone ?? rawSettings.phonePrimary);
      const whatsappDigits = (splitNumbers(rawSettings.whatsapp ?? rawSettings.whatsappNumber)[0] ?? "")
        .replace(/\D/g, "");
      const seo = rawSettings.seo && typeof rawSettings.seo === "object" ? rawSettings.seo : {};
      const address = normalizeAddress(rawSettings.address);
      const legalName = strOr(rawSettings.legalName, STORE_INFO.legalName);
      const geo = rawSettings.geo && typeof rawSettings.geo === "object" ? rawSettings.geo : {};
      const hasGeo =
        typeof geo.lat === "number" && typeof geo.lng === "number" && (geo.lat !== 0 || geo.lng !== 0);
      const mapQuery = hasGeo ? `${geo.lat},${geo.lng}` : address.replace(/\s+—.*$/, "");
      const rawLine2 = rawSettings.address && typeof rawSettings.address === "object" ? rawSettings.address.line2 : "";
      const shortAddress = isRealText(rawSettings.location)
        ? rawSettings.location.replace(/,?\s*India\s*$/i, "")
        : isRealText(rawLine2)
          ? rawLine2
          : STORE_INFO.shortAddress;
      settings = {
        brandName: STORE_INFO.brandName,
        legalName,
        tagline: strOr(rawSettings.tagline, STORE_INFO.tagline),
        phonePrimary: phones[0] ? formatIndianPhone(phones[0]) : STORE_INFO.phonePrimary,
        phoneSecondary:
          typeof rawSettings.phoneSecondary === "string" && rawSettings.phoneSecondary.trim()
            ? formatIndianPhone(rawSettings.phoneSecondary)
            : phones[1]
              ? formatIndianPhone(phones[1])
              : phones[0]
                ? ""
                : STORE_INFO.phoneSecondary,
        whatsappNumber:
          whatsappDigits.length === 10
            ? `91${whatsappDigits}`
            : whatsappDigits || STORE_INFO.whatsappNumber,
        email: strOr(rawSettings.email, STORE_INFO.email),
        hours: strOr(rawSettings.businessHours ?? rawSettings.hours, STORE_INFO.hours),
        address,
        shortAddress,
        mapUrl: isRealText(rawSettings.mapLink) ? rawSettings.mapLink : mapsSearchUrl(mapQuery),
        mapEmbedUrl: mapsEmbedUrl(mapQuery),
        gst: isRealText(rawSettings.gst) ? rawSettings.gst : "",
        freeShippingThreshold:
          typeof rawSettings.freeShippingThreshold === "number"
            ? rawSettings.freeShippingThreshold
            : STORE_INFO.freeShippingThreshold,
        seoTitle: strOr(seo.title, STORE_INFO.seoTitle),
        seoDescription: strOr(seo.description, STORE_INFO.seoDescription),
        seoKeywords: Array.isArray(seo.keywords) && seo.keywords.length > 0 ? seo.keywords : STORE_INFO.seoKeywords,
      };
    }

    return { categories, navbarCategories, products, vehicles, sections, settings, brands };
  } catch {
    return {
      categories: CATEGORIES,
      navbarCategories: CATEGORIES.slice(0, 6),
      products: PRODUCTS,
      vehicles: BIKE_BRANDS,
      sections: DEFAULT_HOME_SECTIONS,
      settings: STORE_INFO,
      brands: BRAND_PARTNERS,
    };
  }
}
