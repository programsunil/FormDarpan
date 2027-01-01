// The exam calendar: content/exams.json from the file to the finished page.
import test from 'node:test';
import { restore } from '../tools/restore.mjs';
import { checkLinks } from '../tools/check-links.mjs';
import { identity } from '../tools/publish.mjs';
import { createStore } from '../admin/store.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { cleanExam, checkExam, loadExams, openExams, MAX_EXAMS, LIM } from '../src/lib/exams.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { NO_AD_PATHS } from '../src/lib/headers.mjs';
import { sandbox, post, ROOT, TODAY } from './helpers.mjs';

const row = (o = {}) => ({ id: 'ssc-cgl-tier-2', exam: 'SSC CGL Tier 2', org: 'Staff Selection Commission (SSC)', state: 'all-india', from: '2027-02-10', to: '', tentative: false, notice: 'https://ssc.gov.in/n.pdf', noticeDate: '2026-12-20', checkedOn: '2027-01-02', post: '', note: '', ...o });
const exam = (slug, examDate, o = {}) => post({ slug, title: `Board ${slug} Exam`, dates: { applyStart: '', applyEnd: '', examDate }, exam: slug, ...o });
/** Builds a throwaway site. `items` go through the real file. */
function make(t, items, { posts = [], today = TODAY, production = true, config = {}, ask = null } = {}) {
  const root = sandbox(t, { posts, config }); if (items) writeFileSync(join(root, 'content/exams.json'), JSON.stringify({ v: 1, items })); if (ask) writeFileSync(join(root, 'ask-first.json'), JSON.stringify({ hosts: ask }));
  const { files, warnings } = build({ root, write: false, production, today }), s = files.get('exam-calendar/index.html').toString(), main = s.slice(s.indexOf('<main'), s.indexOf('</main>')), said = warnings.filter((w) => /Exam Calendar/.test(w));
  const lines = [...main.matchAll(/<li id="v-([a-z0-9-]+)"><b>([^<]*)<\/b>([\s\S]*?)<\/li>/g)].map(([, id, when, rest]) => ({ id, when, rest }));
  return { files, s, main, said, lines, ids: lines.map((l) => l.id), when: Object.fromEntries(lines.map((l) => [l.id, l.when])), heads: [...main.matchAll(/<h2><b>([^<]*)<\/b><\/h2>/g)].map((m) => m[1]), root };
}

