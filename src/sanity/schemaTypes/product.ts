import { defineArrayMember, defineField, defineType } from "sanity";

export const productType = defineType({
  name: "product",
  title: "Products",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "pricing", title: "Pricing & Stock" },
    { name: "details", title: "Details" },
    { name: "variants", title: "Sizes & Colours" },
    { name: "display", title: "Homepage & Fitment" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Product Name",
      type: "string",
      group: "basics",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      group: "basics",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "image",
      title: "Product Photo",
      type: "image",
      group: "basics",
      options: { hotspot: true },
    }),
    defineField({
      name: "imageUrl",
      title: "Or External Image URL",
      type: "url",
      group: "basics",
      description: "Only used when no photo is uploaded above.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      group: "basics",
      description: "Which section of the website this product appears in.",
      validation: (r) => r.required().error("Pick a category so the product shows in the right section."),
    }),
    defineField({
      name: "subcategoryRef",
      title: "Subcategory",
      type: "reference",
      to: [{ type: "subcategory" }],
      weak: true,
      group: "basics",
      description: "Only subcategories of the chosen category are listed. Create new ones under Subcategories.",
      options: {
        filter: ({ document }) => {
          const categoryId = (document?.category as { _ref?: string } | undefined)?._ref;
          return categoryId
            ? { filter: "category._ref == $categoryId", params: { categoryId } }
            : { filter: "true" };
        },
        disableNew: false,
      },
    }),
    defineField({
      name: "subcategory",
      title: "Type Label (old)",
      type: "string",
      group: "basics",
      hidden: true,
    }),
    defineField({
      name: "brand",
      title: "Brand",
      type: "reference",
      to: [{ type: "brand" }],
      group: "basics",
    }),

    defineField({
      name: "price",
      title: "Selling Price (₹)",
      type: "number",
      group: "pricing",
      description: "Leave empty to show “Price on request”.",
      validation: (r) => [r.min(0), r.required().warning("No price yet — customers will see “Price on request”.")],
    }),
    defineField({
      name: "originalPrice",
      title: "MRP (₹) — shown struck-through when higher than selling price",
      type: "number",
      group: "pricing",
      validation: (r) => r.min(0),
    }),
    defineField({
      name: "wholesalePrice",
      title: "Wholesale Dealer Price (₹)",
      type: "number",
      group: "pricing",
      description: "Leave empty to show 75% of the selling price.",
      validation: (r) => r.min(0),
    }),
    defineField({
      name: "wholesaleMoq",
      title: "Wholesale Minimum Order (pieces)",
      type: "number",
      group: "pricing",
      initialValue: 10,
      validation: (r) => r.min(1),
    }),
    defineField({
      name: "moq",
      title: "MOQ Note (text)",
      type: "string",
      group: "pricing",
      description: "Free-text note, e.g. “24 units per size”.",
    }),
    defineField({
      name: "inStock",
      title: "In Stock",
      type: "boolean",
      group: "pricing",
      initialValue: true,
    }),
    defineField({
      name: "published",
      title: "Show on Website",
      type: "boolean",
      group: "pricing",
      initialValue: true,
      description: "Turn off to hide the product without deleting it.",
    }),

    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 4,
      group: "details",
    }),
    defineField({
      name: "tagline",
      title: "Short Tagline",
      type: "string",
      group: "details",
    }),
    defineField({
      name: "features",
      title: "Key Features",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "badges",
      title: "Badges / Certifications",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      description: "e.g. ISI IS:4151, Dual Visor, Waterproof",
    }),
    defineField({
      name: "specs",
      title: "Specifications",
      type: "array",
      group: "details",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", title: "Label", type: "string" }),
            defineField({ name: "value", title: "Value", type: "string" }),
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
    }),
    defineField({
      name: "skuPrefix",
      title: "SKU",
      type: "string",
      group: "details",
    }),

    defineField({
      name: "type",
      title: "Helmet Type",
      type: "string",
      group: "variants",
      options: {
        list: [
          { title: "Full Face", value: "full-face" },
          { title: "Modular / Flip-up", value: "modular" },
          { title: "Open Face", value: "open-face" },
        ],
      },
      description: "Only for helmets.",
    }),
    defineField({
      name: "sizes",
      title: "Sizes / Variants",
      type: "array",
      group: "variants",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      initialValue: ["Universal Fit"],
      description: "Type a size and press Enter, e.g. M, L, XL — or 60V, 72V. Use “Universal Fit” for parts.",
    }),
    defineField({
      name: "colors",
      title: "Colours",
      type: "array",
      group: "variants",
      description: "Add each colour variant and optionally upload a photo for that colour. Selecting a colour on the website swaps the product photo automatically.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", title: "Colour Name", type: "string" }),
            defineField({ name: "hex", title: "Hex Code (e.g. #1a1a1a)", type: "string" }),
            defineField({ name: "id", title: "Short Code", type: "string" }),
            defineField({
              name: "image",
              title: "Colour Photo (optional)",
              type: "image",
              options: { hotspot: true },
              description: "Shown when the customer selects this colour.",
            }),
            defineField({
              name: "imageUrl",
              title: "Or External Colour Image URL (optional)",
              type: "url",
            }),
          ],
          preview: { select: { title: "label", subtitle: "hex", media: "image" } },
        }),
      ],
    }),
    defineField({
      name: "finish",
      title: "Finish",
      type: "array",
      group: "variants",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: [
          { title: "Matte", value: "matte" },
          { title: "Glossy", value: "glossy" },
          { title: "Graphics", value: "graphics" },
          { title: "Painted", value: "painted" },
        ],
      },
    }),
    defineField({
      name: "finishOptions",
      title: "Finish Options (selectable)",
      type: "array",
      group: "variants",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", title: "Label", type: "string" }),
            defineField({ name: "id", title: "Code", type: "string" }),
          ],
          preview: { select: { title: "label" } },
        }),
      ],
    }),

    defineField({
      name: "featured",
      title: "Featured (Rider Favourite)",
      type: "boolean",
      group: "display",
      initialValue: false,
    }),
    defineField({
      name: "badge",
      title: "Card Highlight Label",
      type: "string",
      group: "display",
      description: "Small tag on the product card, e.g. Newly Launched",
    }),
    defineField({
      name: "collections",
      title: "Homepage Collection Tags",
      type: "array",
      group: "display",
      of: [defineArrayMember({ type: "string" })],
      description: "Used by Homepage “Featured Product Row” sections, e.g. ev-parts",
    }),
    defineField({
      name: "compatibleBikes",
      title: "Compatible Models",
      type: "array",
      group: "display",
      of: [defineArrayMember({ type: "string" })],
      description: "Slugs from “2-Wheeler & EV Models”, or universal",
    }),
    defineField({ name: "rating", title: "Rating (1–5)", type: "number", group: "display" }),
    defineField({ name: "reviewCount", title: "Review Count", type: "number", group: "display" }),
  ],
  orderings: [
    { title: "Name A–Z", name: "nameAsc", by: [{ field: "name", direction: "asc" }] },
    { title: "Price low–high", name: "priceAsc", by: [{ field: "price", direction: "asc" }] },
  ],
  preview: {
    select: {
      title: "name",
      brand: "brand.name",
      category: "category.shortName",
      sub: "subcategoryRef.name",
      price: "price",
      media: "image",
      published: "published",
    },
    prepare({ title, brand, category, sub, price, media, published }) {
      const parts = [
        brand,
        sub ? `${category} › ${sub}` : category,
        price ? `₹${price}` : "No price",
        published === false ? "Hidden" : null,
      ].filter(Boolean);
      return { title, subtitle: parts.join(" · "), media };
    },
  },
});
