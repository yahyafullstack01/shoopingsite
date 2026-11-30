import { readFile } from "fs/promises";
import path from "path";
import { getProductIdFromSlug } from "./productSlug";

const PRODUCTS_JSON = path.join(process.cwd(), "src/app/data/products.json");

export async function loadProducts() {
  const raw = await readFile(PRODUCTS_JSON, "utf8");
  return JSON.parse(raw);
}

export async function findProductBySlug(slug) {
  const id = getProductIdFromSlug(slug);
  if (!id) return null;
  const products = await loadProducts();
  const product = products.find((p) => String(p.id) === String(id));
  return product ? { product, products } : null;
}
