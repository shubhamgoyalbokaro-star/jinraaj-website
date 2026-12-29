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

export const EV_SLUGS = ["ola-electric", "ather", "tvs-iqube", "bajaj-chetak", "hero-vida", "universal"];

export function parseMrpFromName(name: string): number | undefined {
  const m = name.match(/MRP\s*₹?\s*([\d,]+)/i);
  if (!m) return undefined;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function cleanDisplayName(name: string): string {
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

export function classifyLegacyProduct(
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
