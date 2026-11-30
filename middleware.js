import { NextResponse } from "next/server";

// Normalizes case on the two locale-prefixed route trees only (/en, /ru —
// home + product pages, see plan: locale-prefixed SEO routing). Every
// other route is untouched; the actual routing/validation of which
// locales exist happens in src/app/(locale-routes)/[locale]/*.
export function middleware(request) {
  const { pathname } = request.nextUrl;
  const match = pathname.match(/^\/(EN|RU|En|Ru|eN|rU)(\/.*)?$/);
  if (match) {
    const url = request.nextUrl.clone();
    url.pathname = `/${match[1].toLowerCase()}${match[2] || ""}`;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/en/:path*", "/ru/:path*", "/EN/:path*", "/RU/:path*", "/En/:path*", "/Ru/:path*", "/eN/:path*", "/rU/:path*"],
};
