// Reading the notice lists of the district sites. Only text in, plain data out: nothing here opens an address or writes a file.
// Whatever stands on a foreign page is data. It is cut, cleaned of control signs and later shown as text, never as HTML.
import { createHash } from 'node:crypto';
import { isDate, plain, publicUrl, SPAM } from './util.mjs';
import { officialKind } from './taxonomy.mjs';

const NAMED = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '-',
  mdash: '-',
  lsquo: "'",
  rsquo: "'",
  ldquo: '"',
  rdquo: '"',
  hellip: '…',
  zwnj: '\u200c',
  zwj: '\u200d',
};
const char = (n) => (n > 31 && n < 0x110000 && !(n >= 0xd800 && n < 0xe000) ? String.fromCodePoint(n) : ' ');
/** HTML entities once, so that "&amp;lt;" stays the text "&lt;". */
const decode = (s) =>
  s.replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]{2,6}));/gi, (m, d, x, n) =>
    d ? char(Number(d)) : x ? char(parseInt(x, 16)) : (NAMED[n.toLowerCase()] ?? m),
  );
/** Without comments. By hand, because a pattern looks for the end anew at every beginning. */
const uncomment = (s) => {
  let out = '',
    at = 0;
  for (let i; (i = s.indexOf('<!--', at)) >= 0; ) {
    out += s.slice(at, i) + ' ';
    const end = s.indexOf('-->', i + 4);
    if (end < 0) return out;
    at = end + 3;
  }
  return out + s.slice(at);
};
/** The text of a piece of HTML in one line. */
export const textOf = (h, most = 300) =>
  plain(decode(uncomment(String(h).slice(0, Math.max(20000, most))).replace(/<[^<>]*>/g, ' ')).replace(/\s+/g, ' '))
    .trim()
    .slice(0, most)
    .trim();
/** Script, style and drawings hold neither notices nor links. Cut by hand: a pattern would run for ever on a page with thousands of open tags. */
export function strip(html) {
  const s = String(html);
  let out = '',
    at = 0;
  const open = /<(script|style|svg|noscript)\b/gi;
  for (let m; (m = open.exec(s)); ) {
    const end = indexOfEnd(s, m[1], m.index);
    out += s.slice(at, m.index) + ' ';
    if (end < 0) return out;
    at = open.lastIndex = end;
  }
  return out + s.slice(at);
}
function indexOfEnd(s, tag, from) {
  const re = new RegExp(`</${tag}\\s*>`, 'gi');
  re.lastIndex = from;
  const m = re.exec(s);
  return m ? re.lastIndex : -1;
}

