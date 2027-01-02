import { defineArrayMember, defineField, defineType } from "sanity";

const titleDescription = [
  defineField({ name: "title", title: "Title", type: "string" }),
  defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
];

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Store Settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact & Business", default: true },
    { name: "seo", title: "SEO / Meta" },
    { name: "content", title: "Page Text" },
    { name: "wholesale", title: "Wholesale" },
  ],
  fields: [
    defineField({ name: "name", title: "Brand Name", type: "string", group: "contact" }),
    defineField({
      name: "legalName",
      title: "Firm Name",
      type: "string",
      group: "contact",
      description: "Shown next to the logo, in the footer and on invoices, e.g. Jain Sons Enterprises",
    }),
    defineField({ name: "tagline", title: "Tagline", type: "string", group: "contact" }),
    defineField({
      name: "phone",
      title: "Primary Phone",
      type: "string",
      group: "contact",
      description: "Shown in the top bar and footer, e.g. +91 93323 75667",
    }),
    defineField({ name: "phoneSecondary", title: "Secondary Phone", type: "string", group: "contact" }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp Number",
      type: "string",
      group: "contact",
      description:
        "Country code + number, e.g. 919332375667. All WhatsApp buttons use this. If two numbers are separated by “/”, the first one is used.",
    }),
    defineField({ name: "email", title: "Email", type: "string", group: "contact" }),
    defineField({
      name: "address",
      title: "Address",
      type: "object",
      group: "contact",
      fields: [
        defineField({ name: "line1", title: "Address Line 1", type: "string" }),
        defineField({ name: "line2", title: "Area / Landmark", type: "string" }),
        defineField({ name: "city", title: "City, State, PIN", type: "string" }),
        defineField({
          name: "full",
          title: "Full Address (one line)",
          type: "string",
          description: "If filled, this is shown on the site instead of the lines above.",
        }),
      ],
    }),
    defineField({
      name: "mapLink",
      title: "Google Maps Link",
      type: "url",
      group: "contact",
      description:
        "Open your shop in Google Maps → Share → Copy link, and paste it here. Used for the “Get directions” buttons.",
    }),
    defineField({
      name: "geo",
      title: "GPS Location (latitude / longitude)",
      type: "object",
      group: "contact",
      description:
        "In Google Maps, long-press your shop’s pin: the two numbers shown (e.g. 23.6360, 86.1700) are latitude and longitude. Used for the map on the website.",
      fields: [
        defineField({ name: "lat", title: "Latitude", type: "number", validation: (r) => r.min(-90).max(90) }),
        defineField({ name: "lng", title: "Longitude", type: "number", validation: (r) => r.min(-180).max(180) }),
      ],
      options: { columns: 2 },
    }),
    defineField({ name: "businessHours", title: "Business Hours", type: "string", group: "contact" }),
    defineField({ name: "gst", title: "GSTIN", type: "string", group: "contact" }),
    defineField({
      name: "location",
      title: "Short Location (top bar)",
      type: "string",
      group: "contact",
      description: "Shown in the website’s top bar, e.g. Chas, Bokaro Steel City, Jharkhand",
    }),
    defineField({ name: "serviceArea", title: "Service Area", type: "string", group: "contact" }),
    defineField({ name: "responseTime", title: "Response Time", type: "string", group: "contact" }),
    defineField({ name: "domain", title: "Domain", type: "string", group: "contact" }),
    defineField({
      name: "freeShippingThreshold",
      title: "Free Shipping Above (₹)",
      type: "number",
      group: "contact",
    }),

    defineField({
      name: "seo",
      title: "Search Engine & Link Preview",
      type: "object",
      group: "seo",
      fields: [
        defineField({ name: "title", title: "Site Title", type: "string" }),
        defineField({ name: "description", title: "Site Description", type: "text", rows: 3 }),
        defineField({
          name: "keywords",
          title: "Keywords",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
          options: { layout: "tags" },
        }),
      ],
    }),

    defineField({ name: "heroHeadline", title: "Hero Headline", type: "string", group: "content" }),
    defineField({ name: "heroSubheadline", title: "Hero Subheadline", type: "text", rows: 2, group: "content" }),
    defineField({ name: "shortBio", title: "Short Bio", type: "text", rows: 3, group: "content" }),
    defineField({ name: "disclaimer", title: "Disclaimer", type: "text", rows: 2, group: "content" }),
    defineField({
      name: "trustBadges",
      title: "Trust Badges",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "stats",
      title: "Stats",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "value", title: "Value", type: "string" }),
            defineField({ name: "label", title: "Label", type: "string" }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({
      name: "ctas",
      title: "Button Labels",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "primary", title: "Primary", type: "string" }),
        defineField({ name: "secondary", title: "Secondary", type: "string" }),
        defineField({ name: "catalog", title: "Catalog", type: "string" }),
      ],
    }),
    defineField({
      name: "whyUs",
      title: "Why Choose Us",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "object", fields: titleDescription, preview: { select: { title: "title" } } })],
    }),
    defineField({
      name: "about",
      title: "About",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "headline", title: "Headline", type: "string" }),
        defineField({ name: "mission", title: "Mission", type: "text", rows: 2 }),
        defineField({ name: "story", title: "Story", type: "text", rows: 5 }),
        defineField({
          name: "values",
          title: "Values",
          type: "array",
          of: [defineArrayMember({ type: "object", fields: titleDescription, preview: { select: { title: "title" } } })],
        }),
      ],
    }),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "q", title: "Question", type: "string" }),
            defineField({ name: "a", title: "Answer", type: "text", rows: 3 }),
          ],
          preview: { select: { title: "q" } },
        }),
      ],
    }),

    defineField({
      name: "wholesale",
      title: "Wholesale Page",
      type: "object",
      group: "wholesale",
      fields: [
        defineField({ name: "headline", title: "Headline", type: "string" }),
        defineField({ name: "subheadline", title: "Subheadline", type: "text", rows: 2 }),
        defineField({
          name: "benefits",
          title: "Benefits",
          type: "array",
          of: [defineArrayMember({ type: "object", fields: titleDescription, preview: { select: { title: "title" } } })],
        }),
        defineField({
          name: "steps",
          title: "Steps",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              fields: [defineField({ name: "step", title: "Step No.", type: "string" }), ...titleDescription],
              preview: { select: { title: "title", subtitle: "step" } },
            }),
          ],
        }),
        defineField({
          name: "terms",
          title: "Terms",
          type: "object",
          fields: [
            defineField({ name: "moq", title: "MOQ", type: "string" }),
            defineField({ name: "payment", title: "Payment", type: "string" }),
            defineField({ name: "shipping", title: "Shipping", type: "string" }),
            defineField({ name: "warranty", title: "Warranty", type: "string" }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Store Settings" }) },
});
