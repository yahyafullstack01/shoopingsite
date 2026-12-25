export const categoryKeys = [
  "all", "new-year", "new", "top-products", "costumes", "dresses", "shirts", "skirts",
  "sweaters", "pants", "jackets", "tops", "outerwear", "shorts"
];

// The 10 real clothing categories that have their own dedicated route
// (src/app/[category]/page.js) — "all", "new", "top-products" stay
// query-param filters on /All-products, they have no dedicated page.
export const dedicatedCategoryKeys = [
  "costumes", "dresses", "shirts", "skirts",
  "sweaters", "pants", "jackets", "tops", "outerwear", "shorts",
];

/**
 * Root-relative path (no locale prefix) for a category link.
 * @param {string} key — category key, e.g. "dresses"
 * @returns {string} — e.g. "/dresses", or "/All-products?category=new" for
 *   categories without a dedicated page (including "all")
 */
export const getCategoryPath = (key) => {
  const slug = (key || "").toLowerCase();
  if (!slug || slug === "all") return "/All-products";
  if (slug === "new-year") return "/new-year-offers";
  if (dedicatedCategoryKeys.includes(slug)) return `/${slug}`;
  return `/All-products?category=${slug}`;
};

/**
 * Перекладає ключ категорії (наприклад "dresses") у відповідну мову
 * @param {string} key — ключ категорії
 * @param {function} translateList — функція з useLanguage()
 * @returns {string} — перекладене значення
 */
export const translateCategory = (key, translateList) => {
  const categories = translateList("Filtersidebar", "Categories");
  const index = categoryKeys.indexOf(key?.toLowerCase());
  if (index === -1 || !Array.isArray(categories)) return key;
  return categories[index] ?? key;
};
