// The list of every open government vacancy: short rows, one file (content/vacancies.json), no page of their own.
// The same check runs in the panel and in the build. A row with a mistake is left out and named; it never stops the site.
import { readFileSync, existsSync } from 'node:fs';
import { raise } from './shape.mjs';
import { SPAM, INDIAN, isDate, isSlug, safeUrl, hostOf, daysBetween, dateEn, isLate, isShut, lastKey } from './util.mjs';
import { STATES, QUALS, officialKind, unsafe, movedTo, SHORTENERS } from './taxonomy.mjs';

/** Kinds of vacancy, in the order they are shown. */
export const KINDS = {
  regular: 'Permanent job',
  contract: 'Contract',
  apprentice: 'Apprentice',
  walkin: 'Walk-in interview',
  exam: 'Eligibility exam',
};
export const MODES = { online: 'Online', offline: 'By post or at the office', walkin: 'Direct interview' };
/** Where the job is given out, from the top down to the village. */
export const LEVELS = {
  central: 'Central Govt',
  state: 'State',
  district: 'District',
  city: 'City corporation, municipality',
  village: 'Panchayat, ward, anganwadi',
};
export const MAX_ROWS = 3000;
export const LIM = { place: 80, id: 80, org: 120, title: 130, advt: 120, note: 330, proof: 450, url: 900 };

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
export const COLUMNS = ['i', 't', 'o', 's', 'l', 'k', 'q', 'n', 'b', 'e', 'u', 'a', 'm', 'w', 'd', 'g', 'p', 'c', 'h', 'f', 'z', 'j', 'r', 'y', 'v'];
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
    title: str(v.title, LIM.title),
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
    post: str(v.post, 80),
    checkedOn: str(v.checkedOn, 10),
    checkedBy: v.checkedBy === 'owner' ? 'owner' : '',
    addedOn: str(v.addedOn, 10),
    proof: str(v.proof, LIM.proof),
    local: v.local === true,
    hidden: v.hidden === true,
  };
}

const far = '9999-12-31';
/** @returns {{errors:string[], warnings:string[]}} errors keep the row off the site */
export function checkVacancy(v, { today, listed = [] } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(v.id)) errors.push('The ID (id) may only have small English letters, digits and -');
  for (const [k, n] of [
    ['org', 'the name of the office'],
    ['title', 'the name of the job'],
  ])
    if (v[k].length < 2) errors.push(`Write ${n}`);
  if (/[<>]/.test(v.title)) errors.push('The name of the job cannot hold < or >; write "less than" or "more than"');
  for (const k of ['org', 'title', 'place', 'advt', 'note', 'proof']) if (INDIAN.test(v[k])) errors.push(`${k}: write it in English letters`);
  const spam = SPAM.exec([v.org, v.title, v.note, v.notice, v.apply].join(' '));
  if (spam) errors.push(`"${spam[0]}" found. Hacked sites are filled with this`);
  if (!v.state) errors.push('Choose the state');
  if (!v.kind) errors.push('Choose the type of job');
  if (!v.mode) errors.push('Choose how to apply');
  if (!v.quals.length) errors.push('Choose the qualification');
  for (const [k, n] of [
    ['applyStart', 'Start date'],
    ['applyEnd', 'Last Date'],
    ['lateEnd', 'Last Date with late fee'],
    ['checkedOn', 'Checked on'],
    ['addedOn', 'Date added to the list'],
  ])
    if (v[k] && !isDate(v[k])) errors.push(`${n} is not correct: ${v[k]}`);
  if (!v.applyEnd && !v.note) errors.push('Write the last date, or say under "Note" when the date will come');
  if (isDate(v.applyStart) && isDate(v.applyEnd) && v.applyStart > v.applyEnd) errors.push('The last date is before the start date');
  if (today && isDate(v.applyEnd) && daysBetween(today, v.applyEnd) > 400)
    errors.push(`The last date is more than a year away (${dateEn(v.applyEnd)}); check the year`);
  if (v.lateEnd && !v.applyEnd) errors.push('A last date with late fee is written, but the usual last date is empty');
  if (isDate(v.lateEnd) && isDate(v.applyEnd) && v.lateEnd <= v.applyEnd) errors.push('The last date with late fee must be after the usual last date');
  else if (isDate(v.lateEnd) && isDate(v.applyEnd) && daysBetween(v.applyEnd, v.lateEnd) > 200)
    errors.push(`The last date with late fee is very far from the usual last date (${dateEn(v.lateEnd)}); check the year`);
  if (!isDate(v.checkedOn)) errors.push('Write the day of checking');
  else if (today && v.checkedOn > today) errors.push('The day of checking cannot be in the future');
  if (v.post && !isSlug(v.post)) errors.push('The address of the full post is not correct');
  if (!v.notice) errors.push('Give the address of the official notice');
  for (const [k, n] of [
    ['notice', 'Notice'],
    ['apply', 'Apply'],
  ]) {
    if (!v[k]) continue;
    const u = safeUrl(v[k]),
      host = hostOf(u ?? '');
    if (!u || !v[k].startsWith('https://')) errors.push(`${n}: the address must begin with https://`);
    else if (host === 'wa.me' || SHORTENERS.has(host)) errors.push(`${n}: a shortened link (${host}) is not allowed`);
    else if (unsafe(host)) errors.push(`${n}: ${unsafe(host)}`);
    else if (!officialKind(host, listed)) errors.push(`${n}: ${host} is not a government address and not in the checked list`);
    const m = movedTo(host);
    if (m) (m.dead ? errors : warnings).push(`${n}: ${host} is an old address, the new one is ${m.to}`);
  }
  if (v.mode === 'online' && !v.apply) warnings.push('There is no address for the online form; readers have to find it in the notice');
  if (today && isShut(v, today)) warnings.push('The last date is over; it will not be shown on the site');
  return { errors, warnings };
}

