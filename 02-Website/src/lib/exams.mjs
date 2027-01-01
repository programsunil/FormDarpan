// Dates of coming exams: short rows in one file (content/exams.json), each compared with an official notice. On /exam-calendar/
// they stand together with the exams of our own posts. The file is written by hand, and a wrong day costs a reader the exam:
// so a row with a mistake is not left out in silence, it stops the build and is named.
import { readFileSync, existsSync } from 'node:fs';
import { SPAM, INDIAN, isDate, isSlug, safeUrl, hostOf, daysBetween, dateEn, EN_MONTHS } from './util.mjs';
import { STATES, officialKind, unsafe, movedTo, SHORTENERS } from './taxonomy.mjs';

/** The shape of the file has a number of its own; a higher one comes from a newer program. */
export const EXAMS_SHAPE = 1;
export const MAX_EXAMS = 500;
export const LIM = { id: 80, exam: 90, org: 120, notice: 900, note: 160 };
const NAMES = {
  exam: 'Name of the exam (exam)',
  org: 'Organisation (org)',
  notice: 'Address of the notice (notice)',
  note: 'note',
  id: 'ID (id)',
};

const str = (v) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
        .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufffe\uffff]/g, '')
        .replace(/ {2,}/g, ' ')
        .trim()
        .toWellFormed()
    : '';
/** A month of the official calendar without a day: "2027-05". */
export const isMonth = (s) => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(s);
/** "10 February 2027" or "February 2027", as the file says it. */
const say = (s) => (isMonth(s) ? `${EN_MONTHS[+s.slice(5) - 1]} ${s.slice(0, 4)}` : dateEn(s));
const last = (e) => e.to || e.from;
/** The first day is known, the last one is not: `to` names only the month until which the line stays. Readers see "from", never the month as an end. */
export const openEnd = (e) => isDate(e.from) && isMonth(e.to);
/** An exam stays until its last day is over, one with only a month until that month is over. */
export const isOver = (e, today) => last(e) < today.slice(0, last(e).length);

/** Rebuild a row from known fields only. Nothing is cut: a text that is too long is a mistake and is named. */
export function cleanExam(v) {
  v = v && typeof v === 'object' ? v : {};
  return {
    id: str(v.id),
    exam: str(v.exam),
      org: str(v.org),
    state: str(v.state),
    from: str(v.from),
    to: str(v.to),
    tentative: typeof v.tentative === 'boolean' ? v.tentative : null,
    notice: str(v.notice),
    noticeDate: str(v.noticeDate),
    checkedOn: str(v.checkedOn),
    post: str(v.post),
    note: str(v.note),
  };
}

