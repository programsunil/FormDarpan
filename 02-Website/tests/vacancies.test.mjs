import test from 'node:test'; import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
import vm from 'node:vm'; import { readFileSync } from 'node:fs';
import { canApply, QUALS, QUAL_NAME, STATES } from '../src/lib/taxonomy.mjs';
import { shortName, packed, stateText } from '../src/templates/parts.mjs';
import { cleanVacancy, checkVacancy, loadVacancies, lostRow, openVacancies, withPosts } from '../src/lib/vacancies.mjs';
const today = '2026-12-26';
const row = (x = {}) => cleanVacancy({ id: 'test-body-clerk-2026', org: 'Test Body', title: 'Clerk', posts: 12, state: 'bihar', quals: ['12th'], kind: 'regular', advt: '1/2026', applyStart: '2026-12-01', applyEnd: '2027-01-10', notice: 'https://test.bihar.gov.in/n.pdf', apply: 'https://test.bihar.gov.in/', mode: 'online', note: '', checkedOn: today, proof: 'p. 1', ...x });
const errs = (x) => checkVacancy(row(x), { today }).errors;

test('a correct row has no mistakes', () => assert.deepEqual(errs(), []));
test('mistakes keep a row off the site', () => {
  for (const x of [{ id: 'Bad Id' }, { title: '' }, { org: '' }, { state: 'mars' }, { quals: [] }, { quals: ['mba'] }, { kind: 'job' }, { applyEnd: '2026-02-30' }, { applyEnd: '2026-11-01' }, { applyEnd: '2029-01-10' }, { applyEnd: '' }, { applyEnd: '', applyStart: '2027-01-05' }, { checkedOn: '' }, { checkedOn: '2026-12-27' },
    { notice: '' }, { notice: 'http://test.bihar.gov.in/n.pdf' }, { notice: 'https://evil.example/n.pdf' }, { notice: 'https://bihar.gov.in.evil.example/n.pdf' }, { apply: 'https://bit.ly/x' }, { apply: 'javascript:alert(1)' }, { note: 'best casino' }, { title: 'Clerk (age <35)' }, { title: 'Clerk > 5' }, { notice: 'HTTPS://test.bihar.gov.in/n.pdf' }, { apply: 'https://ssc.nic.in/' }]) assert.ok(errs(x).length, JSON.stringify(x));
  assert.deepEqual(errs({ applyEnd: '', note: 'The date will come later' }), []);
});
test('Indian letters in a text of a row keep it off the site', () => {
  for (const k of ['org', 'title', 'place', 'advt', 'note', 'proof']) assert.match(errs({ [k]: 'Clerk \u092a\u0926' }).join(), new RegExp(`${k}: write it in English letters`), k);
  assert.match(errs({ note: '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd' }).join(), /English letters/, 'not only Devanagari');
});
test('unknown fields and control characters are dropped', () => {
  const v = cleanVacancy({ ...row(), evil: 1, title: 'Cle\u202erk\n<script>', posts: '7' });
  assert.equal(v.evil, undefined); assert.equal(v.title, 'Clerk <script>'); assert.equal(v.posts, 7); assert.equal(cleanVacancy({ posts: -4 }).posts, null); assert.equal(cleanVacancy(null).id, '');
});
test('only open rows are shown, the soonest last date first, no date at the end', () => {
  const said = [];
  const list = openVacancies([row({ id: 'later', applyStart: '2027-01-01' }), row({ id: 'over', applyEnd: '2026-12-25' }), row({ id: 'today', applyEnd: today }), row({ id: 'hid', hidden: true }), row({ id: 'wrong', state: '' }), row({ id: 'no-date', applyEnd: '', note: 'Date comes later' }), row({ id: 'soon', applyEnd: '2026-12-30' }), row({ id: 'soon' })], { today, warn: (m) => said.push(m) });
  assert.deepEqual(list.map((v) => v.id), ['today', 'soon', 'later', 'no-date']); assert.equal(said.length, 2);
});
test('a damaged file is named', () => {
  const d = mkdtempSync(join(tmpdir(), 'vac-')), f = join(d, 'vacancies.json');
  try { assert.deepEqual(loadVacancies(f), []); writeFileSync(f, '{'); assert.throws(() => loadVacancies(f), /vacancies\.json/); writeFileSync(f, '{"items":3}'); assert.throws(() => loadVacancies(f), /items/); writeFileSync(f, JSON.stringify({ items: [row()] })); assert.equal(loadVacancies(f).length, 1); } finally { rmSync(d, { recursive: true, force: true }); }
});
test('who may apply: a higher pass covers a lower one, a notice that has to be read is no yes', () => {
  for (const [mine, asked, yes] of [['12th', ['10th'], true], ['10th', ['12th'], false], ['8th', ['none'], true], ['graduate', ['8th', 'pg'], true], ['pg', ['any'], false], ['iti', ['10th'], true], ['iti', ['12th'], false], ['btech', ['graduate'], true], ['graduate', ['btech'], false], ['12th', ['iti'], false], ['phd', ['pg'], true]]) assert.equal(canApply(mine, asked), yes, mine + ' ' + asked);
});
test('level and place: known values only, a sensible default', () => {
  assert.equal(row({ level: 'village', place: ' Block Saraiya ' }).place, 'Block Saraiya'); assert.equal(row({ level: 'moon' }).level, 'state'); assert.equal(row({ state: 'all-india' }).level, 'central'); assert.equal(row({ level: 'city' }).level, 'city');
});
test('a full post takes the place of the short row for the same notice', () => {
  const p = { slug: 'test-post', type: 'job', cancelled: false, title: 'T', shortTitle: 'Post', org: 'Nagar Nigam Test', advtNo: '', state: 'bihar', quals: [], totalPosts: 9, tentative: [], dates: { applyStart: '2026-12-01', applyEnd: '2027-01-10', feeEnd: '2027-01-08' }, links: [{ kind: 'notification', url: 'https://test.bihar.gov.in/n.pdf' }] };
  const l = withPosts([row(), row({ id: 'other', notice: 'https://test.bihar.gov.in/m.pdf', applyEnd: '2026-12-30' })], [p], today);
  assert.deepEqual(l.map((v) => [v.id, v.page]), [['other', ''], ['test-post', '/test-post/']]); assert.match(l[1].note, /only until 8 January 2027/); assert.equal(l[1].level, 'state'); assert.deepEqual(l[1].quals, ['any']);
  assert.equal(withPosts([], [{ ...p, cancelled: true }], today).length, 0); assert.equal(withPosts([], [p], today)[0].level, 'city');
});
test('a row written by hand that would be cut or not understood is named; one that fits is not', () => {
  assert.deepEqual(lostRow({ id: 'a', org: 'O', title: 'T', note: 'x'.repeat(330), posts: 12, level: 'state', quals: ['12th'] }), []); assert.deepEqual(lostRow({ posts: '', level: '' }), []);
  assert.match(lostRow({ note: 'x'.repeat(331), posts: '12 (approx)', level: 'distric', quals: ['graduation'] }).join('; '), /note: 331 .*posts: "12 \(approx\)".*level: "distric".*quals: "graduation"/);
});
test('a post takes the place of its short row also when one of them writes the address of the notice with www', () => {
  const d = { state: 'bihar', links: [{ kind: 'notification', url: 'https://www.rrcer.org/n.pdf' }], type: 'job', cancelled: false, slug: 'er', title: 'T', subtitle: 'Second name', shortTitle: '', org: 'O', advtNo: '', quals: ['iti'], totalPosts: 5, tentative: [], featured: false, checkedOn: '2027-01-02', checkedBy: '', dates: { applyStart: '2027-01-01', applyEnd: '2027-02-01', feeEnd: '' } }, r = { id: 'er-row', state: 'bihar', notice: 'https://rrcer.org/n.pdf', kind: 'apprentice', post: '' };
  const list = withPosts([r], [d], '2027-01-05'); assert.equal(list.length, 1); assert.deepEqual([list[0].id, list[0].kind, list[0].was], ['er', 'apprentice', 'er-row']); assert.match(list[0].find, /Second name/); assert.equal(withPosts([{ ...r, notice: 'https://rrcer.org/n2.pdf' }], [d], '2027-01-05').length, 2);
});
test('a cancelled recruitment takes its short row along; an address shared by several vacancies replaces none', () => {
  const p = (x) => ({ slug: 'test-post', type: 'job', cancelled: false, title: 'T', shortTitle: 'Post', org: 'Test', advtNo: '', state: 'bihar', quals: ['12th'], totalPosts: 9, tentative: [], checkedOn: today, dates: { applyStart: '2026-12-01', applyEnd: '2027-01-10', feeEnd: '' }, links: [{ kind: 'notification', url: 'https://test.bihar.gov.in/n.pdf' }], ...x }), ids = (l) => l.map((v) => v.id), said = [], say = (m) => said.push(m);
  assert.deepEqual(ids(withPosts([row({ post: 'test-post', notice: 'https://test.bihar.gov.in/other.pdf' })], [p({ cancelled: true })], today, say)), []); assert.deepEqual(ids(withPosts([row()], [p({ cancelled: true })], today, say)), []); assert.equal(said.length, 0);
  assert.deepEqual(ids(withPosts([row({ notice: 'https://test.bihar.gov.in/x.pdf' })], [p({ cancelled: true })], today, say)), ['test-body-clerk-2026']); assert.match(said[0], /cancelled/);
  assert.deepEqual(ids(withPosts([row({ id: 'a' }), row({ id: 'b' })], [p()], today)).sort(), ['a', 'b', 'test-post']);
  assert.deepEqual(ids(withPosts([row({ id: 'a', notice: 'https://test.bihar.gov.in/' })], [p({ links: [{ kind: 'official', url: 'https://test.bihar.gov.in/' }] })], today)).sort(), ['a', 'test-post'], 'the home page of a body is no proof either');
  assert.equal(withPosts([row()], [p()], today)[0].was, 'test-body-clerk-2026', 'a saved row is found again under its post'); assert.deepEqual(ids(withPosts([row({ id: 'test-post', notice: 'https://test.bihar.gov.in/x.pdf' })], [p()], today)).sort(), ['test-post', 'test-post-suchi']);
  const open = p({ dates: { applyStart: today, applyEnd: '', feeEnd: '' } }); assert.match(withPosts([], [open], today)[0].note, /Last Date not announced yet/); assert.equal(withPosts([], [{ ...open, checkedOn: '2026-11-01' }], today).length, 0, 'not for ever');
});
test('the script and the ready-made page agree: same lists, same order, same rule who may apply', () => {
  const src = readFileSync(new URL('../src/assets/lookup.js', import.meta.url), 'utf8'), L = vm.runInNewContext(src + ';Lookup', { document: {}, URL, Intl });
  assert.deepEqual(Object.keys(L.QUAL), Object.keys(QUALS)); assert.deepEqual({ ...L.QUAL }, QUAL_NAME); assert.deepEqual({ ...L.STATE }, STATES); for (const s of Object.keys(STATES)) assert.equal(stateText(s), STATES[s]);
  for (const m of Object.keys(QUALS).slice(2)) for (const a of Object.keys(QUALS)) assert.equal(L.canApply(m, [a]), canApply(m, [a]), m + ' ' + a);
  const find = (q, t) => L.hits(L.plain(t), L.words(q)); for (const [q, t] of [['12th pass', 'Clerk 12th'], ['12 th pass', 'Clerk 12th'], ['police bharti 2026', 'up police constable'], ['aanganwadi', 'Anganwadi Helper'], ['up police', 'police Uttar Pradesh up'], ['hall ticket', 'SSC CHSL Admit Card'], ['answer key', 'BSSC Answer Key'], ['post office', 'India Post GDS'], ['home guard', 'Homeguard Recruitment'], ['nagar palika', 'Nagar Nigam Sweeper'], ['sipahi', 'Constable'], ['teachers', 'Teacher']]) assert.ok(find(q, t), q); assert.ok(!find('up', 'group d')); for (const [q, t] of [['answer key', 'Answer sheet clerk'], ['post office', 'Clerk, send the form by post'], ['nagar nigam', 'Dadra and Nagar Haveli'], ['railway', 'SRHC hospital at Narela']]) assert.ok(!find(q, t), q); assert.equal(L.words('sarkari naukri').length, 0);
  assert.equal(shortName('GDS Recruitment 2026'), 'GDS Recruitment 2026', 'too little would be left'); assert.equal(shortName('Patna Clerk Recruitment 2026'), 'Patna Clerk'); assert.equal(shortName('Patna Clerk Vacancy, 2026-27'), 'Patna Clerk');
});
test('the search file carries name and office once, and the same words are found in every usual spelling', () => {
  const r = { ...row({ title: 'Patna Clerk Recruitment 2026-27', org: 'Patna High Court' }), page: '' }, x = packed(r); assert.equal(x.t, 'Patna Clerk'); assert.equal(x.o, 'Patna High Court'); assert.ok(!('x' in x), 'no second name');
  assert.equal(packed({ ...r, place: 'Patna' }).o, 'Patna High Court', 'the place stands in the office already'); assert.equal(packed({ ...r, place: 'Gaya' }).o, 'Gaya, Patna High Court');
  const L = vm.runInNewContext(readFileSync(new URL('../src/assets/lookup.js', import.meta.url), 'utf8') + ';Lookup', { document: {}, URL, Intl }), has = (q, t) => L.hits(L.plain(t), L.words(q));
  for (const [q, t] of [['walk in', 'Walk-in Interview'], ['b.tech', 'BTech'], ['pariksha', 'Exam form'], ['inter', '12th'], ['matric', '10th']]) assert.ok(has(q, t), q); assert.equal(L.words('recruitment').length, 0);
});
