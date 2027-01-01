import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from './helpers.mjs';

const CODE = readFileSync(join(ROOT, 'src/assets/app.js'), 'utf8');
/** Runs the real app.js on a page with one post, touches "remind me" and gives back the calendar file. */
async function calendar(title = 'Test Recruitment', day = '2027-01-20') {
  const made = [], clicks = [], node = (o = {}) => ({ dataset: {}, append() {}, click() {}, addEventListener(n, f) { if (n === 'click') clicks.push(f); }, ...o });
  const post = node({ dataset: { slug: 'test-board-clerk', title } }), button = node({ hidden: true, textContent: 'Remind me', dataset: { ics: day } }), link = node();
  const box = { console, Blob, Date, setTimeout: () => 0, addEventListener() {}, navigator: {}, localStorage: { getItem: () => null }, location: { hostname: 'test-portal.in', origin: 'https://test-portal.in', pathname: '/test-board-clerk/', protocol: 'https:' }, URL: { createObjectURL: (b) => { made.push(b); return 'blob:x'; }, revokeObjectURL() {} },
    document: { addEventListener() {}, querySelectorAll: () => [], getElementById: () => null, createElement: () => link, querySelector: (q) => ({ '.post[data-slug]': post, '[data-ics]': button })[q] ?? null } };
  box.window = box; vm.runInNewContext(CODE, box); assert.equal(button.hidden, false); assert.equal(clicks.length, 1); clicks[0]();
  assert.equal(made.length, 1); assert.equal(made[0].type, 'text/calendar'); assert.equal(link.download, 'test-board-clerk.ics'); return Buffer.from(await made[0].arrayBuffer());
}
/** The lines as a calendar program reads them: folded ones joined again. */
const lines = (b) => b.toString().replace(/\r\n[ \t]/g, '').split('\r\n').filter(Boolean);
const value = (l, name) => { const x = l.filter((s) => s.startsWith(name + ':')); assert.equal(x.length, 1, name); return x[0].slice(name.length + 1); };
const plain = (s) => s.replace(/\\([\\;,nN])/g, (_, c) => (/n/i.test(c) ? '\n' : c));

test('calendar: the last date is an all-day entry on that very day, in every time zone; UID and DTSTAMP are there', async (t) => {
  const was = process.env.TZ; t.after(() => { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; });
  for (const tz of ['Asia/Kolkata', 'America/Los_Angeles', 'Pacific/Auckland']) for (const day of ['2027-01-20', '2028-02-29', '2027-12-31']) {
    process.env.TZ = tz; const l = lines(await calendar('Test', day)); assert.equal(value(l, 'DTSTART;VALUE=DATE'), day.replaceAll('-', ''));
    const end = l.find((s) => s.startsWith('DTEND')); if (end) assert.equal(end, 'DTEND;VALUE=DATE:' + new Date(Date.parse(day) + 864e5).toISOString().slice(0, 10).replaceAll('-', '')); // the end is the first day after it
    assert.equal(value(l, 'UID'), 'test-board-clerk@test-portal.in'); const s = value(l, 'DTSTAMP'); assert.match(s, /^\d{8}T\d{6}Z$/);
    assert.ok(Math.abs(Date.parse(s.replace(/(....)(..)(..)T(..)(..)(..)Z/, '$1-$2-$3T$4:$5:$6Z')) - Date.now()) < 60e3, s);
  }
});
test('calendar: every block is closed, every line has a name and a value', async () => {
  const l = lines(await calendar()), open = []; assert.deepEqual(l.slice(0, 2), ['BEGIN:VCALENDAR', 'VERSION:2.0']); assert.equal(l.at(-1), 'END:VCALENDAR'); value(l, 'PRODID'); value(l, 'TRIGGER'); assert.equal(value(l, 'URL'), 'https://test-portal.in/test-board-clerk/');
  for (const s of l) { assert.match(s, /^[A-Z-]+(;[A-Z]+=[A-Z]+)*:./); if (s.startsWith('BEGIN:')) open.push(s.slice(6)); if (s.startsWith('END:')) assert.equal(open.pop(), s.slice(4)); } assert.deepEqual(open, []);
});
test('calendar: lines end with CR LF and never with one of them alone', async () => {
  assert.doesNotMatch((await calendar()).toString().replaceAll('\r\n', ''), /[\r\n]/);
});
test('calendar: comma, semicolon and backslash in a title come back as they were', async () => {
  const title = 'Clerk, Constable; Post\\Grade \\n New, Recruitment'; const l = lines(await calendar(title));
  for (const k of ['SUMMARY', 'DESCRIPTION']) { const v = value(l, k); assert.doesNotMatch(v.replace(/\\[\\;,nN]/g, ''), /[\\;,]/, v); assert.equal(plain(v), 'Last Date: ' + title); }
});
test('calendar: a line break in a title does not start a line of its own', async () => {
  for (const br of ['\n', '\r\n']) { const l = lines(await calendar(`First${br}ATTACH:Second`)); assert.equal(l.some((s) => /^\n?ATTACH/.test(s)), false); for (const k of ['SUMMARY', 'DESCRIPTION']) assert.match(plain(value(l, k)), /^Last Date: First[\n ]ATTACH:Second$/); }
});
test('calendar: no line is longer than 75 bytes, and folding cuts no letter in two', async () => {
  const title = 'Second Inter Level Combined Exam, caf\u00e9, fee \u20b9540 \u2013 \u20b9750\u2026 \u20b9\u20b9\u20b9\u20b9 \u{1f600} '.repeat(4).trim(), b = await calendar(title);
  for (let at = 0, end; at < b.length; at = end + 2) { end = b.indexOf('\r\n', at); if (end < 0) end = b.length; const one = b.subarray(at, end); assert.ok(one.length <= 75, `${one.length} bytes: ${one.toString().slice(0, 40)}`); assert.doesNotThrow(() => new TextDecoder('utf-8', { fatal: true }).decode(one), 'a letter was cut in two'); }
  assert.equal(plain(value(lines(b), 'SUMMARY')), 'Last Date: ' + title);
});
