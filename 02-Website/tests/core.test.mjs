import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, html, raw, safeUrl, isDate, dateEn, isSlug, slugify, todayIST, jsonForScript, examKey } from '../src/lib/util.mjs';
import { md } from '../src/lib/markdown.mjs';
import { officialKind } from '../src/lib/taxonomy.mjs';
import { cleanPost, checkPost, stage, lost } from '../src/lib/content.mjs';
import { csp, strictCsp, securityHeaders, cloudflareHeaders } from '../src/lib/headers.mjs';
import { post, TODAY } from './helpers.mjs';

const check = (o) => checkPost(cleanPost(post(o)), { today: TODAY, listed: ['ibps.in'] });

test('text from a post can never become HTML', () => {
  assert.equal(esc('<img src=x onerror="a">\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&#39;');
  assert.equal(String(html`<p title="${'"><script>'}">${['<b>', raw('<i>ok</i>')]}</p>`), '<p title="&quot;&gt;&lt;script&gt;">&lt;b&gt;<i>ok</i></p>');
  assert.ok(!jsonForScript({ a: '</script><script>' }).includes('</script>'));
});
test('only plain http(s) links are accepted', () => {
  for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x', '//evil.com', '/x', 'https://user:pw@bank.in/', 'https://a.in/\nx', 'https://a.in/"onclick=', 'http://localhost/', 'ftp://a.in', '', null, 5]) assert.equal(safeUrl(bad), null, String(bad));
  assert.equal(safeUrl(' https://bpsc.bihar.gov.in/a?b=1&c=2 '), 'https://bpsc.bihar.gov.in/a?b=1&c=2');
});
test('small text format stays safe', () => {
  const out = String(md('## Heading\n\n<script>alert(1)</script> **bold** [bad](javascript:alert(1)) [good](https://a.gov.in/?x=1&y=2) [inside](/contact/) [trick](//evil.com)\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | <b> |'));
  assert.ok(!/<script|javascript:|href="\/\/evil|<b>/.test(out), out);
  assert.match(out, /<h2>Heading<\/h2>/); assert.match(out, /<strong>bold<\/strong>/); assert.match(out, /href="https:\/\/a\.gov\.in\/\?x=1&amp;y=2"/); assert.match(out, /href="\/contact\/"/); assert.match(out, /<li>two<\/li>/); assert.match(out, /<td>&lt;b&gt;<\/td>/);
});
test('dates and slugs', () => {
  assert.ok(isDate('2028-02-29')); for (const d of ['2027-02-29', '2027-13-01', '27-01-01', '2027-1-1', '']) assert.ok(!isDate(d), d);
  assert.equal(dateEn('2027-01-14'), '14 January 2027');
  assert.equal(todayIST(new Date('2026-12-31T19:00:00Z')), '2027-01-01');
  for (const s of ['../x', 'a--b', '-a', 'A', 'a/b', 'a.b', '', '\u0915']) assert.ok(!isSlug(s), s);
  assert.equal(slugify('BPSC TRE 5.0: Teacher & Clerk'), 'bpsc-tre-5-0-teacher-and-clerk');
});
test('official address check cannot be fooled by look-alikes', () => {
  assert.equal(officialKind('bpsc.bihar.gov.in'), 'gov'); assert.equal(officialKind('ibps.in', ['ibps.in']), 'listed'); assert.equal(officialKind('www2.ibps.in', ['ibps.in']), 'listed');
  for (const h of ['bpsc-gov.in', 'gov.in.evil.com', 'fakegov.in', 'notibps.in', 'ibps.in.co']) assert.equal(officialKind(h, ['ibps.in']), null, h);
});
test('a correct post passes', () => assert.deepEqual(check({}).errors, []));
test('mistakes seen on real portals are caught', () => {
  assert.match(check({ dates: { applyStart: '2026-12-26', applyEnd: '2027-01-14', examDate: '2026-02-20' } }).errors.join(), /Exam/);   // exam a year too early
  assert.match(check({ dates: { applyStart: '2027-01-14', applyEnd: '2027-01-01' } }).errors.join(), /is before "Form starts"/);
  assert.match(check({ links: [{ kind: 'apply', url: 'https://bpsc-online.in/apply' }] }).errors.join(), /not in the checked list/);
  assert.match(check({ links: [{ kind: 'notification', url: 'https://bit.ly/abc' }] }).errors.join(), /shortened link/);
  assert.match(check({ sources: [] }).errors.join(), /at least one official source/); assert.match(check({ checkedOn: '' }).errors.join(), /day it was compared/); assert.match(check({ checkedOn: '2027-02-01' }).errors.join(), /in the future/);
  assert.match(check({ age: { min: 40, max: 18 } }).errors.join(), /minimum age is higher/); assert.match(check({ dates: { applyEnd: '2027-02-31' } }).errors.join(), /is not a correct date/);
});
test('the day printed on the notice: optional, a real day, not in the future; later than the comparison is only a warning', () => {
  const src = { name: 'Notice', url: 'https://bpsc.bihar.gov.in/n.pdf' }, see = (date, o = {}) => check({ sources: [{ ...src, date }], ...o }), about = (l) => l.filter((x) => x.includes('date printed on the notice'));
  assert.deepEqual(cleanPost(post({ sources: [src] })).sources, [{ ...src, date: '' }]); assert.deepEqual(cleanPost(post({ sources: [{ ...src, date: '2026-12-30' }] })).sources, [{ ...src, date: '2026-12-30' }]);
  assert.deepEqual(see(''), check({ sources: [src] })); assert.deepEqual(see('2026-12-30'), see('')); assert.deepEqual(see('2027-01-02'), see(''), 'the day of the comparison itself');
  for (const bad of ['2027-02-31', '2026-13-01', '30-12-2026', 'tomorrow']) assert.match(about(see(bad).errors).join(), /is not correct/, bad);
  assert.match(about(see('2027-01-06').errors).join(), /6 January 2027.*in the future/); assert.deepEqual(see(TODAY, { checkedOn: TODAY }).errors, []);
  const late = see('2027-01-04'); assert.deepEqual(late.errors, []); assert.match(about(late.warnings).join(), /4 January 2027.*is after .*2 January 2027/);
  assert.match(check({ sources: [src, { date: '2026-12-30' }] }).errors.join(), /only a date/, 'a day alone is not dropped in silence'); assert.match(lost({ sources: [{ ...src, date: '2026-12-301' }] }).join(), /Date of the source notice/);
});
test('a private site alone is no source; beside an official or a listed one it is only a warning', () => {
  const bad = { name: 'News', url: 'https://sarkariresult.com/x' }, none = /None of the sources is a government or checked site/, src = (...urls) => check({ sources: urls.map((url) => ({ name: 'S', url })) });
  for (const r of [check({ sources: [bad] }), src(bad.url, 'https://bpsc-gov.in/a'), src('https://gov.in.evil.com/a')]) assert.match(r.errors.join(), none);
  for (const good of ['https://bpsc.bihar.gov.in/n.pdf', 'https://www.ibps.in/n.pdf']) for (const r of [src(bad.url, good), src(good, bad.url)]) { assert.deepEqual(r.errors, []); assert.match(r.warnings.join(), /sarkariresult\.com is not a government address and not in the checked list/); }
});
test('the day of the notice: before 2000 is a mistake, more than three years before the comparison a warning', () => {
  const see = (date) => check({ sources: [{ name: 'Notice', url: 'https://bpsc.bihar.gov.in/n.pdf', date }] }), old = /more than 3 years older/; // compared on 2027-01-02
  for (const d of ['1999-12-31', '0026-12-30']) assert.match(see(d).errors.join(), /before the year 2000/, d);
  for (const d of ['2000-01-01', '2024-01-01']) { assert.deepEqual(see(d).errors, [], d); assert.match(see(d).warnings.join(), old, d); }
  assert.deepEqual(see('2024-01-02'), see(''), 'three years to the day');
});
test('two addresses pasted together, the front door of a site as source and a source on http are pointed out, not refused', () => {
  const base = check({}).warnings, extra = (o) => { const r = check(o); assert.deepEqual(r.errors, []); return r.warnings.filter((w) => !base.includes(w)).join('\n'); }, src = (url) => ({ sources: [{ name: 'Notice', url }] }), G = 'https://bpsc.bihar.gov.in';
  for (const u of [`${G}/n.pdfhttps://ssc.gov.in/x`, `${G}/go?to=http://ssc.gov.in/`]) { assert.match(extra(src(u)), /Source "Notice" seems to have two addresses/, u); assert.match(extra({ links: [{ kind: 'apply', url: u }] }), /Link .*two addresses/, u); }
  for (const u of [G, G + '/', G + '/index.html', G + '/Default.aspx', 'https://www.ibps.in/']) assert.match(extra(src(u)), /only the first page of the site/, u);
  assert.match(extra(src('http://bpsc.bihar.gov.in/n.pdf')), /Source "Notice" is http:\/\//); assert.equal(extra({ links: [{ kind: 'official', url: G + '/' }] }), '', 'as a link the front door is fine');
  for (const u of [G + '/n.pdf', G + '/?p=12', G + '/#/notice/5', G + '/index.php?id=3', G + '/notices/']) assert.equal(extra(src(u)), '', u);
});
test('signs of a hacked post and reserved addresses are refused', () => {
  for (const body of ['Best online CASINO bonus', 'satta matka result', 'ブランド激安']) assert.match(check({ body }).errors.join(), /Hacked sites/, body);
  assert.deepEqual(check({ body: 'Assistant and Settlement Officer, BCCI, Rummya' }).errors, []);
  for (const slug of ['tools', 'privacy-policy', 'latest-jobs']) assert.match(check({ slug }).errors.join(), /belongs to a page of the website/);
  assert.ok(!isSlug('con') && !isSlug('lpt1'));
});
test('Indian letters are refused in every text of a post, in the name of a link and of a source', () => {
  const hi = '\u092a\u0926', G = 'https://bpsc.bihar.gov.in/n.pdf', no = (o) => assert.match(check(o).errors.join(), /still has Indian letters/, JSON.stringify(o));
  for (const k of ['title', 'subtitle', 'shortTitle', 'org', 'advtNo', 'summary', 'feeNote', 'body']) no({ [k]: `${post()[k] ?? ''} ${hi}` });
  for (const o of [{ age: { note: hi } }, { selection: [hi] }, { howTo: [hi] }, { documents: [hi] }, { fees: [{ label: hi, amount: '1' }] }, { otherDates: [{ label: 'Interview', text: hi }] }, { tables: [{ title: 'T', head: ['A'], rows: [[hi]] }] }, { faq: [{ q: 'Q', a: hi }] }, { practice: [{ q: 'Q', options: ['a', hi], answer: 0, why: 'w' }] }, { changes: [{ on: '2027-01-02', text: hi }] }, { links: [{ kind: 'apply', label: hi, url: G }] }, { sources: [{ name: hi, url: G }] }]) no(o);
  no({ body: '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd' }); // not only Devanagari
});
test('unknown fields, types and hidden characters are dropped', () => {
  const p = cleanPost({ ...post(), type: '__proto__', evil: 1, title: 'a\u202eb\u0000c', quals: ['12th', 'constructor'], totalPosts: '12x' });
  assert.equal(p.type, ''); assert.ok(!('evil' in p)); assert.equal(p.title, 'abc'); assert.deepEqual(p.quals, ['12th']); assert.equal(p.totalPosts, null);
});
test('stage of a form', () => {
  const s = (d) => stage({ type: 'job', dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' } }, d);
  assert.equal(s('2026-12-31').key, 'soon'); assert.equal(s('2027-01-05').key, 'open'); assert.equal(s('2027-01-16').text, '4 days left'); assert.equal(s('2027-01-19').text, '1 day left', 'the same words as app.js'); assert.equal(s('2027-01-20').text, 'Last day today'); assert.equal(s('2027-01-21').key, 'closed');
});
test('security headers are strict when ads are off', () => {
  const site = { ads: { mode: 'off' }, cloudflareAnalyticsToken: '' }; const c = csp(site);
  assert.match(c, /default-src 'none'/); assert.ok(!/unsafe|https:/.test(c), c); for (const d of ["frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'self'"]) assert.ok(c.includes(d));
  const live = csp({ ads: { mode: 'live', client: 'ca-pub-1234567890123456' } }); for (const d of ["frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'self'"]) assert.ok(live.includes(d));
  const text = cloudflareHeaders({ ads: { mode: 'live', client: 'ca-pub-1234567890123456' } }); assert.ok(text.includes('/privacy-policy/*\n  ! Content-Security-Policy\n  Content-Security-Policy: ' + strictCsp(site))); assert.ok(text.split('\n').every((l) => l.length < 2000)); assert.ok((text.match(/^\//gm) || []).length <= 100);
  const h = securityHeaders(site); assert.equal(h['Strict-Transport-Security'], 'max-age=300'); for (const k of ['Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) assert.ok(h[k]);
});
test('the upper age limit can have its own date', () => {
  const age = (o) => ({ age: { asOn: '2026-08-01', min: 21, max: 37, note: '', ...o } });
  assert.equal(cleanPost(post(age({ maxOn: '2025-08-01' }))).age.maxOn, '2025-08-01');
  assert.deepEqual(check(age({ maxOn: '2025-08-01' })).errors, []);
  assert.ok(check(age({ maxOn: '2025-02-30' })).errors.length); assert.ok(check(age({ maxOn: '2027-08-01' })).warnings.length);
});
test('Ph.D. is a known qualification', () => assert.deepEqual(cleanPost(post({ quals: ['phd', 'nonsense'] })).quals, ['phd']));
test('every way of writing the year leads to the same lasting exam page', () => { for (const x of ['up-board', 'up-board-2027', 'up-board-2026-27', 'up-board-2026-2027']) assert.equal(examKey(x), 'up-board', x); });
