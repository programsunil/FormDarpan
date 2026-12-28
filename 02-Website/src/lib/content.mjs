// Loads posts and checks them. The same rules run in the admin panel and in the build,
// so a post with a serious mistake can never reach the live site.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { raise, SHAPE } from './shape.mjs';
import { SPAM, isSlug, isDate, safeUrl, publicUrl, hostOf, dateHi, dateEn, daysBetween, bodyLinks, plainHosts, isLate, lastDay, HI_MONTHS, EN_MONTHS } from './util.mjs';
import { TYPES, STATES, QUALS, LINK_KINDS, MUST_BE_OFFICIAL, DATE_FIELDS, officialKind, movedTo, unsafe, SHORTENERS } from './taxonomy.mjs';

const LIM = { enLead: 800, enPoint: 500, title: 140, titleHi: 160, org: 160, summary: 600, advtNo: 80, line: 600, age: 1000, body: 12000, cell: 400 };
const MAX = {
  otherDates: 12,
  fees: 12,
  tables: 8,
  cols: 12,
  rows: 300,
  practice: 20,
  selection: 15,
  howTo: 20,
  documents: 25,
  links: 25,
  faq: 12,
  sources: 10,
  enPoints: 14,
};
/** True only while wholePost() runs: the panel gets the text as it lies in the file, so that the owner shortens it himself. */
let whole = false;
const cap = (max) => (whole ? Infinity : max);
// Control and direction characters go away; a cut never leaves half an emoji behind (it would stop the whole build).
const many = (v, max) =>
  typeof v === 'string'
    ? v
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069\ufffe\uffff]/g, '')
        .trim()
        .slice(0, cap(max))
        .replace(/[\ud800-\udbff]$/, '')
        .toWellFormed()
    : '';
/** One-line fields. Only `body` may have line breaks. */
const str = (v, max) => many(v, max).replace(/\s*[\n\t\u2028\u2029]\s*/g, ' ');
const pick = (map, v, d = '') => (typeof v === 'string' && Object.hasOwn(map, v) ? v : d);
const arr = (v, max) => (Array.isArray(v) ? v.slice(0, cap(max)) : []);
const intOrNull = (v) =>
  v === '' || v === null || v === undefined ? null : Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) < 1e8 ? Number(v) : null;

/** Rebuild a post from known fields only. Unknown fields are dropped, sizes are capped. */
export function cleanPost(p) {
  p = raise('post', p && typeof p === 'object' ? p : {});
  const dates = {};
  for (const k of Object.keys(DATE_FIELDS)) dates[k] = str(p.dates?.[k], 10).slice(0, 10); // a day is ten letters, also for the editor: a date field shows nothing else
  return {
    v: SHAPE,
    slug: str(p.slug, 80),
    type: pick(TYPES, p.type),
    status: p.status === 'published' ? 'published' : 'draft',
    sample: p.sample === true,
    featured: p.featured === true,
    cancelled: p.cancelled === true,
    noExam: p.noExam === true, // chosen from marks or an interview: nobody is told to wait for an admit card
    title: str(p.title, LIM.title),
    titleHi: str(p.titleHi, LIM.titleHi),
    shortTitle: str(p.shortTitle, 80),
    org: str(p.org, LIM.org),
    advtNo: str(p.advtNo, LIM.advtNo),
    state: pick(STATES, p.state),
    quals: Object.keys(QUALS).filter((q) => arr(p.quals, 20).includes(q)), // always in the same order, whoever wrote the file
    exam: str(p.exam, 60),
    totalPosts: intOrNull(p.totalPosts),
    summary: str(p.summary, LIM.summary),
    dates,
    tentative: arr(p.tentative, 12).filter((k, i, a) => pick(DATE_FIELDS, k) && dates[k] && a.indexOf(k) === i),
    otherDates: arr(p.otherDates, MAX.otherDates)
      .map((d) => ({ label: str(d?.label, 120), text: str(d?.text, 160) }))
      .filter((d) => d.label && d.text),
    fees: arr(p.fees, MAX.fees)
      .map((f) => ({ label: str(f?.label, 160), amount: str(f?.amount, 80) }))
      .filter((f) => f.label && f.amount),
    feeNote: str(p.feeNote, LIM.line),
    age: {
      asOn: str(p.age?.asOn, 10),
      maxOn: str(p.age?.maxOn, 10),
      min: intOrNull(p.age?.min),
      max: intOrNull(p.age?.max),
      note: str(p.age?.note, LIM.age),
    },
    tables: arr(p.tables, MAX.tables)
      .map((t) => ({
        title: str(t?.title, 160),
        head: arr(t?.head, MAX.cols).map((c) => str(c, 120)),
        rows: arr(t?.rows, MAX.rows)
          .map((r) => arr(r, MAX.cols).map((c) => str(c, LIM.cell)))
          .filter((r) => r.some(Boolean)),
      }))
      .filter((t) => t.head.length && t.rows.length),
    selection: arr(p.selection, MAX.selection)
      .map((s) => str(s, LIM.line))
      .filter(Boolean),
    howTo: arr(p.howTo, MAX.howTo)
      .map((s) => str(s, LIM.line))
      .filter(Boolean),
    documents: arr(p.documents, MAX.documents)
      .map((s) => str(s, LIM.line))
      .filter(Boolean),
    body: many(p.body, LIM.body),
    // The same post in English. Days, posts, age and qualification are not written here: the page takes them from the fields above.
    en: {
      title: str(p.en?.title, LIM.title),
      org: str(p.en?.org, LIM.org),
      lead: str(p.en?.lead, LIM.enLead),
      points: arr(p.en?.points, MAX.enPoints)
        .map((s) => str(s, LIM.enPoint))
        .filter(Boolean),
    },
    links: arr(p.links, MAX.links)
      .map((l) => ({ kind: pick(LINK_KINDS, l?.kind, 'other'), label: str(l?.label, 140), url: str(l?.url, 900), from: str(l?.from, 10) }))
      .filter((l) => l.url || l.label || l.from),
    faq: arr(p.faq, MAX.faq)
      .map((f) => ({ q: str(f?.q, 240), a: str(f?.a, 900) }))
      .filter((f) => f.q && f.a),
    // Questions we wrote ourselves; `answer` counts from 0.
    practice: arr(p.practice, MAX.practice)
      .map((x) => ({
        q: str(x?.q, 400),
        options: arr(x?.options, 5)
          .map((o) => str(o, 200))
          .filter(Boolean),
        answer: intOrNull(x?.answer),
        why: str(x?.why, 600),
      }))
      .filter((x) => x.q || x.options.length),
    // `date` is the day printed on the notice itself; empty when it is not known, never guessed.
    sources: arr(p.sources, MAX.sources)
      .map((s) => ({ name: str(s?.name, 160), url: str(s?.url, 900), date: str(s?.date, 10) }))
      .filter((s) => s.name || s.url || s.date),
    checkedOn: str(p.checkedOn, 10),
    reviseOn: str(p.reviseOn, 10), // the day on which sentences of this post grow old; said on the page "आज" and by the build
    checkedBy: p.checkedBy === 'owner' ? 'owner' : '',
    createdOn: str(p.createdOn, 10),
    publishedOn: str(p.publishedOn, 10),
    updatedOn: str(p.updatedOn, 10),
    changes: (Array.isArray(p.changes) ? p.changes.slice(-40) : [])
      .map((c) => ({ on: str(c?.on, 10), text: str(c?.text, 300) }))
      .filter((c) => c.on && c.text),
  };
}

