// The texts of a post and its date fields have to say the same, and every page speaks plain English.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { checkPost, cleanPost, lost, oldDays, staleDays } from '../src/lib/content.mjs';
import { dateEn } from '../src/lib/util.mjs';
import { daysIn } from '../src/lib/english.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { ROOT, sandbox, post, TODAY } from './helpers.mjs';

const SUMMARY = 'The Test Board has 1,200 posts of Clerk. The last date for the form is 20 January 2027.';
const words = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), page = (t, o, today = TODAY) => build({ root: sandbox(t, { posts: [post(o)] }), write: false, today }).files.get('test-board-clerk/index.html').toString(), main = (h) => words(h.slice(h.indexOf('<main'), h.indexOf('</main>')));
test('a post says its days and numbers from the fields, a closed and a cancelled one say so', (t) => {
  const part = main(page(t, { summary: SUMMARY, tentative: ['examDate'], quals: ['12th'] }));
  for (const x of [SUMMARY, 'Total Posts 1,200', '1 January 2027 Form starts', '20 January 2027 Last Date of the form', '10 March 2027 (expected)', 'Qualification 12th', '18 to 37 years', 'on 1 August 2026', 'State Bihar', 'Compared with the notice: 2 January 2027']) assert.ok(part.includes(x), x + ' in ' + part);
  assert.match(main(page(t, {}, '2027-01-25')), /Closed form over/); assert.match(main(page(t, { cancelled: true })), /This recruitment has been cancelled\./); assert.equal(dateEn('2027-01-05'), '5 January 2027'); assert.equal(dateEn('soon'), 'soon');
});
test('a post with an Indian letter in any text, or with < in its title, is stopped; a text that is too long is named', () => {
  const errors = (o) => checkPost(cleanPost(post(o)), { today: TODAY }).errors.join(); assert.equal(errors({}), '');
  for (const o of [{ summary: SUMMARY + ' \u0924\u093e\u0930\u0940\u0916' }, { title: 'Test Board \u0915\u094d\u0932\u0930\u094d\u0915' }, { faq: [{ q: 'What?', a: '\u0939\u093e\u0901' }] }, { links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply', label: '\u0baa' }] }, { sources: [{ name: '\u0d15', url: 'https://bpsc.bihar.gov.in/n.pdf' }] }]) assert.match(errors(o), /Indian letters/, JSON.stringify(o)); // date, clerk and yes in Hindi, then a Tamil and a Malayalam letter
  assert.match(errors({ title: 'Clerk age <37 years' }), /</); assert.match(lost(post({ summary: 'x'.repeat(801) })).join(), /Summary: 801/); assert.match(lost(post({ selection: Array.from({ length: 16 }, () => 'x') })).join(), /selection process: 16/);
});
test('two days for the age, a cancelled post, the links that are really there, and what could not be confirmed', (t) => {
  const part = (o) => main(page(t, o));
  const two = part({ age: { min: 21, max: 37, asOn: '2026-08-01', maxOn: '2025-08-01' } }); assert.match(two, /Age Limit on 1 August 2026/); assert.match(two, /21 years or older 37 years at most \(this age is counted on 1 August 2025\)/); assert.match(part({ age: { min: null, max: 37, asOn: '', maxOn: '2025-08-01' } }), /37 years at most \(this age is counted on 1 August 2025\)/); assert.doesNotMatch(part({ age: { min: 21, max: 37, asOn: '2026-08-01', maxOn: '2026-08-01' } }), /this age is counted on/);
  const link = (kind) => ({ kind, url: 'https://bpsc.bihar.gov.in/' + kind, label: '' }), both = [link('apply'), link('notification')]; assert.match(page(t, { links: both }), /href="https:\/\/bpsc\.bihar\.gov\.in\/apply"/); const shut = page(t, { links: both, cancelled: true }); assert.ok(!shut.includes('bpsc.bihar.gov.in/apply') && shut.includes('bpsc.bihar.gov.in/notification'), 'cancelled: no way to the form, the notice stays'); assert.doesNotMatch(part({ links: [] }), /Important Links/);
  assert.ok(shut.indexOf('This recruitment has been cancelled') < shut.indexOf('class="lead"'), 'the warning stands above the first sentence'); assert.match(part({ fees: [], feeNote: '' }), /We could not confirm: Fee\. See the official notice\./);
});
test('a last date that was moved does not stay behind in a sentence, and days are found in every way of writing them', () => {
  const p = cleanPost(post()), says = (s) => staleDays(p, s);
  for (const s of ['The last date is 15 January 2027.', 'The form can be filled up to 15 January 2027.', 'Apply online till 15 Jan.', 'The form is open until January 15.', 'It closes on 15 January 2027.', 'Apply by 15 January 2027.', 'The deadline is 15 January 2027.', 'Applications are accepted until 15 January 2027.', '15 January 2027 is the last date.', 'The form can be filled from 1 January 2027 to 15 January 2027.']) assert.equal(says(s).length, 1, s);
  for (const s of ['The last date was moved from 15 January to 20 January 2027.', 'The notice of 15 January 2027 is out.', 'The last date is 20 Jan 2027.', 'You may apply until 20 January.', 'It opens on 1 January 2027 and closes on 20 January 2027.', 'The exam is in March 2027.', 'The exam is in March.', 'You may apply. May I ask? You must.', 'Certificates must be made between 15 January 2027 and the last date of the form.', 'You can do it at a Jan Seva Kendra.', 'A Jan Dhan account is needed.', 'The form can be filled from 1 to 20 January 2027.']) assert.deepEqual(says(s), [], s);
  assert.deepEqual(staleDays(cleanPost(post({ otherDates: [{ label: 'Second round', text: '1 to 15 January 2027' }] })), 'The last date is 15 January 2027.'), [], 'a day under "Other dates" is a day of the post');
  const days = (s) => daysIn(s).map((x) => `${x[1]}.${x[2] + 1}.${x[3]}`).join(' ');
  for (const [s, want] of [['The exam is in May 2027.', '0.5.2027'], ['The exam is in May.', '0.5.'], ['The exam is on 10 Apr 2027.', '10.4.2027'], ['The 20th of February is the day.', '20.2.'], ['The day is January 20, 2026.', '20.1.2026'], ['It began in Sept 2026.', '0.9.2026'], ['Send it by April.', '0.4.'], ['15 September 2026', '15.9.2026'], ['Jan-Feb 2027', '0.1. 0.2.2027'], ['You may apply. A Jan Seva Kendra helps.', '']]) assert.equal(days(s), want, s);
  assert.match(staleDays(cleanPost(post({ title: 'Test Board Clerk: Last Date 5 February' }))).join(), /^5 February\.?$/); assert.deepEqual(staleDays(cleanPost(post({ title: 'Test Board Clerk: Last Date 20 January' }))), []); for (const k of ['title', 'shortTitle', 'subtitle', 'summary']) assert.match(checkPost(cleanPost(post({ [k]: 'Test Board Clerk, form of 1,200 posts: Last Date 5 February' })), { today: TODAY }).warnings.join(), /write the new date there too/, k);
});
test('a day changed in the panel: every heading and short text that still names only the old day is named', () => {
  const had = cleanPost(post({ summary: SUMMARY, title: 'Test Board Clerk: Last Date 20 January', subtitle: 'Form until 20 January', shortTitle: 'Clerk, 20 January', dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20', feeEnd: '2027-01-20' } })), now = (o = {}) => cleanPost({ ...structuredClone(had), ...o, dates: { ...had.dates, applyEnd: '2027-02-05' } });
  assert.deepEqual(oldDays(had, had), []); assert.deepEqual(oldDays(null, now()), []);
  assert.deepEqual(oldDays(had, now({ title: 'Test Board Clerk: Last Date 5 February', subtitle: '', shortTitle: '', summary: 'The last date of this form was moved from 20 January to 5 February 2027.' })), [], 'both days named');
  const all = oldDays(had, now()); assert.equal(all.length, 4, 'title, subtitle, short name and summary'); for (const x of all) assert.match(x, /still has the old date 20 January; .* is now 5 February 2027/);
});
test('what a reader meets in the lists: names, choices and messages', (t) => {
  const root = sandbox(t, { posts: [post({ title: 'Test Board Clerk recruitment', shortTitle: '', slug: 'clerk-result', type: 'result', dates: { resultDate: '2027-01-04' } })] }), { files } = build({ root, write: false, today: TODAY }), at = (f) => files.get(f).toString();
  assert.deepEqual(scanFiles(files, { site: JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), base: 'https://test-portal.in', listed: ['ibps.in'] }).problems, []);
  assert.match(at('result/index.html'), /<b>Test Board Clerk recruitment<\/b>/); assert.equal(JSON.parse(at('search-index.json'))[0].t, 'Test Board Clerk recruitment'); assert.match(at('index.html'), /government jobs are open now/); for (const [f, re] of [['sabhi-bharti/index.html', /No job is open for this filter/], ['mere-liye/index.html', /The age limit is checked only for jobs that have a full page here/], ['asli-site/index.html', /gov\.in in the middle proves nothing/], ['tools/index.html', /Delete My List and viewed pages from this phone/]]) assert.match(words(at(f)), re, f);
  assert.match(at('feed.xml'), /<language>en(?:-IN)?<\/language>/i); assert.match(at('.well-known/security.txt'), /\nPreferred-Languages: en/);
});
test('remarks on lines of their own stay at home, rules and code behind a remark do not', (t) => {
  const root = sandbox(t, { posts: [] }), css = join(root, 'src/assets/style.css'), js = join(root, 'src/assets/age.js'), was = readFileSync(css, 'utf8'); writeFileSync(css, was + '\n/* names */ .names{color:red}\n.next{color:blue}\n/* two\nlines */\n.last{color:green}\n'); writeFileSync(js, readFileSync(js, 'utf8') + "\n// gone\nconst keep = 'https://a.example/'; // stays\n");
  const { files } = build({ root, write: false, today: TODAY }), of = (n) => [...files].find(([f]) => new RegExp(`^assets/${n}\\.`).test(f))[1].toString(), out = of('style'); for (const x of ['.names{color:red}', '.next{color:blue}', '.last{color:green}']) assert.ok(out.includes(x), x); assert.ok(!out.includes('two\nlines')); assert.ok(!of('age').includes('// gone')); assert.ok(of('age').includes("'https://a.example/'; // stays")); const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ''); assert.equal(bare(out), bare(readFileSync(css, 'utf8')), 'every rule is still there');
});
test('every list and tool page says in a sentence what it is for, every text page has its text, and the publishing scan takes them all', (t) => {
  const root = sandbox(t, { posts: [post(), post({ slug: 'clerk-result', type: 'result', title: 'Test Board Clerk Result', dates: { resultDate: '2027-01-04' } })] }), site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), { files } = build({ root, write: false, today: TODAY, production: true }), at = (f) => files.get(f + 'index.html')?.toString() ?? assert.fail(f);
  for (const f of ['sabhi-bharti/', 'last-date/', 'latest-jobs/', 'result/', 'state/bihar/', 'yogyata/12th/', 'search/', 'mere-liye/', 'tools/', 'tools/umar-calculator/', 'tools/photo-resize/', 'asli-site/', 'exam-calendar/', 'offline/']) assert.match(words(/<div class="ph(?: lh)?">[\s\S]*?<\/h1>(<p>[\s\S]*?<\/p>)<\/div><\/div>/.exec(at(f))?.[1] ?? ''), /^ .{20,}/, f);
  for (const f of readdirSync(join(ROOT, 'content/pages')).filter((x) => x.endsWith('.md'))) { const h = at(f.slice(0, -3) + '/'), i = h.indexOf('<article'); assert.ok(words(h.slice(i, h.indexOf('</article>'))).length > 200, f); }
  assert.deepEqual(scanFiles(files, { site, base: 'https://test-portal.in', listed: ['ibps.in'] }).problems, []);
});