/** @returns {{errors:string[], warnings:string[]}} An exam that is over is asked without its link (links: false): a site that was lost later must not stop the build for a row nobody sees any more. */
export function checkExam(e, { today = '', listed = [], links = true } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(e.id)) errors.push('The ID (id) may only have small English letters, digits and -');
  for (const k of ['exam', 'org']) if (e[k].length < 2) errors.push(`Write: ${NAMES[k]}`);
  for (const [k, n] of Object.entries(LIM)) if (e[k].length > n) errors.push(`${NAMES[k]} is longer than ${n} letters`);
  if (e.note && !/\S \S/.test(e.note)) warnings.push(`The note will not be shown, it must be one English sentence: ${e.note.slice(0, 40)}`); // a leftover like "hpbose.org": no reason to stop the site, also not one out of an older backup
  for (const k of ['exam', 'org', 'note']) if (INDIAN.test(e[k])) errors.push(`Write in English letters: ${NAMES[k] ?? k}`);
  if (/[<>]/.test(e.exam + e.org + e.note)) errors.push('The name or note cannot hold < or >');
  const spam = SPAM.exec([e.exam, e.org, e.note, e.notice].join(' '));
  if (spam) errors.push(`"${spam[0]}" found. Hacked sites are filled with this`);
  if (!Object.hasOwn(STATES, e.state)) errors.push(`The state (state) is not in the list: ${e.state || 'empty'}`);
  if (e.tentative === null) errors.push('Write true or false in tentative');
  if (e.post && !isSlug(e.post)) errors.push('The address of the full post (post) is not correct');

  if (!isDate(e.from) && !isMonth(e.from))
    errors.push(`Write the first day (from) like "2027-02-10" , or only the month "2027-02": ${e.from || 'empty'}`);
  else if (e.to && !isDate(e.to) && !isMonth(e.to))
    errors.push(`Write the last day (to) like "2027-02-12" , or only the month "2027-02": ${e.to}`);
  else if (e.to && isMonth(e.from) && isDate(e.to)) errors.push(`The first has only a month, so write only a month in the last (to) too: ${e.to}`);
  else if (last(e) < e.from.slice(0, last(e).length)) errors.push('The last day (to) is before the first day');
  else {
    const day = (s) => (isMonth(s) ? s + '-01' : s);
    if (daysBetween(day(e.from), day(last(e))) > 200) errors.push('The exam is longer than 200 days; check the year');
    if (today && daysBetween(today, day(e.from)) > 730)
      errors.push(`The exam is more than two years away (${say(e.from)}); check the year`);
    if (isDate(e.checkedOn) && isOver(e, e.checkedOn))
      errors.push(`On the day of checking (${dateEn(e.checkedOn)}) this exam was over (${say(last(e))}); check the year or remove the line`);
  }
  if (!isDate(e.checkedOn)) errors.push(`Write the day of checking (checkedOn)${e.checkedOn ? ', this is not correct: ' + e.checkedOn : ''}`);
  else if (today && e.checkedOn > today) errors.push('The day of checking (checkedOn) cannot be in the future');
  if (e.noticeDate && (!isDate(e.noticeDate) || e.noticeDate < '2000' || (today && e.noticeDate > today)))
    errors.push(`The date of the notice (noticeDate) is not correct: ${e.noticeDate}`);
  else if (e.noticeDate && isDate(e.checkedOn) && e.noticeDate > e.checkedOn)
    warnings.push('The date of the notice is after the day of checking; check both dates');

  if (!links) return { errors, warnings };
  // The same rule as for the links of a vacancy (checkVacancy in vacancies.mjs): change both.
  const u = safeUrl(e.notice),
    host = hostOf(u ?? ''),
    m = movedTo(host);
  if (!e.notice) errors.push('Give the address of the official notice (notice)');
  else if (!u || !e.notice.startsWith('https://')) errors.push('The address of the notice must begin with https://');
  else if (host === 'wa.me' || SHORTENERS.has(host)) errors.push(`A shortened link (${host}) is not allowed`);
  else if (unsafe(host)) errors.push(unsafe(host));
  else if (!officialKind(host, listed)) errors.push(`${host} is not a government address and not in the checked list`);
  if (m) (m.dead ? errors : warnings).push(`${host} is an old address, the new one is ${m.to}`);
  return { errors, warnings };
}

/** @returns {object[]} cleaned rows; no file is an empty list, a damaged one stops the build with its name */
export function loadExams(file) {
  if (!existsSync(file)) return [];
  let j;
  try {
    j = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`exams.json: the file could not be read (${e.message})`);
  }
  if (!Array.isArray(j?.items)) throw new Error('exams.json: the list (items) was not found');
  if ((j.v ?? EXAMS_SHAPE) !== EXAMS_SHAPE)
    throw new Error(`exams.json: this program does not know form ${j.v}, only form ${EXAMS_SHAPE}. Install the new program first`);
  if (j.items.length > MAX_EXAMS)
    throw new Error(`exams.json: ${j.items.length} lines, more than ${MAX_EXAMS} are not possible. Remove exams that are over`);
  return j.items.map(cleanExam);
}

