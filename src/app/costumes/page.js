import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("costumes");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="costumes" searchParams={searchParams} basePath="/costumes" />;
}
