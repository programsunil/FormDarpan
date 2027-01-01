// The list of every open government vacancy: short rows, one file (content/vacancies.json), no page of their own.
// The same check runs in the panel and in the build. A row with a mistake is left out and named; it never stops the site.
import { strangers } from './english.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { raise } from './shape.mjs';
import { SPAM, isDate, isSlug, safeUrl, hostOf, daysBetween, dateHi, isLate, isShut, lastKey } from './util.mjs';
import { STATES, QUALS, officialKind, unsafe, movedTo, SHORTENERS } from './taxonomy.mjs';

/** Kinds of vacancy, in the order they are shown. */
export const KINDS = {
  regular: 'पक्की नौकरी',
  contract: 'संविदा',
  apprentice: 'अप्रेंटिस',
  walkin: 'वॉक-इन इंटरव्यू',
  exam: 'पात्रता परीक्षा',
};
export const MODES = { online: 'ऑनलाइन', offline: 'डाक या दफ्तर में', walkin: 'सीधे इंटरव्यू' };
/** Where the job is given out, from the top down to the village. */
export const LEVELS = {
  central: 'केंद्र सरकार',
  state: 'राज्य',
  district: 'जिला',
  city: 'नगर निगम, नगर पालिका',
  village: 'पंचायत, वार्ड, आँगनवाड़ी',
};
export const MAX_ROWS = 3000;
export const LIM = { place: 80, id: 80, org: 120, orgHi: 120, title: 130, titleHi: 130, advt: 80, note: 220, noteEn: 330, proof: 400, url: 900 };

const str = (v, max) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
        .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufffe\uffff]/g, '')
        .replace(/ {2,}/g, ' ')
        .trim()
        .slice(0, max)
        .replace(/[\ud800-\udbff]$/, '')
        .toWellFormed()
    : '';
const pick = (map, v, d = '') => (typeof v === 'string' && Object.hasOwn(map, v) ? v : d);

/** The search file holds one column per field, not one object per row: the names are not repeated 2,000 times and alike things stand side by side, so it packs a quarter smaller. An empty place is ''. */
export const COLUMNS = ['i', 't', 'o', 's', 'l', 'k', 'q', 'n', 'b', 'e', 'u', 'a', 'm', 'w', 'd', 'g', 'p', 'c', 'h', 'x', 'f', 'z', 'j', 'r', 'y', 'v'];
export function toColumns(list) {
  const odd = list.flatMap(Object.keys).find((k) => !COLUMNS.includes(k));
  if (odd) throw new Error(`toColumns: "${odd}" is missing in COLUMNS`); // a forgotten field must not get lost in silence
  return Object.fromEntries(
    COLUMNS.filter((k) => k === 'i' || list.some((r) => r[k] !== undefined)).map((k) => [k, list.map((r) => r[k] ?? '')]),
  );
}
/** The rows again, the same way the browser does it (rowsOf in lookup.js), or null when our own build would not have written such a table. */
export function fromColumns(c) {
  if (
    !c ||
    typeof c !== 'object' ||
    !Array.isArray(c.i) ||
    Object.keys(c).some((k) => !COLUMNS.includes(k) || !Array.isArray(c[k]) || c[k].length !== c.i.length)
  )
    return null;
  return c.i.map((_, n) => {
    const r = {};
    for (const k of Object.keys(c)) if (c[k][n] !== '') r[k] = c[k][n];
    return r;
  });
}

