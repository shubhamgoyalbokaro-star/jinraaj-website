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
  ],
});
