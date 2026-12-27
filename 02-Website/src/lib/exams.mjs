// Dates of coming exams: short rows in one file (content/exams.json), each compared with an official notice. On /exam-calendar/
// they stand together with the exams of our own posts. The file is written by hand, and a wrong day costs a reader the exam:
// so a row with a mistake is not left out in silence, it stops the build and is named.
import { readFileSync, existsSync } from 'node:fs';
import { SPAM, isDate, isSlug, safeUrl, hostOf, daysBetween, dateHi, HI_MONTHS } from './util.mjs';
import { STATES, officialKind, unsafe, movedTo, SHORTENERS } from './taxonomy.mjs';

/** The shape of the file has a number of its own; a higher one comes from a newer program. */
export const EXAMS_SHAPE = 1;
export const MAX_EXAMS = 500;
export const LIM = { id: 80, exam: 90, examHi: 120, org: 120, notice: 900, note: 160 };
const NAMES = {
  exam: 'परीक्षा का नाम (exam)',
  examHi: 'हिंदी नाम (examHi)',
  org: 'संस्था (org)',
  notice: 'नोटिस का पता (notice)',
  note: 'note',
  id: 'पहचान (id)',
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
/** "10 फरवरी 2027" or "फरवरी 2027", as the file says it. */
const say = (s) => (isMonth(s) ? `${HI_MONTHS[+s.slice(5) - 1]} ${s.slice(0, 4)}` : dateHi(s));
const last = (e) => e.to || e.from;
/** The first day is known, the last one is not: `to` names only the month until which the line stays. Readers see "से शुरू", never the month as an end. */
export const openEnd = (e) => isDate(e.from) && isMonth(e.to);
/** An exam stays until its last day is over, one with only a month until that month is over. */
export const isOver = (e, today) => last(e) < today.slice(0, last(e).length);

/** Rebuild a row from known fields only. Nothing is cut: a text that is too long is a mistake and is named. */
export function cleanExam(v) {
  v = v && typeof v === 'object' ? v : {};
  return {
    id: str(v.id),
    exam: str(v.exam),
    examHi: str(v.examHi),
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

const hindi = /[\u0900-\u097f]/;
/** @returns {{errors:string[], warnings:string[]}} An exam that is over is asked without its link (links: false): a site that was lost later must not stop the build for a row nobody sees any more. */
export function checkExam(e, { today = '', listed = [], links = true } = {}) {
  const errors = [],
    warnings = [];
  if (!isSlug(e.id)) errors.push('पहचान (id) सिर्फ छोटे अंग्रेज़ी अक्षर, अंक और - से बने');
  for (const k of ['exam', 'examHi', 'org']) if (e[k].length < 2) errors.push(`${NAMES[k]} लिखें`);
  for (const [k, n] of Object.entries(LIM)) if (e[k].length > n) errors.push(`${NAMES[k]} ${n} अक्षर से लंबा है`);
  if (e.note && !hindi.test(e.note)) warnings.push(`note नहीं दिखेगा, उसमें हिंदी में एक वाक्य हो: ${e.note.slice(0, 40)}`); // a leftover like "hpbose.org": no reason to stop the site, also not one out of an older backup
  if (hindi.test(e.exam)) errors.push('परीक्षा का नाम (exam) अंग्रेज़ी अक्षरों में लिखें, जैसे लोग खोजते हैं; हिंदी नाम examHi में आता है');
  for (const k of ['examHi', 'org']) if (e[k].length > 1 && !hindi.test(e[k])) errors.push(`${NAMES[k]} हिंदी में लिखें`);
  if (/[<>]/.test(e.exam + e.examHi + e.org + e.note)) errors.push('नाम या note में < या > नहीं चलता');
  const spam = SPAM.exec([e.exam, e.examHi, e.org, e.note, e.notice].join(' '));
  if (spam) errors.push(`"${spam[0]}" मिला। हैक हुई साइटों में यही भरा जाता है`);
  if (!Object.hasOwn(STATES, e.state)) errors.push(`राज्य (state) सूची में नहीं है: ${e.state || 'खाली'}`);
  if (e.tentative === null) errors.push('tentative में true या false लिखें');
  if (e.post && !isSlug(e.post)) errors.push('पूरी पोस्ट का पता (post) सही नहीं है');

  if (!isDate(e.from) && !isMonth(e.from))
    errors.push(`पहला दिन (from) "2027-02-10" की तरह लिखें, या सिर्फ महीना "2027-02": ${e.from || 'खाली'}`);
  else if (e.to && !isDate(e.to) && !isMonth(e.to))
    errors.push(`आखिरी दिन (to) "2027-02-12" की तरह लिखें, या सिर्फ महीना "2027-02": ${e.to}`);
  else if (e.to && isMonth(e.from) && isDate(e.to)) errors.push(`पहले में सिर्फ महीना है, तो आखिरी (to) में भी सिर्फ महीना लिखें: ${e.to}`);
  else if (last(e) < e.from.slice(0, last(e).length)) errors.push('आखिरी दिन (to) पहले दिन से पहले का है');
  else {
    const day = (s) => (isMonth(s) ? s + '-01' : s);
    if (daysBetween(day(e.from), day(last(e))) > 200) errors.push('परीक्षा 200 दिन से लंबी लिखी है; साल जाँचें');
    if (today && daysBetween(today, day(e.from)) > 730)
      errors.push(`परीक्षा दो साल से ज़्यादा दूर है (${say(e.from)}); साल जाँचें`);
    if (isDate(e.checkedOn) && isOver(e, e.checkedOn))
      errors.push(`मिलान के दिन (${dateHi(e.checkedOn)}) यह परीक्षा हो चुकी थी (${say(last(e))}); साल जाँचें या लाइन हटाएँ`);
  }
  if (!isDate(e.checkedOn)) errors.push(`मिलान की तारीख (checkedOn) लिखें${e.checkedOn ? ', यह सही नहीं है: ' + e.checkedOn : ''}`);
  else if (today && e.checkedOn > today) errors.push('मिलान की तारीख (checkedOn) आगे की नहीं हो सकती');
  if (e.noticeDate && (!isDate(e.noticeDate) || e.noticeDate < '2000' || (today && e.noticeDate > today)))
    errors.push(`नोटिस की तारीख (noticeDate) सही नहीं है: ${e.noticeDate}`);
  else if (e.noticeDate && isDate(e.checkedOn) && e.noticeDate > e.checkedOn)
    warnings.push('नोटिस की तारीख मिलान के बाद की है; दोनों तारीखें जाँचें');

  if (!links) return { errors, warnings };
  // The same rule as for the links of a vacancy (checkVacancy in vacancies.mjs): change both.
  const u = safeUrl(e.notice),
    host = hostOf(u ?? ''),
    m = movedTo(host);
  if (!e.notice) errors.push('सरकारी नोटिस का पता (notice) डालें');
  else if (!u || !e.notice.startsWith('https://')) errors.push('नोटिस का पता https:// से शुरू होना चाहिए');
  else if (host === 'wa.me' || SHORTENERS.has(host)) errors.push(`छोटा किया हुआ लिंक (${host}) मना है`);
  else if (unsafe(host)) errors.push(unsafe(host));
  else if (!officialKind(host, listed)) errors.push(`${host} सरकारी पता या जाँची हुई सूची में नहीं है`);
  if (m) (m.dead ? errors : warnings).push(`${host} पुराना पता है, नया ${m.to} है`);
  return { errors, warnings };
}

/** @returns {object[]} cleaned rows; no file is an empty list, a damaged one stops the build with its name */
export function loadExams(file) {
  if (!existsSync(file)) return [];
  let j;
  try {
    j = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`exams.json: फाइल पढ़ी नहीं जा सकी (${e.message})`);
  }
  if (!Array.isArray(j?.items)) throw new Error('exams.json: सूची (items) नहीं मिली');
  if ((j.v ?? EXAMS_SHAPE) !== EXAMS_SHAPE)
    throw new Error(`exams.json: रूप ${j.v} यह प्रोग्राम नहीं जानता, सिर्फ रूप ${EXAMS_SHAPE}। पहले प्रोग्राम का नया रूप लगाएँ`);
  if (j.items.length > MAX_EXAMS)
    throw new Error(`exams.json: ${j.items.length} लाइनें हैं, ${MAX_EXAMS} से ज़्यादा नहीं चलतीं। बीती परीक्षाएँ हटाएँ`);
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
    if (seen.has(e.id)) errors.push('यही पहचान (id) दो बार है');
    seen.add(e.id);
    if (errors.length) {
      wrong.push(`${e.id || e.exam || 'बिना नाम'}: ${errors.join('; ')}`);
      continue;
    }
    if (over) continue;
    for (const w of warnings) warn(`Exam Calendar, ${e.id}: ${w}`);
    open.push(e);
  }
  if (wrong.length)
    throw new Error(
      `exams.json में गलत लाइनें (${wrong.length}), इसलिए साइट नहीं बनी:\n${wrong.slice(0, 20).join('\n')}\nफाइल: 02-Website\\content\\exams.json। गलत लाइन ठीक करें या हटाएँ; खुद न हो तो 5-backup-wapas-layen.bat से कल का बैकअप लगाएँ। कदम: 04-Updates\\06-exam-calendar.md`,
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
    if (dead) warn(`Exam Calendar, ${r.id}: पोस्ट "${dead.slug}" में यह भर्ती रद्द है, इसलिए लाइन नहीं दिखेगी। exams.json से हटाएँ`);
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
      nameHi: r.examHi,
      org: r.org,
      state: r.state,
      from: r.from,
      to: r.to,
      tentative: r.tentative,
      note: hindi.test(r.note) ? r.note : '',
      page: link ? `/${link.slug}/` : '',
      notice: r.notice,
      checkedOn: r.checkedOn,
      seen: r.checkedOn,
    };
    if (r.post && !link) warn(`${at}पोस्ट "${r.post}" छपी हुई नहीं है; लाइन में सरकारी नोटिस का लिंक रहेगा`);
    if (!p) {
      const d = link?.dates.examDate; // told only when nobody else has taken care of that day
      if (isDate(d) && d >= today && !used.has(link))
        warn(
          `${at}exams.json में ${say(r.from)} है, पोस्ट "${link.slug}" में ${say(d)}। इतना फर्क है कि दोनों को अलग परीक्षा माना गया; ऐसा न हो तो गलत तारीख ठीक करें`,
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
        warn(`${at}एक जगह तारीख "संभावित" है और दूसरी जगह पक्की (exams.json और पोस्ट "${p.slug}"); Calendar में "संभावित" लिखा है`);
      lines.push({ ...line, checkedOn, seen, tentative: r.tentative || guess });
      continue;
    }
    if (!isMonth(r.from) || apart(r, d)) {
      warn(
        `${at}exams.json में ${say(r.from)} है, पोस्ट "${p.slug}" में ${say(d)}। ${d < today ? 'पोस्ट के हिसाब से यह परीक्षा हो चुकी है, इसलिए लाइन नहीं दिखेगी' : 'Calendar में पोस्ट वाली तारीख गई है'}; जो गलत है उसे ठीक करें। दोनों अलग परीक्षाएँ हों, तो लाइन से post हटाएँ`,
      );
    } else if (r.note && d >= today)
      warn(`${at}दिन पोस्ट "${p.slug}" से आया है, इसलिए लाइन की बात (note) नहीं दिखेगी। exams.json में दिन लिखकर note दोबारा पढ़ें`);
    if (d >= today) lines.push({ ...line, checkedOn, seen, from: d, to: '', tentative: guess, note: '' });
    // Two months may mean "for so long" or "some time in these": the row cannot tell, the owner can.
    if (isMonth(r.from) && !apart(r, d) && (d < today || r.to))
      warn(
        `${at}पोस्ट "${p.slug}" का दिन ${say(d)} है। ${d < today ? 'वह निकल गया, इसलिए लाइन नहीं दिखेगी' : 'उस दिन के बाद लाइन हट जाएगी'}। परीक्षा कई दिन की हो तो exams.json में from में पहला दिन और to में आखिरी दिन या महीना लिखें`,
      );
  }
  for (const p of dated.values()) {
    if (used.has(p) || p.dates.examDate < today) continue;
    lines.push({
      id: p.slug,
      name: p.shortTitle || p.title,
      nameHi: p.titleHi,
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