/** Rebuild a row from known fields only. */
export function cleanVacancy(v) {
  v = v && typeof v === 'object' ? v : {};
  const n = v.posts === '' || v.posts === null || v.posts === undefined ? null : Number(v.posts);
  const quals = Object.keys(QUALS).filter((q) => Array.isArray(v.quals) && v.quals.includes(q));
  return {
    id: str(v.id, LIM.id),
    org: str(v.org, LIM.org),
    orgHi: str(v.orgHi, LIM.orgHi),
    title: str(v.title, LIM.title),
    titleHi: str(v.titleHi, LIM.titleHi),
    posts: Number.isInteger(n) && n > 0 && n < 1e7 ? n : null,
    state: pick(STATES, v.state),
    quals,
    kind: pick(KINDS, v.kind),
    advt: str(v.advt, LIM.advt),
    applyStart: str(v.applyStart, 10),
    applyEnd: str(v.applyEnd, 10),
    lateEnd: str(v.lateEnd, 10),
    notice: str(v.notice, LIM.url),
    apply: str(v.apply, LIM.url),
    mode: pick(MODES, v.mode),
    level: pick(LEVELS, v.level, v.state === 'all-india' ? 'central' : 'state'),
    place: str(v.place, LIM.place),
    note: str(v.note, LIM.note),
    noteEn: str(v.noteEn, LIM.noteEn),
    post: str(v.post, 80),
    checkedOn: str(v.checkedOn, 10),
    checkedBy: v.checkedBy === 'owner' ? 'owner' : '',
    addedOn: str(v.addedOn, 10),
    proof: str(v.proof, LIM.proof),
    local: v.local === true,
    hidden: v.hidden === true,
  };
}

/** What is wrong with the remark in English: it may say nothing that the Hindi remark or the days of the row do not say. A row with such a fault stays in the list, its English remark does not. */
export function noteFaults(v) {
  if (!v.noteEn) return [];
  if (!v.note) return ['English टिप्पणी है, पर हिंदी वाली खाली है'];
  const out = [];
  if (/[\u0900-\u097f]/.test(v.noteEn)) out.push('English टिप्पणी में हिंदी के अक्षर हैं');
  if (/[<>]/.test(v.noteEn)) out.push('English टिप्पणी में < या > नहीं चलता');
  return [...out, ...strangers(v.noteEn, v.note).map((x) => `English टिप्पणी में ${x}`)];
}
const far = '9999-12-31';
/** @returns {{errors:string[], warnings:string[]}} errors keep the row off the site */
export function checkVacancy(v, { today, listed = [] } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(v.id)) errors.push('पहचान (id) सिर्फ छोटे अंग्रेज़ी अक्षर, अंक और - से बने');
  for (const [k, n] of [
    ['org', 'विभाग का नाम (अंग्रेज़ी)'],
    ['orgHi', 'विभाग का नाम (हिंदी)'],
    ['title', 'भर्ती का नाम (अंग्रेज़ी)'],
    ['titleHi', 'भर्ती का नाम (हिंदी)'],
  ])
    if (v[k].length < 2) errors.push(`${n} लिखें`);
  if (/[<>]/.test(v.title + v.titleHi)) errors.push('भर्ती के नाम में < या > नहीं चलता; "से कम" या "से ज़्यादा" लिखें');
  const spam = SPAM.exec([v.org, v.orgHi, v.title, v.titleHi, v.note, v.noteEn, v.notice, v.apply].join(' '));
  if (spam) errors.push(`"${spam[0]}" मिला। हैक हुई साइटों में यही भरा जाता है`);
  if (!v.state) errors.push('राज्य चुनें');
  if (!v.kind) errors.push('भर्ती का प्रकार चुनें');
  if (!v.mode) errors.push('आवेदन का तरीका चुनें');
  if (!v.quals.length) errors.push('योग्यता चुनें');
  for (const [k, n] of [
    ['applyStart', 'शुरू होने की तारीख'],
    ['applyEnd', 'आखिरी तारीख'],
    ['lateEnd', 'Late Fee के साथ आखिरी तारीख'],
    ['checkedOn', 'मिलान की तारीख'],
    ['addedOn', 'सूची में आने की तारीख'],
  ])
    if (v[k] && !isDate(v[k])) errors.push(`${n} सही नहीं है: ${v[k]}`);
  if (!v.applyEnd && !v.note) errors.push('आखिरी तारीख लिखें, या "ध्यान दें" में बताएँ कि तारीख कब आएगी');
  if (isDate(v.applyStart) && isDate(v.applyEnd) && v.applyStart > v.applyEnd) errors.push('आखिरी तारीख शुरू होने की तारीख से पहले की है');
  if (today && isDate(v.applyEnd) && daysBetween(today, v.applyEnd) > 400)
    errors.push(`आखिरी तारीख एक साल से ज़्यादा दूर है (${dateHi(v.applyEnd)}); साल जाँचें`);
  if (v.lateEnd && !v.applyEnd) errors.push('Late Fee वाली आखिरी तारीख लिखी है, पर आम आखिरी तारीख खाली है');
  if (isDate(v.lateEnd) && isDate(v.applyEnd) && v.lateEnd <= v.applyEnd) errors.push('Late Fee वाली आखिरी तारीख आम आखिरी तारीख के बाद की होनी चाहिए');
  else if (isDate(v.lateEnd) && isDate(v.applyEnd) && daysBetween(v.applyEnd, v.lateEnd) > 200)
    errors.push(`Late Fee वाली आखिरी तारीख आम आखिरी तारीख से बहुत दूर है (${dateHi(v.lateEnd)}); साल जाँचें`);
  if (!isDate(v.checkedOn)) errors.push('मिलान की तारीख लिखें');
  else if (today && v.checkedOn > today) errors.push('मिलान की तारीख आगे की नहीं हो सकती');
  if (v.post && !isSlug(v.post)) errors.push('पूरी पोस्ट का पता सही नहीं है');
  if (!v.notice) errors.push('आधिकारिक नोटिस का पता डालें');
  for (const [k, n] of [
    ['notice', 'नोटिस'],
    ['apply', 'आवेदन'],
  ]) {
    if (!v[k]) continue;
    const u = safeUrl(v[k]),
      host = hostOf(u ?? '');
    if (!u || !v[k].startsWith('https://')) errors.push(`${n} का पता https:// से शुरू होना चाहिए`);
    else if (host === 'wa.me' || SHORTENERS.has(host)) errors.push(`${n}: छोटा किया हुआ लिंक (${host}) मना है`);
    else if (unsafe(host)) errors.push(`${n}: ${unsafe(host)}`);
    else if (!officialKind(host, listed)) errors.push(`${n}: ${host} सरकारी पता या जाँची हुई सूची में नहीं है`);
    const m = movedTo(host);
    if (m) (m.dead ? errors : warnings).push(`${n}: ${host} पुराना पता है, नया ${m.to} है`);
  }
  if (v.mode === 'online' && !v.apply) warnings.push('ऑनलाइन आवेदन का पता नहीं है; पाठक को नोटिस से ढूँढ़ना पड़ेगा');
  if (today && isShut(v, today)) warnings.push('आखिरी तारीख निकल गई; साइट पर नहीं दिखेगी');
  warnings.push(...noteFaults(v).map((x) => x + '; साइट पर English टिप्पणी नहीं दिखेगी'));
  return { errors, warnings };
}

