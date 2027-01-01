// Small helpers shared by the site generator, the admin panel and the tests.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for HTML. Every value that comes from content passes through here. */
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Marks a string as finished HTML so `html` does not escape it again. */
class Raw {
  constructor(s) {
    this.s = s;
  }
  toString() {
    return this.s;
  }
}
export const raw = (s) => new Raw(String(s ?? ''));

/** Tagged template: escapes every value unless it was produced by `html` or `raw`. */
export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => {
    out += render(v) + strings[i + 1];
  });
  return new Raw(out);
}
function render(v) {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  return v instanceof Raw ? v.s : esc(v);
}

/** JSON for a <script type="application/ld+json"> block; cannot close the tag early. */
export const jsonForScript = (o) =>
  JSON.stringify(o)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WINDOWS_NAMES = /^(con|prn|aux|nul|com\d|lpt\d)$/;
export const isSlug = (s) => typeof s === 'string' && s.length <= 80 && SLUG_RE.test(s) && !WINDOWS_NAMES.test(s);

export function slugify(s) {
  return String(s ?? '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

/** What hacked sites get filled with: betting pages and Japanese / Chinese shop text. Neither belongs in a post or a vacancy here. */
export const SPAM =
  /casino|\bsatta\b|satta ?matka|\brummy\b|teen ?patti|1x ?bet|\bbetting\b|\u0915\u0948\u0938\u0940\u0928\u094b|\u0938\u091f\u094d\u091f\u093e|\u092e\u091f\u0915\u093e|[\u3040-\u30ff\u4e00-\u9fff]/i;


/** True only for a real calendar date written YYYY-MM-DD. */
export function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
/** Many offices take the form some days longer with a late fee. "late": the usual last date is over, that of the late fee is not. */
export const isLate = (x, today) => !!x.lateEnd && x.applyEnd < today && x.lateEnd >= today && isDate(x.lateEnd) && isDate(x.applyEnd);
/** The day that counts today: the usual last date, after it the one with late fee. */
export const lastDay = (x, today) => (isLate(x, today) ? x.lateEnd : x.applyEnd);
/** The name of that day, to ask whether it is marked as tentative. */
export const lastKey = (x, today) => (isLate(x, today) ? 'lateEnd' : 'applyEnd');
/** The form can no longer be filled in, not even with a late fee. */
export const isShut = (x, today) => !!x.applyEnd && x.applyEnd < today && isDate(x.applyEnd) && !(x.lateEnd >= today && isDate(x.lateEnd)); // the plain comparison first: every page of a post asks this of all the others
export const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function dateEn(s) {
  if (!isDate(s)) return String(s ?? '');
  const [y, m, d] = s.split('-').map(Number);
  return `${d} ${EN_MONTHS[m - 1]} ${y}`;
}
/** Letters of Indian scripts: since 2 January 2027 every text of the project is English. */
export const INDIAN = /[\u0900-\u0dff]/;
/** Today's date in India, whatever the clock zone of the computer that builds the site. */
export const todayIST = (now = new Date()) => new Date(now.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 864e5);

/** Accept only absolute http(s) links without embedded user names. Returns a clean URL or null. */
export function safeUrl(u) {
  if (typeof u !== 'string') return null;
  const t = u.trim();
  if (!/^https?:\/\//i.test(t) || /[\s<>"'`\\\u0000-\u001f\u007f]/.test(t)) return null;
  try {
    const x = new URL(t);
    if (!/^https?:$/.test(x.protocol) || x.username || x.password || !x.hostname.includes('.')) return null;
    return x.href;
  } catch {
    return null;
  }
}
/** A link that may stand on a page: no bare numbers and no names of a home network, because a notice never lives there. */
export const publicUrl = (u) => {
  const t = safeUrl(u);
  return t && !/^[\d.]+$|^\[|\.(localhost|local|internal)\.?$/i.test(new URL(t).hostname) ? t : null;
};
export const hostOf = (u) => {
  try {
    return new URL(u).hostname.replace(/\.$/, '').replace(/^www\./, '');
  } catch {
    return '';
  }
};

/** Text from other websites, shown as harmless characters: it could otherwise clear the black window or fake a line in it. */
export const plain = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, '?');
/** The targets of [label](target) in a post. One pair of brackets inside the address is allowed, as in Notice(1).pdf. */
export const BODY_LINK = /\[([^\]\n]{1,200})\]\(((?:[^()\s]|\([^()\s]*\)){1,600})\)/g;
export const bodyLinks = (t) => [...String(t ?? '').matchAll(BODY_LINK)].map((m) => m[2]);

/** "ssc-gd-2026" and "ssc-gd-2027" share one lasting page, /pariksha/ssc-gd/. */
export const examKey = (exam) => String(exam || '').replace(/-(19|20)\d\d(-(19|20)?\d\d)?$/, '');
export const examName = (key) =>
  key
    .split('-')
    .map((w) => (w.length <= 4 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ');

/** Shortened at the end of a word. */
export const brief = (t, n = 155) => {
  const s = String(t).replace(/\s+/g, ' ').trim();
  return s.length <= n
    ? s
    : s
        .slice(0, n)
        .replace(/\s+\S*$/, '')
        .replace(/[\s,;:.-]+$/, '') + '…';
};
export const inr = (n) => Number(n).toLocaleString('en-IN');

/** Every site name written anywhere in a text, linked or not. */
export const plainHosts = (text) => [
  ...new Set(
    String(text)
      .toLowerCase()
      .match(/[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)+/g) ?? [],
  ),
];

/** An address of a website or an e-mail inside a text: it keeps its small letters. */
const ADDRESS = String.raw`(?:https?:\/\/)?(?:[\w.+-]+@)?\.?(?:[a-z0-9-]+\.)+(?:in|com|org|net|edu|me|gov|nic|mil)\b(?:\/[^\s<"]*)?`;
/** Every Word Begins With A Capital Letter (the owner's wish of 2 January 2027). On the pages style.css does it; this is for titles, which have no style. */
export const eachWord = (t) => String(t).replace(/\S+/g, (w) => (new RegExp(ADDRESS).test(w) ? w : w.replace(/^([^\p{L}\p{N}]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase())));
/** Marks the addresses in the visible text of a page, so that the capital letters of style.css leave them alone. */
export const keepAddresses = (page) => page.replace(/>([^<]*\.[a-z][^<]*)</g, (_, t) => `>${t.replace(new RegExp(ADDRESS, 'g'), '<span class="lc">$&</span>')}<`);
