import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("outerwear");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="outerwear" searchParams={searchParams} basePath="/outerwear" />;
}
