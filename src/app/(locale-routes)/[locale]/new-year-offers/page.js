import { notFound } from "next/navigation";
import NewYearOffersPageClient from "../../../new-year-offers/NewYearOffersPageClient";
import { buildNewYearMetadata } from "../../../seo/newyear-metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildNewYearMetadata(locale);
}

export default async function LocaleNewYearOffersPage({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  return <NewYearOffersPageClient />;
}
