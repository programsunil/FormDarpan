// Days and months named in a text, in every usual way of writing them.
import { EN_MONTHS } from './util.mjs';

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
