// Loads posts and checks them. The same rules run in the admin panel and in the build,
// so a post with a serious mistake can never reach the live site.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { raise, SHAPE } from './shape.mjs';
import { SPAM, isSlug, isDate, safeUrl, publicUrl, hostOf, dateEn, daysBetween, bodyLinks, plainHosts, isLate, lastDay, EN_MONTHS, INDIAN } from './util.mjs';
import { daysIn, EN_MON } from './english.mjs';
import { TYPES, STATES, QUALS, LINK_KINDS, MUST_BE_OFFICIAL, DATE_FIELDS, officialKind, movedTo, unsafe, SHORTENERS } from './taxonomy.mjs';

const LIM = { title: 140, subtitle: 160, org: 160, summary: 800, advtNo: 80, line: 600, age: 1000, body: 12000, cell: 400 };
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
    subtitle: str(p.subtitle, LIM.subtitle),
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
    reviseOn: str(p.reviseOn, 10), // the day on which sentences of this post grow old; said on the page "Today" and by the build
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
    names = (l, map, what) => l.filter((x) => x && !(typeof x === 'string' && Object.hasOwn(map, x))).map((x) => `${what}: "${few(x)}" is not known to us`);
  return [
    ...names(list(p?.tentative), DATE_FIELDS, 'expected date'),
    ...names(list(p?.quals), QUALS, 'Qualification'),
    ...names(Object.keys(p?.dates && typeof p.dates === 'object' ? p.dates : {}), DATE_FIELDS, 'name of the date'),
    ...names(
      list(p?.links).map((l) => l?.kind),
      LINK_KINDS,
      'kind of link',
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
    if (t(v).length > max) out.push(`${what}: ${t(v).length} letters, more than ${max} do not fit`);
  };
  const many = (v, max, what) => {
    if (list(v).length > max) out.push(`${what}: ${list(v).length} entries, more than ${max} are not possible`);
  };
  const both = (a, b, what) => {
    if (!!t(a) !== !!t(b)) out.push(`${what}: ${few(a) || few(b)}`);
  };
  for (const [k, max, what] of [
    ['title', LIM.title, 'Title'],
    ['subtitle', LIM.subtitle, 'Subtitle'],
    ['shortTitle', 80, 'Short name'],
    ['org', LIM.org, 'Office'],
    ['advtNo', LIM.advtNo, 'Notice number'],
    ['summary', LIM.summary, 'Summary'],
    ['feeNote', LIM.line, 'More about the fee'],
    ['body', LIM.body, 'More information'],
  ])
    long(p?.[k], max, what);
  long(p?.age?.note, LIM.age, 'Age relaxation');
  long(p?.exam, 60, 'Exam code');
  out.push(...oddNames(p), ...list(p?.odd).map((x) => `${t(x).slice(0, 120)}. Choose the right one above, then tick "I have seen it" `));
  for (const [k, what] of Object.entries(DATE_FIELDS)) if (t(p?.dates?.[k]).length > 10) out.push(`${what}: "${few(p.dates[k])}" has something else behind the date`);
  list(p?.changes).forEach((c) => long(c?.text, 300, 'Line of changes'));
  for (const [v, what] of [
    [p?.age?.min, 'Minimum age'],
    [p?.age?.max, 'Maximum age'],
    [p?.totalPosts, 'Total posts'],
  ])
    if (t(v) && intOrNull(v) === null)
      out.push(
        `${what}: "${few(v)}" is not possible, write a whole number${what === 'Total posts' ? '' : ' (17 for seventeen and a half) and put the months under "Age relaxation" '}`,
      );
  list(p?.links).forEach((l) => {
    long(l?.label, 140, 'Name of the link');
    long(l?.url, 900, 'Address of the link');
  });
  list(p?.sources).forEach((s) => {
    long(s?.name, 160, 'Name of the source');
    long(s?.url, 900, 'Address of the source');
    long(s?.date, 10, 'Date of the source notice');
  });
  for (const [k, what] of [
    ['selection', 'Lines of the selection process'],
    ['howTo', 'Steps to fill in the form'],
    ['documents', 'Lines of documents'],
  ]) {
    const l = list(p?.[k]).filter((x) => t(x));
    many(l, MAX[k], what);
    l.forEach((x) => long(x, LIM.line, `${what} ("${few(x)}")`));
  }
  many(p?.links, MAX.links, 'Link');
  many(p?.sources, MAX.sources, 'Source');
  many(p?.fees, MAX.fees, 'Lines of the fee');
  many(p?.otherDates, MAX.otherDates, 'Other dates');
  many(p?.faq, MAX.faq, 'Question');
  many(p?.tables, MAX.tables, 'Table');
  list(p?.fees).forEach((f) => {
    both(f?.label, f?.amount, 'This line of the fee is not complete as "name | amount" ');
    long(f?.label, 160, 'Name of the fee');
    long(f?.amount, 80, 'Amount of the fee');
  });
  list(p?.otherDates).forEach((d) => {
    both(d?.label, d?.text, 'This line of other dates is not complete as "name | date" ');
    long(d?.label, 120, 'name of the date');
    long(d?.text, 160, 'Text of the date');
  });
  list(p?.faq).forEach((f) => {
    both(f?.q, f?.a, 'The other half of this question or answer is empty');
    long(f?.q, 240, 'Question');
    long(f?.a, 900, 'Answer');
  });
  many(p?.practice, MAX.practice, 'Practice question');
  list(p?.practice).forEach((x) => {
    long(x?.q, 400, 'Practice question');
    long(x?.why, 600, 'Reason of a practice question');
    many(x?.options, 5, 'Options of a practice question');
    list(x?.options).forEach((o) => long(o, 200, 'Option of a practice question'));
  });
  list(p?.tables).forEach((x, i) => {
    const what = `Table "${few(x?.title) || i + 1}"`,
      head = list(x?.head),
      rows = list(x?.rows).filter((r) => list(r).some((c) => t(c)));
    long(x?.title, 160, `Name of ${what}`);
    if ((t(x?.title) || head.some((c) => t(c))) && !rows.length) out.push(`${what}: write at least one line below the column names`);
    if (rows.length > MAX.rows) out.push(`${what}: ${rows.length} lines, more than ${MAX.rows} are not possible. Make two tables`);
    const cols = head.findLastIndex((c) => t(c)) + 1;
    if (cols > MAX.cols) out.push(`${what}: ${cols} columns, more than ${MAX.cols} are not possible`);
    const wide = rows.find((r) => r.length > head.length && r.slice(head.length).some((c) => t(c)));
    if (wide) out.push(`${what}: this line has more cells than there are column names: ${few(wide.join(' | '))}`);
    if (head.some((c) => t(c).length > 120)) out.push(`${what}: a column name is longer than 120 letters`);
    if (rows.some((r) => r.some((c) => t(c).length > LIM.cell))) out.push(`${what}: a cell has more than ${LIM.cell} letters`);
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
  'band-bharti',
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

/** Words that announce the end of a form. "closed" is missing on purpose: "It closed on 7 March" may speak of something else. */
const END = new RegExp(
  `\\b(?:last (?:date|day)|deadline|apply (?:by|before) (?=\\d|${EN_MON})|closes?|closing date|(?:open|filled?|apply|accepted|forms?) [^.;]{0,40}\\b(?:until|till|up to|from [^.;]{0,40} to))\\b`,
  'i',
);
/** A last date was moved in its field, and a sentence still names the old one. Of the days in a sentence about the end of the form one has to be a day of the post ("moved from 22 January to 5 February" is fine). */
export function staleDays(p, en = `${p.title}. ${p.shortTitle}. ${p.subtitle}. ${p.summary}`) {
  const own = ['applyEnd', 'lateEnd', 'feeEnd', 'correctionEnd'].map((k) => p.dates[k]).filter(isDate).map((d) => d.slice(5)),
    other = p.otherDates.map((d) => d.text).join('\n'),
    fits = (d, i) => own.includes(`${String(i + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`) || new RegExp(`(?<!\\d)0?${d}(?!\\d)[^\\n]{0,24}?(?:${EN_MONTHS[i]}|[./-]0?${i + 1}[./-])`).test(other);
  return en
      .split(/(?<=[.;]) /)
      .flatMap((s) => {
        // the days behind the word, and one that "is the last date": "between 1 April 2026 and the last date" says nothing about the last date
        const at = s.search(END),
          l = at < 0 ? [] : daysIn(s).filter((x) => x[1] && (x[4] > at || /^ (?:is|was) (?:now )?the (?:last|closing) da/.test(s.slice(x[4] + x[0].length))));
        return l.length && !l.some((x) => fits(x[1], x[2])) ? [l.map((x) => x[0]).join(', ')] : [];
      });
}

/** A day was moved in its field, and a heading or short text still names only the old one, `old`: the post as it was stored. Quiet when a text names both days ("moved from 23 December to 7 January"). */
export function oldDays(old, p) {
  const out = [],
    texts = [
      ['Title', p.title],
      ['Subtitle', p.subtitle],
      ['Short name', p.shortTitle],
      ['Summary', p.summary],
    ];
  for (const k of old ? Object.keys(DATE_FIELDS) : []) {
    const was = old.dates?.[k],
      now = p.dates[k];
    if (!isDate(was) || !isDate(now) || was === now) continue;
    for (const [name, text] of texts) {
      const bare = (d) => dateEn(d).replace(/ \d{4}$/, ''),
        has = (d) => new RegExp(`(?<!\\d)${bare(d)}`).test(text || '');
      if (has(was) && !has(now)) out.push(`"${name}" still has the old date ${bare(was)}; "${DATE_FIELDS[k]}" is now ${dateEn(now)}. Write the new date there too`);
    }
  }
  return [...new Set(out)];
}

/** @returns {{errors: string[], warnings: string[]}} errors block publishing, warnings are shown to the editor */
export function checkPost(p, { today, listed = [] } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(p.slug)) errors.push('The page address (slug) may only have small English letters, digits and -, for example bpsc-tre-5-bharti');
  else if (RESERVED.has(p.slug)) errors.push(`The address "${p.slug}" belongs to a page of the website itself, choose another`);
  const spam = SPAM.exec(JSON.stringify(p));
  if (spam) errors.push(`The post contains "${spam[0]}" . Hacked sites are filled with this; check the post`);
  for (const d of sharedOf(listed))
    errors.push(`"Checked sites" has ${d} in its list, where anybody can make a page. Remove it in the "Settings" of the panel`);
  if (!p.type) errors.push('Choose the kind of post');
  if (p.noExam && p.dates.examDate) errors.push('"No written exam" is ticked, but an exam date is written too; one of the two is wrong');
  if (p.title.length < 10) errors.push('The title is too short (at least 10 letters)');
  if (p.title.length > 75) warnings.push(`The title has ${p.title.length} letters; Google may cut it after about 60`);
  if (/[<>]/.test(p.title + p.shortTitle)) errors.push('The title or short name cannot hold < or >; write "less than" or "more than"');
  if (!p.org) errors.push('Write the name of the office or board');
  if (!p.state) errors.push('Choose the state');
  if (p.summary.length < 40) errors.push('Write a summary of at least 40 letters');
  const { links: _l, sources: _s, ...own } = p;
  if (INDIAN.test(JSON.stringify([own, p.links.map((l) => l.label), p.sources.map((x) => x.name)]))) errors.push('The post still has Indian letters; every text is in English');
  for (const x of staleDays(p)) warnings.push(`The title or summary names as Last Date "${x}" , but the dates of the post do not have it; write the new date there too`);

  p.practice.forEach((x, i) => {
    const n = `Practice question ${i + 1}`;
    if (!x.q) errors.push(`${n}: the question is empty`);
    if (x.options.length < 2) errors.push(`${n}: write at least two options`);
    else if (new Set(x.options).size !== x.options.length) errors.push(`${n}: two options are the same`);
    if (!(x.answer < x.options.length) || x.answer === null) errors.push(`${n}: choose the number of the right option`);
    if (!x.why) warnings.push(`${n}: the reason for the right answer is missing`);
  });
  const D = p.dates;
  for (const [k, label] of Object.entries(DATE_FIELDS)) if (D[k] && !isDate(D[k])) errors.push(`"${label}" is not a correct date: ${D[k]}`);
  const ok = (k) => isDate(D[k]);
  const order = (a, b, hard) => {
    if (ok(a) && ok(b) && D[a] > D[b])
      (hard ? errors : warnings).push(
        `"${DATE_FIELDS[b]}" (${dateEn(D[b])}) is before "${DATE_FIELDS[a]}" (${dateEn(D[a])}); check the year${b === 'resultDate' ? '. If it is the exam of the next stage, write it under "Other dates" ' : ''}`,
      );
  };
  order('applyStart', 'applyEnd', true);
  if (D.lateEnd && !D.applyEnd) errors.push('"Last Date of the form with late fee" is written, but the Last Date without late fee is empty');
  if (ok('applyEnd') && ok('lateEnd') && D.lateEnd <= D.applyEnd)
    errors.push(`The Last Date with late fee (${dateEn(D.lateEnd)}) must be after the usual Last Date (${dateEn(D.applyEnd)})`);
  else if (ok('applyEnd') && ok('lateEnd') && daysBetween(D.applyEnd, D.lateEnd) > 200) errors.push(`The Last Date with late fee (${dateEn(D.lateEnd)}) is very far from the usual Last Date; check the year`);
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
        warnings.push(`"${label}" is more than 2 years away (${dateEn(D[k])}); check the year`);
  if (p.type === 'job' && !p.noExam && !D.examDate && /apprentic/i.test(`${p.title} ${p.subtitle}`))
    warnings.push('This is an apprentice post. If there is no written exam, tick "This recruitment has no written exam" , or readers will wait for an admit card');
  if (p.type === 'job' && !D.applyEnd) warnings.push('The last date to apply is empty');
  if (p.reviseOn && !isDate(p.reviseOn)) errors.push(`"The day to read the article again" is not correct: ${p.reviseOn}`);
  else if (today && p.reviseOn && p.reviseOn <= today)
    warnings.push(`The day to read the article again has come (${dateEn(p.reviseOn)}): change the sentences that are old by now, then write the next day or empty the field`);

  const { min, max, asOn, maxOn } = p.age;
  if (min !== null && max !== null && min > max) errors.push('The minimum age is higher than the maximum age');
  for (const [v, n] of [
    [min, 'Minimum'],
    [max, 'Maximum'],
  ])
    if (v !== null && (v < 5 || v > 80)) warnings.push(`${n} age ${v} looks strange`);
  if ((asOn && !isDate(asOn)) || (maxOn && !isDate(maxOn))) errors.push('The date on which age is counted is not correct');
  if (isDate(asOn) && isDate(maxOn) && maxOn > asOn)
    warnings.push('The date for the maximum age is after the date for the minimum age; look at the notice again');
  if (['job', 'admission'].includes(p.type) && !p.quals.length)
    warnings.push('No qualification chosen; this post will not be shown in "Jobs for me" ');

  const old = (h, what) => {
    const m = movedTo(h);
    if (m)
      (m.dead ? errors : warnings).push(
        `${what}: ${h} is an old address${m.dead ? ' and is closed now or belongs to somebody else' : ''}. The new address is ${m.to}; take the link from there`,
      );
  };
  for (const l of p.links) {
    const name = l.label || LINK_KINDS[l.kind];
    if (l.from && !isDate(l.from)) errors.push(`Link "${name}": the date from which it works is not correct`);
    if (!l.url) {
      if (!l.from) errors.push(`Link "${name}" has no address`);
      continue;
    }
    const u = publicUrl(l.url);
    if (!u) {
      errors.push(`Link "${name}" has a wrong address (it must begin with https://)`);
      continue;
    }
    const h = hostOf(u);
    if (h === 'wa.me') errors.push(`Link "${name}": a link with a WhatsApp number is not allowed. If the number is needed, write it in plain words`);
    else if (SHORTENERS.has(h)) errors.push(`Link "${name}": a shortened link (${h}) is not allowed, give the real address`);
    else if (MUST_BE_OFFICIAL.has(l.kind) && !officialKind(h, listed))
      errors.push(`Link "${name}": ${h} is not a government address and not in the checked list. If the site is right, press "Check and add to the list" below`);
    old(h, `Link "${name}"`);
    if (twoInOne(l.url)) warnings.push(`Link "${name}" seems to have two addresses joined together; open it and keep one`);
    if (u.startsWith('http://')) warnings.push(`Link "${name}" is http://; if https:// works, use that`);
  }
  if (!p.links.some((l) => l.url)) warnings.push('There is no working link');
  if (!p.sources.length) errors.push('Write at least one official source (where the information was taken from)');
  else if (!p.sources.some((s) => officialKind(hostOf(publicUrl(s.url) ?? ''), listed)))
    errors.push(
      'None of the sources is a government or checked site. Give the address of the official notice; if it is the site of the office itself, press "Check and add to the list" below',
    );
  for (const s of p.sources) {
    const h = hostOf(publicUrl(s.url) ?? '');
    if (!h)
      errors.push(
        s.name || s.url ? `Source "${s.name || s.url}" has a wrong address` : 'One source has only a date; write the name and address of the notice too',
      );
    else if (h === 'wa.me' || SHORTENERS.has(h)) errors.push(`Source "${s.name || h}": a shortened link (${h}) is not allowed, give the real address`);
    else if (!officialKind(h, listed)) warnings.push(`Source "${s.name || h}": ${h} is not a government address and not in the checked list`);
    old(h, `Source "${s.name || h}"`);
    if (h) {
      const u = publicUrl(s.url),
        what = `Source "${s.name || h}"`;
      if (twoInOne(s.url)) warnings.push(`${what} seems to have two addresses joined together; open it and keep one`);
      if (frontDoor(u)) warnings.push(`${what} is only the first page of the site; give the address of the notice or page where the information was taken from`);
      if (u.startsWith('http://')) warnings.push(`${what} is http://; if https:// works, use that`);
    }
    if (!s.date) continue;
    const what = `Source "${s.name || h}": date printed on the notice`;
    if (!isDate(s.date)) errors.push(`${what} is not correct: ${s.date}`);
    else if (s.date < '2000-01-01') errors.push(`${what} (${dateEn(s.date)}) is before the year 2000; check the year`);
    else if (today && s.date > today) errors.push(`${what} (${dateEn(s.date)}) cannot be in the future`);
    else if (isDate(p.checkedOn) && s.date > p.checkedOn)
      warnings.push(`${what} (${dateEn(s.date)}) is after the day of checking (${dateEn(p.checkedOn)}); compare with the notice again`);
    else if (isDate(p.checkedOn) && s.date < `${p.checkedOn.slice(0, 4) - 3}${p.checkedOn.slice(4)}`)
      warnings.push(`${what} (${dateEn(s.date)}) is more than 3 years older than the day of checking (${dateEn(p.checkedOn)}); check the year`);
  }
  if (bodyLinks(p.body).some((u) => /^mailto:/i.test(u) || hostOf(u) === 'wa.me'))
    errors.push('A link to e-mail or WhatsApp does not work inside a post; write the address in plain words');
  for (const [u] of p.body.matchAll(/https?:\/\/[^\s)]+/gi)) old(hostOf(u), 'Link inside the post');
  for (const [u] of p.body.matchAll(/https?:\/\/[^\s)]+/gi))
    if (SHORTENERS.has(hostOf(u))) errors.push(`There is a shortened link (${hostOf(u)}) inside the post, give the real address`);
  for (const u of bodyLinks(p.body)) if (safeUrl(u) && !publicUrl(u)) errors.push(`This address inside the post is not correct: ${u.slice(0, 80)}`);
  // Official sites themselves still print addresses that belong to strangers now, so a copied line can carry one.
  for (const h of plainHosts(JSON.stringify(p).replace(/\\[nrt]/g, ' ')))
    if (unsafe(h)) warnings.push(`The post contains this address: ${h}. ${unsafe(h)}, not even in plain letters`);
  for (const l of [...p.links, ...p.sources])
    if (l.url && sharedHost(hostOf(l.url)) && !SHORTENERS.has(hostOf(l.url)))
      warnings.push(`${l.url.slice(0, 90)}: anybody can make a page or channel on this site. Open it and see that it belongs to the right office`);
  if (!isDate(p.checkedOn)) errors.push('Fill in the day it was compared with the official site');
  else if (today && p.checkedOn > today) errors.push('The day of checking cannot be in the future');
  for (const [k, n] of [
    ['createdOn', 'Date of the post'],
    ['publishedOn', 'Date of publishing'],
    ['updatedOn', 'Date of update'],
  ])
    if (p[k] && !isDate(p[k])) errors.push(`${n} is not correct`);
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
          throw new Error(`${f}: the file could not be read (${e.syscall ? e.code : e.message})`);
        }
        const p = cleanPost(data);
        if (p.slug + '.json' !== f) throw new Error(`${f}: the file name and the slug (${p.slug}) are different`);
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
  if (p.cancelled) return { key: 'closed', text: 'Cancelled' };
  const { applyStart: a } = p.dates,
    e = lastDay(p.dates, today),
    fee = isLate(p.dates, today) ? 'Late Fee: ' : '';
  if (!['job', 'admission', 'yojana'].includes(p.type) || (!a && !e)) return null;
  if (isDate(a) && today < a)
    return { key: 'soon', text: `${dateEn(a)}${p.tentative?.includes('applyStart') ? ' (expected)' : ''} onwards` };
  if (isDate(e)) {
    const n = daysBetween(today, e);
    if (n < 0) return { key: 'closed', text: 'Form closed' };
    if (n === 0) return { key: 'last', text: fee + 'Last day today' };
    if (n <= 5) return { key: 'last', text: `${fee}${n} ${n === 1 ? 'day' : 'days'} left` };
    return { key: 'open', text: `${fee}${n} days left` };
  }
  return { key: 'open', text: 'Form open' };
}

export const byNewest = (a, b) => (b.updatedOn || b.createdOn).localeCompare(a.updatedOn || a.createdOn) || a.slug.localeCompare(b.slug);
