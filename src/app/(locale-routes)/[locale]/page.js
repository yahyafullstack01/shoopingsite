import { notFound } from "next/navigation";
import Layout from "../../components/Layout";
import Home from "../../home";
import { buildHomeMetadata } from "../../seo/home-metadata";

// Only /en and /ru are routed through here — Ukrainian stays unprefixed
// at the real src/app/page.js. See plan: locale-prefixed SEO routing.
export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ru" }];
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return {};
  return buildHomeMetadata(locale);
}

export default async function LocaleHomePage({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") notFound();

  return (
    <Layout>
      <Home />
    </Layout>
  );
}