/** @returns {object[]} cleaned rows; a damaged file stops the build with its name */
/** What cleanVacancy() would cut or not understand in a row written by hand. */
export function lostRow(v) {
  const out = [],
    t = (x) => String(x ?? '').trim();
  for (const k of ['id', 'org', 'title', 'advt', 'place', 'note'])
    if (t(v?.[k]).length > LIM[k]) out.push(`${k}: ${t(v[k]).length} letters, more than ${LIM[k]} are not shown`);
  if (t(v?.posts) && cleanVacancy(v).posts === null) out.push(`posts: "${t(v.posts).slice(0, 30)}" is not a whole number`);
  if (t(v?.level) && !Object.hasOwn(LEVELS, t(v.level))) out.push(`level: "${t(v.level).slice(0, 30)}" is not known to us`);
  for (const q of Array.isArray(v?.quals) ? v.quals : []) if (!Object.hasOwn(QUALS, t(q))) out.push(`quals: "${t(q).slice(0, 30)}" is not known to us`);
  return out;
}

export function loadVacancies(file, cut = null) {
  if (!existsSync(file)) return [];
  let j;
  try {
    j = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`vacancies.json: the file could not be read (${e.message})`);
  }
  if (!Array.isArray(j?.items)) throw new Error('vacancies.json: the list (items) was not found');
  j = raise('list', j);
  if (j.items.length > MAX_ROWS) throw new Error(`vacancies.json: ${j.items.length} lines, more than ${MAX_ROWS} are not possible`);
  if (cut)
    for (const v of j.items) {
      const gone = lostRow(v);
      if (gone.length && !v?.hidden) cut(v?.id || v?.title || 'no name', gone);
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
    if (seen.has(v.id)) errors.push('This ID (id) is there twice');
    if (errors.length) {
      warn(`Job list, ${v.id || v.title || 'no name'}: ${errors.join('; ')}`);
      continue;
    }
    if (!v.applyEnd && daysBetween(v.checkedOn, today) > 21)
      warn(`Job list, ${v.id}: it has no last date and was not checked after ${dateEn(v.checkedOn)}`);
    seen.add(v.id);
    out.push(asOf(v, today));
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

const CITY = /municipal|nagar (?:nigam|palika|parishad|panchayat)|city corporation|town council/i;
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
      else warn(`${p.slug}: this recruitment is cancelled. See whether its short line is still in the job list`);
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
      ['applyStart', 'Start date of the form'],
      ['applyEnd', 'Last Date'],
    ]
      .filter(([k]) => p.tentative.includes(k) && !(k === 'applyEnd' && lastKey(p.dates, today) !== k)) // the usual day is over and no longer a guess
      .map(([, n]) => n)
      .join(' and ');
    const fee = guess
      ? `${guess} expected`
      : p.dates.feeEnd && p.dates.feeEnd < p.dates.applyEnd && !p.dates.lateEnd // with a late fee there is a later day for paying too
        ? `The fee can be paid only until ${dateEn(p.dates.feeEnd)}`
        : '';
    const row = {
      id: p.slug,
      page: `/${p.slug}/`,
      org: p.org,
      title: p.shortTitle || p.title,
      // Only for the search: the other names of this vacancy, those of the short row it replaces among them.
      find: [p.title, p.subtitle, twin?.title, twin?.org].filter(Boolean).join(' '),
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
      note: fee || twin?.note || (p.dates.applyEnd ? '' : 'Last Date not announced yet, keep looking at the notice'),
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
    if (v.post && !slugs.has(v.post)) warn(`Job list: the post "${v.post}" named in ${v.id} is not published; the line is shown without that link`);
  return sortRows([
    ...own,
    ...vacancies
      .filter((v) => !used.has(v))
      .map((v) => ({ ...v, id: slugs.has(v.id) ? `${v.id}-suchi` : v.id, page: v.post && slugs.has(v.post) ? `/${v.post}/` : '' })),
  ]);
}
