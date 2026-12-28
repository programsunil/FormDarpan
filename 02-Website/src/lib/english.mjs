// A translation may say nothing new: every number, day and month of an English text has to stand in the Hindi one too.
import { EN_MONTHS, HI_MONTHS } from './util.mjs';

export const EN_MON = `(${EN_MONTHS.map((m) => (m === 'May' ? m : `${m.slice(0, 3)}(?:${m === 'September' ? 't|' : ''}${m.slice(3)})?`)).join('|')})\\b\\.?`,
  DAY_FIRST = new RegExp(`(?<![\\d.,])(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${EN_MON}(?:,? (\\d{4}))?`, 'g'),
  MONTH_FIRST = new RegExp(`\\b${EN_MON} (\\d{1,2})(?:st|nd|rd|th)?\\b(?!,?\\d)(?:,? (\\d{4})\\b)?`, 'g'),
  MONTH_ONLY = new RegExp(`(?<!\\d(?:st|nd|rd|th)?(?: of)? )\\b${EN_MON}(?! \\d{1,2}\\b)(?:,? (\\d{4}))?`, 'g'),
  monthNo = (m) => EN_MONTHS.findIndex((x) => x.startsWith(m.slice(0, 3)));
/** Every day named in an English text: [the words, day (0: only a month), month 0 to 11, year or '', place]. */
export function daysIn(en) {
  const out = [...en.matchAll(DAY_FIRST)].map((m) => [m[0], Number(m[1]), monthNo(m[2]), m[3] ?? '', m.index]);
  for (const m of en.matchAll(MONTH_FIRST)) if (!out.some((x) => x[4] < m.index && m.index < x[4] + x[0].length)) out.push([m[0], Number(m[2]), monthNo(m[1]), m[3] ?? '', m.index]); // in "5 May 20 people" the day stands before
  for (const m of en.matchAll(MONTH_ONLY))
    if (!/^Jan[ -](?!Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[A-Z]/.test(en.slice(m.index, m.index + 8)) && (m[2] || !/^May/.test(m[1]) || /\b(?:in|by|until|till|from|to|of|since|and) $/.test(en.slice(Math.max(0, m.index - 6), m.index)))) out.push([m[0], 0, monthNo(m[1]), m[2] ?? '', m.index]); // "May" can be a verb, and a Jan Seva Kendra is no January
  return out;
}
/** What an English text says and the Hindi one does not: [what is wrong, to be put behind "in the English part"]. */
export function strangers(en, hindi) {
  const hi = hindi.normalize('NFC').replace(/म्बर/g, 'ंबर').replace(/अक्तूबर/g, 'अक्टूबर').replace(/\u093c/g, ''), // notices write दिसम्बर and फ़रवरी
    out = [],
    plain = (x) => x.replace(/(\d),(?=\d)/g, '$1'),
    numbers = (x) => plain(x).match(/\d+(?:\.\d+)?/g) ?? [],
    known = new Set(numbers(hi).flatMap((n) => [n, ...n.split('.')].flatMap((x) => [x, String(Number(x))]))); // "07.03.2027" also holds the day 7
  const strange = [...new Set(numbers(en).filter((n) => !known.has(n) && !known.has(String(Number(n)))))];
  if (strange.length) out.push(`${strange.slice(0, 6).join(', ')} लिखा है, जो हिंदी में कहीं नहीं है`);
  // "18 January" needs "18 जनवरी", "18.01.2027" or 2027-01-18; a span or a list ("5 से 9 जनवरी 2027", "5, 7 और 9 जनवरी") names the month once
  const two = (n) => String(n).padStart(2, '0'),
    MON = `(?:${HI_MONTHS.join('|')})`,
    GAP = `(?:वीं ?|(?:[\\s,()/&–-]|\\d{1,2}(?!\\d)|से|लेकर|और|या|तथा|व|एवं|to){0,30}?)`, // between a day and its month: only more days
    YEAR = (y, day) => (y ? `(?:(?:(?!\\d{4})[^\\n"।]){0,40}?${day}${MON})?[\\s,()]{0,3}${y}` : ''); // the year stands behind the month, or behind the last day of the span
  for (const [text, d, i, y] of daysIn(en)) {
    const year = y || '\\d{4}',
      near = new RegExp(
        d
          ? `(?<!\\d)0?${d}(?!\\d)${GAP}${HI_MONTHS[i]}${YEAR(y, '\\d{1,2} ')}|${year}-${two(i + 1)}-${two(d)}|(?<!\\d)0?${d}[./-]0?${i + 1}[./-]${year}`
          : `${HI_MONTHS[i]}${YEAR(y, '')}|${year}-${two(i + 1)}|\\d[./-]0?${i + 1}[./-]${year}`,
      );
    if (!near.test(hi)) out.push(`"${text.replace(/[.,]$/, '')}" लिखा है, पर हिंदी में यह ${d ? 'तारीख' : 'महीना'} नहीं ${d ? 'मिली' : 'मिला'}`);
  }
  return out;
}
