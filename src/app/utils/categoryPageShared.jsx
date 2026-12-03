import { redirect } from "next/navigation";
import CatalogPageClient from "../All-products/CatalogPageClient";
import {
  buildCatalogData,
  searchParamsToURLSearchParams,
} from "../All-products/page";
import { buildCategoryMetadata } from "../seo/category-metadata";

// Shared by the 10 static category routes (src/app/dresses/page.js, etc.)
// and the /en, /ru locale variant (src/app/(locale-routes)/[locale]/[category]/page.js).
// A real top-level dynamic [category] segment can't coexist with the
// top-level [locale] segment from (locale-routes) — Next.js requires one
// dynamic param name per position — so the UA pages are 10 literal static
// folders instead, each just supplying its own slug to this shared logic.

/** @param {string} slug @param {"uk"|"en"|"ru"} [locale] */
export function getCategoryPageMetadata(slug, locale = "uk") {
  return buildCategoryMetadata(slug, locale);
}

/** @param {{slug: string, searchParams: Promise<object>, basePath: string}} props */
export async function CategoryPageBody({ slug, searchParams, basePath }) {
  const sp = await searchParams;
  const { pool, totalPages, pageNum, safePage, catalogPageItems, prefetchedProduct } =
    await buildCatalogData({ ...sp, category: slug });

  if (pageNum !== safePage) {
    const q = searchParamsToURLSearchParams(sp);
    q.set("page", String(safePage));
    redirect(`${basePath}?${q.toString()}`);
  }

  return (
    <CatalogPageClient
      catalogPool={pool}
      catalogTotalPages={totalPages}
      catalogPageItems={catalogPageItems}
      prefetchedProduct={prefetchedProduct}
      category={slug}
      categoryMode="path"
      basePath={basePath}
    />
  );
}
