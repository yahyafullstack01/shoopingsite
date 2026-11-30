import { getAlternates } from "./alternates";

const SITE_URL = "https://www.latore.store";

const COPY = {
  allProducts: {
    uk: {
      // Leads with actual product categories (same logic as the EN/RU
      // blocks below) — "сукні купити", "жіночі костюми" etc. have real
      // search volume; "всі товари" is a generic label nobody searches.
      title: "Сукні, костюми та верхній одяг | Latore Atelier",
      description:
        "Весь каталог жіночого одягу Latore Atelier — сукні, костюми, верхній одяг. Власне виробництво, доставка по всій Україні.",
    },
    en: {
      // Leads with the actual product categories people search (dresses,
      // suits, coats) rather than the generic "All Products" label —
      // same keyword-ordering logic as home-metadata.js.
      title: "Women's Dresses, Suits & Coats Online | Worldwide Shipping",
      description:
        "Shop women's dresses, suits, and outerwear from Latore Atelier — Ukrainian-made, shipped worldwide including the US and UK.",
    },
    ru: {
      title: "Весь каталог женской одежды из Украины | Доставка по Европе",
      description:
        "Весь ассортимент Latore Atelier — костюмы, платья, верхняя одежда. Украинское производство, доставка в Польшу, Германию и другие страны Европы.",
    },
  },
  topProducts: {
    uk: {
      title: "Топ продукти | Магазин жіночого одягу",
      description: "Дивіться наші найкращі товари та популярні колекції.",
    },
    en: {
      title: "Top Products | Latore Atelier Women's Clothing",
      description: "See our best-selling items and most popular collections.",
    },
    ru: {
      title: "Топ продукты | Магазин женской одежды",
      description: "Смотрите наши лучшие товары и популярные коллекции.",
    },
  },
  newProducts: {
    uk: {
      title: "Новинки | Shoopingsite",
      description: "Останні новинки нашого магазину",
    },
    en: {
      title: "New Arrivals | Latore Atelier",
      description: "The latest new arrivals from our store",
    },
    ru: {
      title: "Новинки | Latore Atelier",
      description: "Последние новинки нашего магазина",
    },
  },
};

function build(pageKey, path, locale) {
  const copy = COPY[pageKey][locale] || COPY[pageKey].uk;
  const alternates = getAlternates("path", locale, path);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    robots: "index, follow",
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: alternates.canonical,
      type: "website",
      images: [{ url: `${SITE_URL}/logo-social.jpg` }],
    },
  };
}

/** @param {"uk"|"en"|"ru"} locale */
export const buildAllProductsMetadata = (locale) =>
  build("allProducts", "/All-products", locale);

/** @param {"uk"|"en"|"ru"} locale */
export const buildTopProductsMetadata = (locale) =>
  build("topProducts", "/Top-products", locale);

/** @param {"uk"|"en"|"ru"} locale */
export const buildNewProductsMetadata = (locale) =>
  build("newProducts", "/new-products", locale);
