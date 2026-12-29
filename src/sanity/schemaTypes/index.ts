import { type SchemaTypeDefinition } from "sanity";
import { categoryType } from "./category";
import { productType } from "./product";
import { vehicleModelType } from "./vehicleModel";
import { homeSectionType } from "./homeSection";
import { siteSettingsType } from "./siteSettings";
import { brandType } from "./brand";
import { subcategoryType } from "./subcategory";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    categoryType,
    subcategoryType,
    productType,
    vehicleModelType,
    homeSectionType,
    siteSettingsType,
    brandType,
  ],
};