/** @returns {object[]} cleaned rows; a damaged file stops the build with its name */
/** What cleanVacancy() would cut or not understand in a row written by hand. */
export function lostRow(v) {
  const out = [],
    t = (x) => String(x ?? '').trim();
  for (const k of ['id', 'org', 'orgHi', 'title', 'titleHi', 'advt', 'place', 'note', 'noteEn'])
    if (t(v?.[k]).length > LIM[k]) out.push(`${k}: ${t(v[k]).length} अक्षर हैं, ${LIM[k]} से ज़्यादा नहीं दिखते`);
  if (t(v?.posts) && cleanVacancy(v).posts === null) out.push(`posts: "${t(v.posts).slice(0, 30)}" पूरा अंक नहीं है`);
  if (t(v?.level) && !Object.hasOwn(LEVELS, t(v.level))) out.push(`level: "${t(v.level).slice(0, 30)}" हम नहीं जानते`);
  for (const q of Array.isArray(v?.quals) ? v.quals : []) if (!Object.hasOwn(QUALS, t(q))) out.push(`quals: "${t(q).slice(0, 30)}" हम नहीं जानते`);
  return out;
}

export function loadVacancies(file, cut = null) {
  if (!existsSync(file)) return [];
  let j;
  try {
    j = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`vacancies.json: फाइल पढ़ी नहीं जा सकी (${e.message})`);
  }
  if (!Array.isArray(j?.items)) throw new Error('vacancies.json: सूची (items) नहीं मिली');
  j = raise('list', j);
  if (j.items.length > MAX_ROWS) throw new Error(`vacancies.json: ${j.items.length} लाइनें हैं, ${MAX_ROWS} से ज़्यादा नहीं चलतीं`);
  if (cut)
    for (const v of j.items) {
      const gone = lostRow(v);
      if (gone.length && !v?.hidden) cut(v?.id || v?.title || 'बिना नाम', gone);
    }
  return j.items.map(cleanVacancy);
}

