// A form that is taken some days longer with a late fee: post, lists, search file, a page opened on a later day, panel table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from '../build.mjs';
import { createStore } from '../admin/store.mjs';
import { isLate, isShut, lastDay } from '../src/lib/util.mjs';
import { checkPost, cleanPost, stage } from '../src/lib/content.mjs';
import { checkVacancy, cleanVacancy, fromColumns, openVacancies, toColumns, withPosts } from '../src/lib/vacancies.mjs';
import { readTable, toCsv } from '../src/lib/table.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { checkLinks } from '../tools/check-links.mjs';
import { sandbox, post, ROOT, TODAY } from './helpers.mjs';
import { visit, LISTS } from './phone.mjs';

const D = { applyStart: '2027-01-01', applyEnd: '2027-01-06', lateEnd: '2027-01-10' };
const row = (o) => ({ id: 'late-row', org: 'Test', title: 'Clerk', posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode: 'online', applyEnd: D.applyEnd, lateEnd: D.lateEnd, notice: 'https://ssc.gov.in/n.pdf', apply: 'https://ssc.gov.in/a', checkedOn: '2027-01-02', ...o });
const site = (t, today) => build({ root: sandbox(t, { posts: [post({ slug: 'test-late', title: 'Test Board Late', totalPosts: 100, dates: D }), post({ slug: 'test-c', title: 'Test Board C', totalPosts: 1200, dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' } })] }), vacancies: [row()], write: false, today }).files;
const words = (e) => e.textContent.replace(/\s+/g, ' ').trim();

test('one rule: the usual day first, then the one with late fee, then it is over', () => {
  assert.deepEqual(['2027-01-06', '2027-01-07', '2027-01-10', '2027-01-11'].map((d) => [lastDay(D, d), isLate(D, d), isShut(D, d)]), [['2027-01-06', false, false], ['2027-01-10', true, false], ['2027-01-10', true, false], ['2027-01-06', false, true]]);
  const plain = { applyEnd: '2027-01-06', lateEnd: '' }; assert.deepEqual([lastDay(plain, '2027-01-07'), isLate(plain, '2027-01-07'), isShut(plain, '2027-01-07')], ['2027-01-06', false, true]); assert.equal(isShut({ applyEnd: '' }, '2027-01-07'), false);
  assert.equal(stage(cleanPost(post({ dates: D })), '2027-01-08').text, 'Late Fee: 2 days left'); assert.equal(openVacancies([cleanVacancy(row())], { today: '2027-01-11' }).length, 0);
});
test('the post keeps its button and says "late fee" as long as that is open, on a new build and on an old page', async (t) => {
  const page = 'test-late/index.html', old = site(t, TODAY), look = (d) => [words(d.querySelector('.big')), d.querySelector('.chip').textContent, !!d.querySelector('.act [data-kind=apply]'), !!d.querySelector('[data-ics]')];
  assert.match(look(await visit(old, page, TODAY))[0], /^1day leftLast Date/);
  for (const [name, files, day] of [['new', site(t, '2027-01-08'), '2027-01-08'], ['old', old, '2027-01-08']]) assert.deepEqual(look(await visit(files, page, day)), ['2days leftWith late feeSun, 10 January', 'Late Fee: 2 days left', true, true], name);
  assert.match(site(t, '2027-01-08').get(page).toString(), /<meta name="description" content="The form is open with late fee until 10 January 2027\. /);
  for (const files of [site(t, '2027-01-11'), old]) { const [box, chip, apply, ics] = look(await visit(files, page, '2027-01-11')); assert.match(box, /^Closedform over/); assert.deepEqual([chip, apply, ics], ['Form closed', false, false]); }
});
test('the lists keep it too: drawn by the build, by the phone, and counted again days later', async (t) => {
  const old = site(t, TODAY), fresh = site(t, '2027-01-08'), page = 'sabhi-bharti/index.html', mine = (d, id) => d.querySelectorAll('.rows>li').find((l) => l.id === 'v-' + id);
  for (const [name, files] of [['new', fresh], ['old', old]]) for (const hash of ['', '#state=bihar']) for (const id of ['test-late', 'late-row']) {
    const li = mine(await visit(files, page, '2027-01-08', hash, LISTS), id), at = [name, hash, id].join(' '); assert.ok(li, at); assert.equal(words(li.querySelector('.d')).replace(/ /g, ''), '2daysleft10Jan', at); assert.equal(li.querySelectorAll('.k.late').length, 1, at); assert.equal(li.querySelector('.k.late').textContent, 'With late fee', at);
  }
  const d = await visit(old, page, '2027-01-08', '', LISTS), n = (q) => Number(d.querySelector(q).textContent.replace(/\D/g, '')); assert.deepEqual([n('#total'), n('#posts')], [3, 1305], 'a form with late fee is not taken off the totals');
  const after = await visit(old, page, '2027-01-11', '', LISTS), m = (q) => Number(after.querySelector(q).textContent.replace(/\D/g, '')); assert.deepEqual([m('#total'), m('#posts')], [1, 1200], 'after the last day with late fee it is');
  assert.equal(mine(await visit(old, page, TODAY, '', LISTS), 'late-row').querySelectorAll('.late').length, 0); for (const files of [old, site(t, '2027-01-11')]) for (const hash of ['', '#state=bihar']) assert.equal(mine(await visit(files, page, '2027-01-11', hash, LISTS), 'late-row'), undefined);
});
test('a wrong late-fee day is refused, in a post and in a row, and the table for Excel carries the column', () => {
  const says = (o) => checkPost(cleanPost(post({ dates: { ...D, ...o } })), { today: TODAY }).errors.join(), line = (o) => checkVacancy(cleanVacancy(row(o)), { today: TODAY }).errors.join();
  assert.equal(says({}), ''); assert.match(says({ lateEnd: '2027-01-06' }), /must be after the usual last date/i); assert.match(says({ applyEnd: '' }), /is empty/); assert.match(says({ lateEnd: '2072-01-10' }), /is very far from/); assert.match(line({ lateEnd: '2072-01-10' }), /is very far from/); assert.match(says({ lateEnd: '2027-02-31' }), /is not (?:a )?correct/); assert.equal(line({}), ''); assert.match(line({ lateEnd: '2027-01-05' }), /must be after the usual last date/i); assert.match(line({ applyEnd: '', note: 'x' }), /is empty/); assert.match(line({ lateEnd: 'kal' }), /is not (?:a )?correct/);
  const back = readTable(toCsv([cleanVacancy(row())])).rows[0].row; assert.deepEqual([back.applyEnd, back.lateEnd], [D.applyEnd, D.lateEnd]);
});
test('the panel does not clear away a row whose form is still taken with a late fee', (t) => {
  const dir = sandbox(t); writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ items: [row()] })); const over = (d) => createStore(dir).vacancies(d).over; assert.equal(over('2027-01-08'), ''); assert.notEqual(over('2027-01-11'), '');
});
test('a post can name the day on which its sentences grow old: from that day the build says so', (t) => {
  const says = (reviseOn, today = TODAY) => build({ root: sandbox(t, { posts: [post({ reviseOn })] }), write: false, today }).warnings.filter((w) => /read the article again has come/.test(w)); assert.equal(says('').length, 0); assert.equal(says('2027-01-06').length, 0); assert.match(says('2027-01-05')[0], /test-board-clerk: The day to read the article again has come \(5 January 2027\)/); assert.equal(says('2027-01-06', '2027-01-09').length, 1);
  assert.match(checkPost(cleanPost(post({ reviseOn: '2027-13-01' })), { today: TODAY }).errors.join(), /day to read the article again" is not correct/);
});
test('a later day that is a guess says so everywhere, and a certain one does not take over the mark of the usual day', async (t) => {
  const make = (tentative, today) => build({ root: sandbox(t, { posts: [post({ slug: 'test-late', title: 'Test Board Late', dates: D, tentative })] }), write: false, today }).files, page = 'test-late/index.html', list = 'sabhi-bharti/index.html', G = '(expected)';
  for (const [name, files] of [['new', make(['lateEnd'], '2027-01-08')], ['old', make(['lateEnd'], TODAY)]]) {
    assert.ok(words((await visit(files, page, '2027-01-08')).querySelector('.big')).includes(G), name); for (const hash of ['', '#state=bihar']) assert.equal((await visit(files, list, '2027-01-08', hash, LISTS)).querySelector('.k.late').textContent, `With late fee ${G}`, name + hash); assert.match(await line(files, '2027-01-08'), /^With late fee 10 Jan \(expected\)$/, name);
  }
  assert.match(make(['lateEnd'], '2027-01-08').get(page).toString(), /content="The form is open with late fee until 10 January 2027 \(expected\)\. /);
  for (const [name, files] of [['new', make(['applyEnd'], '2027-01-08')], ['old', make(['applyEnd'], TODAY)]]) { assert.ok(!words((await visit(files, page, '2027-01-08')).querySelector('.big')).includes(G), name); assert.equal(await line(files, '2027-01-08'), 'With late fee 10 Jan', name); }
  for (const built of ['2027-01-08', TODAY]) for (const hash of ['', '#state=bihar']) assert.ok(!words((await visit(make(['applyEnd'], built), list, '2027-01-08', hash, LISTS)).querySelector('.rows>li')).includes('expected'), built + hash); assert.ok(words((await visit(make(['applyEnd'], TODAY), list, TODAY, '', LISTS)).querySelector('.rows>li')).includes('Last Date expected'));
  for (const [file, hash] of [['index.html', ''], [list, ''], [list, '#state=bihar']]) for (const built of ['2027-01-08', TODAY]) { const t = words((await visit(make(['applyStart', 'applyEnd'], built), file, '2027-01-08', hash, LISTS)).querySelector('.rows>li')); assert.ok(t.includes('Start date of the form expected') && !t.includes('Last Date expected'), file + hash + built + ': ' + t); } assert.equal(await line(make(['applyEnd'], TODAY), TODAY), 'Last Date 6 Jan (expected)');
});
/** What the search page says beside our post on that day: the file of the build, read by lookup.js as on the phone. */
async function line(files, day) {
  const now = Date.parse(day + 'T03:30:00Z'), Clock = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }, el = (tag) => ({ tag, kids: [], append(...k) { this.kids.push(...k); }, get firstChild() { return this.kids[0]; }, get textContent() { return this.kids.map((k) => k.textContent ?? k).join(''); } });
  const box = { document: { createElement: el }, navigator: {}, Intl, URL, Date: Clock, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => JSON.parse(files.get('search-index.json').toString()) }) }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src/assets/lookup.js'), 'utf8') + ';this.L = Lookup;', box);
  const p = (await box.L.load()).find((x) => x.s === 'test-late'); box.found = p; return box.L.item(p).kids[1]?.textContent ?? '';
}
test('search and "my jobs" keep the form as long as it is taken with a late fee, also from an old file', async (t) => {
  const old = site(t, TODAY); assert.equal(await line(old, TODAY), 'Last Date 6 Jan'); for (const files of [old, site(t, '2027-01-08')]) assert.equal(await line(files, '2027-01-08'), 'With late fee 10 Jan'); assert.equal(await line(old, '2027-01-11'), 'Form closed');
  assert.match(readFileSync(join(ROOT, 'src/assets/finder.js'), 'utf8'), /p\.e && p\.e < Lookup\.today\)\) return false/, 'the finder asks for the same field'); assert.match(readFileSync(join(ROOT, 'src/assets/finder.js'), 'utf8'), /Lookup\.load\(\)/);
});
test('a page that carries only the first rows does not go on naming a total when only a late form is left on it', async (t) => {
  const mk = (i, o) => row({ id: 'r-' + i, title: 'Clerk ' + i, notice: `https://ssc.gov.in/${i}.pdf`, apply: `https://ssc.gov.in/${i}`, lateEnd: '', ...o }), list = [mk('late', { lateEnd: '2027-01-20', posts: 50 }), ...Array.from({ length: 150 }, (_, i) => mk(i, {})), ...Array.from({ length: 60 }, (_, i) => mk('b' + i, { applyEnd: '2027-01-07' })), mk('last', { applyEnd: '2027-02-06' })];
  const { files } = build({ root: sandbox(t, { posts: [] }), vacancies: list, write: false, today: TODAY }), at = async (day) => { const d = await visit(files, 'state/bihar/index.html', day); return [d.querySelectorAll('.rows>li').length, d.querySelector('.ph .count')?.closest('p').hidden, d.querySelector('.lvl h2 i').hidden]; };
  assert.deepEqual(await at('2027-01-06'), [100, false, false]); assert.deepEqual(await at('2027-01-10'), [1, true, true], 'nobody here knows how many of the others are open');
});
test('the weekly link check still opens the links of a form that is taken with a late fee', async (t) => {
  const dir = sandbox(t, { posts: [] }), seen = []; writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ items: [row()] })); const run = async (day) => { seen.length = 0; await checkLinks({ root: dir, today: day + 'T05:00:00.000Z', fetchFn: async (u) => { seen.push(u); return new Response('x'); }, curl: async () => ({ exit: 1, code: 0 }) }); return seen.length; };
  assert.equal(await run('2027-01-08'), 2); assert.equal(await run('2027-01-11'), 0);
});
test('the scan before publishing knows the new marks, before and during the late days, and refuses crafted ones', (t) => {
  for (const today of [TODAY, '2027-01-08']) {
    const root = sandbox(t, { posts: [post({ slug: 'test-late', title: 'Test Board Late', dates: D, tentative: ['lateEnd'] })] }), { files } = build({ root, vacancies: [row()], production: true, write: false, today }), site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), scan = (f) => scanFiles(f, { site, base: site.url, listed: ['ibps.in'] }).problems; assert.deepEqual(scan(files), [], today);
    const name = [...files.keys()].find((f) => /^assets\/bharti\./.test(f)), l = fromColumns(JSON.parse(files.get(name).toString())); for (const bad of [{ z: 'kal' }, { z: '2020-01-01' }, { j: 2 }, { r: 'x' }]) assert.ok(scan(new Map([...files, [name, Buffer.from(JSON.stringify(toColumns(l.map((r, i) => (i ? r : { ...r, ...bad })))))]])).some((x) => x.includes('job with something unknown or wrong')), JSON.stringify(bad));
  }
});
test('a fee that ends earlier is told beside the row, but not when the form goes on with a late fee', (t) => {
  const note = (dates) => { const { files } = build({ root: sandbox(t, { posts: [post({ slug: 'test-late', title: 'Test Board Late', dates })] }), write: false, today: TODAY }); return words({ textContent: files.get('sabhi-bharti/index.html').toString() }); }, F = { ...D, feeEnd: '2027-01-05' }; assert.doesNotMatch(note(F), /can be paid only until/); assert.match(note({ ...F, lateEnd: '' }), /The fee can be paid only until 5 January 2027/);
});
test('a post takes the place of the short row whose id is its code, also when three rows share one address', () => {
  const rows = ['ek', 'do', 'teen'].map((i) => cleanVacancy(row({ id: 'row-' + i, posts: 20, lateEnd: '', applyEnd: '2027-01-20' }))), p = cleanPost(post({ slug: 'meri-post', title: 'Test Board Meri', exam: 'row-do', totalPosts: 20, links: [{ kind: 'notification', url: 'https://ssc.gov.in/n.pdf' }] })), out = withPosts(rows, [p], TODAY);
  assert.deepEqual(out.map((r) => r.id).sort(), ['meri-post', 'row-ek', 'row-teen']); assert.equal(out.find((r) => r.id === 'meri-post').was, 'row-do'); assert.equal(withPosts(rows, [{ ...p, exam: 'aur-kuchh' }], TODAY).length, 4, 'another code replaces nothing');
});
