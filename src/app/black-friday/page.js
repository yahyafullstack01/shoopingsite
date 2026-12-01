import { redirect } from "next/navigation";

// Sale ended — old links/ads pointing here now land on the live catalog
// instead of a dead/empty page. See: Black Friday cleanup.
export default function BlackFridayPage() {
  redirect("/All-products");
}
