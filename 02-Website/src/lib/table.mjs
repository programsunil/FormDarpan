// The vacancy list as a table for Excel, and back. Excel changes what it opens: it turns dates round, runs text that starts
// with = as a formula, and saves Hindi as question marks in its old CSV form. Each of these is handled or named here.
import { STATES, QUALS, QUAL_SHORT } from './taxonomy.mjs';
import { KINDS, MODES, LEVELS } from './vacancies.mjs';
import { isDate, dateHi, HI_MONTHS } from './util.mjs';

/** [field, heading in the table]. A heading may also be written as the field's own name. */
export const COLUMNS = [
  ['id', 'पहचान (id)'],
  ['titleHi', 'भर्ती का नाम (हिंदी)'],
  ['title', 'भर्ती का नाम (अंग्रेज़ी)'],
  ['orgHi', 'विभाग (हिंदी)'],
  ['org', 'विभाग (अंग्रेज़ी)'],
  ['posts', 'कुल पद'],
  ['state', 'राज्य'],
  ['level', 'स्तर'],
  ['place', 'जगह'],
  ['quals', 'योग्यता'],
  ['kind', 'प्रकार'],
  ['mode', 'आवेदन का तरीका'],
  ['applyStart', 'आवेदन शुरू'],
  ['applyEnd', 'आखिरी तारीख'],
  ['lateEnd', 'Late Fee के साथ आखिरी तारीख'],
  ['notice', 'नोटिस का पता'],
  ['apply', 'आवेदन का पता'],
  ['advt', 'विज्ञापन संख्या'],
  ['note', 'ध्यान दें'],
  ['noteEn', 'ध्यान दें (English)'],
  ['local', 'राज्य की शर्त'],
  ['proof', 'नोटिस में कहाँ लिखा है'],
  ['checkedOn', 'मिलान की तारीख'],
  ['checkedBy', 'किसने मिलाया'],
  ['addedOn', 'सूची में कब आई'],
  ['post', 'हमारी पोस्ट'],
  ['hidden', 'छिपी हुई'],
];
export const LABEL = Object.fromEntries(COLUMNS);
const MAPS = { state: STATES, level: LEVELS, kind: KINDS, mode: MODES },
  DATES = new Set(['applyStart', 'applyEnd', 'lateEnd', 'checkedOn', 'addedOn']);
