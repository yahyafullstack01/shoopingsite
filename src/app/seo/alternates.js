// Shared hreflang / canonical builder for the locale-prefixed routes
// (home + product pages only — see plan: locale-prefixed SEO routing).
// Ukrainian stays the default, unprefixed URL; English and Russian live
// under /en and /ru. Every one of the three pages must list all three
// (plus x-default) so Google treats them as translations of each other
// rather than duplicate/unrelated content.

const SITE_URL = "https://www.latore.store";

function buildUrls(type, slugOrPath) {
  const suffix =
    type === "product"
      ? `/product/${slugOrPath}`
      : type === "path"
        ? slugOrPath // e.g. "/All-products" — already a full root-relative path
        : "";
  return {
    uk: `${SITE_URL}${suffix}`,
    en: `${SITE_URL}/en${suffix}`,
    ru: `${SITE_URL}/ru${suffix}`,
  };
}

/**
 * @param {"home"|"product"|"path"} type - "path" is the generic case: any
 *   catalog-type page identified by its root-relative UA path, e.g.
 *   getAlternates("path", "en", "/All-products").
 * @param {"uk"|"en"|"ru"} locale - the locale of the page calling this
 * @param {string} [slugOrPath] - product slug when type === "product",
 *   or the root-relative path (e.g. "/All-products") when type === "path"
 */
export function getAlternates(type, locale, slugOrPath) {
  const urls = buildUrls(type, slugOrPath);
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
