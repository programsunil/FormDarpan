// A translation may say nothing new: every number, day and month of an English text has to stand in the Hindi one too.
import { EN_MONTHS, HI_MONTHS } from './util.mjs';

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
/** What an English text says and the Hindi one does not: [what is wrong, to be put behind "in the English part"]. */
export function strangers(en, hi) {
  const out = [],
    plain = (x) => x.replace(/(\d),(?=\d)/g, '$1'),
    numbers = (x) => plain(x).match(/\d+(?:\.\d+)?/g) ?? [],
    known = new Set(numbers(hi).flatMap((n) => [n, ...n.split('.')].flatMap((x) => [x, String(Number(x))]))); // "07.03.2027" also holds the day 7
  const strange = [...new Set(numbers(en).filter((n) => !known.has(n) && !known.has(String(Number(n)))))];
  if (strange.length) out.push(`${strange.slice(0, 6).join(', ')} लिखा है, जो हिंदी में कहीं नहीं है`);
  // "18 January" needs "18 जनवरी", "18.01.2027" or 2027-01-18; a span or a list ("5 से 9 जनवरी 2027", "5, 7 और 9 जनवरी") names the month once
  const two = (n) => String(n).padStart(2, '0'),
    GAP = `(?:[\\s,()–-]|\\d{1,2}(?!\\d)|से|और|या|तथा|व|एवं|को|तक|${HI_MONTHS.join('|')})`;
  for (const [text, d, i, y] of daysIn(en)) {
    const year = y || '\\d{4}',
      near = new RegExp(
        d
          ? `(?<!\\d)0?${d}(?!\\d)${GAP}{0,12}?${HI_MONTHS[i]}${y ? `${GAP}{0,12}?${y}` : ''}|${year}-${two(i + 1)}-${two(d)}|(?<!\\d)0?${d}[./-]0?${i + 1}[./-]${year}`
          : `${HI_MONTHS[i]}${y ? `${GAP}{0,12}?${y}` : ''}|${year}-${two(i + 1)}|\\d[./-]0?${i + 1}[./-]${year}`,
      );
    if (!near.test(hi)) out.push(`"${text.replace(/[.,]$/, '')}" लिखा है, पर हिंदी में यह ${d ? 'तारीख' : 'महीना'} नहीं ${d ? 'मिली' : 'मिला'}`);
  }
  return out;
}
