// Structured data (information for search engines). Only facts that are visible on the page are listed.
const org = (ctx) => ({ '@type': 'Organization', name: ctx.site.name, url: ctx.base + '/', logo: ctx.base + '/icon-512.png' });

/** Without a time zone Google reads the date as US time and may show the day before. */
const ist = (d) => `${d}T00:00:00+05:30`;

export const siteLd = (ctx) => [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: ctx.site.name,
    alternateName: ctx.site.nameEn,
    url: ctx.base + '/',
    inLanguage: 'hi',
  },
  { '@context': 'https://schema.org', ...org(ctx), sameAs: Object.values(ctx.site.social).filter(Boolean) },
];

export const postLd = (ctx, p) => [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.title.slice(0, 110),
    description: p.summary,
    inLanguage: 'hi',
    datePublished: ist(p.publishedOn || p.createdOn),
    dateModified: ist(p.updatedOn || p.createdOn),
    mainEntityOfPage: `${ctx.base}/${p.slug}/`,
    author: org(ctx),
    publisher: org(ctx),
    isBasedOn: p.sources.map((s) => s.url),
  },
];
