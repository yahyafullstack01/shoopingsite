"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider } from "../contexts/ThemeContext";
import { LanguageProvider } from "../Functions/useLanguage";
import ErrorBoundary from "./ErrorBoundary/ErrorBoundary";
import { SpeedInsights } from "@vercel/speed-insights/next";

// /en/... and /ru/... are the only locale-prefixed routes (home + product
// pages, see src/app/(locale-routes)/[locale]); every other URL stays
// Ukrainian/geolocation-driven exactly as before.
function getInitialLocaleFromPath(pathname) {
  if (pathname === "/en" || pathname?.startsWith("/en/")) return "EN";
  if (pathname === "/ru" || pathname?.startsWith("/ru/")) return "RU";
  return undefined;
}

export default function RootProviders({ children }) {
  const pathname = usePathname();
  const initialLocale = getInitialLocaleFromPath(pathname);

  return (
    <ThemeProvider>
      <LanguageProvider initialLocale={initialLocale}>
        <ErrorBoundary>{children}</ErrorBoundary>
      </LanguageProvider>
      <SpeedInsights />
    </ThemeProvider>
  );
}
