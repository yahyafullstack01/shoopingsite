import { getAlternates } from "./alternates";

const SITE_URL = "https://www.latore.store";

const COPY = {
  uk: {
    title: "Жіночий одяг від Latore Atelier — Харків, Франківськ",
    description:
      "Latore Atelier — український бренд жіночого одягу власного виробництва: костюми, сукні, брюки, верхній одяг. Шоуруми в Харкові та Івано-Франківську.",
    ogTitle: "Жіночий одяг від Latore Atelier",
    ogDescription:
      "Latore Atelier пропонує стильний та ексклюзивний жіночий одяг, розроблений для того, щоб ви почувалися унікально у будь-якому сезоні. Відкрийте наші колекції сьогодні!",
  },
  en: {
    title: "Women's Clothing by Latore Atelier — Kharkiv, Ivano-Frankivsk",
    description:
      "Latore Atelier — a Ukrainian women's clothing brand with its own production: suits, dresses, pants, outerwear. Showrooms in Kharkiv and Ivano-Frankivsk.",
    ogTitle: "Women's Clothing by Latore Atelier",
    ogDescription:
      "Latore Atelier offers stylish, exclusive women's clothing designed to make you feel unique in every season. Discover our collections today!",
  },
  ru: {
    title: "Женская одежда от Latore Atelier — Харьков, Ивано-Франковск",
    description:
      "Latore Atelier — украинский бренд женской одежды собственного производства: костюмы, платья, брюки, верхняя одежда. Шоурумы в Харькове и Ивано-Франковске.",
    ogTitle: "Женская одежда от Latore Atelier",
    ogDescription:
      "Latore Atelier предлагает стильную эксклюзивную женскую одежду, созданную для того, чтобы вы чувствовали себя уникально в любое время года. Откройте наши коллекции сегодня!",
  },
};

/** @param {"uk"|"en"|"ru"} locale */
export function buildHomeMetadata(locale) {
  const copy = COPY[locale] || COPY.uk;
  const alternates = getAlternates("home", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      title: copy.ogTitle,
      description: copy.ogDescription,
      url: alternates.canonical,
      type: "website",
      images: [
        {
          url: `${SITE_URL}/logo-social.jpg`,
          width: 1024,
          height: 1024,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