test('exams.json: no file is an empty list, a damaged one is named, unknown fields go', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'exam-')), f = join(d, 'exams.json'), load = (x) => { writeFileSync(f, typeof x === 'string' ? x : JSON.stringify(x)); return loadExams(f); }; t.after(() => rmSync(d, { recursive: true, force: true }));
  assert.deepEqual(loadExams(f), []); assert.deepEqual(load({ v: 1, items: [] }), []); assert.equal(load({ items: [row()] }).length, 1, 'a file without a number counts as 1');
  assert.throws(() => load('{"items":['), /^Error: exams\.json: the file could not be read/); assert.throws(() => load({ v: 1 }), /exams\.json: the list \(items\) was not found/); assert.throws(() => load([]), /exams\.json: the list \(items\) was not found/); assert.throws(() => load({ v: 2, items: [] }), /exams\.json: this program does not know form 2/);
  assert.throws(() => load({ v: 1, items: Array(MAX_EXAMS + 1).fill(row()) }), /exams\.json: 501/);
  const [e] = load({ v: 1, items: [row({ secret: 'x', proof: 'y', exam: '  SSC\u202e CGL\n Tier  2 ' })] }); assert.deepEqual(Object.keys(e), Object.keys(row())); assert.equal(e.exam, 'SSC CGL Tier 2');
  assert.deepEqual(load({ v: 1, items: [null, 5] }).map((x) => x.id), ['', '']);
});
test('the exams.json of the project can be read and holds no wrong row', () => {
  const listed = JSON.parse(readFileSync(join(ROOT, 'official-domains.json'), 'utf8')).domains.map((d) => d.domain), all = loadExams(join(ROOT, 'content/exams.json'));
  assert.ok(Array.isArray(openExams(all, { today: new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), listed })));
});
test('every mistake stops the build, says what is wrong and names the row', (t) => {
  const opt = { today: TODAY, listed: ['ibps.in'] }, wrong = [
    [{ id: 'SSC CGL' }, /The ID \(id\)/], [{ id: '' }, /The ID \(id\)/], [{ exam: '' }, /Write: Name of the exam \(exam\)/], [{ exam: 'SSC \u092a\u0926' }, /Write in English letters: Name of the exam/], [{ exam: 'x'.repeat(LIM.exam + 1) }, /longer than 90 letters/], [{ org: '' }, /Write: Organisation \(org\)/], [{ org: '\u092a\u0926 (SSC)' }, /Write in English letters: Organisation/], [{ note: 'New \u092a\u0926.' }, /Write in English letters: note/], [{ note: 'x'.repeat(LIM.note + 1) }, /note is longer than 160 letters/], [{ note: '<b>new</b>' }, /</], [{ note: 'casino' }, /casino/],
    [{ state: 'mars' }, /state \(state\).*mars/], [{ state: '' }, /state \(state\)/], [{ tentative: 'false' }, /true or false in tentative/], [{ tentative: undefined }, /tentative/], [{ post: '/x/' }, /address of the full post/],
    [{ from: '' }, /first day \(from\)/], [{ from: '2027-02-30' }, /first day \(from\).*2027-02-30/], [{ from: '2027-13' }, /first day \(from\)/], [{ from: '10-02-2027' }, /first day \(from\)/], [{ from: 20270210 }, /first day \(from\)/], [{ to: '2027-01' }, /before the first day/], [{ to: '2027-13' }, /last day \(to\).*2027-13/], [{ from: '2027-02', to: '2027-02-12' }, /write only a month in the last \(to\)/], [{ to: 'baad me' }, /Write the last day \(to\)/], [{ to: '2027-02-09' }, /before the first day/], [{ from: '2027-05', to: '2027-04' }, /before the first day/], [{ to: '2028-02-12' }, /longer than 200 days/], [{ from: '2030-02-10' }, /more than two years away \(10 February 2030\)/], [{ from: '2026-02-10' }, /was over \(10 February 2026\)/],
    [{ checkedOn: '' }, /day of checking/], [{ checkedOn: 'kal' }, /day of checking.*kal/], [{ checkedOn: '2027-01-06' }, /cannot be in the future/], [{ noticeDate: '2026-02-31' }, /date of the notice/], [{ noticeDate: '1999-01-01' }, /date of the notice/], [{ noticeDate: '2027-01-06' }, /date of the notice/],
    [{ notice: '' }, /address of the official notice \(notice\)/], [{ notice: 'http://ssc.gov.in/n.pdf' }, /https:\/\//], [{ notice: 'javascript:alert(1)' }, /https:\/\//], [{ notice: 'https://user@ssc.gov.in/' }, /https:\/\//], [{ notice: 'https://bit.ly/x' }, /shortened link/], [{ notice: 'https://ssc.gov.in.evil.example/n.pdf' }, /evil\.example is not a government address/], [{ notice: 'https://notibps.in/n.pdf' }, /notibps\.in/], [{ notice: 'https://mspcl.in/n.pdf' }, /virus/], [{ notice: 'https://rrcer.com/n.pdf' }, /does not belong to the government office/], [{ notice: 'https://ssc.nic.in/n.pdf' }, /the new one is ssc\.gov\.in/],
  ];
  assert.deepEqual(checkExam(cleanExam(row()), opt), { errors: [], warnings: [] });
  for (const [o, want] of wrong) { const e = cleanExam(row(o)); assert.match(checkExam(e, opt).errors.join('; '), want, JSON.stringify(o)); assert.throws(() => openExams([e], opt), (x) => x.message.startsWith('Wrong lines in exams.json (1), so the site was not built:\n' + (e.id || e.exam)), JSON.stringify(o)); }
  assert.throws(() => openExams([row(), row()].map(cleanExam), opt), /ssc-cgl-tier-2: This ID \(id\) is there twice/);
  assert.throws(() => make(t, [row(), row({ id: 'do', state: '' }), row({ id: 'teen', notice: 'https://evil.example/' })]), (x) => /Wrong lines in exams\.json \(2\)/.test(x.message) && /^do: /m.test(x.message) && /^teen: /m.test(x.message), 'all of them at once');
  for (const o of [{ notice: 'https://www.ibps.in/n.pdf' }, { from: '2027-05' }, { from: '2027-05', to: '2027-06', tentative: true }, { noticeDate: '' }, { to: '2027-02-10' }, { to: '2027-02' }, { to: '2027-04' }]) assert.deepEqual(checkExam(cleanExam(row(o)), opt).errors, [], JSON.stringify(o));
  assert.match(checkExam(cleanExam(row({ notice: 'https://nta.ac.in/n.pdf' })), { ...opt, listed: ['nta.ac.in'] }).warnings.join(), /the new one is nta\.gov\.in/); assert.match(checkExam(cleanExam(row({ noticeDate: '2027-01-04' })), opt).warnings.join(), /after the day of checking/);
});
test('months in order; inside a month the days first, then the exams with only a month', (t) => {
  const r = make(t, [row({ id: 'may', from: '2027-05', to: '2027-06', tentative: true }), row({ id: 'feb-month', from: '2027-02' }), row({ id: 'feb-20', from: '2027-02-20' }), row(), row({ id: 'next-year', from: '2028-01-09' }), row({ id: 'jan', from: '2027-01-09' })]);
  assert.deepEqual(r.ids, ['jan', 'ssc-cgl-tier-2', 'feb-20', 'feb-month', 'may', 'next-year']); assert.deepEqual(r.heads, ['January 2027', 'February 2027', 'May 2027', 'January 2028']);
  assert.equal(r.when['feb-month'], 'month fixed, day not yet'); assert.equal(r.when.may, 'May to June, month expected, day not yet'); assert.equal(r.when['ssc-cgl-tier-2'], '10 February, Wed'); assert.equal(r.when['next-year'], '9 January, Sun');
  assert.match(r.s, /<h1><b>Exam Calendar 2027<\/b> <small>dates of coming exams<\/small><\/h1>/); assert.match(r.main, /<h3>SSC CGL Tier 2<\/h3><p>Staff Selection Commission \(SSC\)<\/p>/); assert.match(r.main, /See your own day, time and exam centre on your admit card/);
});
test('several days: one month, two months, two years, weeks; tentative is said', (t) => {
  const r = make(t, [row({ id: 'a', from: '2027-02-02', to: '2027-02-06' }), row({ id: 'b', from: '2027-02-27', to: '2027-03-02', tentative: true }), row({ id: 'c', from: '2027-02-02', to: '2027-02-27' }), row({ id: 'd', from: '2027-12-30', to: '2028-01-02' }), row({ id: 'e', from: '2027-02-03', to: '2027-02-03' }), row({ id: 'f', from: '2027-11', to: '2028-01' })]);
  assert.deepEqual(r.when, { a: '2 to 6 February, Tue to Sat', b: '27 February to 2 March, Sat to Tue (expected)', c: '2 to 27 February', d: '30 December to 2 January 2028, Thu to Sun', e: '3 February, Wed', f: 'November to January 2028, month fixed, day not yet' });
});
test('an exam goes when its last day is over; one that is running stays, under the present month', (t) => {
  const items = [row({ id: 'one-day', from: '2027-01-20', checkedOn: '2027-01-01' }), row({ id: 'long', from: '2027-01-20', to: '2027-02-05', checkedOn: '2027-01-01' }), row({ id: 'month', from: '2027-01', checkedOn: '2027-01-01' }), row({ id: 'months', from: '2027-01', to: '2027-02', checkedOn: '2027-01-01' }), row({ id: 'later', from: '2027-02-03' })], at = (today) => make(t, items, { today });
  assert.deepEqual(at('2027-01-20').ids, ['one-day', 'long', 'month', 'months', 'later']); assert.deepEqual(at('2027-01-21').ids, ['long', 'month', 'months', 'later']); assert.deepEqual(at('2027-01-31').ids, ['long', 'month', 'months', 'later']);
  const feb = at('2027-02-01'); assert.deepEqual(feb.ids, ['long', 'later', 'months']); assert.deepEqual(feb.heads, ['February 2027']); assert.equal(feb.when.long, '20 January to 5 February'); assert.equal(feb.when.months, 'January to February, month fixed, day not yet');
  assert.deepEqual(at('2027-02-05').ids, ['long', 'months']); assert.deepEqual(at('2027-02-06').ids, ['months']); assert.deepEqual(at('2027-03-01').ids, []);
  assert.deepEqual(openExams([row({ notice: 'https://mspcl.in/n.pdf', from: '2027-01-04' })].map(cleanExam), { today: TODAY }), [], 'a site lost after the exam stops nothing'); assert.throws(() => openExams([row({ from: '2026-01-10' })].map(cleanExam), { today: TODAY }), /check the year/, 'a wrong year does not make a row vanish in silence');
});
test('an exam whose last day is not known stays until its month is over and says when it begins; the month is never shown as an end', (t) => {
  const items = [row({ id: 'pg', from: '2027-02-10', to: '2027-02', tentative: true }), row({ id: 'two', state: 'bihar', from: '2027-02-20', to: '2027-03' })], at = (today) => make(t, items, { today });
  const before = at('2027-02-01'); assert.deepEqual(before.when, { pg: 'from 10 February, Wed (expected)', two: 'from 20 February, Sat' }); assert.match(before.main, /"from" means/);
  const running = at('2027-02-25'); assert.deepEqual(running.ids, ['pg', 'two']); assert.match(running.main, /<b>from 10 Feb \(expected\)<\/b>/, 'the short list by state says since when, and that it is not certain');
  assert.deepEqual(at('2027-03-01').ids, ['two']); assert.deepEqual(at('2027-04-01').ids, []);
});
test('a row of months whose post knows the day shows that day and goes after it; the owner is told, for two months beforehand', (t) => {
  // Two months are "some time in these" as often as "for so long" (OPSC mains: "January or February"): nobody may read weeks of an exam into one day.
  const posts = [exam('gd', '2027-02-10')], at = (today, o) => make(t, [row({ post: 'gd', from: '2027-01', to: '2027-03', ...o })], { posts, today });
  for (const day of ['2027-02-09', '2027-02-10']) { const r = at(day); assert.deepEqual(r.when, { 'ssc-cgl-tier-2': '10 February, Wed' }, day); assert.equal(r.said.length, 1); assert.match(r.said[0], /10 February 2027\. After that day the line goes away.*first day in from and the last day or month in to/); }
  const over = at('2027-02-11'); assert.deepEqual(over.ids, []); assert.match(over.said.join(), /It is over, so the line is not shown/); const one = at('2027-02-11', { from: '2027-02', to: '' }); assert.deepEqual(one.ids, []); assert.match(one.said.join(), /It is over/);
  assert.deepEqual(at('2027-02-20', { from: '2027-02-10', to: '2027-03' }).when, { 'ssc-cgl-tier-2': 'from 10 February, Wed' }, 'said by the owner: it goes on');
});
test('a remark that is no sentence, a leftover of the collecting work, is not shown and named; it does not stop the site, for older backups hold such rows', (t) => {
  const r = make(t, [row({ note: 'hpbose.org' })]); assert.deepEqual(r.ids, ['ssc-cgl-tier-2']); assert.ok(!r.main.includes('hpbose.org')); assert.match(r.said.join(), /note will not be shown.*hpbose\.org/);
});
test('the calendar says the oldest day of comparing, not the day it was built; a state that stands in the name of the office is not named twice', (t) => {
  const r = make(t, [row({ checkedOn: '2027-01-02' }), row({ id: 'mz', state: 'mizoram', org: 'Mizoram Public Service Commission (MPSC)', checkedOn: '2026-12-27' })], { today: '2027-02-01' });
  assert.match(r.main, /the oldest check is of 27 December 2026/); assert.doesNotMatch(r.main, /was made on/); assert.match(r.lines.find((l) => l.id === 'mz').rest, /<p>Mizoram Public Service Commission \(MPSC\)<\/p>/);
  assert.match(make(t, [row({ post: 'purani', checkedOn: '2027-01-02' })], { posts: [exam('purani', '2027-02-10', { checkedOn: '2026-12-20', createdOn: '2026-12-20', updatedOn: '2027-01-03' })] }).main, /the oldest check is of 20 December 2026/, 'a post counts with the day it was compared, not the day it was edited');
});
test('an exam in a post and in the file is one line: the link leads to the post, the days come from the file', (t) => {
  const posts = [exam('soon', '2027-02-10', { shortTitle: 'Soon Date', updatedOn: '2027-01-03' }), exam('soon-card', '2027-02-10', { exam: 'soon', createdOn: '2027-01-01', updatedOn: '2027-01-01' }), exam('alone', '2027-03-01')], link = (l) => /<a href="([^"]+)"/.exec(l.rest)[1];
  for (const [o, why] of [[{ post: 'soon' }, 'by slug'], [{ post: 'soon-card' }, 'by an older post about the same exam'], [{ id: 'soon' }, 'by the exam of the post']]) {
    const r = make(t, [row({ to: '2027-02-12', ...o })], { posts }); assert.deepEqual(r.ids, [o.id ?? 'ssc-cgl-tier-2', 'alone'], why); assert.equal(link(r.lines[0]), '/soon/', why); assert.equal(r.lines[0].when, '10 to 12 February, Wed to Fri'); assert.match(r.lines[0].rest, /SSC CGL Tier 2/); assert.doesNotMatch(r.main, /Official notice<|Soon Date/); assert.deepEqual(r.said, [], why);
  }
  const month = make(t, [row({ post: 'soon', from: '2027-02' })], { posts }); assert.equal(month.when['ssc-cgl-tier-2'], '10 February, Wed'); assert.deepEqual(month.said, [], 'the post knows the day, the file only its month');
});
test('different days in a post and in the file: one line with the day of the post, and the build says so', (t) => {
  const posts = [exam('soon', '2027-02-10')], r = make(t, [row({ post: 'soon', from: '2027-02-17', to: '2027-02-19', tentative: true })], { posts });
  assert.deepEqual(r.when, { 'ssc-cgl-tier-2': '10 February, Wed' }); assert.equal(r.said.length, 1); assert.match(r.said[0], /ssc-cgl-tier-2.*17 February 2027.*"soon".*10 February 2027/);
  assert.match(make(t, [row({ post: 'soon', from: '2027-04' })], { posts }).said.join(), /April 2027/); const sure = make(t, [row({ post: 'soon', tentative: true })], { posts }); assert.match(sure.when['ssc-cgl-tier-2'], /\(expected\)$/); assert.match(sure.said.join(), /fixed in the other/);
  const two = make(t, [row({ id: 'tier-2', post: 'soon', from: '2027-04-17' }), row({ id: 'tier-1', post: 'soon' })], { posts }); assert.deepEqual(two.when, { 'tier-1': '10 February, Wed', 'tier-2': '17 April, Sat' }, 'one post may stand for two stages'); assert.deepEqual(two.said, []); assert.equal(two.main.match(/<h3[^>]*><a href="\/soon\/">/g).length, 2);
});
test('a post and a row that disagree never bring back a day that is over, and a later stage never takes the day of an earlier one', (t) => {
  const pt = exam('bpsc-72-pt', '2027-01-17', { exam: 'bpsc-72' }), late = row({ id: 'pt', exam: 'BPSC 72 PT', post: 'bpsc-72-pt', from: '2027-01-24' });
  for (const [today, when, word] of [['2027-01-17', { pt: '17 January, Sun' }, /took the date of the post/], ['2027-01-18', {}, /this exam is over, so the line is not shown/], ['2027-01-24', {}, /this exam is over/]]) { const r = make(t, [late], { posts: [pt], today }); assert.deepEqual(r.when, when, today); assert.equal(r.said.length, 1, today); assert.match(r.said[0], word); }
  const mains = row({ id: 'mains', exam: 'BPSC 72 Mains', post: 'bpsc-72-pt', from: '2027-04', tentative: true }), alone = make(t, [mains], { posts: [pt] });
  assert.deepEqual(alone.when, { 'bpsc-72-pt': '17 January, Sun', mains: 'month expected, day not yet' }); assert.match(alone.lines[1].rest, /href="\/bpsc-72-pt\/"/); assert.match(alone.said.join(), /taken as two exams/);
  for (const items of [[mains, late], [late, mains]]) { const r = make(t, items, { posts: [pt] }); assert.deepEqual(r.when, { pt: '17 January, Sun', mains: 'month expected, day not yet' }, 'the nearest row takes the day, whatever the order of the file'); assert.equal(r.said.length, 1); }
  // An answer key of Tier 1 with its day in the past, and the row of Tier 2: the row stays as it is.
  const two = make(t, [row({ post: 'cgl-key' })], { posts: [exam('cgl-key', '2026-09-30')] }); assert.deepEqual(two.when, { 'ssc-cgl-tier-2': '10 February, Wed' }); assert.deepEqual(two.said, []);
});
test('a day that comes from the post takes no old remark along; a newer post about the same exam is no second line; "tentative" is kept from both sides', (t) => {
  const steno = row({ id: 'steno', post: 'steno-result', from: '2027-01', tentative: true, note: 'The exact day is not out yet.' }), result = exam('steno-result', '', { exam: 'steno-2026' }), skill = exam('steno-skill', '2027-01-27', { exam: 'steno-2026' });
  assert.match(make(t, [steno], { posts: [result] }).main, /The exact day is not out yet/); const r = make(t, [steno], { posts: [skill, result] }); assert.deepEqual(r.when, { steno: '27 January, Wed' }); assert.doesNotMatch(r.main, /The exact day is not out yet/); assert.match(r.said.join(), /note/); assert.match(r.lines[0].rest, /href="\/steno-skill\/"/);
  const guess = { tentative: ['examDate'] }; for (const [from, day] of [['2027-02-10', '10 February, Wed (expected)'], ['2027-02-12', '10 February, Wed (expected)'], ['2027-02', '10 February, Wed (expected)']]) assert.equal(make(t, [row({ post: 'soon', from })], { posts: [exam('soon', '2027-02-10', guess)] }).when['ssc-cgl-tier-2'], day, from);
});
test('an exam that was cancelled and is held again: the row that names the new post stays, one that names the cancelled post goes', (t) => {
  const posts = [exam('radd', '2027-01-20', { exam: 'bpsc-72', cancelled: true }), exam('phir', '2027-03-07', { exam: 'bpsc-72' })];
  assert.deepEqual(make(t, [row({ id: 'bpsc-72', post: 'phir', from: '2027-03-07' })], { posts }).ids, ['bpsc-72']); assert.deepEqual(make(t, [row({ id: 'x', post: 'radd', from: '2027-01-20' })], { posts }).ids, ['phir']); assert.deepEqual(make(t, [row({ id: 'bpsc-72', from: '2027-01-20' })], { posts }).ids, ['phir']);
});
test('a post without a coming day still gets the link; a missing post is named; a cancelled exam is not shown', (t) => {
  const posts = [exam('old', '2027-01-04'), exam('gone', '2027-03-01', { cancelled: true })], r = make(t, [row({ post: 'old' }), row({ id: 'no-post', post: 'nahi-hai' }), row({ id: 'off', post: 'gone' }), row({ id: 'gone' })], { posts });
  assert.deepEqual(r.ids, ['ssc-cgl-tier-2', 'no-post'], 'on the same day the order of the file'); assert.match(r.lines.find((l) => l.id === 'ssc-cgl-tier-2').rest, /<a href="\/old\/">/); assert.match(r.lines.find((l) => l.id === 'no-post').rest, /<a href="https:\/\/ssc\.gov\.in\/n\.pdf" rel="noopener" target="_blank">Official notice/);
  assert.equal(r.said.length, 3); assert.match(r.said.join('\n'), /no-post: the post "nahi-hai" is not published/); assert.match(r.said.join('\n'), /off: in the post "gone" this recruitment is cancelled/);
});
test('rows of sites that want to be asked first stay off the live site until the permission is there', (t) => {
  const items = [row(), row({ id: 'poochho', notice: 'https://www.esic.gov.in/n.pdf' })], ask = [{ host: 'esic.gov.in', kind: 'ask', allowedOn: '' }], live = make(t, items, { ask });
  assert.deepEqual(live.ids, ['ssc-cgl-tier-2']); assert.ok(![...live.files.values()].some((b) => b.includes('esic.gov.in'))); assert.match(live.said.join(), /1 lines.*poochho.*do not go on the live site/);
  assert.equal(make(t, items, { ask, production: false }).ids.length, 2, 'on this computer they are seen'); assert.equal(make(t, items, { ask, config: { askFirst: 'show' } }).ids.length, 2); assert.equal(make(t, items, { ask: [{ ...ask[0], allowedOn: '2027-01-01' }] }).ids.length, 2);
});
test('an empty calendar shows a way on and stands in no menu; rows bring the menu entry, three of them the search engines', (t) => {
  const none = make(t, null, { posts: [post({ dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' } })] }), home = (r) => r.files.get('index.html').toString().includes('/exam-calendar/'), map = (r) => /exam-calendar\/<\/loc>(?:<lastmod>([^<]*))?/.exec(r.files.get('sitemap.xml').toString());
  assert.match(none.main, /class="empty".*href="\/sabhi-bharti\/"/); assert.ok(!none.main.includes('<details>')); assert.equal(home(none), false); assert.match(none.s, /noindex, follow/); assert.match(none.s, /<title>Exam Calendar 2027/);
  const two = make(t, [row(), row({ id: 'b' })]); assert.equal(home(two), true); assert.match(two.s, /noindex, follow/); assert.equal(map(two), null);
  const three = make(t, [row(), row({ id: 'b', checkedOn: '2027-01-04' }), row({ id: 'c' })]); assert.match(three.s, /index, follow, max/); assert.equal(map(three)[1], '2027-01-04', 'the newest day of comparing'); assert.ok(NO_AD_PATHS.includes('/exam-calendar/'));
});
test('by state: a plain list that opens without a script and jumps to the line', (t) => {
  const r = make(t, [row(), row({ id: 'bpsc', exam: 'BPSC CCE', org: 'Bihar Public Service Commission (BPSC)', state: 'bihar', from: '2027-03' }), row({ id: 'esb', org: 'Employees Selection Board', state: 'madhya-pradesh' })]);
  assert.deepEqual([...r.main.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]), ['Bihar', 'Madhya Pradesh', 'All India']); assert.match(r.main, /<dd><a href="#v-bpsc"><i>BPSC CCE<\/i><b>Mar<\/b><\/a><\/dd>/); const short = (o, today) => /<a href="#v-ek"><i[^>]*>[^<]*<\/i><b>([^<]*)<\/b>/.exec(make(t, [row({ id: 'ek', state: 'bihar', ...o }), row({ id: 'do', from: '2028-05-05', checkedOn: '2026-12-26' })], { today }).main)[1];
  for (const [o, today, want] of [[{ from: '2027-05-23', tentative: true }, '2026-12-27', '23 May 2027 (expected)'], [{ from: '2027-12-04' }, '2027-01-05', '4 Dec'], [{ from: '2027-01-03', to: '2027-01-31' }, '2027-01-05', 'until 31 Jan'], [{ from: '2028-01', tentative: true }, '2027-01-05', 'Jan 2028 (expected)']]) assert.equal(short({ checkedOn: '2026-12-26', ...o }, today), want); for (const [, id] of r.main.matchAll(/href="#v-([^"]+)"/g)) assert.ok(r.ids.includes(id), id);
  assert.match(r.main, /<p>Madhya Pradesh, Employees Selection Board<\/p>/); assert.match(r.main, /<p>Bihar Public Service Commission \(BPSC\)<\/p>/); assert.ok(!make(t, [row()]).main.includes('<details>'), 'one state needs no list');
});
test('a full calendar passes the scan before publishing, and hostile text stays text', (t) => {
  const items = Array.from({ length: 40 }, (_, i) => row({ id: `exam-${i}`, exam: `Exam "${i}" & Test`, org: `Board 'A' & B ${i}`, note: 'The date was "changed" & is new', from: i % 4 ? `2027-${String(1 + (i % 10)).padStart(2, '0')}-20` : `2027-${String(1 + (i % 10)).padStart(2, '0')}`, tentative: i % 3 === 0, state: ['all-india', 'bihar', 'delhi'][i % 3], notice: `https://ssc.gov.in/n.pdf?id=${i}&x="`.replace('"', '%22') }));
  const r = make(t, items, { posts: [exam('soon', '2027-02-10')] }), site = JSON.parse(readFileSync(join(r.root, 'site.config.json'), 'utf8')), s = scanFiles(r.files, { site, base: site.url, listed: ['ibps.in'] });
  assert.equal(r.lines.length, 41); assert.deepEqual(s.problems, []); assert.deepEqual(s.hosts, []); assert.ok(r.main.includes('Exam &quot;1&quot; &amp; Test')); assert.equal(new Set(r.ids).size, 41);
});
test('the calendar file is no stranger: publishing asks about it by name, a lost one stops, the link check opens its notices, an old backup leaves it', async (t) => {
  const d = make(t, [row(), row({ id: 'over', from: '2027-01-01', checkedOn: '2027-01-01', notice: 'https://ssc.gov.in/purana.pdf' })], { posts: [post()] }).root, f = join(d, 'content/exams.json');
  const was = identity(d).posts._exams; assert.match(was, /^[0-9a-f]{64}$/); writeFileSync(f, JSON.stringify({ v: 1, items: [row({ to: '2027-02-11' })] })); assert.notEqual(identity(d).posts._exams, was);
  const seen = [], answer = async (u) => { seen.push(String(u)); return new Response('', { status: /n\.pdf$/.test(String(u)) ? 404 : 200 }); };
  const r = await checkLinks({ root: d, today: TODAY + 'T05:00:00.000Z', fetchFn: answer, curl: async () => ({ exit: 1, code: 0 }) });
  assert.ok(seen.includes(row().notice)); assert.ok(!seen.some((u) => /purana/.test(u)), 'an exam that is over is not asked');
  assert.ok(JSON.stringify(r).includes('Exam Calendar: SSC CGL Tier 2'));
  const b = createStore(d).backup(); assert.equal(b.second, '', 'no stranger for the backup'); assert.ok(JSON.parse(readFileSync(join(d, 'data/backups', b.name), 'utf8')).files['content/exams.json']);
  const now = readFileSync(f, 'utf8'); rmSync(f); const old = createStore(d).backup().name, file = join(d, 'data/backups', old); writeFileSync(f, now); // as a backup from before the calendar existed
  const back = restore({ root: d, file, apply: true }); assert.equal(back.keptExams, true); assert.deepEqual(back.sites, [], 'no site was missing'); assert.equal(loadExams(f)[0].to, '2027-02-11');
});
test('an old backup without the calendar: the site a kept row needs stays on the list, and a damaged list of today stops nothing', (t) => {
  const start = () => { const d = make(t, [row()], { posts: [post()], production: false }).root, list = join(d, 'official-domains.json'), f = join(d, 'content/exams.json'), now = JSON.parse(readFileSync(list, 'utf8')), file = join(d, 'data/backups', (() => { rmSync(f); const n = createStore(d).backup().name; writeFileSync(f, JSON.stringify({ v: 1, items: [row({ notice: 'https://exam.example-board.org/n.pdf', checkedOn: '2026-12-20' })] })); return n; })()); now.domains.push({ domain: 'example-board.org', note: 'printed in the notice', addedOn: TODAY }, { domain: 'nobody-asks.org', note: 'x', addedOn: TODAY }); writeFileSync(list, JSON.stringify(now)); return { d, list, file }; };
  const a = start(), back = restore({ root: a.d, file: a.file, apply: true }); assert.deepEqual([back.sites, back.lost, back.noList], [['example-board.org'], [], false]); assert.ok(readFileSync(a.list, 'utf8').includes('example-board.org')); assert.ok(!readFileSync(a.list, 'utf8').includes('nobody-asks'), 'only what is needed'); assert.equal(build({ root: a.d, today: TODAY, write: false }).warnings.filter((w) => /example-board/.test(w)).length, 0);
  for (const torn of ['{"domains":[', '{}']) { const b = start(); writeFileSync(b.list, torn); const r = restore({ root: b.d, file: b.file, apply: true }); assert.deepEqual([r.noList, r.sites, r.keptExams], [true, [], true], torn); assert.match(readFileSync(join(b.d, 'data/audit.jsonl'), 'utf8'), /Backup restored/); assert.deepEqual(readdirSync(join(b.d, 'data')).filter((x) => x.startsWith('trial-')), [], 'nothing is left lying about'); }
});
