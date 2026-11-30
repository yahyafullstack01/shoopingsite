"use client";

import { usePathname } from "next/navigation";

// Same detection RootProviders.jsx uses to pick initialLocale — kept here
// too since nav links need the raw "/en"/"/ru" prefix string, not the
// EN/RU language code. Only used by links that have a real locale
// destination (home, All-products, Top-products, new-products); every
// other link stays unprefixed on purpose (see locale-prefixed SEO
// routing plan, Phase 2 §5).
export function useLocalePrefix() {
  const pathname = usePathname();
  if (pathname === "/en" || pathname?.startsWith("/en/")) return "/en";
  if (pathname === "/ru" || pathname?.startsWith("/ru/")) return "/ru";
  return "";
}

export function withLocale(prefix, path) {
  if (!prefix) return path;
  if (path === "/") return prefix;
  return `${prefix}${path}`;
}
