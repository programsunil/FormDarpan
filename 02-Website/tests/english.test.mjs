// The site speaks Hindi and English. The English part of a post may never say another day or number than the checked Hindi one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { checkPost, cleanPost, enFaults, lost } from '../src/lib/content.mjs';
import { dateEn } from '../src/lib/util.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { ROOT, sandbox, post, TODAY } from './helpers.mjs';

const EN = { title: 'Test Board Clerk recruitment', org: 'Test Board', lead: 'The Test Board has 1,200 posts of Clerk. The last date for the form is 20 January 2027.', points: ['Age 18 to 37 years.', 'The exam is on 10 March 2027.'] };
const words = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), page = (t, o, today = TODAY) => build({ root: sandbox(t, { posts: [post(o)] }), write: false, today }).files.get('test-board-clerk/index.html').toString();
test('a post in both languages: the English lead stands below the Hindi one, the days and numbers come from the same fields', (t) => {
  const h = page(t, { en: EN, tentative: ['examDate'], quals: ['12th'] }), i = h.indexOf('<p class="lead">'), j = h.indexOf('<p class="lead en" lang="en">'); assert.ok(i > 0 && j > i); const part = words(h.slice(h.indexOf('id="h-en"'), h.indexOf('</section>', h.indexOf('id="h-en"'))));
  for (const x of ['In English', 'Test Board Clerk recruitment', 'Total posts 1,200', 'Form opens 1 January 2027', 'Last date for the form 20 January 2027', 'Exam 10 March 2027 (tentative)', 'Qualification 12th', '18 to 37 years', 'counted on 1 August 2026', 'State Bihar', 'private website, not a government website']) assert.ok(part.includes(x), x + ' in ' + part); assert.match(h, /<a href="#h-en">In English<\/a>/);
  assert.match(words(page(t, { en: EN }, '2027-01-25')), /The form is closed\./); assert.match(words(page(t, { en: EN, cancelled: true })), /This recruitment has been cancelled\./); assert.doesNotMatch(page(t, {}), /h-en|lead en/, 'without a text there is no empty part'); for (const q of ['any', 'none']) { const e = page(t, { en: EN, quals: [q] }), s = e.slice(e.indexOf('</h2>', e.indexOf('id="h-en"'))); assert.doesNotMatch(words(s.slice(0, s.indexOf('</section>'))), /[\u0900-\u097f]/, q); } assert.equal(dateEn('2027-01-05'), '5 January 2027'); assert.equal(dateEn('kal'), 'kal');
});
test('a number or a day that the Hindi post does not have stops the post, in every way of writing it', () => {
  const says = (lead, o = {}) => enFaults(cleanPost(post({ en: { ...EN, lead, points: [] }, ...o }))).join('\n'); assert.equal(enFaults(cleanPost(post({ en: EN }))).join(), '');
  assert.match(says('The last date is 21 January 2027.'), /21/); assert.match(says('The last date is 20 February 2027.'), /20 February 2027/); assert.match(says('The last date is 20 January 2026 for all.'), /20 January 2026/); assert.match(says('Until January 21, it is open.'), /21/); assert.match(says('There are 1,300 posts.'), /1300/); assert.match(says('A fee of ₹99.50.'), /99\.5/); assert.match(says('आखिरी तारीख 20 January 2027'), /हिंदी के अक्षर/); assert.match(says('Age <37 years'), /</);
  assert.equal(says('It is open from 5 to 9 January 2027, 1200 posts.', { otherDates: [{ label: 'समय', text: '5 से 9 जनवरी 2027' }] }), ''); assert.equal(says('It closed on 7 March 2027.', { summary: 'यह सिर्फ जाँच के लिए बनाई गई पोस्ट है और इसमें चालीस से ज़्यादा अक्षर हैं। बंद: 07.03.2027' }), ''); assert.equal(says('Born on or after 2 July 1999.', { feeNote: '2-7-1999' }), ''); assert.match(says('Born on or after 2 June 1999.', { feeNote: '2-7-1999' }), /2 June 1999/);
  const p = cleanPost(post({ en: { ...EN, lead: '' } })); assert.match(checkPost(p, { today: TODAY }).errors.join(), /Lead/); assert.match(checkPost(cleanPost(post()), { today: TODAY }).warnings.join(), /English वाला हिस्सा खाली/); assert.match(lost({ ...post(), en: { ...EN, points: Array.from({ length: 15 }, () => 'x') } }).join(), /English की लाइनें: 15/); assert.match(lost({ ...post(), en: { ...EN, lead: 'x'.repeat(801) } }).join(), /English में छोटी जानकारी: 801/);
});
test('every list and tool page has one line in English, every text page an English part, and the publishing scan takes it', (t) => {
  const root = sandbox(t, { posts: [post({ en: EN }), post({ slug: 'natija', type: 'result', title: 'Test Board Clerk Result', dates: { resultDate: '2027-01-04' } })] }), site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), { files } = build({ root, write: false, today: TODAY, production: true }), at = (f) => files.get(f + 'index.html')?.toString() ?? assert.fail(f);
  for (const f of ['sabhi-bharti/', 'last-date/', 'latest-jobs/', 'result/', 'state/bihar/', 'yogyata/12th/', 'search/', 'mere-liye/', 'tools/', 'tools/umar-calculator/', 'tools/photo-resize/', 'asli-site/', 'exam-calendar/', 'offline/']) assert.match(at(f).split('<footer')[0], /<p lang="en">[A-Z][^<]{20,}/, f);
  for (const f of readdirSync(join(ROOT, 'content/pages')).filter((x) => x.endsWith('.md'))) { const h = at(f.slice(0, -3) + '/'), part = words(h.slice(h.indexOf('In English'), h.indexOf('</article>'))); assert.ok(h.includes('In English') && part.length > 200, f); assert.doesNotMatch(part.replace('कंप्यूटर से', ''), /[\u0900-\u097f]/, f + ': only English there'); }
  assert.deepEqual(scanFiles(files, { site, base: 'https://test-portal.in', listed: ['ibps.in'] }).problems, []);
});
test('the real posts: whatever stands there in English agrees with the Hindi text', () => {
  const dir = join(ROOT, 'content/posts'), out = []; let n = 0; for (const f of readdirSync(dir)) { const p = cleanPost(JSON.parse(readFileSync(join(dir, f), 'utf8'))); if (p.en.lead) { n++; out.push(...enFaults(p).map((x) => `${f}: ${x}`)); } } assert.deepEqual(out, []); assert.ok(n >= 0);
});