/** The post without any cut, for the editor of the panel. Saving asks lost() and refuses what is too long. */
export function wholePost(p) {
  whole = true;
  try {
    const odd = oddNames(p);
    return { ...cleanPost(p), ...(odd.length ? { odd } : {}) };
  } finally {
    whole = false;
  }
}

/** Names in a file that we do not know: a spelling mistake there would make a tentative day look certain. The editor shows them (`odd`) and saving waits until the owner has looked. */
export function oddNames(p) {
  const list = (v) => (Array.isArray(v) ? v : []),
    few = (v) => str(String(v ?? ''), 200).slice(0, 50),
    names = (l, map, what) => l.filter((x) => x && !(typeof x === 'string' && Object.hasOwn(map, x))).map((x) => `${what}: "${few(x)}" हम नहीं जानते`);
  return [
    ...names(list(p?.tentative), DATE_FIELDS, 'संभावित तारीख'),
    ...names(list(p?.quals), QUALS, 'योग्यता'),
    ...names(Object.keys(p?.dates && typeof p.dates === 'object' ? p.dates : {}), DATE_FIELDS, 'तारीख का नाम'),
    ...names(
      list(p?.links).map((l) => l?.kind),
      LINK_KINDS,
      'लिंक का प्रकार',
    ),
  ];
}

