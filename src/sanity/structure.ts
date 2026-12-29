import type { StructureBuilder, StructureResolver } from "sanity/structure";

export const SINGLETON_TYPES = new Set(["siteSettings"]);

const productsInSubcategory = (S: StructureBuilder, categoryId: string) => (subcategoryId: string) =>
  S.documentList()
    .title("Products")
    .schemaType("product")
    .filter('_type == "product" && subcategoryRef._ref == $subcategoryId')
    .params({ subcategoryId })
    .initialValueTemplates([
      S.initialValueTemplateItem("product-in-subcategory", { categoryId, subcategoryId }),
    ]);

const categoryWorkspace = (S: StructureBuilder) => (categoryId: string) =>
  S.list()
    .title("Category")
    .items([
      S.listItem()
        .title("Edit category details")
        .child(S.document().schemaType("category").documentId(categoryId)),
      S.listItem()
        .title("Subcategories")
        .child(
          S.documentList()
            .title("Subcategories")
            .schemaType("subcategory")
            .filter('_type == "subcategory" && category._ref == $categoryId')
            .params({ categoryId })
            .defaultOrdering([{ field: "order", direction: "asc" }])
            .initialValueTemplates([S.initialValueTemplateItem("subcategory-in-category", { categoryId })])
            .child(productsInSubcategory(S, categoryId))
        ),
      S.listItem()
        .title("All products in this category")
        .child(
          S.documentList()
            .title("Products")
            .schemaType("product")
            .filter('_type == "product" && category._ref == $categoryId')
            .params({ categoryId })
            .initialValueTemplates([S.initialValueTemplateItem("product-in-category", { categoryId })])
        ),
      S.listItem()
        .title("Products without a subcategory")
        .child(
          S.documentList()
            .title("No subcategory yet")
            .schemaType("product")
            .filter('_type == "product" && category._ref == $categoryId && !defined(subcategoryRef)')
            .params({ categoryId })
        ),
    ]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("JINRAAJ Admin")
    .items([
      S.listItem()
        .title("Store Settings (phone, WhatsApp, address, SEO)")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings").title("Store Settings")),
      S.divider(),
      S.listItem()
        .title("Categories & Subcategories")
        .child(
          S.documentTypeList("category")
            .title("Categories")
            .defaultOrdering([{ field: "order", direction: "asc" }])
            .child(categoryWorkspace(S))
        ),
      S.listItem()
        .title("Products")
        .child(
          S.list()
            .title("Products")
            .items([
              S.listItem()
                .title("All Products")
                .child(S.documentTypeList("product").title("All Products")),
              S.listItem()
                .title("By Brand")
                .child(
                  S.documentTypeList("brand")
                    .title("Pick a Brand")
                    .child((brandId) =>
                      S.documentList()
                        .title("Products")
                        .schemaType("product")
                        .filter('_type == "product" && brand._ref == $brandId')
                        .params({ brandId })
                    )
                ),
              S.divider(),
              S.listItem()
                .title("Missing Price")
                .child(
                  S.documentList()
                    .title("Products without a price")
                    .schemaType("product")
                    .filter('_type == "product" && (!defined(price) || price == 0)')
                ),
              S.listItem()
                .title("Hidden / Out of Stock")
                .child(
                  S.documentList()
                    .title("Hidden or out of stock")
                    .schemaType("product")
                    .filter('_type == "product" && (published == false || inStock == false)')
                ),
            ])
        ),
      S.documentTypeListItem("subcategory").title("All Subcategories"),
      S.documentTypeListItem("brand").title("Brands"),
      S.divider(),
      S.documentTypeListItem("homeSection").title("Homepage Sections"),
      S.documentTypeListItem("vehicleModel").title("2-Wheeler & EV Models"),
    ]);
