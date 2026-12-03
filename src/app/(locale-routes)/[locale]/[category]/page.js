import { notFound, redirect } from "next/navigation";
import CatalogPageClient from "../../../All-products/CatalogPageClient";
import {
  buildCatalogData,
  searchParamsToURLSearchParams,
} from "../../../All-products/page";
import { buildCategoryMetadata } from "../../../seo/category-metadata";
import { dedicatedCategoryKeys } from "../../../utils/categoryTranslation";

export function generateStaticParams() {
  return ["en", "ru"].flatMap((locale) =>
    dedicatedCategoryKeys.map((category) => ({ locale, category }))
  );
}

export async function generateMetadata({ params }) {
  const { locale, category } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  if (!dedicatedCategoryKeys.includes(category)) return {};
  return buildCategoryMetadata(category, locale);
}

export default async function LocaleCategoryPage({ params, searchParams }) {
  const { locale, category } = await params;
  if (locale !== "en" && locale !== "ru") notFound();
  if (!dedicatedCategoryKeys.includes(category)) notFound();

  const sp = await searchParams;
  const { pool, totalPages, pageNum, safePage, catalogPageItems, prefetchedProduct } =
    await buildCatalogData({ ...sp, category });

  if (pageNum !== safePage) {
    const q = searchParamsToURLSearchParams(sp);
    q.set("page", String(safePage));
    redirect(`/${locale}/${category}?${q.toString()}`);
  }

  return (
    <CatalogPageClient
      catalogPool={pool}
      catalogTotalPages={totalPages}
      catalogPageItems={catalogPageItems}
      prefetchedProduct={prefetchedProduct}
      category={category}
      categoryMode="path"
      basePath={`/${locale}/${category}`}
    />
  );
}