/** What cleanPost() would drop. The panel refuses to save then: saving reloads the editor, and the typed text would be gone without a word. */
export function lost(p) {
  const out = [],
    list = (v) => (Array.isArray(v) ? v : []),
    t = (v) => String(v ?? '').trim(),
    few = (v) => (t(v).length > 50 ? t(v).slice(0, 50) + '…' : t(v));
  const long = (v, max, what) => {
    if (t(v).length > max) out.push(`${what}: ${t(v).length} अक्षर हैं, ${max} से ज़्यादा नहीं चलते`);
  };
  const many = (v, max, what) => {
    if (list(v).length > max) out.push(`${what}: ${list(v).length} हैं, ${max} से ज़्यादा नहीं चलते`);
  };
  const both = (a, b, what) => {
    if (!!t(a) !== !!t(b)) out.push(`${what}: ${few(a) || few(b)}`);
  };
  for (const [k, max, what] of [
    ['title', LIM.title, 'शीर्षक'],
    ['titleHi', LIM.titleHi, 'हिंदी शीर्षक'],
    ['shortTitle', 80, 'छोटा नाम'],
    ['org', LIM.org, 'विभाग'],
    ['advtNo', LIM.advtNo, 'विज्ञापन संख्या'],
    ['summary', LIM.summary, 'छोटी जानकारी'],
    ['feeNote', LIM.line, 'फीस की और बात'],
    ['body', LIM.body, 'और जानकारी'],
  ])
    long(p?.[k], max, what);
  long(p?.age?.note, LIM.age, 'उम्र में छूट की बात');
  long(p?.en?.title, LIM.title, 'English शीर्षक');
  long(p?.en?.org, LIM.org, 'English में विभाग');
  long(p?.en?.lead, LIM.enLead, 'English में छोटी जानकारी');
  long(p?.exam, 60, 'भर्ती का कोड');
  out.push(...oddNames(p), ...list(p?.odd).map((x) => `${t(x).slice(0, 120)}। सही चीज़ चुनें, फिर ऊपर "देख लिया" पर निशान लगाएँ`));
  for (const [k, what] of Object.entries(DATE_FIELDS)) if (t(p?.dates?.[k]).length > 10) out.push(`${what}: "${few(p.dates[k])}" में तारीख के बाद कुछ और भी लिखा है`);
  list(p?.changes).forEach((c) => long(c?.text, 300, 'बदलाव की लाइन'));
  for (const [v, what] of [
    [p?.age?.min, 'न्यूनतम उम्र'],
    [p?.age?.max, 'अधिकतम उम्र'],
    [p?.totalPosts, 'कुल पद'],
  ])
    if (t(v) && intOrNull(v) === null)
      out.push(
        `${what}: "${few(v)}" नहीं चलता, पूरा अंक लिखें${what === 'कुल पद' ? '' : ' (साढ़े सत्रह के लिए 17) और महीने "छूट की बात" में बताएँ'}`,
      );
  list(p?.links).forEach((l) => {
    long(l?.label, 140, 'लिंक का नाम');
    long(l?.url, 900, 'लिंक का पता');
  });
  list(p?.sources).forEach((s) => {
    long(s?.name, 160, 'स्रोत का नाम');
    long(s?.url, 900, 'स्रोत का पता');
    long(s?.date, 10, 'स्रोत के नोटिस की तारीख');
  });
  for (const [k, what] of [
    ['selection', 'चयन प्रक्रिया की लाइनें'],
    ['howTo', 'फॉर्म भरने के कदम'],
    ['documents', 'कागज़ों की लाइनें'],
  ]) {
    const l = list(p?.[k]).filter((x) => t(x));
    many(l, MAX[k], what);
    l.forEach((x) => long(x, LIM.line, `${what} ("${few(x)}")`));
  }
  const points = list(p?.en?.points).filter((x) => t(x));
  many(points, MAX.enPoints, 'English की लाइनें');
  points.forEach((x) => long(x, LIM.enPoint, `English की लाइन ("${few(x)}")`));
  many(p?.links, MAX.links, 'लिंक');
  many(p?.sources, MAX.sources, 'स्रोत');
  many(p?.fees, MAX.fees, 'फीस की लाइनें');
  many(p?.otherDates, MAX.otherDates, 'दूसरी तारीखें');
  many(p?.faq, MAX.faq, 'सवाल');
  many(p?.tables, MAX.tables, 'टेबल');
  list(p?.fees).forEach((f) => {
    both(f?.label, f?.amount, 'फीस की इस लाइन में "नाम | रकम" पूरा नहीं है');
    long(f?.label, 160, 'फीस का नाम');
    long(f?.amount, 80, 'फीस की रकम');
  });
  list(p?.otherDates).forEach((d) => {
    both(d?.label, d?.text, 'दूसरी तारीखें की इस लाइन में "नाम | तारीख" पूरा नहीं है');
    long(d?.label, 120, 'तारीख का नाम');
    long(d?.text, 160, 'तारीख की बात');
  });
  list(p?.faq).forEach((f) => {
    both(f?.q, f?.a, 'इस सवाल या जवाब का दूसरा हिस्सा खाली है');
    long(f?.q, 240, 'सवाल');
    long(f?.a, 900, 'जवाब');
  });
  many(p?.practice, MAX.practice, 'अभ्यास प्रश्न');
  list(p?.practice).forEach((x) => {
    long(x?.q, 400, 'अभ्यास प्रश्न');
    long(x?.why, 600, 'अभ्यास प्रश्न की वजह');
    many(x?.options, 5, 'अभ्यास प्रश्न के विकल्प');
    list(x?.options).forEach((o) => long(o, 200, 'अभ्यास प्रश्न का विकल्प'));
  });
  list(p?.tables).forEach((x, i) => {
    const what = `टेबल "${few(x?.title) || i + 1}"`,
      head = list(x?.head),
      rows = list(x?.rows).filter((r) => list(r).some((c) => t(c)));
    long(x?.title, 160, `${what} का नाम`);
    if ((t(x?.title) || head.some((c) => t(c))) && !rows.length) out.push(`${what}: खानों के नाम के नीचे कम से कम एक लाइन लिखें`);
    if (rows.length > MAX.rows) out.push(`${what}: ${rows.length} लाइनें हैं, ${MAX.rows} से ज़्यादा नहीं चलतीं। दो टेबल बनाएँ`);
    const cols = head.findLastIndex((c) => t(c)) + 1;
    if (cols > MAX.cols) out.push(`${what}: ${cols} खाने हैं, ${MAX.cols} से ज़्यादा नहीं चलते`);
    const wide = rows.find((r) => r.length > head.length && r.slice(head.length).some((c) => t(c)));
    if (wide) out.push(`${what}: इस लाइन में ऊपर के नामों से ज़्यादा खाने हैं: ${few(wide.join(' | '))}`);
    if (head.some((c) => t(c).length > 120)) out.push(`${what}: खाने का नाम 120 अक्षर से लंबा है`);
    if (rows.some((r) => r.some((c) => t(c).length > LIM.cell))) out.push(`${what}: एक खाने में ${LIM.cell} से ज़्यादा अक्षर हैं`);
  });
  return out;
}

/** Endings under which anybody can buy or get a name of his own: whoever lists "co.in" trusts every shop in India. The names below them can be listed. */
const ENDINGS =
  /^((co|com|org|net|ac|edu|res|firm|gen|ind|bank|info|biz|me|io|web|nom|sch)\.[a-z]{2,3}|(5g|6g|ai|am|bihar|business|ca|cn|coop|cs|delhi|dr|er|gujarat|int|internet|pg|post|pro|travel|tv|uk|up|us)\.in|(gb|hu|in|jp|se|uk)\.net|(ae|eu|us)\.org|(br|cn|de|eu|gb|in|ru|sa|uk|us|za)\.com)$/;
