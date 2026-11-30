import { notFound, redirect } from "next/navigation";
import CatalogPageClient from "../../../All-products/CatalogPageClient";
import {
  buildCatalogData,
  searchParamsToURLSearchParams,
} from "../../../All-products/page";
import { buildAllProductsMetadata } from "../../../seo/catalog-metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildAllProductsMetadata(locale);
}

export default async function LocaleAllProductsPage({ params, searchParams }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  const sp = await searchParams;
  const { pool, totalPages, pageNum, safePage, catalogPageItems, prefetchedProduct } =
    await buildCatalogData(sp);

  if (pageNum !== safePage) {
    const q = searchParamsToURLSearchParams(sp);
    q.set("page", String(safePage));
    redirect(`/${locale}/All-products?${q.toString()}`);
  }

  return (
    <CatalogPageClient
      catalogPool={pool}
      catalogTotalPages={totalPages}
      catalogPageItems={catalogPageItems}
      prefetchedProduct={prefetchedProduct}
    />
  );
}
