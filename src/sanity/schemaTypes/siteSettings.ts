import { defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Store Settings",
  type: "document",
  fields: [
    defineField({ name: "brandName", title: "Brand Name", type: "string", initialValue: "JINRAAJ" }),
    defineField({ name: "legalName", title: "Legal / Company Name", type: "string", initialValue: "Jain Sons Enterprises" }),
    defineField({ name: "tagline", title: "Header Tagline", type: "string", initialValue: "2-Wheeler & EV Parts" }),
    defineField({ name: "phonePrimary", title: "Primary Phone", type: "string" }),
    defineField({ name: "phoneSecondary", title: "Secondary Phone", type: "string" }),
    defineField({ name: "whatsappNumber", title: "WhatsApp Number (with 91, no +)", type: "string" }),
    defineField({ name: "email", title: "Contact Email", type: "string" }),
    defineField({ name: "address", title: "Warehouse / Store Address", type: "string" }),
    defineField({ name: "hours", title: "Business Hours", type: "string" }),
    defineField({ name: "freeShippingThreshold", title: "Free Shipping Threshold (₹)", type: "number", initialValue: 2999 }),
  ],
});
