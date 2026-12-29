import { defineField, defineType } from "sanity";

export const vehicleModelType = defineType({
  name: "vehicleModel",
  title: "2-Wheeler & EV Models",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Brand / Model Name",
      type: "string",
      description: "e.g. Ola Electric, Ather, TVS iQube, Royal Enfield",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "segment",
      title: "Type / Segment",
      type: "string",
      description: "e.g. EV Scooter, Cruiser & ADV, Street",
    }),
    defineField({
      name: "popularModels",
      title: "Popular Models",
      type: "string",
      description: "e.g. S1 Pro, S1 Air, S1 X+",
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 10,
    }),
  ],
});
