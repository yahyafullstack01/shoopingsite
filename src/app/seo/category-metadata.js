import { getCategorySEO } from "./category-seo";
import { getAlternates } from "./alternates";

const SITE_URL = "https://www.latore.store";

// category-seo.js already has human-written, keyword-led UA/EN copy for
// these 10 categories — this RU block matches that style/structure.
// Flag for native-speaker review, same as other RU copy added this session.
const RU_COPY = {
  dresses: {
    title: "Женские Платья Украина | Latore Atelier - Купить Элегантные Платья",
    description:
      "Элегантные женские платья от Latore Atelier ✓ Украинский производитель ✓ Индивидуальный пошив ✓ Платья на любой случай ✓ Доставка по Украине и Европе",
  },
  costumes: {
    title: "Женские Костюмы Украина | Latore Atelier - Деловая Одежда для Женщин",
    description:
      "Изысканные женские костюмы от Latore Atelier ✓ Шерстяные костюмы ✓ Брючные костюмы ✓ Офисный стиль ✓ Индивидуальный пошив",
  },
  tops: {
    title: "Женские Топы и Блузки | Latore Atelier - Стильные Топы Украина",
    description:
      "Стильные женские топы, блузки и рубашки от Latore Atelier ✓ Праздничные топы с пайетками ✓ Классические блузки ✓ Доставка по Украине и Европе",
  },
  pants: {
    title: "Женские Брюки | Latore Atelier - Классические и Кожаные Брюки Украина",
    description:
      "Качественные женские брюки от Latore Atelier ✓ Классические брюки ✓ Кожаные брюки ✓ Шерстяные брюки ✓ Индивидуальный пошив",
  },
  skirts: {
    title: "Женские Юбки | Latore Atelier - Элегантные Юбки Украина",
    description:
      "Элегантные женские юбки от Latore Atelier ✓ Юбка миди ✓ Кожаные юбки ✓ Классические юбки ✓ Доставка по Украине и Европе",
  },
  jackets: {
    title: "Женские Жакеты | Latore Atelier - Элегантные Пиджаки Украина",
    description:
      "Стильные женские жакеты и пиджаки от Latore Atelier ✓ Классические жакеты ✓ Шерстяные пиджаки ✓ Индивидуальный пошив",
  },
  outerwear: {
    title: "Женская Верхняя Одежда | Latore Atelier - Пальто, Бомберы Украина",
    description:
      "Качественная женская верхняя одежда от Latore Atelier ✓ Бомберы ✓ Пальто ✓ Кардиганы ✓ Собственное производство",
  },
  sweaters: {
    title: "Женские Свитеры | Latore Atelier - Купить Свитеры Украина",
    description:
      "Тёплые женские свитеры от Latore Atelier ✓ Шерстяные свитеры ✓ Свитеры с люрексом ✓ Мягкие свитеры ✓ Доставка по Украине и Европе",
  },
  shirts: {
    title: "Женские Рубашки | Latore Atelier - Стильные Рубашки Украина",
    description:
      "Элегантные женские рубашки от Latore Atelier ✓ Классические рубашки ✓ Батистовые рубашки ✓ Офисные рубашки ✓ Доставка по Украине и Европе",
  },
  shorts: {
    title: "Женские Шорты | Latore Atelier - Стильные Шорты Украина",
    description:
      "Стильные женские шорты от Latore Atelier ✓ Классические шорты ✓ Летние шорты ✓ Доставка по Украине и Европе",
  },
};

const LOCALE_TO_LANGUAGE_KEY = { uk: "UA", en: "EN" };

/** @param {string} slug - category key, e.g. "dresses"
 *  @param {"uk"|"en"|"ru"} locale */
export function buildCategoryMetadata(slug, locale) {
  const key = slug.toLowerCase();
  const alternates = getAlternates("path", locale, `/${key}`);

  if (locale === "ru") {
    const copy = RU_COPY[key];
    if (copy) {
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
  }

  const languageKey = LOCALE_TO_LANGUAGE_KEY[locale] || "UA";
  const seo = getCategorySEO(key, languageKey);

  return {
    title: seo.title,
    description: seo.description,
    alternates,
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: alternates.canonical,
      type: "website",
      images: [{ url: `${SITE_URL}/logo-social.jpg` }],
    },
  };
}
