import { defineField, defineType } from "sanity";

export const categoryType = defineType({
  name: "category",
  title: "Categories",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Category Name",
      type: "string",
      description: "e.g. EV 2-Wheeler Parts, Motorcycle Helmets, Bike Jackets",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "shortName",
      title: "Short Name (for Navbar & Tiles)",
      type: "string",
      description: "e.g. EV Parts, Helmets, Jackets",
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
      title: "Category Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "imageUrl",
      title: "Or External Image URL (optional)",
      type: "url",
    }),
    defineField({
      name: "countLabel",
      title: "Count Label (e.g. 50+ Parts)",
      type: "string",
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 10,
      description: "Lower numbers appear first in Navbar and Homepage",
    }),
    defineField({
      name: "showInNavbar",
      title: "Show in Top Navbar",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "active",
      title: "Active (Uncheck to hide category without deleting)",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "shortName", media: "image" },
  },
});
