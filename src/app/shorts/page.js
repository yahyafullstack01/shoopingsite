import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("shorts");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="shorts" searchParams={searchParams} basePath="/shorts" />;
}
