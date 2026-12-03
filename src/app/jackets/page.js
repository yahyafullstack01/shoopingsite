import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("jackets");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="jackets" searchParams={searchParams} basePath="/jackets" />;
}
