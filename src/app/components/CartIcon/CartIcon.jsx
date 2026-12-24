"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaShoppingCart } from "react-icons/fa";
import { useLanguage } from "../../Functions/useLanguage";
import { getSessionId } from "../../utils/session";
import { getBackendBaseUrl } from "../../utils/backendUrl";

export default function CartIcon() {
  const [cartCount, setCartCount] = useState(0);
  const { language } = useLanguage();

  useEffect(() => {
    const fetchCartCount = async () => {
      try {
        const sessionId = getSessionId(); // ✅ використовуємо ту ж саму сесію
        const res = await fetch(`${getBackendBaseUrl()}/api/cart?sessionId=${sessionId}`);
        const data = await res.json();

        if (res.ok) {
          const totalCount = data.cart.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(totalCount);
        } else {
          console.error("Помилка відповіді API:", data.message);
        }
      } catch (error) {
        console.error("Помилка завантаження корзини:", error);
      }
    };

    fetchCartCount();
  }, [language]);

  return (
    <div
      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 hover:bg-gray-200 dark:border-gray-700 dark:hover:bg-gray-600 transition duration-300"
      role="menuitem"
    >
      <Link
        href="/Cart"
        aria-label="Перейти до корзини"
        className="flex h-full w-full items-center justify-center"
      >
        <FaShoppingCart size={18} />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
            {cartCount}
          </span>
        )}
      </Link>
    </div>
  );
}
