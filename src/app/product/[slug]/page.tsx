import React from "react";
import { notFound } from "next/navigation";
import { getStorefrontData } from "@/sanity/fetchers";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamicParams = true;

export async function generateStaticParams() {
  const { products } = await getStorefrontData();
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products } = await getStorefrontData();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}
