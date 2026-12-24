"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { FaChevronLeft, FaChevronRight, FaMinus, FaPlus } from "react-icons/fa";
import { useLanguage } from "../../Functions/useLanguage";
import { getProductImageSrc } from "../../utils/productData";
import { getCategoryPath } from "../../utils/categoryTranslation";
import { useLocalePrefix, withLocale } from "../../utils/localePath";
import { getSessionId } from "../../utils/session";
import { getBackendBaseUrl } from "../../utils/backendUrl";
import { pushDataLayerEvent, toGtmItem } from "../../utils/gtm";
import {
  ProductColorSwatches,
  ProductSizeButtons,
} from "../../components/ProductOptionPickers/ProductOptionPickers";
import ProductCard from "../../components/products/ProductCard";

const QuickAddModal = dynamic(() => import("../../components/QuickAddModal/QuickAddModal"));

const MAX_GALLERY = 8;

function collectGallery(product) {
  const list = [];
  const push = (media) => {
    const src = getProductImageSrc(media);
    if (src && !list.includes(src) && !src.endsWith(".mp4")) list.push(src);
  };
  if (product?.image) push(product.image);
  if (Array.isArray(product?.images)) product.images.forEach(push);
  return list.slice(0, MAX_GALLERY);
}

export default function ProductPageClient({ product, relatedProducts = [] }) {
  const { language, translateList } = useLanguage();
  const localePrefix = useLocalePrefix();
  const isUA = language === "UA";

  const [selectedColor, setSelectedColor] = useState(() => {
    const initialColors = product.translations?.[language]?.colors || product.colors || [];
    return initialColors.length === 1 ? initialColors[0] : "";
  });
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [colorError, setColorError] = useState("");
  const [sizeError, setSizeError] = useState("");
  const [slide, setSlide] = useState(0);
  const [status, setStatus] = useState(null); // "success" | "error" | null
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [quickAddProduct, setQuickAddProduct] = useState(null);

  const menuItems = translateList("Catalogues", "header") || [];
  const formT = translateList("home", "infoForm") || {};
  const addToCartLabel =
    formT.addToCart || (isUA ? "ДОДАТИ В КОШИК" : "ADD TO CART");

  const translatedName =
    product.translations?.[language]?.name || product.name;
  const translatedCategory =
    product.translations?.[language]?.category || product.category;
  const translatedColors =
    product.translations?.[language]?.colors || product.colors || [];
  const translatedDescriptionRaw = product.translations?.[language]?.description;
  const descriptionParagraphs = Array.isArray(translatedDescriptionRaw)
    ? translatedDescriptionRaw
    : translatedDescriptionRaw
      ? [translatedDescriptionRaw]
      : [];
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];

  const gallery = useMemo(() => collectGallery(product), [product]);
  const safeGallery = gallery.length > 0 ? gallery : [getProductImageSrc(product.image)];
  const displayGallery = safeGallery;

  // Optional per-color image sets: product.colorImages is an array aligned by
  // position to the colors array (same order in every language translation),
  // e.g. colorImages[0] = images for the first color, colorImages[1] = second.
  // Images stay all visible in the gallery — selecting a color just jumps the
  // main slide to that color's first photo, and browsing the gallery updates
  // the selected color to match whichever photo is showing.
  const resolvedColorImages = useMemo(() => {
    if (!Array.isArray(product.colorImages)) return null;
    return product.colorImages.map((imgs) =>
      Array.isArray(imgs) ? imgs.map(getProductImageSrc) : []
    );
  }, [product.colorImages]);

  const slideToColorIndex = useCallback(
    (slideIdx) => {
      if (!resolvedColorImages) return -1;
      const src = displayGallery[slideIdx];
      return resolvedColorImages.findIndex((imgs) => imgs.includes(src));
    },
    [resolvedColorImages, displayGallery]
  );

  const firstSlideForColorIndex = useCallback(
    (colorIdx) => {
      if (!resolvedColorImages || !resolvedColorImages[colorIdx]?.length) return -1;
      const firstSrc = resolvedColorImages[colorIdx][0];
      const idx = displayGallery.indexOf(firstSrc);
      return idx;
    },
    [resolvedColorImages, displayGallery]
  );

  const price = product?.discountPrice ?? product?.price;
  const oldPrice = product?.discountPrice ? product?.price : null;

  useEffect(() => {
    pushDataLayerEvent("view_item", {
      currency: "UAH",
      value: Number(price) || 0,
      items: [toGtmItem({ ...product, productId: product.id, price })],
    });
    // Fires once per product page load; `price` doesn't change after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const goToSlide = useCallback(
    (i) => {
      setSlide(i);
      const matchedColorIdx = slideToColorIndex(i);
      if (matchedColorIdx >= 0) {
        const matchedColor = translatedColors[matchedColorIdx];
        if (matchedColor) setSelectedColor(matchedColor);
      }
    },
    [slideToColorIndex, translatedColors]
  );

  const go = useCallback(
    (dir) => {
      setSlide((i) => {
        const next = (i + dir + displayGallery.length) % displayGallery.length;
        const matchedColorIdx = slideToColorIndex(next);
        if (matchedColorIdx >= 0) {
          const matchedColor = translatedColors[matchedColorIdx];
          if (matchedColor) setSelectedColor(matchedColor);
        }
        return next;
      });
    },
    [displayGallery.length, slideToColorIndex, translatedColors]
  );

  // Same request shape AllProducts.jsx already sends to the backend —
  // reused here and for the related-products cards below.
  const postToCart = async ({ product: p, selectedColor: color, selectedSize: size, quantity: qty }) => {
    const sessionId = getSessionId();
    if (!sessionId) {
      alert(isUA ? "Не вдалося створити сесію. Спробуйте оновити сторінку." : "Could not create a session. Please refresh.");
      return false;
    }
    const name = p.translations?.[language]?.name || p.name;
    try {
      const res = await fetch(`${getBackendBaseUrl()}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          productId: p.id,
          name,
          price: Number(p.price || 0).toFixed(2),
          discountPrice: p.discountPrice ? Number(p.discountPrice).toFixed(2) : null,
          color,
          size,
          quantity: qty,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || res.statusText || "Cart error");
      }
      pushDataLayerEvent("add_to_cart", {
        currency: "UAH",
        value: Number(p.discountPrice || p.price || 0) * qty,
        items: [toGtmItem({ ...p, productId: p.id, price: p.discountPrice || p.price }, { quantity: qty, item_variant: color, item_size: size })],
      });
      return true;
    } catch (err) {
      console.error("❌ Помилка додавання в корзину:", err);
      return false;
    }
  };

  const handleAddToCart = async () => {
    if (isAddingToCart) return;
    let hasError = false;
    if (!selectedColor && translatedColors.length) {
      setColorError(formT.colorError || (isUA ? "Оберіть колір" : "Select a color"));
      hasError = true;
    } else setColorError("");
    if (!selectedSize && sizes.length) {
      setSizeError(formT.sizeError || (isUA ? "Оберіть розмір" : "Select a size"));
      hasError = true;
    } else setSizeError("");
    if (hasError) {
      document
        .getElementById("product-options")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsAddingToCart(true);
    const ok = await postToCart({
      product,
      selectedColor,
      selectedSize,
      quantity,
    });
    setStatus(ok ? "success" : "error");
    setIsAddingToCart(false);
  };

  const handleRelatedAddToCart = (arg) => {
    postToCart(arg).then((ok) => setStatus(ok ? "success" : "error"));
    setQuickAddProduct(null);
  };

  const breadcrumbLabels = {
    home: isUA ? "Головна" : "Home",
    catalog: isUA ? "Усі товари" : "All products",
  };

  return (
    <div className="bg-gray-100 text-black dark:bg-black dark:text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-28 sm:px-6 md:px-8 lg:pb-6">
        {/* Breadcrumbs — also matches generateBreadcrumbSchema() JSON-LD in page.js */}
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:underline">
                {breadcrumbLabels.home}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/All-products" className="hover:underline">
                {breadcrumbLabels.catalog}
              </Link>
            </li>
            {translatedCategory ? (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link
                    href={withLocale(localePrefix, getCategoryPath(product.category))}
                    className="hover:underline"
                  >
                    {translatedCategory}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden>/</li>
            <li className="text-gray-700 dark:text-gray-200" aria-current="page">
              {translatedName}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div
              className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white"
              role="group"
              aria-roledescription="carousel"
              aria-label={`${translatedName} photos`}
              tabIndex={displayGallery.length > 1 ? 0 : -1}
              onKeyDown={(e) => {
                if (displayGallery.length <= 1) return;
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  go(-1);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  go(1);
                }
              }}
            >
              <Image
                src={displayGallery[slide] || displayGallery[0]}
                alt={`${translatedName} ${slide + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
                quality={75}
                priority
              />
              {displayGallery.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => go(-1)}
                    className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/55"
                  >
                    <FaChevronLeft />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => go(1)}
                    className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/55"
                  >
                    <FaChevronRight />
                  </button>
                </>
              ) : null}
            </div>
            {displayGallery.length > 1 ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {displayGallery.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => goToSlide(i)}
                    aria-label={`${translatedName} photo ${i + 1}`}
                    aria-current={i === slide ? "true" : undefined}
                    className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-lg transition ${
                      i === slide
                        ? "ring-2 ring-neutral-900 ring-offset-1 dark:ring-white"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                      quality={60}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Details */}
          <div>
            <h1 className="text-2xl font-semibold leading-snug sm:text-3xl">{translatedName}</h1>
            {translatedCategory ? (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{translatedCategory}</p>
            ) : null}

            <p className="mt-4 text-xl font-semibold">
              {oldPrice != null ? (
                <>
                  <span className="text-red-600">{price} UAH</span>{" "}
                  <span className="font-normal text-neutral-500 line-through dark:text-neutral-400">{oldPrice} UAH</span>
                </>
              ) : (
                <span>{price} UAH</span>
              )}
            </p>

            {descriptionParagraphs.length > 0 ? (
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                {descriptionParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : null}

            <div id="product-options" className="mt-6">
              <ProductColorSwatches
                label={menuItems[1] || "Color"}
                colors={translatedColors}
                value={selectedColor}
                onChange={(c) => {
                  setSelectedColor(c);
                  const colorIdx = translatedColors.indexOf(c);
                  const targetSlide = firstSlideForColorIndex(colorIdx);
                  if (targetSlide >= 0) setSlide(targetSlide);
                  if (c) setColorError("");
                }}
                error={colorError}
                align="text-left"
              />

              <ProductSizeButtons
                label={menuItems[3] || "Size"}
                sizes={sizes}
                value={selectedSize}
                onChange={(s) => {
                  setSelectedSize(s);
                  if (s) setSizeError("");
                }}
                error={sizeError}
                align="text-left"
              />

              <div className="mb-6">
                <label htmlFor="product-quantity" className="mb-2 block text-sm font-medium">
                  {menuItems[4] || "Quantity"}
                </label>
                <div className="inline-flex h-11 items-stretch overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="grid w-11 place-items-center hover:bg-neutral-200 dark:hover:bg-neutral-800"
                    aria-label="Decrease quantity"
                  >
                    <FaMinus size={12} aria-hidden />
                  </button>
                  <input
                    id="product-quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-14 appearance-none border-0 bg-transparent text-center text-sm font-medium outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="grid w-11 place-items-center hover:bg-neutral-200 dark:hover:bg-neutral-800"
                    aria-label="Increase quantity"
                  >
                    <FaPlus size={12} aria-hidden />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                aria-busy={isAddingToCart}
                className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-neutral-800 hover:shadow-md motion-safe:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-neutral-900 disabled:hover:shadow-none disabled:hover:scale-100 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 dark:disabled:hover:bg-white sm:w-auto sm:px-8"
              >
                {isAddingToCart ? (isUA ? "Додаємо…" : "Adding…") : addToCartLabel}
              </button>

              <div role="status" aria-live="polite">
                {status === "success" ? (
                  <p className="mt-3 text-sm text-emerald-600">
                    {isUA ? "✅ Додано в кошик" : "✅ Added to cart"}
                  </p>
                ) : null}
                {status === "error" ? (
                  <p className="mt-3 text-sm text-red-500">
                    {isUA ? "Помилка при додаванні в корзину" : "Error adding to cart"}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 ? (
          <section className="mt-14">
            <h2 className="mb-4 text-lg font-semibold">
              {isUA ? "Схожі товари" : "Related products"}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={() => setQuickAddProduct(p)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {quickAddProduct ? (
          <QuickAddModal
            product={quickAddProduct}
            onClose={() => setQuickAddProduct(null)}
            onAddToCart={handleRelatedAddToCart}
          />
        ) : null}
      </div>

      {/* Sticky mobile Add-to-cart bar — keeps checkout reachable without scrolling back up */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur-sm [padding-bottom:max(0.75rem,env(safe-area-inset-bottom))] dark:border-neutral-800 dark:bg-black/95 lg:hidden"
      >
        <span className="text-sm font-semibold">
          {oldPrice != null ? (
            <>
              <span className="text-red-600">{price} UAH</span>{" "}
              <span className="font-normal text-neutral-500 line-through dark:text-neutral-400">
                {oldPrice} UAH
              </span>
            </>
          ) : (
            <span>{price} UAH</span>
          )}
        </span>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAddingToCart}
          aria-busy={isAddingToCart}
          className="ml-auto flex-1 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-neutral-800 hover:shadow-md motion-safe:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-neutral-900 disabled:hover:shadow-none disabled:hover:scale-100 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 dark:disabled:hover:bg-white"
        >
          {isAddingToCart ? (isUA ? "Додаємо…" : "Adding…") : addToCartLabel}
        </button>
      </div>
    </div>
  );
}