/** Rows that are not over yet. Any row with a mistake stops the build; all of them are named at once. */
export function openExams(all, { today, listed = [], warn = () => {} }) {
  const seen = new Set(),
    open = [],
    wrong = [];
  for (const e of all) {
    const over = isOver(e, today),
      { errors, warnings } = checkExam(e, { today, listed, links: !over });
    if (seen.has(e.id)) errors.push('This ID (id) is there twice');
    seen.add(e.id);
    if (errors.length) {
      wrong.push(`${e.id || e.exam || 'no name'}: ${errors.join('; ')}`);
      continue;
    }
    if (over) continue;
    for (const w of warnings) warn(`Exam Calendar, ${e.id}: ${w}`);
    open.push(e);
  }
  if (wrong.length)
    throw new Error(
      `Wrong lines in exams.json (${wrong.length}), so the site was not built:\n${wrong.slice(0, 20).join('\n')}\nFile: 02-Website\\content\\exams.json. Correct or remove the wrong line; if you cannot, bring back yesterday's backup with 5-backup-wapas-layen.bat. Steps: 04-Updates\\06-exam-calendar.md`,
    );
  return open;
}

/** The month a line stands under. An exam that began earlier and still runs stands under the present month. */
export const monthOf = (l, today) => (l.from.slice(0, 7) > today.slice(0, 7) ? l.from.slice(0, 7) : today.slice(0, 7));

/** Up to this many days apart, a row and a post that belong together speak about one exam, and one of them is out of date. Farther apart they are two stages. */
const ONE_EXAM = 30;
const monthEnd = (s) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5), 0)).toISOString().slice(0, 10);
/** Days between a day and the time of a row, 0 inside it. */
const apart = (r, d) => {
  const start = isMonth(r.from) ? `${r.from}-01` : r.from,
    end = isMonth(last(r)) ? monthEnd(last(r)) : last(r);
  return d < start ? daysBetween(d, start) : d > end ? daysBetween(end, d) : 0;
};

/**
 * The calendar as readers see it: rows of the file and exams of our own posts, each exam once, in order of time; inside a month those
 * with only a month come last. A row belongs to a post when it names it (post), when its id is the slug or the `exam` of the post, or
 * when the post it names is about the same exam. Each post gives its day to the one row that is nearest in time:
 * - the same day, or a day inside the month of the row: one line, with the link to the post;
 * - another day, up to ONE_EXAM days away: the day of the post, because the reader goes on to it, without the note of the row, and a
 *   warning. If the day of the post is over, the exam is over: the row is not shown, and the warning stays;
 * - farther away: another stage. The row keeps its own day, the post stands on a line of its own.
 */
