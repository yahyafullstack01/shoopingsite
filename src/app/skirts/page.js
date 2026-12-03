import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("skirts");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="skirts" searchParams={searchParams} basePath="/skirts" />;
}
