import { notFound } from "next/navigation";
import TopProductsPageClient from "../../../Top-products/TopProductsPageClient";
import { buildTopProductsMetadata } from "../../../seo/catalog-metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildTopProductsMetadata(locale);
}

export default async function LocaleTopProductsPage({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  return <TopProductsPageClient />;
}
