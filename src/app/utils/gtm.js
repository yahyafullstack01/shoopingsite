/** Push a GA4 ecommerce event to the dataLayer for GTM/GA4 to pick up.
 *  Clears the previous ecommerce object first, per Google's recommendation,
 *  so values don't leak between events. */
export function pushDataLayerEvent(eventName, ecommerce) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event: eventName, ecommerce });
}

export function toGtmItem(product, extra = {}) {
  return {
    item_id: String(product.productId || product._id || product.id),
    item_name: product.name,
    price: Number(product.price) || 0,
    quantity: Number(extra.quantity) || 1,
    ...extra,
  };
}
