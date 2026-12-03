import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("tops");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="tops" searchParams={searchParams} basePath="/tops" />;
}
