import { defineField, defineType } from "sanity";

export const brandType = defineType({
  name: "brand",
  title: "Brands",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Brand Name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
    }),
    defineField({ name: "logo", title: "Brand Logo", type: "image" }),
    defineField({
      name: "specialty",
      title: "Specialty (shown in “Brands We Carry”)",
      type: "string",
      description: "e.g. Modular & Dual-Visor Helmets",
    }),
    defineField({
      name: "authorisedWholesale",
      title: "Authorised Wholesale Brand",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: { select: { title: "name", media: "logo" } },
});
