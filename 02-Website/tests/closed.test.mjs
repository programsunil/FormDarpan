// Forms that are over stand below the open ones, and a moved last date is marked, by the build and by the phone alike.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build.mjs';
import { cleanVacancy, closedVacancies } from '../src/lib/vacancies.mjs';
import { isMoved } from '../src/templates/parts.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';
import { visit, LISTS } from './phone.mjs';

const row = (o) => ({ id: 'open-row', org: 'Test', orgHi: 'जाँच बोर्ड', title: 'Clerk', titleHi: 'क्लर्क', posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode: 'online', applyStart: '2027-01-02', applyEnd: '2027-01-08', notice: 'https://ssc.gov.in/n.pdf', apply: 'https://ssc.gov.in/a', checkedOn: '2027-01-02', ...o });
const shut = (o) => row({ id: 'shut-row', title: 'Peon', titleHi: 'चपरासी', applyStart: '2026-12-20', applyEnd: '2027-01-03', notice: 'https://ssc.gov.in/p.pdf', ...o });
const site = (t, vacancies, today = TODAY) => build({ root: sandbox(t, { posts: [post({ slug: 'test-a', dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' } })] }), vacancies, write: false, today }).files;

test('closed forms: only the last days, the latest first, never a hidden one or one that goes on with a late fee', () => {
  const ids = (rows, today = '2027-01-05') => closedVacancies(rows.map(cleanVacancy), { today }).map((v) => v.id);
  assert.deepEqual(ids([row(), shut(), shut({ id: 'more-posts', posts: 90 }), shut({ id: 'later', applyEnd: '2027-01-04' }), shut({ id: 'long-ago', applyEnd: '2026-12-10', applyStart: '2026-12-01' }), shut({ id: 'hid', hidden: true }), shut({ id: 'no-date', applyEnd: '', note: 'Notice देखें' })]), ['later', 'more-posts', 'shut-row']);
  const fee = shut({ id: 'fee', lateEnd: '2027-01-06' }); assert.deepEqual(ids([fee]), []); assert.deepEqual(ids([fee], '2027-01-07'), ['fee']);
  assert.equal(closedVacancies([cleanVacancy(fee)], { today: '2027-01-07' })[0].applyEnd, '2027-01-06', 'the day shown is the one with the late fee');
});

test('home, list and page of closed forms: below everything open, with no way to apply', async (t) => {
  const files = site(t, [row(), shut()]), home = files.get('index.html').toString(), list = files.get('sabhi-bharti/index.html').toString(), page = files.get('band-bharti/index.html').toString();
  for (const [name, h] of [['home', home], ['list', list], ['page', page]]) { const part = /<section class="news shut">.*?<\/section>/s.exec(h)?.[0] ?? ''; assert.match(part, /Peon.*बंद 3 Jan/s, name); assert.ok(!part.includes('/a"') && !/Apply/.test(part), name + ' offers no form'); assert.ok(!part.includes('Clerk'), name); }
  assert.ok(list.indexOf('id="rows"') < list.indexOf('news shut')); assert.ok(home.indexOf('class="soon"') < home.indexOf('news shut'));
  assert.match(page, /<meta name="robots" content="noindex/); assert.ok(!files.get('sitemap.xml').toString().includes('band-bharti'));
  assert.ok(!site(t, [row()]).get('index.html').toString().includes('news shut'), 'nothing closed: no empty heading');
  // An old page, opened when the form is over: the short line goes by itself.
  const has = async (day) => (await visit(files, 'index.html', day)).querySelectorAll('.news li').some((l) => l.dataset.d === '2027-01-20' || l.dataset.d === '2027-01-08'); assert.equal(await has(TODAY), true); assert.equal(await has('2027-01-21'), false);
});

test('a moved last date is marked, other uses of the word are not', async (t) => {
  for (const s of ['Last Date बढ़कर 12 जनवरी हुई', 'तारीख 31 दिसंबर से बढ़कर 8 जनवरी हुई', 'तारीख फिर बढ़ी। नया पंजीकरण 7 तक', 'Last Date बढ़ाकर 3 जनवरी की गई']) assert.ok(isMoved(s), s);
  for (const s of ['', undefined, 'काम 6 महीने का, जो बढ़ सकता है', 'Last Date 4 जनवरी, उम्र 25; बढ़ई के लिए ITI', 'Last Date 5 जनवरी। काम बढ़ाया जा सकता है']) assert.ok(!isMoved(s), String(s));
  const files = site(t, [row({ note: 'Last Date बढ़कर 8 जनवरी हुई' })]), marks = (d) => d.querySelectorAll('.rows .moved').map((x) => x.textContent);
  assert.deepEqual(marks(await visit(files, 'sabhi-bharti/index.html', TODAY)), ['Last Date बढ़ी'], 'by the build'); assert.deepEqual(marks(await visit(files, 'sabhi-bharti/index.html', TODAY, '#state=bihar', LISTS)), ['Last Date बढ़ी'], 'by the phone');
});
