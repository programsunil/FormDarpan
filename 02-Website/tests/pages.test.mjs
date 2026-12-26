import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from '../build.mjs';
import { sandbox, post, TODAY, ROOT } from './helpers.mjs';
import { cleanPost, checkPost } from '../src/lib/content.mjs';
import { scanFiles } from '../src/lib/scan.mjs';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const read = (d, f) => readFileSync(join(d, 'dist', f), 'utf8');
const EVIL = '"><script>alert(1)</script><img src=x onerror=alert(1)>';

test('complete site: every internal link, heading and label is in place', (t) => {
  const dir = sandbox(t, { posts: [post({ exam: 'test-exam', featured: true }), post({ slug: 'test-board-clerk-admit-card', type: 'admit-card', exam: 'test-exam', title: 'Test Board Clerk Admit Card', links: [{ kind: 'admit', url: 'https://www.ibps.in/a' }] }), post({ slug: 'hidden-draft', status: 'draft', title: 'Hidden draft must not appear' })] });
  const r = build({ root: dir, out: join(dir, 'dist'), production: true, today: TODAY });
  assert.equal(r.posts, 2); const files = walk(join(dir, 'dist')); const pages = files.filter((f) => f.endsWith('.html')); assert.ok(pages.length > 20);
  const bad = [];
  for (const f of pages) {
    const s = readFileSync(f, 'utf8'); const name = f.slice(join(dir, 'dist').length);
    if ((s.match(/<h1[\s>]/g) || []).length !== 1) bad.push(name + ' h1');
    if (!/<title>[^<]{5,}<\/title>/.test(s) || !/<meta name="description" content="[^"]{10,}"/.test(s)) bad.push(name + ' title/description');
    if (/<script(?![^>]*(src=|application\/ld\+json))/.test(s) || /\son\w+=|style="|javascript:/.test(s)) bad.push(name + ' inline code');
    const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); if (new Set(ids).size !== ids.length) bad.push(name + ' repeated id');
    for (const [, u] of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { const p = decodeURIComponent(u.split(/[?#]/)[0]); if (!existsSync(join(dir, 'dist', p, p.endsWith('/') ? 'index.html' : ''))) bad.push(`${name} -> ${u}`); }
    for (const [, j] of s.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
    for (const [, a] of s.matchAll(/<a ([^>]*target="_blank"[^>]*)>/g)) if (!/rel="[^"]*noopener/.test(a)) bad.push(name + ' noopener');
  }
  assert.deepEqual(bad, []);
  assert.ok(!files.some((f) => readFileSync(f, 'utf8').includes('Hidden draft')), 'draft leaked');
  assert.match(read(dir, 'test-board-clerk/index.html'), /href="\/test-board-clerk-admit-card\/"/);
  for (const f of ['_headers', '.htaccess', 'robots.txt', 'sitemap.xml', 'feed.xml', '.well-known/security.txt', 'site.webmanifest', 'sw.js', 'icon-512.png', 'og.png', 'search-index.json']) assert.ok(existsSync(join(dir, 'dist', f)), f);
  assert.match(read(dir, 'sitemap.xml'), /https:\/\/test-portal\.in\/test-board-clerk\//); assert.ok(!/\/search\//.test(read(dir, 'sitemap.xml')));
});
test('hostile text in every field is shown as text only', (t) => {
  for (const k of ['title', 'shortTitle']) { const d = sandbox(t, { posts: [post({ [k]: 'Bad ' + EVIL })] }); assert.throws(() => build({ root: d, write: false, today: TODAY }), /< या >/); }
  const dir = sandbox(t, { posts: [post({ titleHi: EVIL, org: EVIL, advtNo: EVIL, summary: EVIL.repeat(3), feeNote: EVIL, fees: [{ label: EVIL, amount: EVIL }], otherDates: [{ label: EVIL, text: EVIL }], tables: [{ title: EVIL, head: [EVIL], rows: [[EVIL]] }], selection: [EVIL], howTo: [EVIL], documents: [EVIL], body: `## ${EVIL}\n${EVIL}\n- ${EVIL}`, faq: [{ q: EVIL, a: EVIL }], links: [{ kind: 'apply', label: EVIL, url: 'https://bpsc.bihar.gov.in/' }], sources: [{ name: EVIL, url: 'https://bpsc.bihar.gov.in/' }], changes: [{ on: '2027-01-03', text: EVIL }], age: { note: EVIL } })] });
  build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  for (const f of walk(join(dir, 'dist')).filter((x) => /\.(html|xml)$/.test(x))) { const s = readFileSync(f, 'utf8'); assert.ok(!s.includes('<script>alert') && !s.includes('<img src=x'), f); }
});
test('the day of the notice stands beside its source, in Hindi and through the scan; a source without it looks as before', (t) => {
  const src = [{ name: 'पहला', url: 'https://bpsc.bihar.gov.in/a.pdf', date: '2026-12-30' }, { name: 'दूसरा', url: 'https://bpsc.bihar.gov.in/b.pdf' }], dir = sandbox(t, { posts: [post({ sources: src })] }), { files } = build({ root: dir, write: false, production: true, today: TODAY });
  const li = [.../<h2 id="h-src">[\s\S]*?<\/ul>/.exec(files.get('test-board-clerk/index.html').toString())[0].matchAll(/<\/a> ([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(li, ['<small>bpsc.bihar.gov.in, नोटिस की तारीख: <time datetime="2026-12-30">30 दिसंबर 2026</time></small>', '<small>bpsc.bihar.gov.in</small>']);
  const site = JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8')); assert.deepEqual(scanFiles(files, { site, base: new URL(site.url).origin }).problems, []);
  const bad = sandbox(t, { posts: [post({ sources: [{ ...src[0], date: '2027-02-31' }] })] }); assert.throws(() => build({ root: bad, write: false, today: TODAY }), /नोटिस पर छपी तारीख/);
});

test('progress line: no "date still to come" for a stage that is already over', (t) => {
  const none = { applyStart: '', applyEnd: '', feeEnd: '', correctionEnd: '', admitDate: '', examDate: '', resultDate: '' };
  const mk = (slug, type, dates) => post({ slug, type, title: `Test Board ${slug}`, dates: { ...none, ...dates } });
  const dir = sandbox(t, { posts: [mk('r-over', 'result', { examDate: '2026-01-10', resultDate: '2026-02-10' }), mk('r-ahead', 'admit-card', { admitDate: '2026-01-10', examDate: '2099-01-10' }), mk('r-form', 'job', { applyStart: '2026-01-10', applyEnd: '2099-01-10' }), mk('r-exam', 'job', { applyEnd: '2026-01-10', examDate: '2099-01-10' })] });
  build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  const steps = (s) => [...(/<section class="route"[\s\S]*?<\/section>/.exec(read(dir, `${s}/index.html`))?.[0] ?? '').matchAll(/<li[^>]*><b>(?:<a[^>]*>)?([^<]+)[\s\S]*?<span>([^<]*)/g)].map((m) => m[1] + (m[2].includes('आनी बाकी') ? '?' : ''));
  assert.deepEqual(steps('r-over'), ['परीक्षा', 'रिजल्ट']);
  assert.deepEqual(steps('r-ahead'), ['एडमिट कार्ड', 'परीक्षा', 'रिजल्ट?']);
  assert.deepEqual(steps('r-form'), ['आवेदन शुरू', 'आखिरी तारीख', 'एडमिट कार्ड?', 'परीक्षा?', 'रिजल्ट?']);
  assert.deepEqual(steps('r-exam'), ['आखिरी तारीख', 'एडमिट कार्ड?', 'परीक्षा', 'रिजल्ट?']);
});

test('what the site keeps in the browser stands by name on the cookie page; nothing else is kept', () => {
  const src = join(ROOT, 'src/assets'), all = readdirSync(src).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(src, f), 'utf8')).join('\n'), page = readFileSync(join(ROOT, 'content/pages/cookies-and-ads.md'), 'utf8');
  const keys = new Set([...all.matchAll(/(?:localStorage\.(?:setItem|getItem|removeItem)\(|KEY = |read\(|CACHE = |HELP = )'([\w-]+)'/g)].map((m) => m[1])); assert.deepEqual([...keys].sort(), ['fd-list', 'help-v1', 'pages-v5', 'saved']); for (const k of keys) assert.ok(page.includes(`| ${k} |`), k); assert.ok(!/document\.cookie|sessionStorage|indexedDB/.test(all));
});
test('the share button is hidden until app.js runs, which shows it and makes it work', async (t) => {
  const dir = sandbox(t, { posts: [post()] }), { files } = build({ root: dir, write: false, today: TODAY }), tag = /<button[^>]*id="share"[^>]*>/.exec(files.get('test-board-clerk/index.html').toString())[0]; assert.match(tag, /\shidden[\s>]/);
  const clicks = [], sent = [], go = { hidden: true, addEventListener: (n, f) => { if (n === 'click') clicks.push(f); } }, main = { dataset: { slug: 'test-board-clerk', title: 'जाँच' }, addEventListener() {} };
  const box = { addEventListener() {}, setTimeout: () => 0, navigator: { share: async (x) => { sent.push(x.url); } }, localStorage: { getItem: () => null }, location: { hostname: 'test-portal.in', origin: 'https://test-portal.in', pathname: '/test-board-clerk/', protocol: 'https:' }, document: { addEventListener() {}, querySelectorAll: () => [], getElementById: () => null, querySelector: (q) => ({ '#share': go, '.post[data-slug]': main })[q] ?? null } };
  box.window = box; vm.runInNewContext(readFileSync(join(ROOT, 'src/assets/app.js'), 'utf8'), box); assert.equal(go.hidden, false); assert.equal(clicks.length, 1); await clicks[0](); assert.deepEqual(sent, ['https://test-portal.in/test-board-clerk/']);
});
test('practice questions: checked, shown with the answer closed, marked as our own', (t) => {
  const q = { q: 'बिहार की राजधानी?', options: ['गया', 'पटना', 'आरा'], answer: 1, why: 'पटना राजधानी है।' }, err = (x) => checkPost(cleanPost(post({ practice: [{ ...q, ...x }] })), { today: TODAY }).errors; assert.deepEqual(err({}), []);
  for (const x of [{ answer: 3 }, { answer: '' }, { options: ['एक'] }, { options: ['क', 'क'] }, { q: '' }]) assert.ok(err(x).length, JSON.stringify(x)); const dir = sandbox(t, { posts: [post({ practice: [q, { ...q, q: EVIL, why: EVIL }] })] }); build({ root: dir, out: join(dir, 'dist'), today: TODAY }); const s = read(dir, 'test-board-clerk/index.html');
  assert.match(s, /<details><summary>उत्तर देखें<\/summary><p><b>B: पटना<\/b>/); assert.ok(s.includes('ये 2 सवाल हमने अपने शब्दों में लिखे हैं। ये किसी आयोग के जारी किए हुए सवाल नहीं हैं।')); assert.doesNotMatch(s, /आने वाले पेपर/); assert.ok(!s.includes('<script>alert') && !/<details open/.test(s));
});
