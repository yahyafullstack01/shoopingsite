import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("pants");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="pants" searchParams={searchParams} basePath="/pants" />;
}
