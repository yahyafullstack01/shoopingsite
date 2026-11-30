import { notFound } from "next/navigation";
import {
  buildNewProductsData,
  generateNewProductsJsonLd,
} from "../../../new-products/page";
import NewProductsPageClient from "../../../new-products/NewProductsPageClient";
import { buildNewProductsMetadata } from "../../../seo/catalog-metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildNewProductsMetadata(locale);
}

export default async function LocaleNewProductsPage({ params, searchParams }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  const sp = await searchParams;
  const { newProducts, prefetchedProduct } = await buildNewProductsData(sp);
  const jsonLd = generateNewProductsJsonLd(newProducts, `/${locale}`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NewProductsPageClient
        newProducts={newProducts}
        prefetchedProduct={prefetchedProduct}
      />
    </>
  );
}
