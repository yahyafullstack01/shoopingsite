import "./globals.css";
import Script from "next/script";
import RootProviders from "./components/RootProviders";
import DeferredAnalytics from "./components/DeferredAnalytics/DeferredAnalytics";
import { siteJsonLd, organizationJsonLd } from "./seo/loyout-jsonld";
import { faqSchema, localBusinessSchema } from "./seo/faq-schema";
import localFont from "next/font/local";

// Local files — avoids flaky Google Fonts fetch during Vercel builds
// (next/font/google: Cannot read properties of null (reading '1'))
const montserrat = localFont({
  src: [
    {
      path: "../../public/fonts/Montserrat-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Montserrat-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Montserrat-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
  preload: true,
});

/** Script face for Black Friday hero headline */
const angelicBonques = localFont({
  src: [{ path: "../../public/fonts/AngelicBonquesScript.ttf", weight: "400", style: "normal" }],
  display: "swap",
  preload: false,
  variable: "--font-angelic-bonques",
});

/** Script face for Black Friday % accent */
const gistesy = localFont({
  src: [{ path: "../../public/fonts/Gistesy.ttf", weight: "400", style: "normal" }],
  display: "swap",
  preload: false,
  variable: "--font-gistesy",
});

// Ці title/description/OG тут — ЗА ЗАМОВЧУВАННЯМ для домашньої сторінки.
// Будь-яка інша сторінка, що експортує власний `metadata`, автоматично
// перекриває їх через вбудований механізм Next.js Metadata API —
// на відміну від попереднього варіанту, де <title> був вручну
// прописаний у <head> клієнтського компонента і дублювався з
// метаданими сторінок (браузер/Google завжди бере ПЕРШИЙ <title>,
// тому дочірні сторінки фактично ніколи не показувались).
export const metadata = {
  title: "Жіночий одяг від Latore Atelier — доставка по всій Україні",
  description:
    "Latore Atelier — український бренд жіночого одягу власного виробництва: костюми, сукні, брюки, верхній одяг. Доставка по всій Україні. Шоуруми в Харкові та Івано-Франківську.",
  keywords:
    "жіночий одяг україна, жіночий одяг київ, жіночий одяг харків, жіночі сукні купити, жіночі костюми, latore atelier, латоре ательє, український бренд одягу, індивідуальний пошиття одягу, власне виробництво одягу, якісний жіночий одяг, базовий гардероб, офісний одяг для жінок, елегантні сукні, вовняні костюми, класичні брюки, жакети жіночі, верхній одяг жіночий, дизайнерський одяг україна, модний жіночий одяг 2026, одяг на замовлення україна",
  authors: [{ name: "Latore Atelier" }],
  alternates: { canonical: "https://www.latore.store/" },
  other: {
    "geo.region": "UA-63",
    "geo.placename": "Kharkiv, Ivano-Frankivsk",
    "geo.position": "49.9935;36.2304",
    "google-site-verification": "yVOmx2g7merY2ILnbUl2yDqMthbJ4UqIBXaddBO0wb8",
  },
  openGraph: {
    title: "Жіночий одяг від Latore Atelier",
    description:
      "Latore Atelier пропонує стильний та ексклюзивний жіночий одяг, розроблений для того, щоб ви почувалися унікально у будь-якому сезоні. Відкрийте наші колекції сьогодні!",
    url: "https://www.latore.store/",
    type: "website",
    images: [
      {
        url: "https://www.latore.store/logo-social.jpg",
        width: 1024,
        height: 1024,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/logo/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/logo/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    shortcut: "/logo/favicon.ico",
    apple: "/logo/favicon-32x32.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="uk" className={`h-full ${montserrat.className} ${angelicBonques.variable} ${gistesy.variable}`}>
      <head>
        {/* Analytics (GA, Clarity, FB Pixel) — deferred until first user
            interaction via <DeferredAnalytics>, see body */}
        {process.env.NODE_ENV === "production" && (
          <>
            <noscript>
              <img height="1" width="1" style={{ display: "none" }} src="https://www.facebook.com/tr?id=1137131354016660&ev=PageView&noscript=1" />
            </noscript>

            {/* JSON-LD — ледачий */}
            <Script id="organization-jsonld" type="application/ld+json" strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
            <Script id="website-jsonld" type="application/ld+json" strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
            <Script id="faq-jsonld" type="application/ld+json" strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
            <Script id="local-business-kharkiv-jsonld" type="application/ld+json" strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema[0]) }} />
            <Script id="local-business-ivano-jsonld" type="application/ld+json" strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema[1]) }} />
          </>
        )}
      </head>

      <body className="h-full transition-colors min-h-screen">
        {process.env.NODE_ENV === "production" && (
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-T2WXP82J"
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <RootProviders>{children}</RootProviders>
        <DeferredAnalytics />
      </body>
    </html>
  );
}