/** Hosts on which anybody puts up a page, a form or a file for nothing. No name below them can be listed either: "bpsc-form.github.io" costs a swindler one minute. */
const FREE = new Set(
  `google.com google.co.in forms.gle goo.gl g.page g.co googleusercontent.com googleapis.com withgoogle.com appspot.com run.app web.app firebaseapp.com page.link business.site blogger.com youtube.com youtu.be
  t.me telegram.me telegram.dog telegra.ph whatsapp.com wa.me facebook.com fb.com fb.me instagram.com twitter.com x.com linkedin.com
  notion.site notion.so wix.com wixsite.com wixstudio.com wixstudio.io editorx.io godaddysites.com weebly.com weeblysite.com square.site squarespace.com wordpress.com tumblr.com medium.com substack.com strikingly.com mystrikingly.com webflow.io carrd.co site123.me jimdofree.com jimdosite.com yolasite.com webnode.com webnode.in webnode.page tilda.ws framer.website framer.app framer.ai myshopify.com zohosites.com zohosites.in 000webhostapp.com infinityfreeapp.com epizy.com rf.gd altervista.org neocities.org canva.com canva.site linktr.ee beacons.ai bio.link
  jotform.com jotform.me typeform.com zoho.com zoho.in zohopublic.com zohopublic.in zfrmz.in zfrmz.com tally.so surveymonkey.com surveyheart.com office.com office365.com forms.microsoft.com cloud.microsoft sharepoint.com live.com onedrive.com 1drv.ms cognitoforms.com formstack.com wufoo.com paperform.co fillout.com airtable.com 123formbuilder.com
  dropbox.com dropboxusercontent.com box.com mediafire.com mega.nz scribd.com slideshare.net issuu.com archive.org
  github.io github.com githubusercontent.com gitlab.io gitlab.com bitbucket.io codeberg.page pages.dev workers.dev r2.dev trycloudflare.com netlify.app netlify.com vercel.app now.sh onrender.com herokuapp.com railway.app fly.dev deno.dev glitch.me replit.app replit.dev repl.co surge.sh ngrok.io ngrok.app ngrok-free.app loca.lt duckdns.org ddns.net amazonaws.com amplifyapp.com awsapprunner.com cloudfront.net azurewebsites.net azurestaticapps.net azureedge.net cloudapp.net windows.net digitaloceanspaces.com ondigitalocean.app b-cdn.net backblazeb2.com great-site.net streamlit.app hf.space gitbook.io pythonanywhere.com hostingersite.com`.split(
    /\s+/,
  ),
);
/** Does this name belong to no single office? Asked when a site is put on the checked list, and again by every check of a post, so that the build stops too. */
export const sharedHost = (host) => {
  const h = String(host ?? '')
      .trim()
      .toLowerCase()
      .replace(/\.$/, '')
      .replace(/^www\./, ''),
    l = h.split('.');
  return (
    l.length < 2 ||
    SHORTENERS.has(h) ||
    ENDINGS.test(h) ||
    /(^|\.)blogspot\.[a-z.]+$/.test(h) ||
    l.some((_, i) => FREE.has(l.slice(i).join('.')))
  );
};
const sharedIn = new WeakMap(),
  sharedOf = (listed) => {
    if (!sharedIn.has(listed)) sharedIn.set(listed, listed.filter(sharedHost));
    return sharedIn.get(listed);
  }; // one list serves all posts of a build

/** What is odd about an address although it opens: two pasted together, or only the front door of the site. */
const twoInOne = (u) => /https?:\/\//i.test(String(u).trim().slice(8)),
  frontDoor = (u) => {
    const x = new URL(u);
    return /^\/((index|default|home)\.[a-z]{3,5})?$/i.test(x.pathname) && !x.search && !x.hash;
  };

export const RESERVED = new Set([
  ...Object.values(TYPES).map((t) => t.path),
  'state',
  'yogyata',
  'pariksha',
  'last-date',
  'sabhi-bharti',
  'search',
  'mere-liye',
  'tools',
  'assets',
  'about',
  'contact',
  'terms',
  'copyright',
  'disclaimer',
  'advertise',
  'privacy-policy',
  'cookies-and-ads',
  'editorial-policy',
  'correction-policy',
  'accessibility',
  'asli-site',
  'exam-calendar',
  'offline',
]); // tests/safety.test.mjs compares this with the pages that are really built

/** Everything typed in English, as one text. */
export const enText = (en) => [en?.title, en?.org, en?.lead, ...(en?.points ?? [])].filter(Boolean).join('\n');
/** A translation may say nothing new: every number and every day of the English part has to stand in the Hindi post too. A wrong last date in one of two
    languages is worse than a missing one. */
const EN_MON = `(${EN_MONTHS.map((m) => (m === 'May' ? m : `${m.slice(0, 3)}(?:${m === 'September' ? 't|' : ''}${m.slice(3)})?`)).join('|')})\\b\\.?`,
  DAY_FIRST = new RegExp(`(?<![\\d.,])(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${EN_MON}(?:,? (\\d{4}))?`, 'g'),
  MONTH_FIRST = new RegExp(`\\b${EN_MON} (\\d{1,2})(?:st|nd|rd|th)?\\b(?!,?\\d)(?:,? (\\d{4})\\b)?`, 'g'),
  MONTH_ONLY = new RegExp(`(?<!\\d(?:st|nd|rd|th)?(?: of)? )\\b${EN_MON}(?! \\d{1,2}\\b)(?:,? (\\d{4}))?`, 'g'),
  monthNo = (m) => EN_MONTHS.findIndex((x) => x.startsWith(m.slice(0, 3)));