export function examLines(rows, posts, today, warn = () => {}) {
  const bySlug = new Map(posts.map((p) => [p.slug, p])),
    group = (p) => p.exam || p.slug,
    mod = (p) => p.updatedOn || p.createdOn || '';
  const off = new Map(posts.filter((p) => p.cancelled).flatMap((p) => [[p.slug, p], ...(p.exam ? [[p.exam, p]] : [])]));
  // Two posts about the same exam on the same day are one line; posts come newest first, so the newer one stays.
  const dated = new Map();
  for (const p of posts) {
    const k = `${group(p)} ${p.dates.examDate}`;
    if (!p.cancelled && isDate(p.dates.examDate) && !dated.has(k)) dated.set(k, p);
  }
  const closeness = (r, p) =>
    p.slug === r.post ? 1 : p.slug === r.id || group(p) === r.id ? 2 : bySlug.has(r.post) && group(p) === group(bySlug.get(r.post)) ? 3 : 0;

  const alive = [];
  for (const r of rows) {
    // An exam that was cancelled may be held again under a new post: a row that names a post in force follows that one.
    const named = bySlug.get(r.post),
      dead = named ? named.cancelled && named : off.get(r.id);
    if (dead) warn(`Exam Calendar, ${r.id}: in the post "${dead.slug}" this recruitment is cancelled, so the line is not shown. Remove it from exams.json`);
    else alive.push(r);
  }
  const pairs = alive.flatMap((r) => [...dated.values()].map((p) => ({ r, p, near: closeness(r, p), gap: apart(r, p.dates.examDate) })));
  const mate = new Map(),
    used = new Set();
  for (const { r, p } of pairs.filter((x) => x.near && x.gap <= ONE_EXAM).sort((a, b) => a.gap - b.gap || a.near - b.near)) {
    if (!mate.has(r) && !used.has(p)) {
      mate.set(r, p);
      used.add(p);
    }
  }

  const lines = [];
  for (const r of alive) {
    const p = mate.get(r),
      link = p ?? bySlug.get(r.post),
      at = `Exam Calendar, ${r.id}: `;
    const line = {
      id: r.id,
      name: r.exam,
      org: r.org,
      state: r.state,
      from: r.from,
      to: r.to,
      tentative: r.tentative,
      note: /\S \S/.test(r.note) ? r.note : '',
      page: link ? `/${link.slug}/` : '',
      notice: r.notice,
      checkedOn: r.checkedOn,
      seen: r.checkedOn,
    };
    if (r.post && !link) warn(`${at}the post "${r.post}" is not published; the line keeps the link to the official notice`);
    if (!p) {
      const d = link?.dates.examDate; // told only when nobody else has taken care of that day
      if (isDate(d) && d >= today && !used.has(link))
        warn(
          `${at}exams.json has ${say(r.from)}, the post "${link.slug}" has ${say(d)}. They are so far apart that they were taken as two exams; if that is wrong, correct the wrong date`,
        );
      lines.push(line);
      continue;
    }
    const d = p.dates.examDate,
      guess = p.tentative.includes('examDate'),
      checkedOn = mod(p) > r.checkedOn ? mod(p) : r.checkedOn,
      seen = p.checkedOn && p.checkedOn < r.checkedOn ? p.checkedOn : r.checkedOn;
    if (d === r.from) {
      if (guess !== r.tentative)
        warn(`${at}the date is "expected" in one place and fixed in the other (exams.json and the post "${p.slug}"); the Calendar says "expected" `);
      lines.push({ ...line, checkedOn, seen, tentative: r.tentative || guess });
      continue;
    }
    if (!isMonth(r.from) || apart(r, d)) {
      warn(
        `${at}exams.json has ${say(r.from)}, the post "${p.slug}" has ${say(d)}. ${d < today ? 'According to the post this exam is over, so the line is not shown' : 'The Calendar took the date of the post'}; correct the wrong one. If they are two exams, remove post from the line`,
      );
    } else if (r.note && d >= today)
      warn(`${at}the day came from the post "${p.slug}" , so the note of the line is not shown. Write the day in exams.json and read the note again`);
    if (d >= today) lines.push({ ...line, checkedOn, seen, from: d, to: '', tentative: guess, note: '' });
    // Two months may mean "for so long" or "some time in these": the row cannot tell, the owner can.
    if (isMonth(r.from) && !apart(r, d) && (d < today || r.to))
      warn(
        `${at}the post "${p.slug}" has the day ${say(d)}. ${d < today ? 'It is over, so the line is not shown' : 'After that day the line goes away'}. If the exam takes several days, write the first day in from and the last day or month in to`,
      );
  }
  for (const p of dated.values()) {
    if (used.has(p) || p.dates.examDate < today) continue;
    lines.push({
      id: p.slug,
      name: p.shortTitle || p.title,
      org: p.org,
      state: p.state,
      from: p.dates.examDate,
      to: '',
      tentative: p.tentative.includes('examDate'),
      note: '',
      page: `/${p.slug}/`,
      notice: '',
      checkedOn: mod(p),
      seen: p.checkedOn || mod(p),
    });
  }
  const rank = (l) => `${monthOf(l, today)} ${isMonth(l.from) ? 1 : 0} ${l.from} ${last(l)}`;
  return lines
    .map((l) => [rank(l), l])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, l]) => l);
}
