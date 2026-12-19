module.exports = {
  siteUrl: 'https://www.latore.store/', // Ваш основний домен
  generateRobotsTxt: true, // Генерація robots.txt
  sitemapSize: 5000, // Максимальна кількість URL

  // Приватні/службові сторінки без унікальної цінності для пошуку —
  // не повинні потрапляти в sitemap і не повинні індексуватись.
  exclude: [
    '/Cart',
    '/Checkout',
    '/success',
    '/payment-success',
    '/favorites',
    '/black-friday', // sale ended, now just redirects to /All-products
  ],

  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/Cart', '/Checkout', '/success', '/payment-success', '/favorites', '/black-friday'],
      },
    ],
  },

  // next-sitemap тільки сканує статично згенеровані сторінки з .next.
  // /All-products, /contact і /new-products рендеряться динамічно
  // (force-dynamic або searchParams), тому next-sitemap їх не бачить —
  // додаємо вручну, щоб вони не зникали з sitemap.
  // /product/[slug] сторінки статичні (generateStaticParams) і зазвичай
  // виявляються автоматично, але додаємо їх теж явно — надійніше, ніж
  // покладатись на автосканування для 200+ сторінок.
  additionalPaths: async () => {
    const path = require('path');
    const fs = require('fs');

    function slugify(text) {
      return String(text || '')
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-+|-+$)/g, '');
    }

    const productsPath = path.join(process.cwd(), 'src/app/data/products.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

    // Home + product pages also exist at /en and /ru (see plan:
    // locale-prefixed SEO routing) — list all 3 URLs per page so Google
    // can discover and index each language version.
    const LOCALE_PREFIXES = ['', '/en', '/ru'];

    const productPaths = products.flatMap((p) => {
      const name = p?.translations?.EN?.name || p?.name || 'product';
      const slugName = slugify(name);
      const slug = slugName ? `${p.id}-${slugName}` : String(p.id);
      return LOCALE_PREFIXES.map((prefix) => ({
        loc: `${prefix}/product/${slug}`,
        changefreq: 'weekly',
        priority: 0.8,
      }));
    });

    const homePaths = LOCALE_PREFIXES.filter(Boolean).map((prefix) => ({
      loc: prefix,
      changefreq: 'daily',
      priority: 1,
    }));

    // All-products, Top-products, new-products also exist at /en and /ru
    // (Phase 2 of the locale-prefixed SEO routing plan).
    const catalogPaths = LOCALE_PREFIXES.flatMap((prefix) => [
      { loc: `${prefix}/All-products`, changefreq: 'daily', priority: 0.9 },
      { loc: `${prefix}/Top-products`, changefreq: 'daily', priority: 0.8 },
      { loc: `${prefix}/new-products`, changefreq: 'daily', priority: 0.8 },
      { loc: `${prefix}/new-year-offers`, changefreq: 'daily', priority: 0.8 },
    ]);

    // 10 real category pages (Phase 3) × 3 locales — priority scaled
    // roughly by product count (dresses/costumes highest, shorts/outerwear
    // lowest, measured this session).
    const CATEGORY_PRIORITY = {
      dresses: 0.9,
      costumes: 0.9,
      pants: 0.8,
      skirts: 0.8,
      shirts: 0.8,
      jackets: 0.8,
      tops: 0.7,
      sweaters: 0.7,
      outerwear: 0.6,
      shorts: 0.6,
    };
    const categoryPaths = LOCALE_PREFIXES.flatMap((prefix) =>
      Object.entries(CATEGORY_PRIORITY).map(([slug, priority]) => ({
        loc: `${prefix}/${slug}`,
        changefreq: 'daily',
        priority,
      }))
    );

    return [
      { loc: '/contact', changefreq: 'monthly', priority: 0.6 },
      ...homePaths,
      ...catalogPaths,
      ...categoryPaths,
      ...productPaths,
    ];
  },
};
