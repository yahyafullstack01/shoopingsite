import { buildTopProductsMetadata } from "../seo/catalog-metadata";
import TopProductsPageClient from "./TopProductsPageClient";

export const metadata = buildTopProductsMetadata("uk");

export default function TopProductspage() {
  return <TopProductsPageClient />;
}
