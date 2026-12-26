import { cleanVacancy } from '../src/lib/vacancies.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { adSpots } from '../src/templates/post.mjs';
import { cleanPost } from '../src/lib/content.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { headersFor, NO_AD_PATHS } from '../src/lib/headers.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

const T = '\t', base = 'https://test-portal.in';
function made(t, ads, n = 60) {
  const dir = sandbox(t, { posts: [post({ tables: [{ title: 'क', head: ['अ'], rows: [['x'.repeat(80)]] }], body: '## a\n### b\n- c\n1. d\n| a | b |\n|---|---|\n| 1 | 2 |\n**x** [y](https://ssc.gov.in/a?b=1&c="d\')', titleHi: 'a<b> & "c" \'d\' 😀', faq: [{ q: 'क्या?', a: 'हाँ' }], changes: [{ on: '2027-01-02', text: 'x' }], fees: [{ label: 'a', amount: '1' }], selection: ['x'], howTo: ['y'], documents: ['z'] }), ...Array.from({ length: n }, (_, i) => post({ slug: 'p-' + i, faq: [{ q: 'क्या?', a: 'हाँ' }], type: ['job', 'result', 'admit-card', 'syllabus', 'admission', 'yojana'][i % 6], featured: i < 3 }))] });
  const f = join(dir, 'site.config.json'), c = JSON.parse(readFileSync(f, 'utf8')); c.social.telegram = 'https://t.me/x'; if (ads) { c.ads = { mode: 'live', client: 'ca-pub-1234567890123456', slots: { postTop: '123456', postMid: '123456', postEnd: '123456' }, extraAdsTxt: [] }; c.cloudflareAnalyticsToken = 'abc'; } writeFileSync(f, JSON.stringify(c));
  return { site: c, files: build({ root: dir, production: true, write: false, today: TODAY }).files };
}
const scan = (m, change = []) => scanFiles(new Map([...m.files, ...change.map(([f, b]) => [f, Buffer.from(b)])]), { site: m.site, base }).problems;

