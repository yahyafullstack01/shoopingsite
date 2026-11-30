import { getAlternates } from "./alternates";

const SITE_URL = "https://www.latore.store";

const COPY = {
  uk: {
    // Was "— Харків, Франківськ" — removed: the shop delivers nationwide,
    // and naming only the two showroom cities in the title read as if
    // coverage were limited to them.
    title: "Жіночий одяг від Latore Atelier — доставка по всій Україні",
    description:
      "Latore Atelier — український бренд жіночого одягу власного виробництва: костюми, сукні, брюки, верхній одяг. Доставка по всій Україні. Шоуруми в Харкові та Івано-Франківську.",
    ogTitle: "Жіночий одяг від Latore Atelier",
    ogDescription:
      "Latore Atelier пропонує стильний та ексклюзивний жіночий одяг, розроблений для того, щоб ви почувалися унікально у будь-якому сезоні. Відкрийте наші колекції сьогодні!",
  },
  en: {
    // Targeted at US/UK buyers — leads with the generic, higher-volume
    // search term ("Women's Clothing Brand") rather than "Ukrainian",
    // which narrows the audience when it's the first word. "Ukrainian"
    // stays as a differentiator later in the title/description, not the
    // lead keyword. "Worldwide shipping" is likewise what this audience
    // actually searches on, not a literal translation of the UA
    // showroom-location copy (which doesn't matter to them).
    title: "Women's Clothing Brand | Ukrainian Design, Worldwide Shipping",
    description:
      "Shop women's suits, dresses, and outerwear from Latore Atelier — a Ukrainian clothing brand with our own production. Worldwide shipping including the US and UK.",
    ogTitle: "Women's Clothing Brand | Ukrainian Design, Worldwide Shipping",
    ogDescription:
      "Latore Atelier offers stylish, exclusive women's clothing designed to make you feel unique in every season. We ship worldwide — discover our collections today!",
  },
  ru: {
    // Targeted at the Russian-speaking diaspora across Europe — "доставка
    // по всей Европе" is what this audience actually searches, not the
    // Kharkiv/Ivano-Frankivsk showroom copy that only matters locally.
    title: "Женская одежда из Украины | Доставка по всей Европе — Latore Atelier",
    description:
      "Latore Atelier — украинский бренд женской одежды собственного производства. Костюмы, платья, верхняя одежда. Доставляем в Польшу, Германию и другие страны Европы.",
    ogTitle: "Женская одежда из Украины | Доставка по всей Европе",
    ogDescription:
      "Latore Atelier предлагает стильную эксклюзивную женскую одежду, созданную для того, чтобы вы чувствовали себя уникально в любое время года. Доставляем по всей Европе!",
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
