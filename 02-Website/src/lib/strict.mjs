// The second half of the scan. scan.mjs looks for known bad things; this file works the other way round:
// it knows exactly what our own generator writes, and refuses everything else.
// A new tag or attribute in a template must therefore be added here too, otherwise publishing stops.
import { createHash } from 'node:crypto';
import { cloudflareHeaders, htaccess, redirectText, SPECULATION } from './headers.mjs';
import { officialKind, STATES, QUALS } from './taxonomy.mjs';
import { KINDS, LEVELS, MODES, fromColumns } from './vacancies.mjs';
import { hostOf, safeUrl, isDate } from './util.mjs';

const any = /^/,
  empty = /^$/,
  num = /^\d+(\.\d+)?$/,
  date = /^\d{4}-\d\d-\d\d$/,
  day = /^(\d{4}-\d\d-\d\d)?$/,
  word = /^[\w-]+$/,
  yes = /^true$/;
const heading = { id: word, class: word, lang: /^(hi|en)$/, 'aria-hidden': /^true$/ };
/** tag -> attributes it may have -> what the value may look like */
const TAGS = {
  html: { lang: /^hi$/ },
  head: {},
  title: {},
  body: { class: /^[a-z -]{1,40}$/ },
  b: { lang: /^en$/, id: /^(total|posts)$/, class: /^(k|k late|k rule|h\d\d?)$/ },
  strong: { 'data-left': date },
  em: {},
  br: {},
  dt: {},
  dd: {},
  ol: { class: word, lang: /^en$/, id: /^rows$/, 'data-src': /^\/assets\/bharti\.[0-9a-f]{10}\.json$/ },
  summary: {},
  details: {},
  thead: {},
  tbody: {},
  fieldset: {},
  legend: {},
  noscript: {},
  h3: { lang: /^en$/ },
  meta: {
    charset: /^utf-8$/,
    name: /^(viewport|description|robots|twitter:card|theme-color|google-site-verification|msvalidate\.01)$/,
    property: /^(og:(type|site_name|title|description|url|image|image:width|image:height|locale)|article:modified_time)$/,
    content: any,
  },
  link: {
    rel: /^(canonical|icon|apple-touch-icon|manifest|alternate|stylesheet)$/,
    href: any,
    type: /^(image\/svg\+xml|image\/png|application\/rss\+xml)$/,
    sizes: /^192x192$/,
    title: any,
  },
  script: { src: any, defer: empty, async: empty, type: /^application\/ld\+json$/, crossorigin: /^anonymous$/, 'data-cf-beacon': any },
  dialog: { id: /^sift$/, 'aria-labelledby': word },
  progress: { max: num, value: num, 'aria-label': any },
  a: {
    href: any,
    class: any,
    lang: /^en$/,
    'data-mail': /^[\w.+-]+@[\w.-]+$/,
    id: /^dl$/,
    'aria-label': any,
    'data-d': date,
    'data-kind': /^apply$/,
    rel: /^(noopener|noopener me|prev|next)$/,
    target: /^_blank$/,
    'aria-haspopup': /^dialog$/,
    'aria-current': /^page$/,
    download: /^photo\.jpg$/,
    hidden: empty,
  },
  img: { id: /^prev$/, alt: any, hidden: empty },
  button: {
    class: any,
    id: /^(open|show|clear|share|wipe)$/,
    'aria-label': any,
    'aria-haspopup': /^dialog$/,
    'aria-pressed': /^(true|false)$/,
    'data-l': /^[a-z]*$/,
    type: /^(button|submit)$/,
    hidden: empty,
    'data-save': empty,
    'data-ics': date,
    'data-late': date,
  },
  form: {
    class: any,
    id: /^(finder|age|photo|f|check)$/,
    action: /^\/search\/$/,
    method: /^(get|dialog)$/,
    role: /^search$/,
    autocomplete: /^off$/,
  },
  input: {
    id: /^(q|dob|relax|on|file|w|h|kb|addr)$/,
    inputmode: /^url$/,
    spellcheck: /^false$/,
    name: /^(q|qual|all|edu|work|level|within|kind|sort|anyone)$/,
    type: /^(search|date|checkbox|radio|file|number|text)$/,
    checked: empty,
    enterkeyhint: /^search$/,
    placeholder: any,
    autocomplete: /^off$/,
    maxlength: num,
    min: any,
    max: any,
    value: any,
    'data-rank': num,
    required: empty,
    'aria-describedby': /^qual-err$/,
    accept: /^image\/jpeg,image\/png,image\/webp$/,
  },
  select: { id: /^st$/, name: /^state$/, 'aria-label': any },
  option: { value: any },
  label: { class: any, for: word },
  svg: { class: /^(mark|i)$/, viewbox: any, 'aria-hidden': /^true$/, focusable: /^false$/ },
  path: { d: any, stroke: any, 'stroke-width': num, fill: any },
  rect: { x: num, y: num, width: num, height: num, rx: num, fill: any },
  circle: { cx: num, cy: num, r: num, fill: any },
  aside: { class: /^(ad|side)$/, 'aria-label': any },
  ins: { class: /^adsbygoogle$/, 'data-ad-client': any, 'data-ad-slot': num, 'data-tag-for-age-treatment': /^2$/ },
  header: { class: any },
  footer: { class: any },
  main: { id: /^main$/, class: any },
  div: { class: any, lang: /^en$/, id: /^lv$/, hidden: empty, role: /^region$/, tabindex: /^0$/, 'aria-label': any, 'data-big': date, 'data-from': day, 'data-late': date, 'data-then': any },
  dl: { class: any, lang: /^en$/ },
  ul: { class: any, id: /^(hits|saved|hosts|moved)$/ },
  li: {
    class: any,
    'data-late': /^\d{4}-\d\d-\d\d \d{1,8}(,\d{4}-\d\d-\d\d \d{1,8})*$/,
    'data-h': /^(1|[a-z0-9.-]{4,80})$/,
    'data-now': /^[a-z0-9.-]{4,80}$/,
    'data-dead': yes,
    id: /^v-[a-z0-9-]{1,90}$/,
    'data-on': date,
    'data-d': date,
    'data-m': any,
    'data-n': num,
    'data-b': day,
    'data-a': any,
    'data-s': any,
    'data-o': any,
    'data-c': day,
    'data-y': date,
  },
  small: { class: any, lang: /^en$/ },
  article: { class: any, 'data-slug': word, 'data-title': any },
  section: { class: any, id: /^(top|admit|result|help)$/, 'aria-label': any, 'aria-labelledby': word },
  nav: { class: any, id: /^pages$/, 'aria-label': any },
  span: { lang: /^en$/, class: any, 'aria-hidden': /^true$/, 'aria-current': /^page$/, 'data-from': day, 'data-to': day, 'data-late': date, 'data-fee': empty },
  time: { datetime: date },
  i: { lang: /^en$/ },
  p: {
    class: any,
    lang: /^en$/,
    id: /^(said|found|saved-none|out|out-en|on|none|more|qual-err|again|fresh)$/,
    'data-in': date,
    role: /^(status|alert)$/,
    hidden: empty,
    'data-end': date,
    'data-guess': empty,
    'data-late': date,
    'data-then': any,
    'data-en': /^\/assets\/shart\.[0-9a-f]{10}\.json$/,
  },
  h1: heading,
  h2: heading,
  h4: { lang: /^en$/ },
  table: { class: any },
  tr: { class: any, 'data-to': date },
  td: { class: any, 'data-l': any },
  th: { scope: /^(col|row)$/ },
};
const ROBOTS = ['noindex, follow', 'index, follow, max-image-preview:large'];
const E = '&(?:amp|lt|gt|quot|#39);';
const TOKEN = new RegExp(
  `[^<&]+|${E}|<!doctype html>|</([a-z][a-z0-9]*)>|<([a-z][a-z0-9]*)((?: [a-zA-Z][a-zA-Z0-9:-]*(?:="(?:[^"<>&]|${E})*")?)*)/?>`,
  'y',
);
const FILE =
  /^(?:(?:[a-z0-9-]+\/)*index\.html|404\.html|assets\/[a-z-]+\.[0-9a-f]{10}\.(?:js|css)|sw\.js|assets\/(?:bharti|shart)\.[0-9a-f]{10}\.json|search-index\.json|speculation\.json|feed\.xml|sitemap(?:-\d+)?\.xml|robots\.txt|ads\.txt|\.well-known\/security\.txt|_headers|_redirects|\.htaccess|site\.webmanifest|icon-(?:192|512)\.png|og\.png|favicon\.svg)$/;
