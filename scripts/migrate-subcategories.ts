/**
 * Turns the old free-text product subcategories into real Subcategory documents
 * (one per category + name) and links every product to its subcategory.
 *
 * Run:
 *   npx sanity exec scripts/migrate-subcategories.ts --with-user-token -- --dry-run
 *   npx sanity exec scripts/migrate-subcategories.ts --with-user-token
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { getCliClient } from "sanity/cli";
import { classifyLegacyProduct } from "../src/sanity/legacy";

const DRY_RUN = process.argv.includes("--dry-run");
const client = getCliClient({ apiVersion: "2025-01-01" });

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type RawProduct = {
  _id: string;
  name?: string;
  subcategory?: string;
  type?: string;
  brandName?: string;
  categoryId?: string;
  categorySlug?: string;
  subcategoryRef?: { _ref?: string };
};

async function main() {
  console.log(`Project ${client.config().projectId} / ${client.config().dataset}${DRY_RUN ? " (DRY RUN)" : ""}`);

  const products: RawProduct[] = await client.fetch(
    `*[_type == "product" && !(_id in path("drafts.**"))]{
      _id, name, subcategory, type, subcategoryRef,
      "brandName": coalesce(brand->name, brand),
      "categoryId": category._ref,
      "categorySlug": category->slug.current
    }`
  );
  const existingSubs: { _id: string }[] = await client.fetch(`*[_type == "subcategory"]{_id}`);

  if (!DRY_RUN) {
    mkdirSync("backups", { recursive: true });
    const file = `backups/before-subcategories-${Date.now()}.json`;
    writeFileSync(file, JSON.stringify({ products, existingSubs }, null, 2));
    console.log(`Backup written to ${file}`);
  }

  const subs = new Map<string, { _id: string; name: string; categoryId: string; slug: string; order: number }>();
  const links: { productId: string; subId: string }[] = [];

  for (const p of products) {
    if (p.subcategoryRef?._ref || !p.categoryId || !p.categorySlug) continue;
    const brand = typeof p.brandName === "string" ? p.brandName : "";
    const name =
      (typeof p.subcategory === "string" && p.subcategory.trim()) ||
      classifyLegacyProduct(p.name || "", brand, p.type || "").subcategory;
    if (!name) continue;

    const slug = slugify(name);
    const subId = `subcategory-${p.categorySlug}-${slug}`;
    if (!subs.has(subId)) {
      subs.set(subId, { _id: subId, name, categoryId: p.categoryId, slug, order: (subs.size + 1) * 10 });
    }
    links.push({ productId: p._id, subId });
  }

  console.log(`\nSubcategories to create (${subs.size}):`);
  for (const s of subs.values()) {
    const count = links.filter((l) => l.subId === s._id).length;
    console.log(`  ${s._id}  "${s.name}"  (${count} products)`);
  }
  console.log(`\nProducts to link: ${links.length} of ${products.length}`);

  if (DRY_RUN) return;

  const tx = client.transaction();
  for (const s of subs.values()) {
    tx.createIfNotExists({
      _id: s._id,
      _type: "subcategory",
      name: s.name,
      slug: { _type: "slug", current: s.slug },
      category: { _type: "reference", _ref: s.categoryId },
      order: s.order,
      active: true,
    });
  }
  for (const l of links) {
    tx.patch(l.productId, (patch) =>
      patch.setIfMissing({ subcategoryRef: { _type: "reference", _ref: l.subId, _weak: true } })
    );
  }
  const res = await tx.commit();
  console.log(`\nDone: ${res.results.length} mutations applied.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
