// Shared hreflang / canonical builder for the locale-prefixed routes
// (home + product pages only — see plan: locale-prefixed SEO routing).
// Ukrainian stays the default, unprefixed URL; English and Russian live
// under /en and /ru. Every one of the three pages must list all three
// (plus x-default) so Google treats them as translations of each other
// rather than duplicate/unrelated content.

const SITE_URL = "https://www.latore.store";

function buildUrls(type, slug) {
  const suffix = type === "product" ? `/product/${slug}` : "";
  return {
    uk: `${SITE_URL}${suffix}`,
    en: `${SITE_URL}/en${suffix}`,
    ru: `${SITE_URL}/ru${suffix}`,
  };
}

/**
 * @param {"home"|"product"} type
 * @param {"uk"|"en"|"ru"} locale - the locale of the page calling this
 * @param {string} [slug] - required when type === "product"
 */
export function getAlternates(type, locale, slug) {
  const urls = buildUrls(type, slug);
  return {
    canonical: urls[locale],
    languages: {
      uk: urls.uk,
      en: urls.en,
      ru: urls.ru,
      "x-default": urls.uk,
    },
  };
}
