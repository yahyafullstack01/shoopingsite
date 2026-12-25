"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "../../Functions/useLanguage";
import { handleContactButtonClick } from "../../utils/products";
import { getProductImageSrc } from "../../utils/productData";
import { getSessionId } from "../../utils/session";
import { getBackendBaseUrl } from "../../utils/backendUrl";
import { pushDataLayerEvent, toGtmItem } from "../../utils/gtm";
import PaginatedProducts from "../../components/PaginatedProducts/PaginatedProducts";
import Toast from "../../components/ToastCart/Toast";
import products from "../../data/products";

const ProductBanner = dynamic(() => import("../../components/products/ProductBanner"));

export default function OffersInfo() {
  const { translateList, language } = useLanguage();
  const isUA = language === "UA";
  const menuItems = translateList("SpecialOffers", "header") || [];
  const router = useRouter();
  const searchParams = useSearchParams();

  const specialOffers = products.filter((product) => product.isSpecialOffer === true);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [lastProduct, setLastProduct] = useState(null);

  // беремо id з URL: /special-offers?product=219
  const productId = searchParams.get("product");

  useEffect(() => {
    if (productId) {
      const found = products.find((p) => String(p.id) === productId);
      setSelectedProduct(found || null);
    } else {
      setSelectedProduct(null);
    }
  }, [productId]);

  const handleProductClick = (product) => {
    router.push(`/special-offers?product=${product.id}`, { scroll: false });
    setSelectedProduct(product);
  };

  const onContactClick = (selectedColor, selectedSize, quantity) => {
    if (selectedProduct) {
      handleContactButtonClick(router, selectedProduct, selectedColor, selectedSize, quantity, language);
    }
  };

  const handleCloseBanner = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("product");
    const query = params.toString();
    router.push(query ? `/special-offers?${query}` : "/special-offers", { scroll: false });
    setSelectedProduct(null);
  };

  // Same shape/behavior as AllProducts.jsx — keeps cart logic consistent
  // across every listing page on the site.
  const handleAddToCart = async (arg) => {
    const sessionId = getSessionId();
    if (!sessionId) {
      alert(isUA ? "Не вдалося створити сесію. Спробуйте оновити сторінку." : "Could not create a session. Please refresh.");
      return;
    }

    const product = arg?.product || arg;
    const chosenColor = arg?.selectedColor || "";
    const chosenSize = arg?.selectedSize || "";
    const quantity = arg?.quantity || 1;
    const name = product?.name || product?.title || "Unnamed Product";
    const toNum = (v) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;

    let listPrice;
    let salePrice = null;
    if (product?.oldPrice != null && toNum(product.oldPrice) > toNum(product.price)) {
      listPrice = toNum(product.oldPrice);
      salePrice = toNum(product.price);
    } else if (
      product?.discountPrice != null &&
      toNum(product.discountPrice) > 0 &&
      toNum(product.discountPrice) < toNum(product.price)
    ) {
      listPrice = toNum(product.price);
      salePrice = toNum(product.discountPrice);
    } else {
      listPrice = toNum(product?.price);
    }
    const price = listPrice.toFixed(2);
    const discountPrice = salePrice != null ? salePrice.toFixed(2) : null;

    try {
      const res = await fetch(`${getBackendBaseUrl()}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          productId: product?.id || "unknown",
          name,
          price,
          discountPrice,
          color: chosenColor,
          size: chosenSize,
          quantity,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || res.statusText || "Cart error");
      }
      pushDataLayerEvent("add_to_cart", {
        currency: "UAH",
        value: Number(discountPrice || price) * quantity,
        items: [
          toGtmItem(
            { productId: product?.id, name, price: discountPrice || price },
            { quantity, item_variant: chosenColor, item_size: chosenSize }
          ),
        ],
      });
      setLastProduct({
        name,
        price: discountPrice || price,
        image: getProductImageSrc(product?.image),
        quantity,
      });
      setShowToast(true);
    } catch (err) {
      console.error("❌ Add to cart error:", err);
      alert(isUA ? "Помилка при додаванні в корзину" : "Error adding to cart");
    }
  };

  return (
    <div className="bg-gray-100 text-black dark:bg-black dark:text-white min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:underline">
                {isUA ? "Головна" : "Home"}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-gray-700 dark:text-gray-200" aria-current="page">
              {menuItems[0] || (isUA ? "Спеціальні пропозиції" : "Special offers")}
            </li>
          </ol>
        </nav>

        {selectedProduct && (
          <ProductBanner
            selectedProduct={selectedProduct}
            handleContactButtonClick={onContactClick}
            onClose={handleCloseBanner}
            handleAddToCart={handleAddToCart}
          />
        )}

        <header className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-semibold">
            {menuItems[0] || (isUA ? "Спеціальні пропозиції" : "Special offers")}
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-400 sm:text-base">
            {menuItems[1] ||
              (isUA
                ? "Обмежені пропозиції на обрані товари — поки вони є в наявності."
                : "Limited-time deals on selected items — while stock lasts.")}
          </p>
          <p className="mt-4 text-sm text-gray-700 dark:text-gray-400">
            {specialOffers.length} {menuItems[2] || (isUA ? "товарів" : "products")}
          </p>
        </header>

        <section aria-labelledby="special-offers-list">
          <h2 id="special-offers-list" className="sr-only">
            {menuItems[2] || (isUA ? "Спеціальні пропозиції" : "Special offers")}
          </h2>

          {specialOffers.length === 0 ? (
            <p className="rounded-2xl bg-white px-6 py-10 text-center text-gray-600 shadow-sm dark:bg-neutral-900 dark:text-gray-300">
              {isUA
                ? "Зараз немає активних спеціальних пропозицій. Перевірте пізніше."
                : "There are no active special offers right now. Check back soon."}
            </p>
          ) : (
            <PaginatedProducts
              products={specialOffers}
              productsPerPage={12}
              onProductClick={handleProductClick}
              onAddToCart={handleAddToCart}
            />
          )}

          {showToast && lastProduct && (
            <Toast product={lastProduct} onClose={() => setShowToast(false)} />
          )}
        </section>
      </div>
    </div>
  );
}
