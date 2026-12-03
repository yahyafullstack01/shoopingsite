import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("dresses");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="dresses" searchParams={searchParams} basePath="/dresses" />;
}
