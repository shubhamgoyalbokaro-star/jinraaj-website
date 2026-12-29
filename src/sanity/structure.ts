import type { StructureResolver } from "sanity/structure";

export const SINGLETON_TYPES = new Set(["siteSettings"]);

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
        .title("Products")
        .child(
          S.list()
            .title("Products")
            .items([
              S.listItem()
                .title("All Products")
                .child(S.documentTypeList("product").title("All Products")),
              S.listItem()
                .title("By Category")
                .child(
                  S.documentTypeList("category")
                    .title("Pick a Category")
                    .child((categoryId) =>
                      S.documentList()
                        .title("Products")
                        .schemaType("product")
                        .filter('_type == "product" && category._ref == $categoryId')
                        .params({ categoryId })
                        .initialValueTemplates([
                          S.initialValueTemplateItem("product-in-category", { categoryId }),
                        ])
                    )
                ),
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
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("brand").title("Brands"),
      S.divider(),
      S.documentTypeListItem("homeSection").title("Homepage Sections"),
      S.documentTypeListItem("vehicleModel").title("2-Wheeler & EV Models"),
    ]);
