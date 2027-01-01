// Looks through the finished pages before they go online. If something slipped in (a strange script, a hidden frame,
// a link to an unknown site), publishing stops here.
import { createHash } from 'node:crypto';
import { officialKind, unsafe } from './taxonomy.mjs';
import { strictFiles } from './strict.mjs';
import { sharedHost } from './content.mjs';
import { fromColumns } from './vacancies.mjs';

const ADS = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=',
  CF = 'https://static.cloudflareinsights.com/beacon.min.js';
const KNOWN_HOSTS = ['adssettings.google.com', 'policies.google.com', 'schema.org', 'www.w3.org'];
const LINK_HOSTS = ['aboutads.info', 'www.aboutads.info']; // links in our own policy text
const BAD_TAGS = /^(iframe|frame|object|embed|applet|base|portal|math|foreignobject)$/;
const BAD_JS = [
  /\beval\s*\(/,
  /\bnew\s+Function\b/,
  /\batob\s*\(/,
  /document\s*\.\s*write/,
  /fromCharCode/,
  /\bimportScripts\b/,
  /WebSocket/,
  /sendBeacon/,
  /\\x[0-9a-f]{2}\\x[0-9a-f]{2}\\x/i,
];
const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m
    ? (m[2] ?? m[3] ?? m[4])
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&') // last, or "&amp;quot;" would be read twice
    : null;
};

/**
 * @param {Map<string, Buffer>} files  path -> content, as made by build()
 * @returns {{problems:string[], hosts:string[], pages:number}} problems stop publishing; hosts are the outside sites that pages link to
 */
export function scanFiles(files, { site, base, listed = [] }) {
  const ownLinks = new Set(
    [site.hostPolicy, ...Object.values(site.social || {})].flatMap((u) => {
      try {
        return [new URL(u).href];
      } catch {
        return [];
      }
    }),
  ); // only these exact addresses are known, not the whole site
  const problems = [],
    hosts = new Set();
  let pages = 0;
  const live = site.ads.mode === 'live' && site.ads.client,
    cf = !!site.cloudflareAnalyticsToken;
  const own = new URL(base).host,
    emails = new Set([site.email, site.grievanceEmail, site.securityEmail]);
  const bad = (f, m) => {
    if (problems.length < 60) problems.push(`${f}: ${m}`);
  };
  for (const [f, body] of files) {
    if (/\.(html?|svg|xml)$/.test(f)) {
      const s = body.toString('utf8');
      const html = /\.html$/.test(f);
      if (html) pages++;
      for (const m of s.matchAll(/<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
        const tag = m[1].toLowerCase(),
          all = m[0];
        if (BAD_TAGS.test(tag)) bad(f, `<${tag}> found, our site never has this`);
        if (/[\s/"](on[a-z]+|srcdoc|formaction)\s*=/i.test(all.replace(/"[^"]*"|'[^']*'/g, '""')))
          bad(f, `attribute that runs code: ${all.slice(0, 90)}`);
        if (tag === 'meta' && attr(all, 'http-equiv') !== null) bad(f, 'meta http-equiv (sends to another site by itself)');
        if (tag === 'script') {
          const src = attr(all, 'src'),
            type = attr(all, 'type');
          if (src === null) {
            if (!html || type !== 'application/ld+json') bad(f, 'script written inside the page');
            else {
              try {
                JSON.parse(s.slice(m.index + all.length, s.indexOf('</script>', m.index)));
              } catch {
                bad(f, 'the search data (JSON) is broken');
              }
            }
          } else if (/^\/assets\/[\w.-]+\.js$/.test(src)) {
            if (!files.has(src.slice(1))) bad(f, `script file is missing: ${src}`);
          } else if (!(live && src === ADS + site.ads.client) && !(cf && src === CF)) bad(f, `unknown script: ${src.slice(0, 120)}`);
        }
        if (tag === 'form' && !['/search/', null].includes(attr(all, 'action')))
          bad(f, `a form is sent outside: ${attr(all, 'action')}`);
        for (const k of ['href', 'src', 'action', 'data', 'poster', 'srcset', 'ping']) {
          const v = attr(all, k);
          if (!v || (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('#')) continue;
          if (emails.has(/^mailto:([^?]+)(\?subject=[^&]*)?$/.exec(v)?.[1]) || (tag === 'script' && k === 'src')) continue;
          let u;
          try {
            u = new URL(v, base);
          } catch {
            bad(f, `broken link: ${v.slice(0, 80)}`);
            continue;
          }
          if (u.protocol !== 'https:' && u.origin !== new URL(base).origin && !(u.protocol === 'http:' && tag === 'a')) {
            bad(f, `wrong kind of link: ${v.slice(0, 80)}`);
            continue;
          }
          if (u.host === own) continue;
          if (tag !== 'a' && f !== 'feed.xml') {
            bad(f, `<${tag}> loads something from another site: ${u.host}`);
            continue;
          }
          if (/^https:\/\/wa\.me\/\?text=/.test(v)) continue; // our own share button; a wa.me link to a phone number is reported
          if (!ownLinks.has(u.href))
            hosts.add(sharedHost(u.hostname) && !KNOWN_HOSTS.includes(u.hostname) ? u.hostname + u.pathname + u.search : u.hostname); // where anybody can open a page, the page counts and not the site
        }
      }
    } else if (/^assets\/bharti\..*\.json$/.test(f)) {
      try {
        for (const v of fromColumns(JSON.parse(body.toString('utf8')))) for (const u of [v.u, v.a]) if (u) hosts.add(new URL(u).hostname);
      } catch {
        bad(f, 'the list of jobs is broken');
      }
    } else if (/\.js$/.test(f)) {
      const s = body.toString('utf8');
      for (const re of BAD_JS) if (re.test(s)) bad(f, `suspicious code: ${re.source}`);
      for (const [u] of s.matchAll(/https?:\/\/[\w.-]+/g))
        if (!KNOWN_HOSTS.includes(u.replace(/^https?:\/\//, ''))) bad(f, `outside address in the code: ${u}`);
    } else if (/\.(php\d?|phtml|phar|cgi|asp|aspx|jsp|exe|bat|cmd|ps1|sh|zip|apk|msi|vbs)$/i.test(f))
      bad(f, 'this kind of file must not be in the site');
  }
  strictFiles(files, { site, base, listed }).forEach((m) => {
    if (problems.length < 60) problems.push(m);
  });
  const mine = new Set([...KNOWN_HOSTS, ...LINK_HOSTS]);
  for (const h of hosts) if (unsafe(h.split('/')[0])) problems.push(unsafe(h.split('/')[0])); // wherever the link stands: in a post, a source, the text or the list
  return {
    problems,
    pages,
    hosts: [...hosts].filter((h) => !mine.has(h) && (h.includes('/') || !officialKind(h.replace(/^www\./, ''), listed))).sort(),
  };
}
export const sha256 = (b) => createHash('sha256').update(b).digest('hex');