/** After the usual last date a row goes on with the day of the late fee. `late` says so to the reader; lookup.js and app.js do the same on a later day. */
const asOf = (v, today) => (isLate(v, today) ? { ...v, applyEnd: v.lateEnd, lateEnd: '', late: true } : v);
/** Rows a reader may see today: checked, not hidden, not over. */
export function openVacancies(all, { today, listed = [], warn = () => {} }) {
  const seen = new Set(),
    out = [];
  for (const v of all) {
    if (v.hidden || isShut(v, today)) continue;
    const { errors } = checkVacancy(v, { today, listed });
    if (seen.has(v.id)) errors.push('यही पहचान (id) दो बार है');
    if (errors.length) {
      warn(`भर्ती सूची, ${v.id || v.title || 'बिना नाम'}: ${errors.join('; ')}`);
      continue;
    }
    if (!v.applyEnd && daysBetween(v.checkedOn, today) > 21)
      warn(`भर्ती सूची, ${v.id}: आखिरी तारीख नहीं है और ${dateHi(v.checkedOn)} के बाद नहीं मिलाई गई`);
    seen.add(v.id);
    const odd = noteFaults(v);
    if (odd.length) warn(`भर्ती सूची, ${v.id}: ${odd.join('; ')}`);
    out.push(asOf(odd.length ? { ...v, noteEn: '' } : v, today));
  }
  return sortRows(out);
}
/** Forms that closed in the last days, the latest first: a reader who comes too late sees that the form is over and does not go on looking. */
export function closedVacancies(all, { today, listed = [], days = 15 }) {
  const seen = new Set();
  return all
    .filter((v) => !v.hidden && isShut(v, today) && daysBetween(v.lateEnd || v.applyEnd, today) <= days && !checkVacancy(v, { today, listed }).errors.length)
    .filter((v) => !seen.has(v.id) && seen.add(v.id))
    .map((v) => (v.lateEnd ? { ...v, applyEnd: v.lateEnd, lateEnd: '' } : v))
    .sort((a, b) => b.applyEnd.localeCompare(a.applyEnd) || (b.posts || 0) - (a.posts || 0) || a.id.localeCompare(b.id));
}
/** The soonest last date first, on the same day the one with more posts; rows without a date at the end. */
export const sortRows = (rows) =>
  rows.sort((a, b) => (a.applyEnd || far).localeCompare(b.applyEnd || far) || (b.posts || 0) - (a.posts || 0) || a.id.localeCompare(b.id));