/** Every day named in an English text: [the words, day (0: only a month), month 0 to 11, year or '', place]. */
export function daysIn(en) {
  const out = [...en.matchAll(DAY_FIRST)].map((m) => [m[0], Number(m[1]), monthNo(m[2]), m[3] ?? '', m.index]);
  for (const m of en.matchAll(MONTH_FIRST)) if (!out.some((x) => x[4] < m.index && m.index < x[4] + x[0].length)) out.push([m[0], Number(m[2]), monthNo(m[1]), m[3] ?? '', m.index]); // in "5 May 20 people" the day stands before
  for (const m of en.matchAll(MONTH_ONLY))
    if (m[2] || !/^May/.test(m[1]) || /\b(?:in|by|until|till|from|to|of|since|and) $/.test(en.slice(Math.max(0, m.index - 6), m.index))) out.push([m[0], 0, monthNo(m[1]), m[2] ?? '', m.index]); // "May" can be a verb
  return out;
}
export function enFaults(p) {
  const out = [],
    en = enText(p.en),
    { en: _, changes, createdOn, updatedOn, publishedOn, checkedOn, reviseOn, ...rest } = p,
    // an address on the internet is full of numbers that say nothing about the post
    hi = JSON.stringify({ ...rest, links: p.links.map(({ url, ...l }) => l), sources: p.sources.map(({ url, ...l }) => l) }),
    plain = (x) => x.replace(/(\d),(?=\d)/g, '$1'),
    numbers = (x) => plain(x).match(/\d+(?:\.\d+)?/g) ?? [],
    known = new Set(numbers(hi).flatMap((n) => [n, ...n.split('.')].flatMap((x) => [x, String(Number(x))]))); // "07.03.2027" also holds the day 7
  if (!p.en.lead) out.push('English हिस्से में छोटी जानकारी (Lead) लिखें');
  if (/[\u0900-\u097f]/.test(en)) out.push('English हिस्से में हिंदी के अक्षर हैं');
  if (/[<>]/.test(en)) out.push('English हिस्से में < या > नहीं चलता; "below" या "more than" लिखें');
  const strange = [...new Set(numbers(en).filter((n) => !known.has(n) && !known.has(String(Number(n)))))];
  if (strange.length) out.push(`English हिस्से में ${strange.slice(0, 6).join(', ')} लिखा है, जो हिंदी पोस्ट में कहीं नहीं है`);
  // "18 January" needs "18 जनवरी", "18.01.2027" or 2027-01-18 in the post; a span or a list ("5 से 9 जनवरी 2027", "5, 7 और 9 जनवरी") names the month once
  const two = (n) => String(n).padStart(2, '0'),
    GAP = `(?:[\\s,()–-]|\\d{1,2}(?!\\d)|से|और|या|तथा|व|एवं|को|तक|${HI_MONTHS.join('|')})`;
  for (const [text, d, i, y] of daysIn(en)) {
    const year = y || '\\d{4}',
      near = new RegExp(
        d
          ? `(?<!\\d)0?${d}(?!\\d)${GAP}{0,12}?${HI_MONTHS[i]}${y ? `${GAP}{0,12}?${y}` : ''}|${year}-${two(i + 1)}-${two(d)}|(?<!\\d)0?${d}[./-]0?${i + 1}[./-]${year}`
          : `${HI_MONTHS[i]}${y ? `${GAP}{0,12}?${y}` : ''}|${year}-${two(i + 1)}|\\d[./-]0?${i + 1}[./-]${year}`,
      );
    if (!near.test(hi)) out.push(`English हिस्से में "${text.replace(/[.,]$/, '')}" लिखा है, पर हिंदी पोस्ट में यह ${d ? 'तारीख' : 'महीना'} नहीं ${d ? 'मिली' : 'मिला'}`);
  }
  for (const x of staleDays(p, `${p.en.title}. ${p.en.lead}`)) out.push(`English में Last Date की जगह "${x}" लिखा है, पर पोस्ट की तारीखों में यह नहीं है; Last Date बदली हो तो English भी बदलें`);
  return [...new Set(out)];
}
/** A last date was moved in its field, and a sentence still names the old one. Of the days in a sentence about the end of the form one has to be a day of the post ("moved from 22 January to 5 February" is fine). */
export function staleDays(p, en = '') {
  const own = ['applyEnd', 'lateEnd', 'feeEnd', 'correctionEnd'].map((k) => p.dates[k]).filter(isDate).map((d) => d.slice(5)),
    other = p.otherDates.map((d) => d.text).join('\n'),
    fits = (d, i) => own.includes(`${String(i + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`) || new RegExp(`(?<!\\d)0?${d}(?!\\d)[^\\n]{0,24}?(?:${HI_MONTHS[i]}|[./-]0?${i + 1}[./-])`).test(other),
    hiDays = new RegExp(`(?<!\\d)(\\d{1,2}) (${HI_MONTHS.join('|')})`, 'g');
  if (en)
    return en
      .split(/(?<=[.;]) /)
      .filter((s) => /\b(?:last date|closes?|closing date|(?:open|filled?|apply|form|forms) [^.;]{0,40}\b(?:until|till|up to))\b/i.test(s))
      .flatMap((s) => {
        const l = daysIn(s).filter((x) => x[1]);
        return l.length && !l.some((x) => fits(x[1], x[2])) ? [l[0][0]] : [];
      });
  return `${p.title}। ${p.shortTitle}। ${p.titleHi}। ${p.summary}`
    .split(/(?<=।) /)
    .filter((s) => /Last Date/.test(s))
    .flatMap((s) => {
      const l = [...s.matchAll(hiDays)];
      return l.length && !l.some((m) => fits(Number(m[1]), HI_MONTHS.indexOf(m[2]))) ? [l[0][0]] : [];
    });
}

/** A day was moved in its field, and a heading or short text still names only the old one, in Hindi or in English. `old`: the post as it was stored. Quiet when a text names both days ("moved from 23 December to 7 January"). */
export function oldDays(old, p) {
  const out = [],
    texts = [
      ['शीर्षक', p.title, dateHi],
      ['हिंदी शीर्षक', p.titleHi, dateHi],
      ['छोटा नाम', p.shortTitle, dateHi],
      ['छोटी जानकारी', p.summary, dateHi],
      ['English शीर्षक', p.en.title, dateEn],
      ['English की छोटी जानकारी', p.en.lead, dateEn],
    ];
  for (const k of old ? Object.keys(DATE_FIELDS) : []) {
    const was = old.dates?.[k],
      now = p.dates[k];
    if (!isDate(was) || !isDate(now) || was === now) continue;
    for (const [name, text, say] of texts) {
      const bare = (d) => say(d).replace(/ \d{4}$/, ''),
        has = (d) => new RegExp(`(?<!\\d)${bare(d)}`).test(text || '');
      if (has(was) && !has(now)) out.push(`"${name}" में अभी पुरानी तारीख ${bare(was)} लिखी है; "${DATE_FIELDS[k]}" अब ${dateHi(now)} है। वहाँ नई तारीख भी लिखें, और English की लाइनें भी देख लें`);
    }
  }
  return [...new Set(out)];
}

