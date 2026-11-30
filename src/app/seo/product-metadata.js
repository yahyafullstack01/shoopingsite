import { getAlternates } from "./alternates";
import { getProductSlug } from "../utils/productSlug";

const SITE_URL = "https://www.latore.store";

// alternates.js uses "uk"/"en"/"ru" (URL-segment casing); product.translations
// uses "UA"/"EN"/"RU" (existing data casing) — this is the one place both
// conventions meet, so keep the mapping here rather than duplicating it.
const LOCALE_TO_TRANSLATION_KEY = { uk: "UA", en: "EN", ru: "RU" };

const BREADCRUMB_LABELS = {
  uk: { home: "Головна", allProducts: "Всі товари" },
  en: { home: "Home", allProducts: "All products" },
  ru: { home: "Главная", allProducts: "Все товары" },
};

/** @param {"uk"|"en"|"ru"} locale */
export function buildProductMetadata(product, locale) {
  const key = LOCALE_TO_TRANSLATION_KEY[locale] || "UA";
  const name = product.translations?.[key]?.name || product.name;
  const descriptionRaw = product.translations?.[key]?.description;
  const description = Array.isArray(descriptionRaw)
    ? descriptionRaw[0]
    : descriptionRaw || `${name} — Latore Atelier`;

  const slug = getProductSlug(product);
  const alternates = getAlternates("product", locale, slug);
  const image = product.image
    ? `${SITE_URL}${typeof product.image === "string" ? product.image : ""}`
    : `${SITE_URL}/logo-social.jpg`;

  return {
    title: `${name} | Latore Atelier`,
    description,
    alternates,
    openGraph: {
      title: `${name} | Latore Atelier`,
      description,
      url: alternates.canonical,
      type: "website",
      images: [{ url: image, width: 1200, height: 1500 }],
    },
  };
}

/** @param {"uk"|"en"|"ru"} locale */
export function getBreadcrumbLabels(locale) {
  return BREADCRUMB_LABELS[locale] || BREADCRUMB_LABELS.uk;
}
