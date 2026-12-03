import { notFound, redirect, permanentRedirect } from "next/navigation";
import CatalogPageClient from "../../../All-products/CatalogPageClient";
import {
  buildCatalogData,
  searchParamsToURLSearchParams,
} from "../../../All-products/page";
import { buildAllProductsMetadata } from "../../../seo/catalog-metadata";
import { dedicatedCategoryKeys } from "../../../utils/categoryTranslation";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildAllProductsMetadata(locale);
}

export default async function LocaleAllProductsPage({ params, searchParams }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  const sp = await searchParams;

  const categoryParam = (sp?.category ?? "").toString().toLowerCase();
  if (dedicatedCategoryKeys.includes(categoryParam)) {
    const q = searchParamsToURLSearchParams(sp);
    q.delete("category");
    const qs = q.toString();
    permanentRedirect(`/${locale}/${categoryParam}${qs ? `?${qs}` : ""}`);
  }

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