/** @returns {{errors: string[], warnings: string[]}} errors block publishing, warnings are shown to the editor */
export function checkPost(p, { today, listed = [] } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(p.slug)) errors.push('पेज का पता (slug) सिर्फ छोटे अंग्रेज़ी अक्षर, अंक और - से बने, जैसे bpsc-tre-5-bharti');
  else if (RESERVED.has(p.slug)) errors.push(`पता "${p.slug}" वेबसाइट के अपने पेज का है, दूसरा चुनें`);
  const spam = SPAM.exec(JSON.stringify(p));
  if (spam) errors.push(`पोस्ट में "${spam[0]}" मिला। हैक हुई साइटों में यही भरा जाता है; पोस्ट जाँचें`);
  for (const d of sharedOf(listed))
    errors.push(`"जाँची हुई साइट" की सूची में ${d} है, जहाँ कोई भी अपना पेज बना सकता है। पैनल की "सेटिंग" में उसे हटाएँ`);
  if (!p.type) errors.push('पोस्ट का प्रकार चुनें');
  if (p.noExam && p.dates.examDate) errors.push('"लिखित परीक्षा नहीं है" पर निशान है, पर Exam की तारीख भी लिखी है; दोनों में से एक गलत है');
  if (p.title.length < 10) errors.push('शीर्षक बहुत छोटा है (कम से कम 10 अक्षर)');
  if (p.title.length > 75) warnings.push(`शीर्षक ${p.title.length} अक्षर का है; Google में लगभग 60 के बाद कट सकता है`);
  if (/[<>]/.test(p.title + p.shortTitle)) errors.push('शीर्षक या छोटे नाम में < या > नहीं चलता; "से कम" या "से ज़्यादा" लिखें');
  if (!p.org) errors.push('विभाग / बोर्ड का नाम लिखें');
  if (!p.state) errors.push('राज्य चुनें');
  if (p.summary.length < 40) errors.push('छोटी जानकारी कम से कम 40 अक्षर की लिखें');
  if (enText(p.en)) errors.push(...enFaults(p));
  else if (p.status === 'published') warnings.push('English वाला हिस्सा खाली है; साइट हिंदी और English दोनों में है');
  for (const x of staleDays(p)) warnings.push(`शीर्षक या छोटी जानकारी में Last Date के साथ "${x}" लिखा है, पर पोस्ट की तारीखों में यह नहीं है; वहाँ भी नई तारीख लिखें`);

  p.practice.forEach((x, i) => {
    const n = `अभ्यास प्रश्न ${i + 1}`;
    if (!x.q) errors.push(`${n}: सवाल खाली है`);
    if (x.options.length < 2) errors.push(`${n}: कम से कम दो विकल्प लिखें`);
    else if (new Set(x.options).size !== x.options.length) errors.push(`${n}: दो विकल्प एक जैसे हैं`);
    if (!(x.answer < x.options.length) || x.answer === null) errors.push(`${n}: सही विकल्प का नंबर चुनें`);
    if (!x.why) warnings.push(`${n}: सही उत्तर की वजह नहीं लिखी`);
  });
  const D = p.dates;
  for (const [k, label] of Object.entries(DATE_FIELDS)) if (D[k] && !isDate(D[k])) errors.push(`"${label}" की तारीख सही नहीं है: ${D[k]}`);
  const ok = (k) => isDate(D[k]);
  const order = (a, b, hard) => {
    if (ok(a) && ok(b) && D[a] > D[b])
      (hard ? errors : warnings).push(
        `"${DATE_FIELDS[b]}" (${dateHi(D[b])}) "${DATE_FIELDS[a]}" (${dateHi(D[a])}) से पहले की है; साल जाँचें${b === 'resultDate' ? '। अगले चरण की परीक्षा हो तो उसे "दूसरी तारीखें" में लिखें' : ''}`,
      );
  };
  order('applyStart', 'applyEnd', true);
  if (D.lateEnd && !D.applyEnd) errors.push('"Late Fee के साथ Form की Last Date" लिखी है, पर बिना Late Fee वाली Last Date खाली है');
  if (ok('applyEnd') && ok('lateEnd') && D.lateEnd <= D.applyEnd)
    errors.push(`Late Fee वाली Last Date (${dateHi(D.lateEnd)}) आम Last Date (${dateHi(D.applyEnd)}) के बाद की होनी चाहिए`);
  else if (ok('applyEnd') && ok('lateEnd') && daysBetween(D.applyEnd, D.lateEnd) > 200) errors.push(`Late Fee वाली Last Date (${dateHi(D.lateEnd)}) आम Last Date से बहुत दूर है; साल जाँचें`);
  order('applyStart', 'feeEnd', true);
  order('lateEnd', 'examDate', false);
  order('applyStart', 'examDate', true);
  order('applyEnd', 'examDate', false);
  order('admitDate', 'examDate', true);
  order('examDate', 'resultDate', true);
  order('applyEnd', 'correctionEnd', false);
  if (today)
    for (const [k, label] of Object.entries(DATE_FIELDS))
      if (ok(k) && Math.abs(daysBetween(today, D[k])) > 730)
        warnings.push(`"${label}" आज से 2 साल से ज़्यादा दूर है (${dateHi(D[k])}); साल जाँचें`);
  if (p.type === 'job' && !p.noExam && !D.examDate && /apprentic|अप्रेंटिस|शिक्षु/i.test(`${p.title} ${p.titleHi}`))
    warnings.push('यह Apprentice की पोस्ट है। लिखित परीक्षा न हो तो "इस भर्ती में लिखित परीक्षा नहीं है" पर निशान लगाएँ, वरना पाठक Admit Card का इंतज़ार करेंगे');
  if (p.type === 'job' && !D.applyEnd) warnings.push('आवेदन की आखिरी तारीख खाली है');
  if (p.reviseOn && !isDate(p.reviseOn)) errors.push(`"लेख दोबारा देखने का दिन" सही नहीं है: ${p.reviseOn}`);
  else if (today && p.reviseOn && p.reviseOn <= today)
    warnings.push(`लेख दोबारा देखने का दिन आ गया (${dateHi(p.reviseOn)}): जो वाक्य अब पुराने हैं उन्हें बदलें, फिर अगला दिन लिखें या खाना खाली करें`);

  const { min, max, asOn, maxOn } = p.age;
  if (min !== null && max !== null && min > max) errors.push('न्यूनतम उम्र अधिकतम उम्र से ज़्यादा है');
  for (const [v, n] of [
    [min, 'न्यूनतम'],
    [max, 'अधिकतम'],
  ])
    if (v !== null && (v < 5 || v > 80)) warnings.push(`${n} उम्र ${v} अजीब लग रही है`);
  if ((asOn && !isDate(asOn)) || (maxOn && !isDate(maxOn))) errors.push('उम्र की गणना की तारीख सही नहीं है');
  if (isDate(asOn) && isDate(maxOn) && maxOn > asOn)
    warnings.push('अधिकतम उम्र वाली तारीख न्यूनतम उम्र वाली तारीख के बाद की है; नोटिस दोबारा देखें');
  if (['job', 'admission'].includes(p.type) && !p.quals.length)
    warnings.push('योग्यता नहीं चुनी; "मेरे लिए Jobs" में यह पोस्ट नहीं दिखेगी');

  const old = (h, what) => {
    const m = movedTo(h);
    if (m)
      (m.dead ? errors : warnings).push(
        `${what}: ${h} पुराना पता है${m.dead ? ' और अब बंद है या किसी और के पास है' : ''}। नया पता ${m.to} है; वहीं से लिंक लें`,
      );
  };
  for (const l of p.links) {
    const name = l.label || LINK_KINDS[l.kind];
    if (l.from && !isDate(l.from)) errors.push(`लिंक "${name}": चालू होने की तारीख सही नहीं है`);
    if (!l.url) {
      if (!l.from) errors.push(`लिंक "${name}" का पता खाली है`);
      continue;
    }
    const u = publicUrl(l.url);
    if (!u) {
      errors.push(`लिंक "${name}" का पता सही नहीं है (https:// से शुरू होना चाहिए)`);
      continue;
    }
    const h = hostOf(u);
    if (h === 'wa.me') errors.push(`लिंक "${name}": WhatsApp नंबर का लिंक नहीं चलता। नंबर ज़रूरी हो तो सादे शब्दों में लिखें`);
    else if (SHORTENERS.has(h)) errors.push(`लिंक "${name}": छोटा किया हुआ लिंक (${h}) मना है, असली पता डालें`);
    else if (MUST_BE_OFFICIAL.has(l.kind) && !officialKind(h, listed))
      errors.push(`लिंक "${name}": ${h} सरकारी पता या जाँची हुई सूची में नहीं है। सही साइट हो तो यहीं नीचे "जाँचकर सूची में जोड़ें" दबाएँ`);
    old(h, `लिंक "${name}"`);
    if (twoInOne(l.url)) warnings.push(`लिंक "${name}" के पते में दो पते जुड़े हुए लगते हैं; खोलकर देखें और एक ही पता रखें`);
    if (u.startsWith('http://')) warnings.push(`लिंक "${name}" http:// है; https:// चलता हो तो वही डालें`);
  }
  if (!p.links.some((l) => l.url)) warnings.push('कोई चालू लिंक नहीं है');
  if (!p.sources.length) errors.push('कम से कम एक आधिकारिक स्रोत लिखें (जानकारी कहाँ से ली)');
  else if (!p.sources.some((s) => officialKind(hostOf(publicUrl(s.url) ?? ''), listed)))
    errors.push(
      'स्रोतों में एक भी सरकारी या जाँची हुई साइट नहीं है। आधिकारिक नोटिस का पता डालें; संस्था की अपनी साइट हो तो यहीं नीचे "जाँचकर सूची में जोड़ें" दबाएँ',
    );
  for (const s of p.sources) {
    const h = hostOf(publicUrl(s.url) ?? '');
    if (!h)
      errors.push(
        s.name || s.url ? `स्रोत "${s.name || s.url}" का पता सही नहीं है` : 'एक स्रोत में सिर्फ तारीख है; नोटिस का नाम और पता भी लिखें',
      );
    else if (h === 'wa.me' || SHORTENERS.has(h)) errors.push(`स्रोत "${s.name || h}": छोटा किया हुआ लिंक (${h}) मना है, असली पता डालें`);
    else if (!officialKind(h, listed)) warnings.push(`स्रोत "${s.name || h}": ${h} सरकारी पता या जाँची हुई सूची में नहीं है`);
    old(h, `स्रोत "${s.name || h}"`);
    if (h) {
      const u = publicUrl(s.url),
        what = `स्रोत "${s.name || h}"`;
      if (twoInOne(s.url)) warnings.push(`${what} के पते में दो पते जुड़े हुए लगते हैं; खोलकर देखें और एक ही पता रखें`);
      if (frontDoor(u)) warnings.push(`${what} सिर्फ साइट का पहला पन्ना है; जिस नोटिस या पेज से जानकारी ली, उसी का पता डालें`);
      if (u.startsWith('http://')) warnings.push(`${what} http:// है; https:// चलता हो तो वही डालें`);
    }
    if (!s.date) continue;
    const what = `स्रोत "${s.name || h}": नोटिस पर छपी तारीख`;
    if (!isDate(s.date)) errors.push(`${what} सही नहीं है: ${s.date}`);
    else if (s.date < '2000-01-01') errors.push(`${what} (${dateHi(s.date)}) साल 2000 से पहले की है; साल जाँचें`);
    else if (today && s.date > today) errors.push(`${what} (${dateHi(s.date)}) आगे की नहीं हो सकती`);
    else if (isDate(p.checkedOn) && s.date > p.checkedOn)
      warnings.push(`${what} (${dateHi(s.date)}) मिलान की तारीख (${dateHi(p.checkedOn)}) के बाद की है; नोटिस से दोबारा मिलाएँ`);
    else if (isDate(p.checkedOn) && s.date < `${p.checkedOn.slice(0, 4) - 3}${p.checkedOn.slice(4)}`)
      warnings.push(`${what} (${dateHi(s.date)}) मिलान की तारीख (${dateHi(p.checkedOn)}) से 3 साल से ज़्यादा पुरानी है; साल जाँचें`);
  }
  if (bodyLinks(p.body).some((u) => /^mailto:/i.test(u) || hostOf(u) === 'wa.me'))
    errors.push('पोस्ट के अंदर ईमेल या WhatsApp का लिंक नहीं चलता; पता सादे शब्दों में लिखें');
  for (const [u] of p.body.matchAll(/https?:\/\/[^\s)]+/gi)) old(hostOf(u), 'पोस्ट के अंदर का लिंक');
  for (const [u] of p.body.matchAll(/https?:\/\/[^\s)]+/gi))
    if (SHORTENERS.has(hostOf(u))) errors.push(`पोस्ट के अंदर छोटा किया हुआ लिंक (${hostOf(u)}) है, असली पता डालें`);
  for (const u of bodyLinks(p.body)) if (safeUrl(u) && !publicUrl(u)) errors.push(`पोस्ट के अंदर का यह पता सही नहीं है: ${u.slice(0, 80)}`);
  // Official sites themselves still print addresses that belong to strangers now, so a copied line can carry one.
  for (const h of plainHosts(JSON.stringify(p).replace(/\\[nrt]/g, ' ')))
    if (unsafe(h)) warnings.push(`पोस्ट में यह पता लिखा है: ${h}। ${unsafe(h)}, सादे अक्षरों में भी नहीं`);
  for (const l of [...p.links, ...p.sources])
    if (l.url && sharedHost(hostOf(l.url)) && !SHORTENERS.has(hostOf(l.url)))
      warnings.push(`${l.url.slice(0, 90)}: इस साइट पर कोई भी अपना पेज या चैनल बना सकता है। खोलकर देखें कि यह सही संस्था का है`);
  if (!isDate(p.checkedOn)) errors.push('आधिकारिक साइट से मिलान की तारीख भरें');
  else if (today && p.checkedOn > today) errors.push('मिलान की तारीख आगे की नहीं हो सकती');
  for (const [k, n] of [
    ['createdOn', 'पोस्ट की तारीख'],
    ['publishedOn', 'छपने की तारीख'],
    ['updatedOn', 'अपडेट की तारीख'],
  ])
    if (p[k] && !isDate(p[k])) errors.push(`${n} सही नहीं है`);
  return { errors, warnings };
}

