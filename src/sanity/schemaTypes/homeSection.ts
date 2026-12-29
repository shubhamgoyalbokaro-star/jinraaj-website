import { defineField, defineType } from "sanity";

export const homeSectionType = defineType({
  name: "homeSection",
  title: "Homepage Sections",
  type: "document",
  description: "Add, remove, hide, or reorder sections on your Homepage",
  fields: [
    defineField({
      name: "title",
      title: "Section Title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle (optional)",
      type: "string",
    }),
    defineField({
      name: "sectionType",
      title: "Section Type",
      type: "string",
      options: {
        list: [
          { title: "Hero Banner Carousel", value: "hero" },
          { title: "Trust Strip (4 Icons)", value: "trust" },
          { title: "Shop by Category Grid", value: "categories" },
          { title: "Tabbed Product Collections", value: "collections" },
          { title: "Accessories by 2-Wheeler / EV Model", value: "vehicles" },
          { title: "Featured Product Row (by Collection Tag)", value: "featuredRow" },
          { title: "Wholesale & Dealer Banner", value: "wholesale" },
          { title: "Brands Marquee", value: "brands" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "collectionTag",
      title: "Collection Tag (only for Featured Product Row)",
      type: "string",
      description: "e.g. ev-parts, trending, jinraaj-signature",
    }),
    defineField({
      name: "ctaLabel",
      title: "Button Label (optional)",
      type: "string",
    }),
    defineField({
      name: "ctaHref",
      title: "Button Link (optional)",
      type: "string",
    }),
    defineField({
      name: "slides",
      title: "Hero Slides (only for Hero Banner Carousel)",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "eyebrow", title: "Small Top Label", type: "string" },
            { name: "title", title: "Headline", type: "string" },
            { name: "subtitle", title: "Subtitle", type: "string" },
            { name: "ctaLabel", title: "Button Label", type: "string" },
            { name: "ctaHref", title: "Button Link", type: "string" },
            { name: "image", title: "Banner Image", type: "image", options: { hotspot: true } },
            { name: "imageUrl", title: "Or External Image URL", type: "url" },
          ],
        },
      ],
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 10,
      description: "Lower numbers appear higher on the homepage",
    }),
    defineField({
      name: "enabled",
      title: "Show on Homepage",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "sectionType" },
  },
});