const plain = (v) => v.replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k]);
/** One of our own pages, a full web address without a user name, an e-mail link, or a jump inside the page. */
function address(v) {
  if (/[\\\s\u0000-\u001f]/.test(v)) return false;
  if (/^\/(?!\/)/.test(v) || /^#[\w-]+$/.test(v) || /^mailto:[^@\s]+@[^@\s]+$/.test(v)) return true;
  if (!/^https?:\/\/[a-z0-9]/i.test(v)) return false;
  try {
    const u = new URL(v);
    return !u.username && !u.password;
  } catch {
    return false;
  }
}

function page(f, s, base, bad, site, files) {
  const own = `${base}/${f.replace(/index\.html$/, '')}`;
  let robots = '',
    canonical = '';
  const seen = {};
  for (let i = 0; i < s.length; ) {
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(s);
    if (!m) {
      bad(f, `यह लिखावट हमारे प्रोग्राम की नहीं है: ${s.slice(i, i + 60).replace(/\s+/g, ' ')}`);
      return '';
    }
    i = TOKEN.lastIndex;
    const tag = m[2];
    if (m[1] && !TAGS[m[1]]) {
      bad(f, `अनजान टैग </${m[1]}>`);
      return '';
    }
    if (!tag) continue;
    if (!Object.hasOwn(TAGS, tag)) {
      bad(f, `<${tag}> मिला, हमारी साइट में यह कभी नहीं होता`);
      return '';
    }
    seen[tag] = (seen[tag] || 0) + 1;
    const a = {};
    for (const [, k, v = ''] of m[3].matchAll(/ ([a-zA-Z][a-zA-Z0-9:-]*)(?:="([^"]*)")?/g)) {
      const n = k.toLowerCase(),
        val = plain(v);
      if (Object.hasOwn(a, n)) bad(f, `<${tag}> में ${n} दो बार है`);
      a[n] = val;
      const rule = Object.hasOwn(TAGS[tag], n) ? TAGS[tag][n] : null;
      if (!rule) bad(f, `<${tag}> में अनजान चीज़: ${n}`);
      else if (!rule.test(val)) bad(f, `<${tag} ${n}> में अनजान मान: ${val.slice(0, 60)}`);
      if (['href', 'src', 'action'].includes(n) && !address(val)) bad(f, `छिपा या टूटा पता: ${val.slice(0, 80)}`);
    }
    if (tag === 'meta' && a.name === 'robots') {
      robots = a.content;
      if (!ROBOTS.includes(robots)) bad(f, `robots का मान बदला हुआ है: ${robots}`);
    }
    for (const [n, want] of [
      ['google-site-verification', site.googleVerification],
      ['msvalidate.01', site.bingVerification],
    ])
      if (tag === 'meta' && a.name === n) {
        if (a.content !== want || seen[n]) bad(f, `${n}: यह कोड सेटिंग का नहीं है। कोई और साइट को अपने नाम कर सकता है`);
        seen[n] = 1;
      }
    if (a['data-src'] && !files.has(a['data-src'].slice(1))) bad(f, `भर्तियों की फाइल नहीं है: ${a['data-src']}`);
    if (tag === 'meta' && a.property === 'og:url' && f !== '404.html' && a.content !== own)
      bad(f, `पेज अपना पता गलत बता रहा है: ${a.content}`);
    if (tag === 'link' && a.rel === 'canonical') {
      canonical = a.href;
      if (canonical !== own) bad(f, `पेज अपना असली पता गलत बता रहा है: ${canonical}`);
    } else if (tag === 'link' && !/^\/(?!\/)/.test(a.href || '')) bad(f, `<link> बाहर जा रहा है: ${a.href}`);
    if (tag === 'a' && /^https:\/\/wa\.me\//.test(a.href) && !/^https:\/\/wa\.me\/\?text=[^&#]*$/.test(a.href))
      bad(f, `WhatsApp का अनजान लिंक: ${a.href.slice(0, 80)}`);
    if ('hidden' in a && !a.id && !('data-save' in a) && !a['data-ics']) bad(f, `छिपाया हुआ <${tag}> मिला`);
    if (tag === 'script') {
      if (a.type) i = Math.max(i, s.indexOf('</script>', i));
      else if (!s.startsWith('</script>', i)) bad(f, 'स्क्रिप्ट के अंदर कोड लिखा है');
    }
  }
  for (const t of ['html', 'head', 'title', 'body', 'main', 'h1', 'footer'])
    if (seen[t] !== 1) bad(f, `<${t}> एक बार होना चाहिए, ${seen[t] || 0} बार है`);
  if (!s.startsWith('<!doctype html>') || !s.endsWith('</html>')) bad(f, 'पेज की शुरुआत या आखिरी हिस्सा बदला हुआ है');
  if (!s.includes('<p class="notgov">निजी वेबसाइट, <b>सरकारी नहीं</b> <i lang="en">Private, not government</i></p>')) bad(f, '"यह सरकारी वेबसाइट नहीं है" वाली पट्टी गायब है');
  if (!robots) bad(f, 'robots वाली लाइन गायब है');
  if (robots === ROBOTS[1] && !canonical) bad(f, 'असली पता बताने वाली लाइन गायब है');
  // Google punishes ads beside download buttons, and so do readers. Ads belong in posts only, three at most, never next to a button.
  const ads = s.split('<aside class="ad"');
  if (ads.length > 1 && (!s.includes('<article class="post"') || ads.length > 4)) bad(f, 'विज्ञापन ऐसी जगह है जहाँ नहीं होना चाहिए');
  for (let i = 1; i < ads.length; i++) {
    const next = ads[i].slice(ads[i].indexOf('</aside>'));
    if (
      /class="(?:btn|go|mini)\b/.test(
        ads[i - 1].slice(Math.max(0, ads[i - 1].lastIndexOf('<section'))) + next.slice(0, next.indexOf('</section>')),
      )
    )
      bad(f, 'विज्ञापन बटन या लिंक की तालिका से सटा है');
  }
  return robots === ROBOTS[1] ? own : '';
}

const ROW = {
  i: 'string',
  t: 'string',
  o: 'string',
  s: 'string',
  l: 'string',
  k: 'string',
  q: 'object',
  n: 'number',
  b: 'string',
  e: 'string',
  u: 'string',
  a: 'string',
  m: 'string',
  w: 'string',
  d: 'string',
  g: 'string',
  p: 'string',
  c: 'string',
  h: 'number',
  y: 'string', // day it came into the list, only for the last two weeks
  v: 'number', // only people of the state, or who studied or are registered there
  x: 'string',
  f: 'string',
  z: 'string', // last day with a late fee
  j: 'number', // that day is the one that counts already
  r: 'number', // and it is a guess
};
/** The list of vacancies for the browser: only known fields with known values, and links that lead to official sites or to our own pages. */
function vacancyFile(f, s, files, listed, bad) {
  let l;
  try {
    l = fromColumns(JSON.parse(s));
  } catch {
    return bad(f, 'भर्तियों की सूची टूटी है');
  }
  if (!l) return bad(f, 'भर्तियों की सूची टूटी है');
  for (const v of l) {
    const id = String(v?.i).slice(0, 60),
      own = /^\/([a-z0-9-]+)\/$/.exec(v?.g ?? '');
    const wrong =
      !v ||
      Object.keys(v).some((k) => !Object.hasOwn(ROW, k) || typeof v[k] !== ROW[k]) ||
      !/^[a-z0-9-]+$/.test(v.i) ||
      !Object.hasOwn(STATES, v.s) ||
      !Object.hasOwn(LEVELS, v.l) ||
      !(Object.hasOwn(KINDS, v.k) || v.k === 'admission') ||
      (v.m && !Object.hasOwn(MODES, v.m)) ||
      !Array.isArray(v.q) ||
      !v.q.length ||
      v.q.some((q) => !Object.hasOwn(QUALS, q)) ||
      [v.h, v.j, v.r, v.v].some((x) => x !== undefined && x !== 1) ||
      [v.b, v.e, v.c, v.z, v.y].some((d) => d && !isDate(d)) ||
      (v.z && !(v.z > v.e)) ||
      /[<>]/.test(v.t);
    if (wrong) {
      bad(f, `अनजान या गलत चीज़ वाली भर्ती: ${id}`);
      continue;
    }
    if (v.g && !(own && files.has(own[1] + '/index.html'))) bad(f, `ऐसा पेज नहीं है: ${id}`);
    for (const u of [v.u, v.a])
      if (u && !(safeUrl(u) && u.startsWith('https://') && officialKind(hostOf(u), listed)))
        bad(f, `बिना जाँचा पता: ${id}: ${u.slice(0, 80)}`);
  }
}

/** The remarks in English: one plain sentence for the id of a vacancy, without an address in it. */
function remarkFile(f, s, bad) {
  let l;
  try {
    l = JSON.parse(s);
  } catch {
    l = null;
  }
  if (!l || typeof l !== 'object' || Array.isArray(l)) return bad(f, 'English टिप्पणियों की फाइल टूटी है');
  for (const [id, t] of Object.entries(l))
    if (!/^[a-z0-9-]+$/.test(id) || typeof t !== 'string' || t.length > 330 || /[<>\u0900-\u097f]|https?:|www\./i.test(t)) bad(f, `अनजान या गलत टिप्पणी: ${id.slice(0, 60)}`);
}

/** @returns {string[]} everything in the finished site that our own generator would not have written */
export function strictFiles(files, { site, base, listed = [] }) {
  const out = [],
    bad = (f, m) => out.push(`${f}: ${m}`);
  const open = new Set(),
    mapped = new Set(),
    text = (f) => files.get(f)?.toString('utf8');
  if (files.size > 20000) bad('साइट', `${files.size} फाइलें हैं; Cloudflare के मुफ्त प्लान की सीमा 20,000 है`);
  for (const [f, body] of files) {
    if (!FILE.test(f)) {
      bad(f, 'इस नाम की फाइल हमारी साइट में नहीं होती');
      continue;
    }
    if (/\.png$/.test(f)) {
      if (body.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') bad(f, 'यह असली PNG फोटो नहीं है');
      continue;
    }
    const s = body.toString('utf8');
    if (/\.html$/.test(f)) {
      const u = page(f, s, base, bad, site, files);
      if (u) open.add(u);
    }
    const mark = /^assets\/[a-z-]+\.([0-9a-f]{10})\./.exec(f)?.[1];
    if (mark && createHash('sha256').update(body).digest('hex').slice(0, 10) !== mark)
      bad(f, 'फाइल के अंदर की चीज़ उसके नाम की पहचान से नहीं मिलती');
    if (/\.css$/.test(f) && /@import|url\s*\(|\\|image-set|https?:|\/\/[\w-]/i.test(s)) bad(f, 'CSS बाहर से कुछ मँगा रहा है');
    if (/\.js$/.test(f) && /["'`]\/\/[\w-]|\bimport\s*\(|\bself\s*\[|\bwindow\s*\[|document\s*\.\s*referrer|new\s+Image\b/.test(s))
      bad(f, 'शक वाला कोड: छिपा पता या छिपी पहचान');
    if (/\.xml$/.test(f)) {
      if (/<\?xml-stylesheet|<!/.test(s)) bad(f, 'XML में अनजान चीज़');
      for (const m of s.matchAll(/<(loc|link|guid)\b[^>]*>([^<]*)</g)) {
        if (!m[2].startsWith(base + '/')) bad(f, `बाहर का पता: ${m[2].slice(0, 80)}`);
        if (m[1] === 'loc' && !m[2].endsWith('.xml')) mapped.add(m[2]);
      }
      for (const m of s.matchAll(/\bhref="([^"]*)"/g)) if (!m[1].startsWith(base + '/')) bad(f, `बाहर का पता: ${m[1].slice(0, 80)}`);
    }
    if (/^assets\/bharti\./.test(f)) vacancyFile(f, s, files, listed, bad);
    if (/^assets\/shart\./.test(f)) remarkFile(f, s, bad);
    if (f === 'favicon.svg' && /href|script|<style|<image|\son\w+=/i.test(s)) bad(f, 'आइकन में अनजान चीज़');
  }
  for (const u of open) if (!mapped.has(u)) bad('sitemap.xml', `यह पेज सूची में नहीं है: ${u}`);
  for (const u of mapped) if (!open.has(u)) bad('sitemap.xml', `यह पता सूची में है पर Google के लिए खुला पेज नहीं है: ${u}`);
  const robots = text('robots.txt') ?? '';
  if (
    !robots.startsWith('User-agent: *\nAllow: /\n\n') ||
    /^Disallow: (?!\/$)/m.test(robots) ||
    [...robots.matchAll(/^Sitemap: (.*)$/gm)].map((m) => m[1]).join() !== base + '/sitemap.xml' ||
    (robots.match(/^User-agent: \*$/gm) || []).length !== 1
  )
    bad('robots.txt', 'Google को दिए निर्देश बदले हुए हैं');
  const live = site.ads.mode === 'live',
    ads = text('ads.txt'),
    want = live
      ? [`google.com, ${site.ads.client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`, ...site.ads.extraAdsTxt].join('\n') + '\n'
      : undefined;
  if (ads !== want) bad('ads.txt', 'विज्ञापन बेचने वालों की सूची सेटिंग से नहीं मिलती');
  if (text('speculation.json') !== JSON.stringify(SPECULATION)) bad('speculation.json', 'अगला पेज पहले मँगाने का नियम बदला हुआ है');
  if (text('_headers') !== cloudflareHeaders(site)) bad('_headers', 'सुरक्षा हेडर वाली फाइल बदली हुई है');
  // Sending people on is allowed only from an address without a page to a page of our own.
  const moves = [...(text('_redirects') ?? '').matchAll(/^\/([a-z0-9-]+) (\/(?:[a-z0-9-]+\/)*) 302$/gm)].map((m) => [m[1], m[2]]);
  if (
    files.has('_redirects') &&
    (!moves.length ||
      text('_redirects') !== redirectText(moves) ||
      moves.some(([from, to]) => files.has(`${from}/index.html`) || !files.has(`${to.slice(1)}index.html`)))
  )
    bad('_redirects', 'पुराने पते कहीं और भेजे जा रहे हैं');
  if (text('.htaccess') !== htaccess(site, moves)) bad('.htaccess', 'सुरक्षा हेडर वाली फाइल बदली हुई है');
  try {
    for (const p of JSON.parse(text('search-index.json')))
      if (!files.has(`${p.s}/index.html`)) {
        bad('search-index.json', `ऐसा पेज नहीं है: ${String(p.s).slice(0, 60)}`);
        break;
      }
  } catch {
    bad('search-index.json', 'खोज की सूची टूटी है');
  }
  try {
    const m = JSON.parse(text('site.webmanifest'));
    if (m.start_url !== '/' || m.scope !== '/' || m.icons.some((x) => !/^\/icon-\d+\.png$/.test(x.src)))
      bad('site.webmanifest', 'ऐप वाली फाइल बदली हुई है');
  } catch {
    bad('site.webmanifest', 'ऐप वाली फाइल टूटी है');
  }
  return out;
}
