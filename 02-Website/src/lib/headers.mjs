// Security headers sent with every page, written in the formats that different hosts understand.
import { TYPES } from './taxonomy.mjs';
export const adsLive = (site) => site.ads.mode === 'live' && !!site.ads.client;

/** Ads appear only inside posts. Every other page keeps the strict rule even after ads are switched on; the home page ("/") too. */
export const NO_AD_PATHS = [
  '/about/',
  '/editorial-policy/',
  '/correction-policy/',
  '/contact/',
  '/privacy-policy/',
  '/cookies-and-ads/',
  '/disclaimer/',
  '/terms/',
  '/copyright/',
  '/advertise/',
  '/accessibility/',
  '/asli-site/',
  '/exam-calendar/',
  '/offline/',
  '/search/',
  '/mere-liye/',
  '/tools/',
  '/last-date/',
  '/sabhi-bharti/',
  '/band-bharti/',
  '/state/',
  '/yogyata/',
  '/pariksha/',
  ...Object.values(TYPES).map((t) => `/${t.path}/`),
];

/** Strict rule: only our own files may run. */
export function strictCsp(site) {
  const cf = !!site.cloudflareAnalyticsToken;
  return [
    "default-src 'none'",
    `script-src 'self'${cf ? ' https://static.cloudflareinsights.com' : ''}`,
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${cf ? ' https://cloudflareinsights.com' : ''}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    ...(cf ? [] : ["require-trusted-types-for 'script'", 'trusted-types sw']),
    'upgrade-insecure-requests',
  ].join('; ');
}
// Google's ad code loads from addresses that change without notice, and Google supports only a rule with a fresh random
// value on every view, which ready-made pages cannot have. So pages with ads get no script list; the other locks stay on.
const ADS_CSP = "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";
export const csp = (site) => (adsLive(site) ? ADS_CSP : strictCsp(site));

/** "Always use https": start small, raise the step only when everything works (site.config.json, httpsStep 1 to 4). */
const HSTS = { 1: 'max-age=300', 2: 'max-age=604800', 3: 'max-age=2592000; includeSubDomains', 4: 'max-age=63072000; includeSubDomains' };

