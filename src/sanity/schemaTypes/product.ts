import { defineField, defineType } from "sanity";

export const productType = defineType({
  name: "product",
  title: "Products",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Product Name",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "brand",
      title: "Brand",
      type: "string",
      description:
        "For products imported from your previous website, the brand is read from the linked brand automatically — type a name here only to override it.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      description:
        "Imported products are auto-sorted into Helmets / EV Parts / Accessories by name. Link a category here to override.",
    }),
    defineField({
      name: "subcategory",
      title: "Subcategory / Type",
      type: "string",
      description: "e.g. EV Chargers, Controllers, Full-Face Helmets, Fog Lights",
    }),
    defineField({
      name: "image",
      title: "Main Product Photo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "imageUrl",
      title: "Or External Image URL (optional)",
      type: "url",
    }),
    defineField({
      name: "price",
      title: "Retail Sale Price (₹)",
      type: "number",
      description:
        "Imported products: auto-filled from the MRP written in the old product name (e.g. “MRP 1375/-”). Enter a price here to override.",
      validation: (r) => r.min(0),
    }),
    defineField({
      name: "originalPrice",
      title: "MRP / Original Price (₹) — for strike-through discount",
      type: "number",
    }),
    defineField({
      name: "wholesalePrice",
      title: "Wholesale Dealer Price (₹)",
      type: "number",
      description: "Imported products default to 75% of MRP — edit with your real dealer rate.",
      validation: (r) => r.min(0),
    }),
    defineField({
      name: "moq",
      title: "Wholesale MOQ (Minimum Pieces)",
      type: "number",
      initialValue: 10,
    }),
    defineField({
      name: "badge",
      title: "Highlight Badge (optional)",
      type: "string",
      description: "e.g. Newly Launched, EV Original, Bestseller",
    }),
    defineField({
      name: "certifications",
      title: "Certifications / Key Tags",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "sizes",
      title: "Sizes / Variants",
      type: "array",
      of: [{ type: "string" }],
      initialValue: ["Universal Fit"],
    }),
    defineField({
      name: "colors",
      title: "Colours / Finishes",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "name", title: "Colour Name", type: "string" },
            { name: "hex", title: "Hex Code (e.g. #18181B)", type: "string" },
          ],
        },
      ],
    }),
    defineField({
      name: "compatibleBikes",
      title: "Compatible 2-Wheelers / EVs (slugs)",
      type: "array",
      of: [{ type: "string" }],
      description: "e.g. universal, ola-electric, ather, tvs-iqube, royal-enfield",
      initialValue: ["universal"],
    }),
    defineField({
      name: "collections",
      title: "Homepage Collection Tags",
      type: "array",
      of: [{ type: "string" }],
      description: "e.g. trending, ev-parts, jinraaj-signature, fog-lights",
    }),
    defineField({
      name: "specs",
      title: "Technical Specifications",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", title: "Spec Label", type: "string" },
            { name: "value", title: "Spec Value", type: "string" },
          ],
        },
      ],
    }),
    defineField({
      name: "description",
      title: "Product Description",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "rating",
      title: "Rating (1–5)",
      type: "number",
      initialValue: 4.8,
    }),
    defineField({
      name: "reviewCount",
      title: "Review Count",
      type: "number",
      initialValue: 25,
    }),
    defineField({
      name: "inStock",
      title: "In Stock",
      type: "boolean",
      initialValue: true,
    }),

    // ---- Legacy fields from the previous JinRaaj website (auto-mapped, safe to edit) ----
    defineField({
      name: "type",
      title: "Legacy Type (full-face / modular / open-face)",
      type: "string",
      description: "Carried over from your previous website's product type.",
    }),
    defineField({
      name: "finish",
      title: "Legacy Finish (e.g. matte, glossy)",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "featured",
      title: "Featured on Homepage (legacy flag)",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "published",
      title: "Published (legacy flag)",
      type: "boolean",
      initialValue: true,
    }),
    defineField({ name: "skuPrefix", title: "SKU Prefix (legacy)", type: "string" }),
    defineField({ name: "tagline", title: "Tagline (legacy)", type: "string" }),
  ],
  preview: {
    select: { title: "name", subtitle: "brand", media: "image" },
  },
});