/** "26/12/2026", "26-12-2026" or "2026-12-26" at the start of a cell. A day that does not exist is no date. */
export function dayOf(t) {
  const m = /^\D{0,3}(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/.exec(t) ?? /^\D{0,3}(\d{4})-(\d{1,2})-(\d{1,2})\b/.exec(t);
  if (!m) return '';
  const [y, mo, d] = m[1].length === 4 ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]],
    s = `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
  return isDate(s) ? s : '';
}
/** The absolute address of a link, or '' for everything that is no page or file on the web. */
export function linkOf(href, base) {
  let u;
  try {
    u = new URL(decode(String(href)).trim(), base);
  } catch {
    return '';
  }
  if (!/^https?:$/.test(u.protocol)) return '';
  u.hash = '';
  const s = publicUrl(u.href.replace(/'/g, '%27').replace(/%[0-9a-f]{2}/g, (x) => x.toUpperCase())) ?? '';
  return s.length <= 900 ? s : '';
}
const ANCHOR = /<a\b([^<>]{0,3000})>/gi,
  HREF = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;
/** Every link of a page: { url, text, before }. The text ends at </a>, at the next link, or after 3000 signs; `before` is what stands between the link before and this one. */
export function links(html, base) {
  const s = String(html),
    found = [...s.matchAll(ANCHOR)],
    out = [];
  let gap = 0;
  found.forEach((m, i) => {
    const lead = s.slice(Math.max(gap, m.index - 3000), m.index);
    gap = m.index + m[0].length;
    const h = HREF.exec(m[1]);
    if (!h) return;
    const url = linkOf(h[1] ?? h[2] ?? h[3], base);
    if (!url) return;
    const from = m.index + m[0].length,
      part = s.slice(from, Math.min(found[i + 1]?.index ?? s.length, from + 3000)),
      end = part.search(/<\/a/i);
    if (end >= 0) gap = from + end;
    out.push({
      url,
      text: textOf(end < 0 ? part : part.slice(0, end)),
      before: textOf(lead.replace(/^<\/a\s*>/i, ''), 3000)
        .slice(-300)
        .trim(),
    });
  });
  return out;
}
/** The insides of every <tag>. A part ends at its closing tag or where the next one opens. */
const parts = (s, tag) =>
  [...s.matchAll(new RegExp(`<${tag}\\b[^<>]*>`, 'gi'))].map((m, i, all) => {
    const part = s.slice(m.index + m[0].length, all[i + 1]?.index ?? s.length),
      end = part.search(new RegExp(`</${tag}\\b`, 'i'));
    return end < 0 ? part : part.slice(0, end);
  });
/** The rows of the notice tables: { title, more, start, down, urls }. `start` is the day the notice was put up, `down` the day it is taken down. Neither is a last date to apply. */
export function rows(html, base) {
  const out = [],
    here = linkOf(base, base); // href="#" leads to the list itself and names no notice
  for (const table of parts(html, 'table'))
    for (const row of parts(table, 'tr')) {
      const c = parts(row, 'td');
      if (c.length < 3 || c.length > 40) continue;
      const days = c
          .map((x) => dayOf(textOf(x, 40)))
          .map((d, i) => [d, i])
          .filter(([d]) => d),
        at = new Set(days.map(([, i]) => i));
      if (!days.length) continue;
      const first = c.findIndex((x, i) => !at.has(i) && /\p{L}{2}/u.test(textOf(x)));
      if (first < 0) continue;
      const title = textOf(c[first]),
        more = textOf(c.slice(first + 1).find((x, i) => !at.has(first + 1 + i)) ?? '', 500);
      out.push({
        title,
        more: more === title ? '' : more,
        start: days[0][0],
        down: days.length > 1 ? days.at(-1)[0] : '',
        urls: [...new Set(links(row, base).map((l) => l.url))].filter((u) => u !== here).slice(0, 12),
      });
    }
  return out;
}

/** Words for a vacancy in the languages of the district sites. */
export const JOB =
  /recruit|vacanc|walk.?in|engagement|appointment|empanel|\bposts?\b|\bhiring\b|\bcareers?\b|bharti|kotwal|anganwadi|apprentice|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0930\u093f\u0915\u094d\u0924|\u0938\u0902\u0935\u093f\u0926\u093e|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u092e\u0941\u0932\u093e\u0916\u0924|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0928\u0947\u092e\u0923\u0942\u0915|\u0915\u094b\u0924\u0935\u093e\u0932|\u0938\u0947\u0935\u0915|\u0938\u0947\u0935\u093f\u0915\u093e|\u0938\u0939\u093e\u092f\u093f\u0915\u093e|\u092a\u0926\u094b\u0902|\u092a\u0926\u093e\u0902\u091a\u0940|\u092a\u0926\u093e\u0938\u093e\u0920\u0940|\u0936\u093f\u0915\u094d\u0937\u0915 \u0928\u093f\u092f\u094b\u091c\u0928|\u0928\u093f\u092f\u094b\u091c\u0928 \u0907\u0915\u093e\u0908|\u091c\u093e\u0939\u093f\u0930\u093e\u0924|\u0915\u0902\u0924\u094d\u0930\u093e\u091f\u0940|\u0aad\u0ab0\u0aa4\u0ac0|\u0a95\u0ab0\u0abe\u0ab0 \u0a86\u0aa7\u0abe\u0ab0\u0abf\u0aa4|\u0a9c\u0a97\u0acd\u0aaf\u0abe|\u09a8\u09bf\u09af\u09bc\u09cb\u0997|\u09a8\u09bf\u09af\u09c1\u0995\u09cd\u09a4\u09bf|\u099a\u09be\u0995\u09f0\u09bf|\u099a\u09be\u0995\u09b0\u09bf|\u09b6\u09c2\u09a8\u09cd\u09af\u09aa\u09a6|\u09a8\u09c7\u09ae\u0995\u09be\u09a4\u09bf|\u0ca8\u0cc7\u0cae\u0c95|\u0cb9\u0cc1\u0ca6\u0ccd\u0ca6\u0cc6|\u0c28\u0c3f\u0c2f\u0c3e\u0c2e\u0c15|\u0c09\u0c26\u0c4d\u0c2f\u0c4b\u0c17|\u0c2a\u0c4b\u0c38\u0c4d\u0c1f\u0c41|\u0d28\u0d3f\u0d2f\u0d2e\u0d28|\u0d12\u0d34\u0d3f\u0d35\u0d4d|\u0d07\u0d28\u0d4d\u0d31\u0d7c\u0d35\u0d4d\u0d2f\u0d42|\u0d05\u0d2d\u0d3f\u0d2e\u0d41\u0d16|\u0b86\u0b9f\u0bcd\u0b9a\u0bc7\u0bb0\u0bcd\u0baa\u0bcd\u0baa\u0bc1|\u0baa\u0ba3\u0bbf\u0baf\u0bbf\u0b9f|\u0bb5\u0bc7\u0bb2\u0bc8\u0bb5\u0bbe\u0baf\u0bcd\u0baa\u0bcd\u0baa\u0bc1|\u0a2d\u0a30\u0a24\u0a40|\u0a05\u0a38\u0a3e\u0a2e\u0a40|\u0b28\u0b3f\u0b2f\u0b41\u0b15\u0b4d\u0b24\u0b3f|\u0b2a\u0b26\u0b2c\u0b40/i;
/** A list that holds nothing but vacancies by its name. */
export const LIST =
  /recruit|vacanc|career|employment[-_ ]?(?:news|notice)|teacher[-_ ]?appointment|(?:^|[\s/_-])jobs?(?:$|[\s/_-])|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0936\u093f\u0915\u094d\u0937\u0915[\s-]*\u0928\u093f\u092f\u094b\u091c\u0928|\u0aad\u0ab0\u0aa4\u0ac0|\u09a8\u09bf\u09af\u09bc\u09cb\u0997|\u09a8\u09bf\u09af\u09c1\u0995\u09cd\u09a4\u09bf|\u0ca8\u0cc7\u0cae\u0c95|\u0c28\u0c3f\u0c2f\u0c3e\u0c2e\u0c15|\u0c09\u0c26\u0c4d\u0c2f\u0c4b\u0c17|\u0d28\u0d3f\u0d2f\u0d2e\u0d28|\u0d28\u0d3f\u0d2f\u0d2e\u0d3f\u0d15\u0d4d\u0d15|\u0d31\u0d3f\u0d15\u0d4d\u0d30\u0d42\u0d1f\u0d4d\u0d1f\u0d4d|\u0b86\u0b9f\u0bcd\u0b9a\u0bc7\u0bb0\u0bcd\u0baa\u0bcd\u0baa\u0bc1|\u0bb5\u0bc7\u0bb2\u0bc8\u0bb5\u0bbe\u0baf\u0bcd\u0baa\u0bcd\u0baa\u0bc1|\u0a2d\u0a30\u0a24\u0a40|\u0b28\u0b3f\u0b2f\u0b41\u0b15\u0b4d\u0b24\u0b3f/i;
/** Lists where a vacancy may stand between other notices. */
const MIXED =
  /announce|notice[-_ ]?board|public[-_ ]?notice|general[-_ ]?notice|notifications?|advertis|whats?-?new|updates|(?:^|[/_-])notices?(?:$|[/_-])|\u0918\u094b\u0937\u0923\u093e|\u0938\u0942\u091a\u0928\u093e|\u0905\u0927\u093f\u0938\u0942\u091a\u0928\u093e|\u0935\u093f\u091c\u094d\u091e\u092a\u094d\u0924\u093f|\u0928\u094b\u091f\u093f\u0938|\u091c\u093e\u0939\u0940\u0930|\u0caa\u0ccd\u0cb0\u0c95\u0c9f\u0ca3\u0cc6|\u0d2a\u0d4d\u0d30\u0d16\u0d4d\u0d2f\u0d3e\u0d2a\u0d28|\u0b85\u0bb1\u0bbf\u0bb5\u0bbf\u0baa\u0bcd\u0baa\u0bc1|\u0a10\u0a32\u0a3e\u0a28|\u0a28\u0a4b\u0a1f\u0a3f\u0a38|\u0a9c\u0abe\u0ab9\u0ac7\u0ab0\u0abe\u0aa4|\u09ac\u09bf\u099c\u09cd\u099e\u09aa\u09cd\u09a4\u09bf|\u09ac\u09bf\u099c\u09cd\u099e\u09be\u09aa\u09a8|\u099c\u09be\u09a8\u09a8\u09c0|\u0b2c\u0b3f\u0b1c\u0b4d\u0b1e\u0b3e\u0b2a\u0b28|\u0b2c\u0b3f\u0b1c\u0b4d\u0b1e\u0b2a\u0b4d\u0b24\u0b3f|\u0c2a\u0c4d\u0c30\u0c15\u0c1f\u0c28/i;
const NEVER =
  /wp-admin|service-category|\/services\/|job-chart|answer-key|press|\u092a\u094d\u0930\u0947\u0938|\u0aaa\u0acd\u0ab0\u0ac7\u0ab8|\u0c2a\u0c24\u0c4d\u0c30\u0c3f\u0c15\u0c3e|\u0caa\u0ca4\u0ccd\u0cb0\u0cbf\u0c95\u0cbe|document-category|admission|\u0938\u0942\u091a\u0928\u093e-(?:\u0935\u093f\u091c\u094d\u091e\u093e\u0928|\u0915\u0947\u0902\u0926\u094d\u0930|\u0915\u093e)|informatics|\/quicktabs\/|wp-login|\/login|seniority|holiday|guarantee|employment[-_ ]exchange|right[-_ ]to|\u0905\u0927\u093f\u0915\u093e\u0930|\u0905\u0935\u0915\u093e\u0936|tender|\u0928\u093f\u0935\u093f\u0926\u093e|auction|\u0928\u0940\u0932\u093e\u092e\u0940|\u0932\u093f\u0932\u093e\u0935|election|\u0928\u093f\u0930\u094d\u0935\u093e\u091a\u0928|\u0928\u093f\u0935\u0921\u0923\u0942\u0915|land-?acqu|\u092d\u0942\u0938\u0902\u092a\u093e\u0926\u0928|\u092d\u0942-\u0905\u0930\u094d\u091c\u0928|census|quotation|court|tour|feed|archive|gallery|transfer|gazette|events?(?:$|[/_-])|results?(?:$|[/_-])|\u0b1f\u0b47\u0b23\u0b4d\u0b21\u0b30|\u0a1f\u0a48\u0a02\u0a21\u0a30|\u0a9f\u0ac7\u0aa8\u0acd\u0aa1\u0ab0|\u0c9f\u0cc6\u0c82\u0ca1\u0cb0\u0ccd|\u0d26\u0d30\u0d4d/i;
const FILE = /\.(pdf|docx?|xlsx?|zip|jpe?g|png|rtf)$/i;
const clear = (u) => {
  try {
    return decodeURIComponent(u);
  } catch {
    return u;
  }
};
const pathOf = (u) => {
    try {
      return clear(new URL(u).pathname);
    } catch {
      return '';
    }
  },
  hostname = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  };
export const isList = (u) => /\/notice[-_]category\//i.test(pathOf(u));

/** Which lists of this site to read: [{ url, jobs }], those with vacancies only first. `pages` are the start pages in every language: [{ url, html }]. */
export function listsOf(pages, most = 16) {
  const out = new Map(),
    store = pages.some((p) => /\/notice[-_]category\//i.test(p.html)); // where such lists exist, /notice/<name>/ is one single notice
  for (const p of pages)
    for (const l of links(p.html, p.url)) {
      const path = pathOf(l.url),
        name = path.split(/\/notice[-_]category\//i)[1] ?? path;
      if (
        hostname(l.url) !== hostname(p.url) ||
        FILE.test(path) ||
        path.length < 2 ||
        !l.url.startsWith('https:') ||
        l.url.includes('?') ||
        (store && /^(\/[a-z]{2})?\/notices\/$/i.test(path)) ||
        (!isList(l.url) && ((path.split('/').filter(Boolean).at(-1) ?? '').length > 34 || path.split('-').length > 4)) ||
        /^\/[a-z]{2}\/?$/i.test(path) ||
        /^(\/[a-z]{2})?\/notice\/[^/]{25,}/i.test(path) ||
        (store && /^(\/[a-z]{2})?\/notice\//i.test(path))
      )
        continue; // an address with a question may do something; it is never opened
      if (NEVER.test(path) || (!isList(l.url) && (NEVER.test(l.text) || l.text.length > 60 || path.split('/').filter(Boolean).length > 4)))
        continue; // a long name is a notice, not a list
      const jobs = LIST.test(name) || LIST.test(l.text),
        mixed = MIXED.test(name) || MIXED.test(l.text);
      if (!jobs && !mixed) continue;
      const url = l.url;
      if (!out.has(url) || jobs) out.set(url, { url, jobs });
    }
  const all = [...out.values()].sort((a, b) => b.jobs - a.jobs || isList(b.url) - isList(a.url));
  return Object.assign(all.slice(0, most), { left: Math.max(0, all.length - most) });
}
/** The other languages of the site, read from the start page. */
export function languages(html, base, most = 2) {
  const out = new Set(),
    here = hostname(base),
    bare = (x) => new URL(x).pathname.replace(/\/$/, '');
  for (const m of String(html).matchAll(/<(?:link|a)\b([^<>]{0,600})>/gi)) {
    if (!/hreflang/i.test(m[1])) continue;
    const h = HREF.exec(m[1]),
      u = h && linkOf(h[1] ?? h[2] ?? h[3], base).replace(/^http:/, 'https:');
    if (u && hostname(u) === here && bare(u) !== bare(base) && /^\/([a-z]{2}\/?)?$/.test(new URL(u).pathname)) out.add(u);
  }
  return [...out].slice(0, most);
}

/** What comes after a vacancy: results, lists of names, papers for the exam. Not hidden, only put aside. */
const AFTER =
  /merit|provisional|select(?:ion|ed)?[- ]?(?:list|candidate)|\bresults?\b|answer.?key|objection|short.?list|eligib\w+ .{0,30}list|list of .{0,40}eligible|reject|admit.?card|hall.?ticket|waiting.?list|final.?list|seniority|marks? (?:list|obtained|statement)|(?:document|certificate)s? verification|verification (?:list|schedule)|scrutin|cancel|postpone|interview (?:schedule|call)|call letter|\u092e\u0947\u0930\u093f\u091f|\u0914\u092a\u092c\u0902\u0927\u093f\u0915|\u091a\u092f\u0928 \u0938\u0942\u091a\u0940|\u0928\u093f\u0935\u0921 \u092f\u093e\u0926\u0940|\u092a\u0930\u093f\u0923\u093e\u092e|\u0928\u093f\u0915\u093e\u0932|\u0930\u093f\u091c\u0932\u094d\u091f|\u0906\u092a\u0924\u094d\u0924\u093f|\u0939\u0930\u0915\u0924|\u092a\u094d\u0930\u0935\u0947\u0936 \u092a\u0924\u094d\u0930|\u0928\u093f\u0930\u0938\u094d\u0924|\u0938\u094d\u0925\u0917\u093f\u0924|\u0905\u0928\u0902\u0924\u093f\u092e|\u0905\u092a\u093e\u0924\u094d\u0930|\u092a\u093e\u0924\u094d\u0930.{0,12}\u0938\u0942\u091a\u0940|\u092a\u093e\u0924\u094d\u0930.{0,12}\u092f\u093e\u0926\u0940|\u0935\u0930\u0940\u092f\u0924\u093e|\u092a\u094d\u0930\u0924\u0940\u0915\u094d\u0937\u093e \u0938\u0942\u091a\u0940|\u0926\u093e\u0935\u093e|\u0c86\u0caf\u0ccd\u0c95\u0cc6 \u0caa\u0c9f\u0ccd\u0c9f\u0cbf|\u0c85\u0cb0\u0ccd\u0cb9/i;
const CALL = /invit|\u0906\u092e\u0902\u0924\u094d\u0930\u093f\u0924|\u092e\u093e\u0917\u0935\u093f\u0923\u094d\u092f\u093e|walk.?in|applications? (?:are|for)|recruitment notification|\u0c86\u0cb9\u0ccd\u0cb5\u0cbe\u0ca8|\u0d06\u0d39\u0d4d\u0d35\u0d3e\u0d28\u0d02|\u0d15\u0d4d\u0d37\u0d23\u0d3f\u0d1a\u0d4d\u0d1a/i;
const OTHER = /tender|quotation|auction|\u0928\u093f\u0935\u093f\u0926\u093e|\u0915\u094b\u091f\u0947\u0936\u0928|\u0928\u0940\u0932\u093e\u092e\u0940|\u0932\u093f\u0932\u093e\u0935|\u0c9f\u0cc6\u0c82\u0ca1\u0cb0\u0ccd|\u0b1f\u0b47\u0b23\u0b4d\u0b21\u0b30|\u09a6\u09b0\u09aa\u09a4\u09cd\u09b0/i;
/** These are never a call for applications, even where objections are "invited". */
const LISTS =
  /merit.?list|edit option|correction window|postpone|deployment of|allocations? (?:list|for)|list of .{0,40}selected|recruited .{0,20}list|\u0ba4\u0bbf\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bae\u0bcd|(?:claims?|objections?).{0,20}(?:invit|call)|provisional.{0,20}list|\u0926\u093e\u0935\u093e|\u0906\u092a\u0924\u094d\u0924\u093f|\u092e\u0947\u0930\u093f\u091f \u0938\u0942\u091a\u0940|\u092a\u093e\u0924\u094d\u0930 ?[/ \u0935-]{0,3}(?:\u090f\u0935\u0902 |\u0935 )?\u0905\u092a\u093e\u0924\u094d\u0930|\u091a\u092f\u0928 \u0938\u0942\u091a\u0940|\u092a\u094d\u0930\u0924\u0940\u0915\u094d\u0937\u093e \u0938\u0942\u091a\u0940|\u0928\u093f\u0935\u0921 \u092f\u093e\u0926\u0940/i;
/** Judged by the name; the description only where the name says nothing, because "eligible candidates may apply" stands in every call. */
export const kindOf = (title, more = '') => {
  const t = [JOB, LISTS, AFTER, OTHER].some((r) => r.test(title)) ? title : `${title} ${more}`;
  return OTHER.test(t) && !JOB.test(t) ? 'other' : LISTS.test(t) || (AFTER.test(t) && !CALL.test(t)) ? 'after' : 'job';
};

/** The same file stands under every language and on two hosts of one store; only its path names it. */
export const fileKey = (u) =>
  clear(String(u))
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/^cdn\.s3waas\.gov\.in\//, '')
    .replace(/^([^?]*\.(?:pdf|docx?|xlsx?|zip|jpe?g|png|rtf))\?.*$/i, '$1'); // "file.pdf?x=1" is the file; in "view.aspx?id=7" the question names it
const same = (s) =>
  String(s)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '')
    .slice(0, 160);
export const short = (s) => createHash('sha256').update(s).digest('base64url').slice(0, 14);
/** What a notice is known by. `pair` is its first file with its day: that names it in every language. Otherwise its files, or without one its name and day. `name` stands for the bare name: a link without a day beside it is the notice of the same name in the list.
 *  The host belongs to all of them, because many tahsils of different districts use the same words. */
export const keysOf = (host, n) => ({
  files: n.urls.map((u) => short(`${host} f ${fileKey(u)}`)),
  day: short(`${host} t ${same(n.title)} ${n.start}`),
  ...(n.start && FILE.test(pathOf(n.urls[0] ?? '')) ? { pair: short(`${host} p ${fileKey(n.urls[0])} ${n.start}`) } : {}),
  name: short(`${host} n ${same(n.title)}`),
});
/** Links a reader may be sent to: government endings or our checked list, and none of the sites that were taken over. */
export const safeLinks = (urls, listed) => urls.filter((u) => u.startsWith('https:') && officialKind(hostname(u), listed)).slice(0, 8);

/** Words that are no title. The unit looks back at its number: with the number inside, every digit could be read in two ways and a long row of them never ended. */
const BARE =
  /^(?:view|download|click|here|open|pdf|file|link|details?|new|(?<=\d ?)[km]b|\u0926\u0947\u0916\u0947\u0902|\u0921\u093e\u0909\u0928\u0932\u094b\u0921|\u092f\u0939\u093e\u0901|\u0915\u094d\u0932\u093f\u0915|\u0915\u0930\u0947\u0902|\u092a\u0939\u093e|and|&|[\s\d.,:;()|/_-])*$/iu;
/** The notices of one page that belong to vacancies. `jobs`: the whole list holds vacancies. */
export function notices(html, url, jobs) {
  const page = strip(html),
    table = rows(page, url),
    out = [];
  let bad = 0;
  const take = (n) => {
    const t = `${n.title} ${n.more}`;
    if (n.title.length < 4) return;
    if (SPAM.test(t)) {
      bad++;
      return;
    }
    if (!jobs && !JOB.test(t)) return;
    const kind = kindOf(n.title, n.more);
    if (kind !== 'other') out.push({ ...n, kind });
  };
  table.forEach(take);
  // Sites without such a table: every link that speaks of a vacancy. There is no day beside it, so only what is new since the last reading counts.
  // On a page of vacancies the name often stands beside a link that only says "View".
  if (!table.length && !isList(url))
    for (const l of links(page, url))
      if (jobs && FILE.test(pathOf(l.url)) && !JOB.test(l.text)) {
        const title = BARE.test(l.text) ? l.before : l.text;
        if (!NEVER.test(title)) take({ title, more: '', start: '', down: '', urls: [l.url] });
      } else if (
        l.text.length >= 12 &&
        JOB.test(l.text) &&
        !NEVER.test(l.text) &&
        (FILE.test(pathOf(l.url)) || pathOf(l.url).split('/').filter(Boolean).length > 1 || pathOf(l.url).split('-').length > 3) &&
        !isList(l.url)
      )
        take({ title: l.text, more: '', start: '', down: '', urls: [l.url] });
  const all = links(page, url);
  return {
    list: out,
    rows: table.length,
    table,
    bad,
    turn: turns(all, url),
    files: all.filter((l) => FILE.test(pathOf(l.url))).length,
    last: all.reduce((n, l) => Math.max(n, Number(/\/page\/(\d{1,4})\/?$/.exec(pathOf(l.url))?.[1] ?? 1)), 1),
  };
}
/** The highest page behind this list where pages are turned with "?page=1" (that is the second one), as the sites of Assam and Odisha do. Nothing else may stand behind the question mark. */
const turns = (list, url) => {
  const here = new URL(url).pathname;
  return list.reduce((n, l) => {
    const u = new URL(l.url),
      m = /^\?page=(\d{1,4})$/.exec(u.search);
    return m && u.pathname === here ? Math.max(n, Number(m[1]) + 1) : n;
  }, 1);
};
/** Does a page without a single row say so itself, or did the reader not understand it? The sentence of the district sites, in their languages; a site with another one is named as "not understood". */
export const saysEmpty = (html) =>
  /no notice matched|\u091c\u0941\u0933\u0932\u0940 \u0928\u093e\u0939\u0940|\u0aae\u0ac7\u0ab3 \u0a96\u0abe\u0aa4\u0ac0 \u0aa8\u0aa5\u0ac0|\u0cb9\u0cca\u0c82\u0ca6\u0cbe\u0ca3\u0cbf\u0c95\u0cc6\u0caf\u0cbe\u0c97\u0cc1\u0ca4\u0ccd\u0ca4\u0cbf\u0cb2\u0ccd\u0cb2|\u0c38\u0c30\u0c3f\u0c2a\u0c4b\u0c32\u0c32\u0c47\u0c26\u0c41|\u0d2a\u0d4a\u0d30\u0d41\u0d24\u0d4d\u0d24\u0d2a\u0d4d\u0d2a\u0d46\u0d1f\u0d41\u0d28\u0d4d\u0d28\u0d3f\u0d32\u0d4d\u0d32|\u0a2e\u0a47\u0a32 \u0a28\u0a39\u0a40\u0a02 \u0a16\u0a3e\u0a02\u0a26|\u0bae\u0ba9\u0bcd\u0ba9\u0bbf\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd|\u09ae\u09c7\u09b2\u09c7\u09a8\u09bf|no content available|no (?:posts|notices?) matched|no information is available|no (?:record|result|data|notice)s? (?:found|available)|nothing found|\u0915\u094b\u0908 (?:\u0938\u0942\u091a\u0928\u093e|\u092a\u0930\u093f\u0923\u093e\u092e|\u0930\u093f\u0915\u0949\u0930\u094d\u0921)|\u0915\u094d\u0937\u092e\u093e \u0915\u0930\u0947\u0902|\u092e\u093e\u092b \u0915\u0930\u093e/i.test(
    strip(html)
      .replace(/<[^<>]*>/g, ' ')
      .replace(/\s+/g, ' '),
  );

/** The "not found" page of the district sites comes with the code for "all is well". */
export const saysGone = (html) =>
  /We couldn.t find what you searched for|404 page not found/i.test(
    strip(html)
      .replace(/<[^<>]*>/g, ' ')
      .replace(/&#8217;|&rsquo;/g, "'")
      .replace(/\s+/g, ' '),
  );
/** robots.txt: the paths that programs are asked to leave alone. Our own name or, without one, the lines for everybody. */
export function robots(text) {
  const no = [],
    yes = [];
  let mine = false,
    inRules = false;
  for (const line of String(text).slice(0, 100000).split(/\r?\n/)) {
    const m = /^\s*(user-agent|disallow|allow)\s*:\s*([^#]*)/i.exec(line);
    if (!m) continue;
    const k = m[1].toLowerCase(),
      v = m[2].trim();
    if (k === 'user-agent') {
      if (inRules) {
        mine = false;
        inRules = false;
      }
      mine ||= v === '*' || /^notice-list-reader$/i.test(v);
    } else {
      inRules = true;
      if (mine && v) (k === 'allow' ? yes : no).push(v.slice(0, 200));
    }
  }
  return no.length > 400 || yes.length > 400 ? { no: ['/'], yes: [] } : { no, yes }; // more than we can keep in mind: then nothing of that site is read
}
const hits = (path, rule) => {
  let at = 0;
  const end = rule.endsWith('$'),
    bits = (end ? rule.slice(0, -1) : rule).split('*');
  if (!path.startsWith(bits[0])) return false;
  at = bits[0].length;
  for (const b of bits.slice(1)) {
    const i = path.indexOf(b, at);
    if (i < 0) return false;
    at = i + b.length;
  }
  return !end || at === path.length || bits.at(-1) === '';
};
/** The longest rule wins, and of two equal ones the friendly one. */
export function mayRead(url, r) {
  const u = new URL(url),
    p = clear(u.pathname + u.search),
    len = (l) => Math.max(-1, ...(l ?? []).filter((x) => hits(p, clear(x))).map((x) => x.length));
  const no = len(r?.no);
  return no < 0 || len(r?.yes) >= no;
}
