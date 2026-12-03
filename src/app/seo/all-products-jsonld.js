import { getProductImageSrc } from "../utils/productData";
import { getCategoryPath } from "../utils/categoryTranslation";

function categoryProductUrl(product) {
  const rawPath = getCategoryPath(String(product.category || "").toLowerCase());
  const [pathOnly, existingQuery] = rawPath.split("?");
  const p = new URLSearchParams(existingQuery || "");
  p.set("product", String(product.id));
  return `https://www.latore.store${pathOnly}?${p.toString()}`;
}

const generateProductsJsonLd = (products) => {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((product, index) => {
      const imgSrc = getProductImageSrc(product.image);
      return {
      "@type": "ListItem",
      position: index + 1,
      url: categoryProductUrl(product),
      name: product.translations?.EN?.name || "Unnamed Product", // Назва продукту
      image: {
        "@type": "ImageObject",
        url: imgSrc.startsWith("http") ? imgSrc : `https://www.latore.store${imgSrc}`,
        width: 1200, // Рекомендована ширина
        height: 628, // Рекомендована висота
        caption: product.translations?.EN?.name || "Unnamed Product", // Альтернативний текст
      },
      description: product.translations?.EN?.description || "No description available", // Опис продукту
    
    };
    }),
  };
};

export default generateProductsJsonLd;