const CITY = /नगर (?:निगम|पालिका|परिषद|पंचायत)/;
/** Our own full posts stand in the same list. `page` is the address of the post; the short row for the same notice gives way to it. */
export function withPosts(vacancies, posts, today, warn = () => {}) {
  const link = (p, k) => p.links.find((l) => l.kind === k && l.url.startsWith('https://'))?.url || '';
  // One notice, once written with www and once without, is one notice.
  const place = (state, u) => `${state} ${u.replace(/^https:\/\/www\./, 'https://')}`;
  const used = new Set(),
    own = [],
    byNotice = new Map(),
    byPost = new Map(vacancies.filter((v) => v.post).map((v) => [v.post, v])),
    byId = new Map(vacancies.map((v) => [v.id, v])); // the code of a post (`exam`) is the id of its short row, also when one address carries several notices
  for (const v of vacancies) {
    const k = place(v.state, v.notice);
    byNotice.set(k, byNotice.has(k) ? null : v);
  } // one address for several vacancies proves nothing
  for (const p of posts) {
    const seen = byPost.get(p.slug) || (p.exam && byId.get(p.exam)) || (link(p, 'notification') && byNotice.get(place(p.state, link(p, 'notification'))));
    if (p.cancelled && ['job', 'admission'].includes(p.type)) {
      if (seen) used.add(seen);
      else warn(`${p.slug}: यह भर्ती रद्द है। देखें कि "भर्ती सूची" में इसी की छोटी लाइन तो नहीं बची`);
    }
    if (
      p.cancelled ||
      !['job', 'admission'].includes(p.type) ||
      (isDate(p.dates.applyEnd)
        ? isShut(p.dates, today)
        : !(p.dates.applyStart > today) && !(p.dates.applyStart && isDate(p.checkedOn) && daysBetween(p.checkedOn, today) <= 30))
    )
      continue;
    const notice = link(p, 'notification') || link(p, 'official'),
      twin = seen && !used.has(seen) ? seen : null;
    if (twin) used.add(twin);
    const guess = [
      ['applyStart', 'Form शुरू होने की तारीख'],
      ['applyEnd', 'Last Date'],
    ]
      .filter(([k]) => p.tentative.includes(k) && !(k === 'applyEnd' && lastKey(p.dates, today) !== k)) // the usual day is over and no longer a guess
      .map(([, n]) => n)
      .join(' और ');
    const fee = guess
      ? `${guess} संभावित`
      : p.dates.feeEnd && p.dates.feeEnd < p.dates.applyEnd && !p.dates.lateEnd // with a late fee there is a later day for paying too
        ? `Fee ${dateHi(p.dates.feeEnd)} तक ही जमा होगी`
        : '';
    const row = {
      id: p.slug,
      page: `/${p.slug}/`,
      org: p.org,
      orgHi: p.org,
      title: p.title,
      titleHi: p.shortTitle || p.title,
      // Only for the search: the other names of this vacancy, those of the short row it replaces among them.
      find: [p.titleHi, twin?.title, twin?.titleHi, twin?.org, twin?.orgHi].filter(Boolean).join(' '),
      posts: p.totalPosts,
      state: p.state,
      quals: p.quals.length ? p.quals : ['any'],
      kind: p.type === 'admission' ? 'admission' : twin?.kind || 'regular',
      advt: p.advtNo,
      applyStart: p.dates.applyStart,
      applyEnd: p.dates.applyEnd,
      lateEnd: p.dates.lateEnd,
      lateGuess: p.tentative.includes('lateEnd'),
      notice,
      apply: link(p, 'apply'),
      mode: twin?.mode || 'online',
      level: twin?.level || (p.state === 'all-india' ? 'central' : CITY.test(p.org) ? 'city' : 'state'),
      place: twin?.place || '',
      note: fee || twin?.note || (p.dates.applyEnd ? '' : 'Last Date अभी नहीं आई, Notice देखते रहें'),
      was: twin?.id || '',
      local: twin?.local === true,
      addedOn: p.publishedOn || twin?.addedOn || '',
      checkedOn: p.checkedOn,
      checkedBy: p.checkedBy,
    };
    own.push(asOf(row, today));
  }
  const slugs = new Set(posts.map((p) => p.slug));
  for (const v of vacancies)
    if (v.post && !slugs.has(v.post)) warn(`भर्ती सूची: ${v.id} में लिखी पोस्ट "${v.post}" छपी हुई नहीं है; लाइन बिना उस लिंक के दिखेगी`);
  return sortRows([
    ...own,
    ...vacancies
      .filter((v) => !used.has(v))
      .map((v) => ({ ...v, id: slugs.has(v.id) ? `${v.id}-suchi` : v.id, page: v.post && slugs.has(v.post) ? `/${v.post}/` : '' })),
  ]);
}
