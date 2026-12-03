import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("shirts");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="shirts" searchParams={searchParams} basePath="/shirts" />;
}