test('our own pages pass, with ads on and off, also with odd characters and every kind of block', (t) => {
  for (const ads of [false, true]) assert.deepEqual(scan(made(t, ads)), []);
});
test('hidden redirects, disguised links, odd files and changed side files are refused', (t) => {
  const m = made(t, true, 6), home = m.files.get('index.html').toString(), put = (x) => scan(m, [['index.html', home.replace('</main>', x + '</main>')]]).length, S = (f) => m.files.get(f).toString();
  const evil = ['<meta/http-equiv="refresh" content="0;url=https://casino.example/">', '<!--<a x="--><meta http-equiv=refresh content=0;url=https://evil.example/><!--">-->', '<a/href="https://casino.example/">x</a>', '<a class="x"href="https://casino.example/">x</a>', '<a href="&#104;ttps://casino.example/">x</a>', '<a href="https&colon;//casino.example/">x</a>', '<a href="/&#47;casino.example/">x</a>', '<a href="/\\casino.example/">x</a>', `<a href="/${T}/casino.example/">x</a>`, '<svg><a xlink:href="https://casino.example/">x</a></svg>', '<a x=1"><script>alert(1)</script><a y=1">', '<img src=x\' onerror=alert(1) alt=y\'>', '<a href="java&#115;cript:alert(1)">x</a>', '<style>@import "https://evil.example/a.css";</style>', '<p style="background:url(https://evil.example/x.gif)">x</p>', '<img/src="https://evil.example/p.gif">', '<!--<a x="--><script>alert(1)</script><!--">-->', '<link/rel=stylesheet/href="https://evil.example/">', '<img srcset="/a.png 1x, https://evil.example/b.png 2x">', '<body background="https://evil.example/">', '<svg><image xlink:href="https://evil.example/x"/></svg>', '<svg><animate attributeName="href" to="x"/></svg>', '<meta name="referrer" content="unsafe-url">', '<meta name="robots" content="none">', '<form/action="https://evil.example/">', '<form action="/search/"><input type="password" name="otp"></form>', '<input id="otp" type="number">', '<a href="https://wa.me/?text=hi&amp;phone=911234567890">x</a>', '<p style="position:absolute;left:-9999px">casino</p>', '<div hidden>casino</div>', '<a href="https://user:pw@evil.example/">x</a>', '<main id="main" class="wrap"></main>', '<b>x</b><unknown>'];
  for (const x of evil) assert.ok(put(x), x);
  assert.ok(scan(m, [['index.html', home.replace('index, follow, max-image-preview:large', 'noindex, follow')]]).length, 'noindex'); assert.ok(scan(m, [['index.html', home.replace('rel="canonical" href="https://test-portal.in/"', 'rel="canonical" href="https://test-portal.in/about/"')]]).length, 'canonical'); assert.ok(scan(m, [['index.html', home.replace(/<p class="notgov">[\s\S]*?<\/p>/, '')]]).length, 'notgov'); assert.ok(scan(m, [['index.html', home + '<b>x</b>']]).length, 'after the end');
  for (const [f, b] of [['_worker.js', 'x'], ['functions/_middleware.js', 'x'], ['functions/[[path]].ts', 'x'], ['_redirects', '/ https://evil.example 301'], ['_routes.json', '{}'], ['_headers', S('_headers') + '\n/*\n  Refresh: 0;url=https://evil.example/\n'], ['robots.txt', S('robots.txt').replace('Allow: /', 'Disallow: /')], ['robots.txt', S('robots.txt') + 'Sitemap: https://evil.example/s.xml\n'], ['sitemap.xml', S('sitemap.xml').replace('<loc>https://test-portal.in/about/', '<loc>https://evil.example/about/')], ['sitemap.xml', S('sitemap.xml').replace('</urlset>', '<url><loc>https://test-portal.in/casino/</loc></url></urlset>')], ['feed.xml', S('feed.xml').replace('<link>https://test-portal.in/', '<link>https://evil.example/')], ['feed.xml', S('feed.xml').replace('<rss', '<?xml-stylesheet href="https://evil.example/a.xsl"?><rss')], ['assets/style.0123456789.css', '@import "https://evil.example/a.css"'], ['a.xhtml', 'x'], ['a.shtml', 'x'], ['a.mjs', 'x'], ['a.HTML', 'x'], ['noext', 'x'], ['a.pdf', 'x'], ['a.hta', 'x'], ['a.xapk', 'x'], ['assets/notes.0123456789.txt', 'x'], ['ads.txt', S('ads.txt') + 'evil.example, 1, DIRECT\n'], ['search-index.json', '[{"s":"casino","t":"x"}]'], ['site.webmanifest', S('site.webmanifest').replace('"start_url":"/"', '"start_url":"https://evil.example/"')], ['og.png', '<html>'], ['favicon.svg', '<svg><script>1</script></svg>'],
    ...["location.href='//casino.example/'", "if(/google/.test(document.referrer))x()", "new Image().src='/x'", "import('//evil.example/x.js')", "self['ev'+'al'](x)"].map((c) => ['assets/app.0123456789.js', c])]) assert.ok(scan(m, [[f, b]]).length, f + ' ' + b.slice(0, 60));
});
test('Google\'s ad file loads only on pages with an ad, after the non-personalised wish; private tools stay cut off', (t) => {
  const m = made(t, true), has = (f) => m.files.get(f).toString(); let n = 0;
  for (const [f, b] of m.files) if (f.endsWith('.html')) { const s = b.toString(), g = s.indexOf('pagead2.googlesyndication.com'), ad = s.includes('class="adsbygoogle"'); assert.equal(g > 0, ad, f); if (ad) { n++; const w = s.indexOf('/assets/ads-first.'); assert.ok(w > 0 && w < g, f); } }
  assert.ok(n > 10); assert.ok(!has('mere-liye/index.html').includes('googlesyndication'));
  for (const p of NO_AD_PATHS) { const h = headersFor(m.site, p); assert.match(h['Content-Security-Policy'], /script-src 'self'/); assert.equal(h['Cross-Origin-Opener-Policy'], 'same-origin'); assert.ok(has('_headers').includes(`\n${p}*\n  ! Content-Security-Policy\n`)); } assert.equal(headersFor(m.site, '/')['Referrer-Policy'], 'strict-origin'); assert.match(headersFor(m.site, '/')['Content-Security-Policy'], /script-src 'self'/); assert.ok(!headersFor(m.site, '/p-1/')['Content-Security-Policy'].includes('script-src')); assert.ok(has('_headers').includes('\n/\n  ! Content-Security-Policy\n'));
});
test('one lasting page per exam collects every year and stage; no forbidden kinds of structured data; search page is hidden the right way', (t) => {
  const dir = sandbox(t, { posts: [post({ slug: 'ssc-gd-2026', exam: 'ssc-gd-2026' }), post({ slug: 'ssc-gd-2027', exam: 'ssc-gd-2027' }), post({ slug: 'ssc-gd-2027-result', type: 'result', exam: 'ssc-gd-2027' }), post({ slug: 'only-one', exam: 'akela-2027' })] }), { files } = build({ root: dir, production: true, write: false, today: TODAY }), hub = files.get('pariksha/ssc-gd/index.html').toString();
  assert.match(hub, /<h1>SSC GD: /); for (const s of ['ssc-gd-2026', 'ssc-gd-2027', 'ssc-gd-2027-result']) { assert.ok(hub.includes(`href="/${s}/"`)); assert.ok(files.get(s + '/index.html').toString().includes('href="/pariksha/ssc-gd/"')); } assert.ok(!files.has('pariksha/akela/index.html')); assert.ok(files.get('sitemap.xml').toString().includes('/pariksha/ssc-gd/'));
  for (const [f, b] of files) if (f.endsWith('.html')) assert.ok(!/FAQPage|HowTo"|SearchAction|JobPosting/.test(b.toString()), f);
  assert.ok(!files.get('robots.txt').toString().includes('/search/')); assert.ok(files.get('search/index.html').toString().includes('noindex, follow'));
});
test('ads: only in posts, fewer in short ones, never beside a button, the list of links or the calendar reminder', (t) => {
  const m = made(t, true, 6), page = m.files.get('test-board-clerk/index.html').toString(), n = (s) => s.split('class="adsbygoogle"').length - 1;
  for (const [f, b] of m.files) if (f.endsWith('.html')) { const k = n(b.toString()); assert.ok(k <= 3, f); if (!b.toString().includes('<article class="post"')) assert.equal(k, 0, f); }
  assert.equal(n(page), 1); assert.match(page, /data-tag-for-age-treatment="2"/); assert.ok(!page.includes('data-full-width-responsive'));
  const long = 'शब्द '.repeat(700), full = { fees: [{ label: 'सब', amount: '₹100' }], tables: [{ title: 'क', head: ['अ'], rows: [['ब']] }], body: long, faq: [{ q: 'क', a: 'ख' }] }, spots = (o) => [...adSpots(cleanPost(post(o)))].join();
  assert.equal(spots(full), 'postTop,postMid,postEnd'); assert.equal(spots({ ...full, body: 'शब्द '.repeat(400) }), 'postTop,postMid'); assert.equal(spots({ ...full, faq: [] }), 'postTop,postMid'); assert.equal(spots({ ...full, fees: [] }), 'postMid,postEnd'); assert.equal(spots({ summary: long }), ''); assert.equal(spots({ ...full, body: '', tables: [{ title: 'क', head: ['अ'], rows: Array.from({ length: 100 }, () => ['ब '.repeat(8)]) }] }), 'postTop,postEnd');
  const ad = /<aside class="ad"[\s\S]*?<\/aside>/.exec(page)[0], put = (x) => scan(m, [['test-board-clerk/index.html', x]]).length; assert.equal(put(page), 0);
  assert.ok(put(page.replace(ad, '').replace('<section aria-labelledby="h-links">', ad + '<section aria-labelledby="h-links">')), 'above the links'); assert.ok(put(page.replace(ad, ad.repeat(4))), 'too many'); const home = m.files.get('index.html').toString(); assert.ok(scan(m, [['index.html', home.replace('</main>', ad + '</main>')]]).length, 'home');
});
test('the list of vacancies: only checked addresses, known values and our own pages get through the scan', (t) => {
  const row = { id: 'x-clerk-2026', org: 'Test Office', orgHi: 'जाँच विभाग', title: 'Clerk', titleHi: 'क्लर्क भर्ती', posts: 3, state: 'bihar', quals: ['12th'], kind: 'contract', level: 'village', place: 'ब्लॉक सरैया', applyStart: '2026-12-01', applyEnd: '2027-01-20', notice: 'https://x.bihar.gov.in/n.pdf', apply: '', mode: 'offline', note: '', checkedOn: TODAY };
  const root = sandbox(t, { posts: [post()] }), { files, warnings } = build({ root, production: true, write: false, today: TODAY, vacancies: [cleanVacancy(row), cleanVacancy({ ...row, id: 'bad-host', notice: 'https://evil.example/n.pdf' })] }), site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), base = new URL(site.url).origin;
  const f = [...files.keys()].find((x) => x.startsWith('assets/bharti.')), all = JSON.parse(files.get(f).toString()), see = (l) => scanFiles(new Map([...files, [f, Buffer.from(typeof l === 'string' ? l : JSON.stringify(l))]]), { site, base }).problems;
  assert.deepEqual(see(all), []); assert.ok(warnings.some((w) => w.includes('bad-host'))); assert.ok(!files.get(f).toString().includes('evil.example')); const v = all.find((x) => x.i === 'x-clerk-2026'); assert.equal(v.l, 'village'); assert.match(files.get('sabhi-bharti/index.html').toString(), /id="v-x-clerk-2026"/); assert.match(files.get('state/bihar/index.html').toString(), /पंचायत, वार्ड, आँगनवाड़ी <i>1<\/i>/);
  for (const x of [{ u: 'https://evil.example/' }, { a: 'https://bihar.gov.in.evil.example/' }, { u: 'javascript:alert(1)' }, { u: 'http://x.bihar.gov.in/' }, { s: 'mars' }, { l: 'moon' }, { k: 'job' }, { q: [] }, { q: ['mba'] }, { e: 'soon' }, { g: '//evil.example/' }, { g: '/no-such-page/' }, { t: '<img src=x>' }, { extra: 'x' }, { n: '3' }, { i: 'A b' }]) assert.ok(see([{ ...v, ...x }]).length, JSON.stringify(x));
  assert.ok(see('{').length); assert.ok(see('{}').length);
});