const same = (s) =>
  String(s)
    .normalize('NFC')
    .toLowerCase()
    .replace(/\u093c/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

/** What a cell shows: words instead of codes, and dates with the month in Hindi, which Excel leaves alone. */
export function show(k, v) {
  if (MAPS[k]) return MAPS[k][v] ?? v ?? '';
  if (k === 'quals') return (v ?? []).map((q) => QUAL_SHORT[q] ?? q).join(', ');
  if (DATES.has(k)) return isDate(v) ? dateHi(v) : (v ?? '');
  if (k === 'hidden' || k === 'local') return v ? 'हाँ' : '';
  if (k === 'checkedBy') return v === 'owner' ? 'मैंने' : '';
  return v === null || v === undefined ? '' : String(v);
}
// A cell that starts like a formula gets an apostrophe in front, otherwise Excel would run it.
const cell = (s) => {
  const t = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return /[",\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
};
export const toCsv = (rows) =>
  '\ufeff' +
  [COLUMNS.map(([, h]) => h), ...rows.map((r) => COLUMNS.map(([k]) => show(k, r[k])))].map((l) => l.map(cell).join(',')).join('\r\n') +
  '\r\n';

/** Cells of a pasted or saved table. Quoted cells may hold the separator, quotes and line breaks. */
function grid(text) {
  const t = text.replace(/^\ufeff/, ''),
    head = t.slice(0, (t.search(/\r|\n/) + 1 || t.length + 1) - 1),
    sep = head.includes('\t') ? '\t' : (head.match(/;/g)?.length ?? 0) > (head.match(/,/g)?.length ?? 0) ? ';' : ',',
    out = [];
  let line = [],
    c = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) {
      if (x !== '"') c += x;
      else if (t[i + 1] === '"') {
        c += '"';
        i++;
      } else q = false;
    } else if (x === '"' && !c) q = true;
    else if (x === sep) {
      line.push(c);
      c = '';
    } else if (x === '\n' || x === '\r') {
      if (x === '\r' && t[i + 1] === '\n') i++;
      line.push(c);
      out.push(line);
      line = [];
      c = '';
    } else c += x;
  }
  if (c || line.length) {
    line.push(c);
    out.push(line);
  }
  return out;
}
/** @returns {[string, string]} the date as 2027-01-05, and what the owner should look at */
export function readDate(s) {
  let m;
  const iso = (y, mo, d) => `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    ok = (x) => (isDate(x) ? x : '');
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s))) return [ok(iso(m[1], m[2], m[3])), ''];
  if ((m = /^(\d{1,2})\s+(\S+)\s+(\d{4})$/.exec(s))) {
    const n = HI_MONTHS.findIndex((x) => same(x) === same(m[2])) + 1;
    return [n ? ok(iso(m[3], n, m[1])) : '', ''];
  }
  if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s))) {
    const x = ok(iso(m[3], m[2], m[1]));
    return [
      x,
      x && +m[1] <= 12 && m[1] !== m[2] ? `"${s}" को ${dateHi(x)} समझा है। Excel दिन और महीना उलट देता है, इसलिए नोटिस से मिलाएँ` : '',
    ];
  }
  return ['', ''];
}
const find = (map, s) => {
  const w = same(s);
  return Object.keys(map).find((k) => same(k) === w || same(map[k]) === w || same(map[k].split(',')[0]) === w);
};
const QUAL_WORDS = Object.fromEntries(
  Object.keys(QUALS).flatMap((q) => [q, QUALS[q].hi, QUAL_SHORT[q], ...QUALS[q].hi.split('/')].map((w) => [same(w), q])),
);

/** Reads a table with headings. Every row holds only the columns that were there, so that a short table (id and last date) changes nothing else.
 *  @returns {{columns:string[], unknown:string[], rows:{line:number, row:object, errors:string[], warnings:string[]}[]}} */
export function readTable(text) {
  const g = grid(String(text)).map((l) => l.map((c) => c.replace(/\u00a0/g, ' ').trim())),
    top = g.findIndex((l) => l.some(Boolean));
  if (top < 0) throw new Error('तालिका खाली है');
  if (/\ufffd|\?{4,}/.test(text))
    throw new Error(
      'हिंदी की जगह ???? आ रहा है। Excel में "Save As" करके प्रकार "CSV UTF-8 (Comma delimited)" चुनें, या Excel से कॉपी करके यहाँ चिपकाएँ',
    );
  const by = new Map(
      COLUMNS.flatMap(([k, h]) => [
        [same(k), k],
        [same(h), k],
      ]),
    ),
    heads = g[top].map((h) => by.get(same(h)) ?? null),
    columns = heads.filter(Boolean),
    unknown = g[top].filter((h, i) => h && !heads[i]);
  if (!columns.length) throw new Error('पहली लाइन में खानों के नाम नहीं मिले। पहले "Excel के लिए निकालें" से फाइल लें और उसी में भरें');
  const twice = columns.find((k, i) => columns.indexOf(k) !== i);
  if (twice) throw new Error(`"${LABEL[twice]}" वाला खाना दो बार है`);
  const rows = [];
  for (let i = top + 1; i < g.length; i++) {
    if (!g[i].some(Boolean)) continue;
    const row = {},
      errors = [],
      warnings = [];
    heads.forEach((k, n) => {
      if (!k) return;
      const s = (g[i][n] ?? '').replace(/^'(?=[=+\-@])/, '');
      if (MAPS[k]) {
        row[k] = s ? (find(MAPS[k], s) ?? '') : '';
        if (s && !row[k]) errors.push(`${LABEL[k]}: "${s.slice(0, 40)}" समझ नहीं आया`);
      } else if (k === 'quals') {
        const w = s
          .split(/[,;\n]/)
          .map((x) => x.trim())
          .filter(Boolean);
        row.quals = [...new Set(w.map((x) => QUAL_WORDS[same(x)]).filter(Boolean))];
        for (const x of w) if (!QUAL_WORDS[same(x)]) errors.push(`योग्यता: "${x.slice(0, 40)}" समझ नहीं आई`);
      } else if (DATES.has(k)) {
        const [d, look] = s ? readDate(s) : ['', ''];
        row[k] = d;
        if (s && !d) errors.push(`${LABEL[k]}: "${s.slice(0, 40)}" तारीख नहीं है। ऐसे लिखें: 5 जनवरी 2027`);
        if (look) warnings.push(`${LABEL[k]}: ${look}`);
      } else if (k === 'hidden' || k === 'local') row[k] = /^(हाँ|हां|ha|haan|yes|true|1)$/i.test(s.normalize('NFC'));
      else if (k === 'checkedBy') row.checkedBy = ['मैंने', 'owner', 'maine'].some((x) => same(x) === same(s)) ? 'owner' : '';
      else if (k === 'posts') row.posts = s.replace(/,/g, '');
      else row[k] = s;
    });
    rows.push({ line: i + 1, row, errors, warnings });
  }
  return { columns, unknown, rows };
}
