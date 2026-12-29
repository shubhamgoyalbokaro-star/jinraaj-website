import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { sanityDataset, sanityProjectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";

export default defineConfig({
  basePath: "/studio",
  projectId: sanityProjectId,
  dataset: sanityDataset,
  title: "JINRAAJ ACCESSORIES — Admin Studio",
  schema,
  plugins: [structureTool(), visionTool()],
});
