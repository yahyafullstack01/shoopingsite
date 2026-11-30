import { notFound, redirect } from "next/navigation";
import {
  generateProductSchema,
  generateBreadcrumbSchema,
} from "../../../../seo/product-schema";
import { buildProductMetadata, getBreadcrumbLabels } from "../../../../seo/product-metadata";
import { getProductSlug } from "../../../../utils/productSlug";
import { loadProducts, findProductBySlug } from "../../../../utils/loadProducts";
import Layout from "../../../../components/Layout";
import ProductPageClient from "../../../../product/[slug]/ProductPageClient";

const SITE_URL = "https://www.latore.store";
const LOCALE_TO_TRANSLATION_KEY = { en: "EN", ru: "RU" };

// Only /en and /ru are routed through here — Ukrainian stays unprefixed
// at the real src/app/product/[slug]/page.js. See plan: locale-prefixed
// SEO routing.
export async function generateStaticParams() {
  const products = await loadProducts();
  return ["en", "ru"].flatMap((locale) =>
    products.map((p) => ({ locale, slug: getProductSlug(p) }))
  );
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  if (locale !== "en" && locale !== "ru") return {};

  const found = await findProductBySlug(slug);
  if (!found) return {};

  return buildProductMetadata(found.product, locale);
}

export default async function LocaleProductPage({ params }) {
  const { locale, slug } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  const found = await findProductBySlug(slug);
  if (!found) notFound();

  const { product, products } = found;

  const canonicalSlug = getProductSlug(product);
  if (slug !== canonicalSlug) {
    redirect(`/${locale}/product/${canonicalSlug}`);
  }

  const translationKey = LOCALE_TO_TRANSLATION_KEY[locale];
  const breadcrumbLabels = getBreadcrumbLabels(locale);
  const productSchema = generateProductSchema(product, translationKey);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: breadcrumbLabels.home, url: `${SITE_URL}/${locale}` },
    { name: breadcrumbLabels.allProducts, url: `${SITE_URL}/All-products` },
    {
      name: product.translations?.[translationKey]?.name || product.name,
      url: `${SITE_URL}/${locale}/product/${canonicalSlug}`,
    },
  ]);

  const relatedProducts = products
    .filter((p) => p.category === product.category && String(p.id) !== String(product.id))
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Layout>
        <ProductPageClient product={product} relatedProducts={relatedProducts} />
      </Layout>
    </>
  );
}
