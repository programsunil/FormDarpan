// A form that is taken some days longer with a late fee: post, lists, search file, a page opened on a later day, panel table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { createStore } from '../admin/store.mjs';
import { isLate, isShut, lastDay } from '../src/lib/util.mjs';
import { checkPost, cleanPost, stage } from '../src/lib/content.mjs';
import { checkVacancy, cleanVacancy, openVacancies } from '../src/lib/vacancies.mjs';
import { readTable, toCsv } from '../src/lib/table.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';
import { visit, LISTS } from './phone.mjs';

const D = { applyStart: '2027-01-01', applyEnd: '2027-01-06', lateEnd: '2027-01-10' };
const row = (o) => ({ id: 'late-row', org: 'Test', orgHi: 'जाँच बोर्ड', title: 'Clerk', titleHi: 'क्लर्क', posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode: 'online', applyEnd: D.applyEnd, lateEnd: D.lateEnd, notice: 'https://ssc.gov.in/n.pdf', apply: 'https://ssc.gov.in/a', checkedOn: '2027-01-02', ...o });
const site = (t, today) => build({ root: sandbox(t, { posts: [post({ slug: 'test-late', title: 'Test Board Late', totalPosts: 100, dates: D }), post({ slug: 'test-c', title: 'Test Board C', totalPosts: 1200, dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' } })] }), vacancies: [row()], write: false, today }).files;
const words = (e) => e.textContent.replace(/\s+/g, ' ').trim();

test('one rule: the usual day first, then the one with late fee, then it is over', () => {
  assert.deepEqual(['2027-01-06', '2027-01-07', '2027-01-10', '2027-01-11'].map((d) => [lastDay(D, d), isLate(D, d), isShut(D, d)]), [['2027-01-06', false, false], ['2027-01-10', true, false], ['2027-01-10', true, false], ['2027-01-06', false, true]]);
  const plain = { applyEnd: '2027-01-06', lateEnd: '' }; assert.deepEqual([lastDay(plain, '2027-01-07'), isLate(plain, '2027-01-07'), isShut(plain, '2027-01-07')], ['2027-01-06', false, true]); assert.equal(isShut({ applyEnd: '' }, '2027-01-07'), false);
  assert.equal(stage(cleanPost(post({ dates: D })), '2027-01-08').text, 'Late Fee: 2 दिन बाकी'); assert.equal(openVacancies([cleanVacancy(row())], { today: '2027-01-11' }).length, 0);
});
test('the post keeps its button and says "late fee" as long as that is open, on a new build and on an old page', async (t) => {
  const page = 'test-late/index.html', old = site(t, TODAY), look = (d) => [words(d.querySelector('.big')), d.querySelector('.chip').textContent, !!d.querySelector('.act [data-kind=apply]'), !!d.querySelector('[data-ics]')];
  assert.match(look(await visit(old, page, TODAY))[0], /^कलआखिरी दिनLast Date|^1दिन बाकीLast Date/);
  for (const [name, files, day] of [['new', site(t, '2027-01-08'), '2027-01-08'], ['old', old, '2027-01-08']]) assert.deepEqual(look(await visit(files, page, day)), ['2दिन बाकीLate Fee के साथरविवार, 10 जनवरी', 'Late Fee: 2 दिन बाकी', true, true], name);
  assert.match(site(t, '2027-01-08').get(page).toString(), /<meta name="description" content="अब Form Late Fee के साथ 10 जनवरी 2027 तक।/);
  for (const files of [site(t, '2027-01-11'), old]) { const [box, chip, apply, ics] = look(await visit(files, page, '2027-01-11')); assert.match(box, /^बंदहो चुका/); assert.deepEqual([chip, apply, ics], ['Form बंद', false, false]); }
});
test('the lists keep it too: drawn by the build, by the phone, and counted again days later', async (t) => {
  const old = site(t, TODAY), fresh = site(t, '2027-01-08'), page = 'sabhi-bharti/index.html', mine = (d, id) => d.querySelectorAll('.rows>li').find((l) => l.id === 'v-' + id);
  for (const [name, files] of [['new', fresh], ['old', old]]) for (const hash of ['', '#state=bihar']) for (const id of ['test-late', 'late-row']) {
    const li = mine(await visit(files, page, '2027-01-08', hash, LISTS), id), at = [name, hash, id].join(' '); assert.ok(li, at); assert.equal(words(li.querySelector('.d')).replace(/ /g, ''), '2दिन10जन', at); assert.equal(li.querySelectorAll('.k.late').length, 1, at); assert.equal(li.querySelector('.k.late').textContent, 'Late Fee के साथ', at);
  }
  const d = await visit(old, page, '2027-01-08', '', LISTS), n = (q) => Number(d.querySelector(q).textContent.replace(/\D/g, '')); assert.deepEqual([n('#total'), n('#posts')], [3, 1305], 'a form with late fee is not taken off the totals');
  assert.equal(mine(await visit(old, page, TODAY, '', LISTS), 'late-row').querySelectorAll('.late').length, 0); for (const files of [old, site(t, '2027-01-11')]) for (const hash of ['', '#state=bihar']) assert.equal(mine(await visit(files, page, '2027-01-11', hash, LISTS), 'late-row'), undefined);
});
test('a wrong late-fee day is refused, in a post and in a row, and the table for Excel carries the column', () => {
  const says = (o) => checkPost(cleanPost(post({ dates: { ...D, ...o } })), { today: TODAY }).errors.join(), line = (o) => checkVacancy(cleanVacancy(row(o)), { today: TODAY }).errors.join();
  assert.equal(says({}), ''); assert.match(says({ lateEnd: '2027-01-06' }), /बाद की होनी चाहिए/); assert.match(says({ applyEnd: '' }), /खाली है/); assert.match(says({ lateEnd: '2027-02-31' }), /सही नहीं/); assert.equal(line({}), ''); assert.match(line({ lateEnd: '2027-01-05' }), /बाद की होनी चाहिए/); assert.match(line({ applyEnd: '', note: 'x' }), /खाली है/); assert.match(line({ lateEnd: 'kal' }), /सही नहीं/);
  const back = readTable(toCsv([cleanVacancy(row())])).rows[0].row; assert.deepEqual([back.applyEnd, back.lateEnd], [D.applyEnd, D.lateEnd]);
});
test('the panel does not clear away a row whose form is still taken with a late fee', (t) => {
  const dir = sandbox(t); writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ items: [row()] })); const over = (d) => createStore(dir).vacancies(d).over; assert.equal(over('2027-01-08'), ''); assert.notEqual(over('2027-01-11'), '');
});
test('a post can name the day on which its sentences grow old: from that day the build says so', (t) => {
  const says = (reviseOn, today = TODAY) => build({ root: sandbox(t, { posts: [post({ reviseOn })] }), write: false, today }).warnings.filter((w) => /दोबारा देखने का दिन/.test(w)); assert.equal(says('').length, 0); assert.equal(says('2027-01-06').length, 0); assert.match(says('2027-01-05')[0], /test-board-clerk: लेख दोबारा देखने का दिन आ गया \(5 जनवरी 2027\)/); assert.equal(says('2027-01-06', '2027-01-09').length, 1);
  assert.match(checkPost(cleanPost(post({ reviseOn: '2027-13-01' })), { today: TODAY }).errors.join(), /लेख दोबारा देखने का दिन/);
});
