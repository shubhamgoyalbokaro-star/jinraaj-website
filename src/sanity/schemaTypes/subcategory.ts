import { defineField, defineType } from "sanity";

export const subcategoryType = defineType({
  name: "subcategory",
  title: "Subcategories",
  type: "document",
  description:
    "A group inside a category, e.g. EV 2-Wheeler Parts → Lady Footrest. Shown as a filter on the website once a product is linked to it.",
  fields: [
    defineField({
      name: "name",
      title: "Subcategory Name",
      type: "string",
      description: "e.g. Lady Footrest, Switches, Full-Face Helmets",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      title: "Parent Category",
      type: "reference",
      to: [{ type: "category" }],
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
      name: "description",
      title: "Short Description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "image",
      title: "Image (optional)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 10,
      description: "Lower numbers appear first.",
    }),
    defineField({
      name: "active",
      title: "Active (untick to hide without deleting)",
      type: "boolean",
      initialValue: true,
    }),
  ],
  orderings: [{ title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "name", category: "category.shortName", media: "image", active: "active" },
    prepare: ({ title, category, media, active }) => ({
      title,
      subtitle: [category, active === false ? "Hidden" : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