export function securityHeaders(site) {
  return {
    'Content-Security-Policy': csp(site),
    'Strict-Transport-Security': HSTS[site.httpsStep] ?? HSTS[1],
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    // Only the site name is passed on, also between our own pages: an ad script must not learn what was typed into the search box.
    'Referrer-Policy': 'strict-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), unload=()',
    'Speculation-Rules': '"/speculation.json"',
    'Cross-Origin-Opener-Policy': adsLive(site) ? 'same-origin-allow-popups' : 'same-origin',
  };
}
/** Lets the browser fetch the next page a moment before it is touched. Only our own pages, and never the ones that ask for something personal. */
export const SPECULATION = {
  prefetch: [
    {
      where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/tools/*', '/mere-liye/*', '/search/*', '/*.xml'] } }] },
      eagerness: 'moderate',
    },
  ],
};
export const SPECULATION_TYPE = 'application/speculationrules+json';
/** The headers one address should send. Pages without ads stay strict and stay cut off from ad windows. */
export function headersFor(site, path) {
  const h = securityHeaders(site);
  return path === '/' || NO_AD_PATHS.some((p) => path.startsWith(p))
    ? { ...h, 'Content-Security-Policy': strictCsp(site), 'Cross-Origin-Opener-Policy': 'same-origin' }
    : h;
}
const LONG = 'public, max-age=31536000, immutable',
  SHORT = 'no-cache'; // kept, but asked about every time; the word also keeps a page out of the cache a host puts in front of its servers

/** `_headers` file: Cloudflare and Netlify read this. The two pages.dev lines keep the trial addresses of the host out of search engines (developers.cloudflare.com/pages/configuration/headers/). "! Name" removes the general value before the strict one is set. */
export const cloudflareHeaders = (site) =>
  `/*\n${Object.entries(securityHeaders(site))
    .map(([k, v]) => `  ${k}: ${v}`)
    .join(
      '\n',
    )}\n  ! Access-Control-Allow-Origin\n\n/assets/*\n  Cache-Control: ${LONG}\n\n/sw.js\n  Cache-Control: ${SHORT}\n\n/speculation.json\n  Content-Type: ${SPECULATION_TYPE}\n\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\n\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n${adsLive(site) ? ['/', ...NO_AD_PATHS.map((p) => p + '*')].map((p) => `\n${p}\n  ! Content-Security-Policy\n  Content-Security-Policy: ${strictCsp(site)}\n  ! Cross-Origin-Opener-Policy\n  Cross-Origin-Opener-Policy: same-origin\n`).join('') : ''}`;

/** `_redirects` file: only from an old address of ours to a page of ours. 302 and not 301: the panel can take a way back, and a browser never asks again about a 301 it has once followed. */
export const redirectText = (moves) => moves.map(([from, to]) => `/${from} ${to} 302\n/${from}/ ${to} 302\n`).join('');

/** The company that gives out the certificate looks here over plain http, before https works. */
const CERT = 'RewriteCond %{REQUEST_URI} !^/\\.well-known/acme-challenge/\n';
/** One address for the site: www goes to it. The name comes from the settings, never from the request, so nobody can send readers elsewhere with it. */
const oneAddress = (site) => {
  const h = /^https:\/\/([a-z0-9.-]+)\/?$/.exec(site.url)?.[1];
  return !h || h.startsWith('www.')
    ? ''
    : `${CERT}RewriteCond %{HTTP_HOST} ^www\\.${h.replace(/[\\.]/g, '\\$&')}$ [NC]\nRewriteRule ^ https://${h}%{REQUEST_URI} [R=301,L]\n`;
};
/** `.htaccess` file: Hostinger and other shared (Apache / LiteSpeed) hosting read this. The long cache stands behind a file name and not behind an <If>:
    a server that does not know <If> could read the line inside it for every page, and browsers would keep old dates for a year. */
export const htaccess = (site, moves = []) => `# Generated by build.mjs. Do not edit by hand.
Options -Indexes -MultiViews
ServerSignature Off
ErrorDocument 404 /404.html
AddType application/manifest+json .webmanifest
<Files "speculation.json">
ForceType ${SPECULATION_TYPE}
</Files>
<IfModule mod_rewrite.c>
RewriteEngine On
${oneAddress(site)}${CERT}RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
# This site has no server programs. Refuse any request for one, so an uploaded script can never run.
RewriteRule \\.(php[0-9]*|phps|pht|phtml|phar|shtml|cgi|pl|py|sh|asp|aspx|jsp)(/|$) - [F,L,NC]
RewriteRule (^|/)\\.(?!well-known/) - [F,L]
RewriteRule ^_(headers|redirects)$ - [F,L]
${moves.map(([from, to]) => `RewriteRule ^${from}/?$ ${to} [R=302,L]\n`).join('')}</IfModule>
# The cache of the server itself would show old pages for half an hour after a release.
<IfModule LiteSpeed>
CacheDisable public /
</IfModule>
<IfModule mod_headers.c>
# The host may send a rule of its own; ours takes its place.
Header onsuccess unset Content-Security-Policy
${Object.entries(securityHeaders(site))
  .map(([k, v]) => `Header always set ${k} "${v.replace(/[\\"]/g, '\\$&')}"`)
  .join('\n')}
Header always unset X-Powered-By
Header set Cache-Control "${SHORT}"
<FilesMatch "\\.[0-9a-f]{10}\\.(css|js|json)$">
Header set Cache-Control "${LONG}"
</FilesMatch>
${adsLive(site) ? `<If "%{REQUEST_URI} =~ m#^/(index\\.html)?$|^(${NO_AD_PATHS.join('|')})#">\nHeader always set Content-Security-Policy "${strictCsp(site)}"\nHeader always set Cross-Origin-Opener-Policy "same-origin"\n</If>\n` : ''}</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css text/plain text/javascript application/javascript application/json application/xml application/rss+xml application/manifest+json image/svg+xml
</IfModule>
`;
