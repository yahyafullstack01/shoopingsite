import { getCategoryPageMetadata, CategoryPageBody } from "../utils/categoryPageShared";

export const metadata = getCategoryPageMetadata("sweaters");

export default function Page({ searchParams }) {
  return <CategoryPageBody slug="sweaters" searchParams={searchParams} basePath="/sweaters" />;
}
