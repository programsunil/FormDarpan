// Leads for the daily round: reads the long lists of a job news site, compares them with our own rows and prints what we do not have yet.
//   node surag.mjs            only what was not printed on an earlier day, biggest first
//   node surag.mjs --sab      everything that is missing
//   node surag.mjs --dekho    does not remember what it printed
// A lead is never a fact: each one is opened on the official site and read there before it becomes a row. Nothing of the lists is stored or published.
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile), HERE = dirname(fileURLToPath(import.meta.url)), WEB = join(HERE, '../02-Website');
const LISTS = ['https://www.freejobalert.com/latest-notifications/', 'https://www.freejobalert.com/state-government-jobs/'];
const PLAIN = new Set('district court college university state board department india national institute the and of'.split(' '));
const iso = (s) => { const m = /(\d\d)[-/](\d\d)[-/](20\d\d)/.exec(s || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const bare = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// "08/2026" alone is used by many offices, a number with letters by one
const own = (s) => { const b = bare(s); return b.length > 6 && /[a-z]/.test(b) ? b : ''; };

/** Lines of a list: date, office, post and number, qualification, notice number, last date. */
export const leads = (text) => text.split(/\r?\n/).map((l) => l.split('\t')).filter((p) => p.length > 5 && iso(p[0]))
  .map(([on, org, post, , advt, end]) => ({ on: iso(on), org: org.trim(), post: post.trim(), posts: Number(/(\d+) Posts?\b/.exec(post)?.[1]) || null, advt: advt.trim(), end: iso(end) }));

/** What of it is not among our rows. It rather shows one too many: a row counts as ours only by its notice number, or by office together with last date or number of posts. */
export function missing(list, rows, { today, days = 12 } = {}) {
  const from = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10), known = new Set(rows.map((r) => own(r.advt)).filter(Boolean)), seen = new Set();
  return list.filter((l) => {
    const key = l.org + '|' + l.post; if (l.on < from || (l.end && l.end < today) || seen.has(key)) return false; seen.add(key);
    if (known.has(own(l.advt))) return false;
    const words = (l.org.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !PLAIN.has(w));
    return !rows.some((r) => ((l.end && r.applyEnd === l.end) || (l.posts > 1 && r.posts === l.posts)) && words.some((w) => (r.id + ' ' + r.org).toLowerCase().includes(w)));
  }).sort((a, b) => (b.posts || 0) - (a.posts || 0));
}

/** Our rows whose notice number stands in the list with a later last date: perhaps extended, or a second call under the same number. */
export function later(list, rows, { today, days = 5 } = {}) {
  const from = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10), out = new Map();
  for (const r of rows) { if (!own(r.advt) || r.hidden || !r.applyEnd || r.applyEnd < from) continue;
    // "12 of 2026" is the number of many offices: a word of the office has to fit as well
    for (const l of list) if (own(l.advt) === own(r.advt) && l.end > r.applyEnd && l.end >= today && (l.org.toLowerCase().match(/[a-z]{3,}/g) ?? []).some((w) => !PLAIN.has(w) && (r.id + ' ' + r.org).toLowerCase().includes(w))) out.set(r.id + '|' + l.end, { id: r.id, was: r.applyEnd, end: l.end, advt: l.advt });
  }
  return [...out.values()];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const today = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), dir = mkdtempSync(join(tmpdir(), 'surag-')), all = []; let failed = 0;
  await Promise.all(LISTS.map(async (u, i) => { const f = join(dir, i + '.txt'); try { await run(process.execPath, [join(HERE, 'render.mjs'), u, f], { timeout: 120e3 }); all.push(...leads(readFileSync(f, 'utf8'))); } catch (e) { failed++; console.log(`Could not read: ${u} ${String(e.stdout || e.message).trim().slice(0, 150)}`); } }));
  rmSync(dir, { recursive: true, force: true });
  const data = join(WEB, 'data'), mem = join(data, 'surag.json'); let before = {}; try { before = JSON.parse(readFileSync(mem, 'utf8')); } catch { /* first time */ }
  const ours = JSON.parse(readFileSync(join(WEB, 'content/vacancies.json'), 'utf8')).items, miss = missing(all, ours, { today }), name = (l) => l.org + '|' + l.post, show = process.argv.includes('--sab') ? miss : miss.filter((l) => !before[name(l)] || before[name(l)] === today);
  for (const l of show) console.log([l.end || 'no date', l.org, l.post, l.advt].join(' | '));
  console.log(`${all.length} lines read, ${miss.length} not seen in our list, ${show.length} new. Add each one only after reading it on the official site.`);
  if (!process.argv.includes('--dekho')) { const keep = Object.fromEntries(Object.entries(before).filter(([, d]) => Date.parse(today) - Date.parse(d) < 40 * 864e5)); for (const l of miss) keep[name(l)] ??= today; mkdirSync(data, { recursive: true }); writeFileSync(mem, JSON.stringify(keep)); }
  for (const l of later(all, ours, { today })) console.log(`Date may have been extended: ${l.id} | ${l.was} -> ${l.end} | ${l.advt}`);
  // A list whose form has changed gives no lines at all: that is a fault and not a quiet day.
  process.exitCode = failed || !all.length ? 1 : 0;
}
