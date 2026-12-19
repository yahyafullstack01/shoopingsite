import { buildNewYearMetadata } from "../seo/newyear-metadata";
import NewYearOffersPageClient from "./NewYearOffersPageClient";

export const metadata = buildNewYearMetadata("uk");

export default function NewYearOffersPage() {
  return <NewYearOffersPageClient />;
}