test('a foreign code of a search engine, a second one, and content that does not fit its file name are refused', (t) => {
  const m = made(t, false, 6); m.site.googleVerification = 'OWNER'; const home = m.files.get('index.html').toString(), tag = (c) => `<meta name="google-site-verification" content="${c}">`, put = (x) => scan(m, [['index.html', home.replace('</head>', x + '</head>')]]);
  assert.deepEqual(put(tag('OWNER')), []); assert.ok(put(tag('ATTACKER')).length); assert.ok(put(tag('OWNER') + tag('OWNER')).length); assert.ok(put('<meta name="msvalidate.01" content="X">').length);
  for (const f of [...m.files.keys()].filter((x) => /^assets\/(app|style)\./.test(x))) assert.ok(scan(m, [[f, m.files.get(f).toString() + '\n']]).length, f);
});

test('sites with a virus warning or in other hands: never official, never in the list, and any link to them stops publishing', async (t) => {
  const { officialKind, unsafe } = await import('../src/lib/taxonomy.mjs'), { checkVacancy } = await import('../src/lib/vacancies.mjs');
  for (const h of ['zposmanabad.gov.in', 'www.zposmanabad.gov.in', 'da.alagappauniversity.ac.in', 'mspcl.in', 'cghealthuniv.com']) { assert.equal(officialKind(h, ['mspcl.in', 'alagappauniversity.ac.in', 'cghealthuniv.com']), null, h); assert.match(unsafe(h), /लिंक न लगाएँ/); }
  for (const h of ['patna.nic.in', 'notmspcl.in', 'mspcl.in.example.com', '']) assert.equal(unsafe(h), '', h); assert.equal(officialKind('patna.nic.in'), 'gov');
  const row = { id: 'x', org: 'Test', orgHi: 'जाँच', title: 'Clerk', titleHi: 'क्लर्क', posts: 1, state: 'bihar', quals: ['12th'], kind: 'regular', applyEnd: '2027-02-01', notice: 'https://zposmanabad.gov.in/n.pdf', mode: 'offline', checkedOn: '2027-01-01' };
  assert.match(checkVacancy(cleanVacancy(row), { today: TODAY }).errors.join(), /वायरस की चेतावनी/);
  // a source is only a remark in the panel; here the scan has to stop it
  const dir = sandbox(t, { posts: [post({ sources: [{ name: 'नोटिस', url: 'https://bpsc.bihar.gov.in/n.pdf' }, { name: 'दूसरा', url: 'https://zposmanabad.gov.in/x' }] })] }), r = build({ root: dir, today: TODAY, production: true, write: false }), site = JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8'));
  assert.ok(scanFiles(r.files, { site, base: new URL(site.url).origin, listed: ['zposmanabad.gov.in'] }).problems.some((p) => /zposmanabad\.gov\.in पर वायरस/.test(p)));
});
