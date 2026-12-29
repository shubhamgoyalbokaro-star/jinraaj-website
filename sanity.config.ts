import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { sanityDataset, sanityProjectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";
import { SINGLETON_TYPES, structure } from "./src/sanity/structure";

export default defineConfig({
  basePath: "/studio",
  projectId: sanityProjectId,
  dataset: sanityDataset,
  title: "JINRAAJ ACCESSORIES — Admin Studio",
  schema: {
    ...schema,
    templates: (templates) => [
      ...templates.filter((t) => !SINGLETON_TYPES.has(t.schemaType)),
      {
        id: "product-in-category",
        title: "Product in category",
        schemaType: "product",
        parameters: [{ name: "categoryId", type: "string" }],
        value: (params: { categoryId: string }) => ({
          category: { _type: "reference", _ref: params.categoryId },
          inStock: true,
          published: true,
          sizes: ["Universal Fit"],
        }),
      },
      {
        id: "product-in-subcategory",
        title: "Product in subcategory",
        schemaType: "product",
        parameters: [
          { name: "categoryId", type: "string" },
          { name: "subcategoryId", type: "string" },
        ],
        value: (params: { categoryId: string; subcategoryId: string }) => ({
          category: { _type: "reference", _ref: params.categoryId },
          subcategoryRef: { _type: "reference", _ref: params.subcategoryId, _weak: true },
          inStock: true,
          published: true,
          sizes: ["Universal Fit"],
        }),
      },
      {
        id: "subcategory-in-category",
        title: "Subcategory in category",
        schemaType: "subcategory",
        parameters: [{ name: "categoryId", type: "string" }],
        value: (params: { categoryId: string }) => ({
          category: { _type: "reference", _ref: params.categoryId },
          active: true,
          order: 10,
        }),
      },
    ],
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETON_TYPES.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
  plugins: [structureTool({ structure }), visionTool()],
});
