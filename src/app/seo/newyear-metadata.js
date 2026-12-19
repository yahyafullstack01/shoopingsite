import { getAlternates } from "./alternates";

const SITE_URL = "https://www.latore.store";

const COPY = {
  uk: {
    title: "Новорічна колекція 2027 | Latore Atelier",
    description:
      "Новорічна колекція Latore Atelier — святкові образи власного виробництва. Доставка по всій Україні.",
  },
  en: {
    title: "New Year 2027 Collection | Latore Atelier — Worldwide Shipping",
    description:
      "Shop the New Year 2027 collection from Latore Atelier — festive looks, Ukrainian-made. We ship worldwide including the US and UK.",
  },
  ru: {
    title: "Коллекция Новый год 2027 | Latore Atelier",
    description:
      "Новогодняя коллекция Latore Atelier — праздничные образы собственного производства. Доставляем в Польшу, Германию и другие страны Европы.",
  },
};

/** @param {"uk"|"en"|"ru"} locale */
export function buildNewYearMetadata(locale) {
  const copy = COPY[locale] || COPY.uk;
  const alternates = getAlternates("path", locale, "/new-year-offers");

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: alternates.canonical,
      type: "website",
      images: [{ url: `${SITE_URL}/logo-social.jpg` }],
    },
  };
}