/** Damaged files stop the build. With a `broken` list they are named there and skipped, so the panel still opens. */
/** `cut` is told of every post whose file holds more than the site would show, with a third word when it is only a draft. The panel says the same when a post is saved; a file written by hand passes only here. */
export function loadPosts(dir, broken = null, cut = null) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => {
      try {
        let data;
        try {
          data = JSON.parse(readFileSync(join(dir, f), 'utf8'));
        } catch (e) {
          throw new Error(`${f}: फाइल पढ़ी नहीं जा सकी (${e.syscall ? e.code : e.message})`);
        }
        const p = cleanPost(data);
        if (p.slug + '.json' !== f) throw new Error(`${f}: फाइल का नाम और slug (${p.slug}) अलग हैं`);
        const gone = cut ? lost(data) : [];
        if (gone.length) cut(p.slug, gone, p.status !== 'published');
        return [p];
      } catch (e) {
        if (!broken) throw e;
        broken.push(e.message);
        return [];
      }
    });
}

/** Where a post stands today. The browser repeats this with app.js, so an old build still shows the truth. */
export function stage(p, today) {
  if (p.cancelled) return { key: 'closed', text: 'भर्ती रद्द' };
  const { applyStart: a } = p.dates,
    e = lastDay(p.dates, today),
    fee = isLate(p.dates, today) ? 'Late Fee: ' : '';
  if (!['job', 'admission', 'yojana'].includes(p.type) || (!a && !e)) return null;
  if (isDate(a) && today < a)
    return { key: 'soon', text: `${dateHi(a)}${p.tentative?.includes('applyStart') ? ' (संभावित)' : ''} से शुरू` };
  if (isDate(e)) {
    const n = daysBetween(today, e);
    if (n < 0) return { key: 'closed', text: 'आवेदन बंद' };
    if (n === 0) return { key: 'last', text: fee + 'आज आखिरी दिन' };
    if (n <= 5) return { key: 'last', text: `${fee}${n} दिन बाकी` };
    return { key: 'open', text: `${fee}${n} दिन बाकी` };
  }
  return { key: 'open', text: 'आवेदन चालू' };
}

export const byNewest = (a, b) => (b.updatedOn || b.createdOn).localeCompare(a.updatedOn || a.createdOn) || a.slug.localeCompare(b.slug);
