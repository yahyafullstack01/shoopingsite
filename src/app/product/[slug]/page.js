import { notFound, redirect } from "next/navigation";
import {
  generateProductSchema,
  generateBreadcrumbSchema,
} from "../../seo/product-schema";
import { buildProductMetadata, getBreadcrumbLabels } from "../../seo/product-metadata";
import { getProductSlug } from "../../utils/productSlug";
import { loadProducts, findProductBySlug } from "../../utils/loadProducts";
import Layout from "../../components/Layout";
import ProductPageClient from "./ProductPageClient";

const SITE_URL = "https://www.latore.store";

export async function generateStaticParams() {
  const products = await loadProducts();
  return products.map((p) => ({ slug: getProductSlug(p) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = await findProductBySlug(slug);
  if (!found) return {};

  const { product } = found;
  return buildProductMetadata(product, "uk");
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const found = await findProductBySlug(slug);
  if (!found) notFound();

  const { product, products } = found;

  // Keep the id-based lookup forgiving, but canonicalize the URL text —
  // avoids duplicate-content pages if a product name changes later.
  const canonicalSlug = getProductSlug(product);
  if (slug !== canonicalSlug) {
    redirect(`/product/${canonicalSlug}`);
  }

  const breadcrumbLabels = getBreadcrumbLabels("uk");
  const productSchema = generateProductSchema(product, "UA");
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: breadcrumbLabels.home, url: SITE_URL },
    { name: breadcrumbLabels.allProducts, url: `${SITE_URL}/All-products` },
    {
      name: product.translations?.UA?.name || product.name,
      url: `${SITE_URL}/product/${canonicalSlug}`,
    },
  ]);

  const relatedProducts = products
    .filter((p) => p.category === product.category && String(p.id) !== String(product.id))
    .slice(0, 4);

  return (
    <>
      {/* Plain <script> (not next/script) — this must be in the initial
          server HTML for every crawler, not injected after hydration. */}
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
