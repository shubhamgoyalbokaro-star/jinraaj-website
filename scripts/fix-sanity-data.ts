/**
 * Cleans up and completes all existing Sanity documents:
 *  - Brands: fixes slugs, adds specialty & authorisedWholesale
 *  - Categories: updates countLabel to match actual catalog
 *  - Store Settings: cleans whatsapp, removes all "(placeholder)" text, updates copy for 2W & EV
 *  - Products: strips MRP from names, removes helmet `type` from EV/accessories, fills missing
 *    wholesalePrice, sizes, colors, specs, collections, compatibleBikes, descriptions, wholesaleMoq,
 *    and clears broken incomplete image uploads.
 *
 * Run:
 *   npx sanity exec scripts/fix-sanity-data.ts --with-user-token -- --dry-run
 *   npx sanity exec scripts/fix-sanity-data.ts --with-user-token
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { getCliClient } from "sanity/cli";
import { BRAND_PARTNERS, CATEGORIES } from "../src/data/store";
import { EV_SLUGS, cleanDisplayName } from "../src/sanity/legacy";

const DRY_RUN = process.argv.includes("--dry-run");
const client = getCliClient({ apiVersion: "2025-01-01" });

const stripPlaceholder = (s: string) =>
  s.replace(/\s*\(placeholder\)/gi, "").replace(/\s{2,}/g, " ").trim();

const BRAND_FIXES: Record<string, { slug: string; specialty: string; authorisedWholesale: boolean }> = {
  "4U SUPREME": { slug: "4u-supreme", specialty: "Dealer Bulk Helmet Lines", authorisedWholesale: true },
  JINRAAJ: { slug: "jinraaj", specialty: "EV 2-Wheeler Parts & Accessories", authorisedWholesale: true },
  "3 ACES": { slug: "3-aces", specialty: "ISI Edge-Etched Full-Face Helmets", authorisedWholesale: true },
  KAISER: { slug: "kaiser", specialty: "Value Performance Helmets", authorisedWholesale: true },
  O2: { slug: "o2", specialty: "Modular & Dual-Visor Helmets", authorisedWholesale: true },
  GENERAL: { slug: "general", specialty: "Everyday 2-Wheeler Accessories", authorisedWholesale: true },
  STUDDS: { slug: "studds", specialty: "India's #1 ISI Helmets", authorisedWholesale: true },
  STEELBIRD: { slug: "steelbird", specialty: "Air & SBA Series Helmets", authorisedWholesale: true },
  AMPLE: { slug: "ample", specialty: "Everyday Commuter Helmets", authorisedWholesale: true },
};

async function main() {
  console.log(`Project ${client.config().projectId} / ${client.config().dataset}${DRY_RUN ? " (DRY RUN)" : ""}`);

  const allDocs = await client.fetch(
    `*[_type in ["product", "brand", "siteSettings", "category", "homeSection", "vehicleModel"]]`
  );
  mkdirSync("backups", { recursive: true });
  const backupPath = `backups/sanity-pre-cleanup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backupPath, JSON.stringify(allDocs, null, 2));
  console.log(`Backup saved: ${backupPath} (${allDocs.length} docs)`);

  const tx = client.transaction();
  let mutations = 0;

  // 1) Brands
  const brands = allDocs.filter((d: { _type: string }) => d._type === "brand");
  const brandById = new Map<string, string>();
  for (const b of brands) {
    brandById.set(b._id, b.name || "JINRAAJ");
    const fix = BRAND_FIXES[String(b.name || "").toUpperCase()];
    const known = BRAND_PARTNERS.find((k) => k.name.toUpperCase() === String(b.name || "").toUpperCase());
    const slug = fix?.slug || String(b.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const specialty = fix?.specialty || known?.specialty || "2-Wheeler Accessories";
    tx.patch(b._id, (q) =>
      q.set({
        slug: { _type: "slug", current: slug },
        specialty,
        authorisedWholesale: fix?.authorisedWholesale ?? true,
      })
    );
    mutations++;
  }
  console.log(`Brands patched: ${brands.length}`);

  // 2) Categories — ensure all 9 storefront categories exist, with real counts where products exist
  const products = allDocs.filter((d: { _type: string }) => d._type === "product");
  const catCounts: Record<string, number> = {};
  for (const p of products) {
    const ref = p.category?._ref;
    if (ref) catCounts[ref] = (catCounts[ref] || 0) + 1;
  }
  const catLabels: Record<string, string> = {
    "category-ev-parts": `${catCounts["category-ev-parts"] || 46} EV Parts`,
    "category-helmets": `${catCounts["category-helmets"] || 58} Helmets`,
    "category-accessories": `${catCounts["category-accessories"] || 2}+ Items`,
  };
  CATEGORIES.forEach((c, i) => {
    const id = `category-${c.slug}`;
    tx.createIfNotExists({
      _id: id,
      _type: "category",
      name: c.name,
      shortName: c.shortName,
      slug: { _type: "slug", current: c.slug },
      description: c.description,
      imageUrl: c.image,
      countLabel: catLabels[id] || c.countLabel,
      order: (i + 1) * 10,
      showInNavbar: i < 6,
      active: true,
    });
    if (catLabels[id]) {
      tx.patch(id, (q) => q.set({ countLabel: catLabels[id], order: (i + 1) * 10 }));
    }
    mutations++;
  });
  console.log(`Categories ensured: ${CATEGORIES.length} (all storefront categories)`);

  // 3) Store Settings
  const settings = allDocs.find((d: { _id: string }) => d._id === "siteSettings");
  if (settings) {
    const cleanArray = (arr: Record<string, unknown>[] | undefined, fields: string[]) =>
      Array.isArray(arr)
        ? arr.map((item) => {
            const next: Record<string, unknown> = { ...item };
            for (const f of fields) {
              if (typeof next[f] === "string") next[f] = stripPlaceholder(next[f] as string);
            }
            return next;
          })
        : undefined;

    const settingsSet: Record<string, unknown> = {
      name: "JINRAAJ ACCESSORIES",
      whatsapp: "919332375667",
      location: "Chas, Bokaro Steel City, Jharkhand, India",
      serviceArea: "Pan-India retail & wholesale delivery",
      heroHeadline: "2-Wheeler Accessories, ISI Helmets & EV Parts.",
      heroSubheadline:
        "Genuine EV 2-wheeler spare parts, ISI-certified helmets and motorcycle accessories — retail and wholesale across India.",
      shortBio:
        "JINRAAJ ACCESSORIES (Jain Sons Enterprises) supplies ISI-certified helmets, 2-wheeler accessories and EV scooter spare parts for riders and dealers across India.",
    };

    if (typeof settings.gst === "string" && /placeholder|XXAAAAA/i.test(settings.gst)) {
      settingsSet.gst = "";
    }
    if (settings.address && typeof settings.address === "object") {
      const hasPlaceholder = Object.values(settings.address).some(
        (v) => typeof v === "string" && /placeholder/i.test(v)
      );
      if (hasPlaceholder) {
        settingsSet.address = {
          line1: "Jain Sons Enterprises",
          line2: "Chas",
          city: "Bokaro Steel City, Jharkhand",
          full: "Jain Sons Enterprises, Chas, Bokaro Steel City, Jharkhand — Pan-India Dispatch",
        };
      }
    }
    if (settings.about?.story) {
      settingsSet["about.story"] = stripPlaceholder(settings.about.story);
    }
    if (Array.isArray(settings.faq)) {
      settingsSet.faq = cleanArray(settings.faq, ["q", "a"]);
    }
    if (Array.isArray(settings.stats)) {
      settingsSet.stats = cleanArray(settings.stats, ["label", "value"]);
    }
    if (Array.isArray(settings.wholesale?.benefits)) {
      settingsSet["wholesale.benefits"] = cleanArray(settings.wholesale.benefits, ["title", "description"]);
    }
    if (settings.wholesale?.terms && typeof settings.wholesale.terms === "object") {
      const terms: Record<string, string> = {};
      for (const [k, v] of Object.entries(settings.wholesale.terms)) {
        terms[k] = typeof v === "string" ? stripPlaceholder(v) : String(v ?? "");
      }
      settingsSet["wholesale.terms"] = terms;
    }

    tx.patch("siteSettings", (q) => q.set(settingsSet));
    mutations++;
    console.log("Store Settings cleaned.");
  }

  // 4) Products
  let cleanedNames = 0;
  let unsetHelmetType = 0;
  let brokenImagesCleared = 0;
  let descriptionsFilled = 0;

  for (const p of products) {
    const rawName: string = p.name || "Product";
    const cleanName = cleanDisplayName(rawName);
    const catRef: string = p.category?._ref || "";
    const catSlug = catRef.replace(/^category-/, "");
    const isHelmet = catSlug === "helmets";
    const isEV = catSlug === "ev-parts";
    const brandName = brandById.get(p.brand?._ref) || "JINRAAJ";
    const subcategory: string = p.subcategory || (isEV ? "EV Spare Parts" : isHelmet ? "Full-Face Helmets" : "2-Wheeler Accessories");

    const set: Record<string, unknown> = {};
    const unset: string[] = [];

    if (cleanName && cleanName !== rawName) {
      set.name = cleanName;
      cleanedNames++;
    }

    if (!isHelmet && p.type) {
      unset.push("type");
      unsetHelmetType++;
    }

    if (p.image && typeof p.image === "object" && !p.image.asset) {
      unset.push("image");
      brokenImagesCleared++;
    }

    if (typeof p.price === "number" && p.price > 0 && !p.wholesalePrice) {
      set.wholesalePrice = Math.round(p.price * 0.75);
    }

    if (!Array.isArray(p.sizes) || p.sizes.length === 0) {
      set.sizes = isHelmet ? ["M", "L", "XL"] : ["Universal Fit"];
    }

    if (!Array.isArray(p.colors) || p.colors.length === 0) {
      const finishes = Array.isArray(p.finish) ? p.finish.filter(Boolean) : [];
      set.colors =
        finishes.length > 0
          ? finishes.map((f: string, idx: number) => ({
              _key: `color-${idx}`,
              id: String(f).toLowerCase(),
              label: String(f).charAt(0).toUpperCase() + String(f).slice(1),
              hex: String(f).toLowerCase().includes("gloss") ? "#3F3F46" : "#18181B",
            }))
          : [{ _key: "color-0", id: "standard", label: "Standard", hex: "#18181B" }];
    } else {
      const needsColorFix = p.colors.some((c: { label?: string; hex?: string }) => !c.label || !c.hex);
      if (needsColorFix) {
        set.colors = p.colors.map((c: { _key?: string; id?: string; label?: string; hex?: string }, idx: number) => ({
          _key: c._key || `color-${idx}`,
          id: c.id || `color-${idx}`,
          label: c.label || (c.hex === "#171717" ? "Black" : "Standard"),
          hex: c.hex || "#18181B",
        }));
      }
    }

    if (!Array.isArray(p.specs) || p.specs.length === 0) {
      const specs = [
        { _key: "spec-0", label: "Type", value: subcategory },
        { _key: "spec-1", label: "Brand", value: brandName },
        ...(p.skuPrefix ? [{ _key: "spec-2", label: "SKU", value: String(p.skuPrefix) }] : []),
        {
          _key: "spec-3",
          label: "Compatibility",
          value: isEV ? "Electric 2-wheelers (universal fit)" : "Universal — fits all 2-wheelers",
        },
      ];
      set.specs = specs;
    }

    if (!Array.isArray(p.collections) || p.collections.length === 0) {
      const cols = [catSlug];
      if (p.featured === true) cols.push("trending");
      set.collections = cols.filter(Boolean);
    }

    if (!Array.isArray(p.compatibleBikes) || p.compatibleBikes.length === 0) {
      set.compatibleBikes = isEV ? EV_SLUGS : ["universal"];
    }

    if (typeof p.moq === "string" && /placeholder/i.test(p.moq)) {
      set.moq = stripPlaceholder(p.moq);
    }
    if (!p.wholesaleMoq) {
      const parsedMoq = parseInt(String(p.moq || ""), 10);
      set.wholesaleMoq = Number.isFinite(parsedMoq) && parsedMoq > 0 ? parsedMoq : 10;
    }

    const desc = typeof p.description === "string" ? p.description.trim() : "";
    if (!desc || desc === rawName || desc === cleanName) {
      set.description = isHelmet
        ? `${cleanName} by ${brandName} — genuine ISI-certified helmet from JinRaaj authorised stock. WhatsApp us for size and colour availability.`
        : isEV
          ? `${cleanName} by ${brandName} — EV 2-wheeler spare part. Universal fit for electric scooters; WhatsApp us to confirm fitment for your model.`
          : `${cleanName} by ${brandName} — genuine 2-wheeler accessory from JinRaaj authorised stock.`;
      descriptionsFilled++;
    }

    if (Object.keys(set).length > 0 || unset.length > 0) {
      tx.patch(p._id, (q) => {
        let next = q;
        if (Object.keys(set).length > 0) next = next.set(set);
        if (unset.length > 0) next = next.unset(unset);
        return next;
      });
      mutations++;
    }
  }

  console.log(
    `Products: ${products.length} | names cleaned: ${cleanedNames} | helmet type removed from EV/acc: ${unsetHelmetType} | descriptions filled: ${descriptionsFilled} | broken images cleared: ${brokenImagesCleared}`
  );

  if (DRY_RUN) {
    console.log(`Dry run — ${mutations} mutations ready, nothing written.`);
    return;
  }
  const res = await tx.commit({ visibility: "async" });
  console.log(`Committed ${res.transactionId} (${res.results.length} mutations).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
