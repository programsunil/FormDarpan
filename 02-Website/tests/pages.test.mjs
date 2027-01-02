import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from '../build.mjs';
import { sandbox, post, TODAY, ROOT } from './helpers.mjs';
import { cleanPost, checkPost } from '../src/lib/content.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { visit, LISTS } from './phone.mjs';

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
  assert.match(read(dir, 'sitemap.xml'), /https:\/\/test-portal\.in\/test-board-clerk\//); assert.ok(!/\/search\//.test(read(dir, 'sitemap.xml'))); assert.match(read(dir, 'feed.xml'), /<language>en<\/language>/);
});
test('hostile text in every field is shown as text only', (t) => {
  for (const k of ['title', 'shortTitle']) { const d = sandbox(t, { posts: [post({ [k]: 'Bad ' + EVIL })] }); assert.throws(() => build({ root: d, write: false, today: TODAY }), /cannot hold < or >/); }
  const dir = sandbox(t, { posts: [post({ subtitle: EVIL, org: EVIL, advtNo: EVIL, summary: EVIL.repeat(3), feeNote: EVIL, fees: [{ label: EVIL, amount: EVIL }], otherDates: [{ label: EVIL, text: EVIL }], tables: [{ title: EVIL, head: [EVIL], rows: [[EVIL]] }], selection: [EVIL], howTo: [EVIL], documents: [EVIL], body: `## ${EVIL}\n${EVIL}\n- ${EVIL}`, faq: [{ q: EVIL, a: EVIL }], links: [{ kind: 'apply', label: EVIL, url: 'https://bpsc.bihar.gov.in/' }], sources: [{ name: EVIL, url: 'https://bpsc.bihar.gov.in/' }], changes: [{ on: '2027-01-03', text: EVIL }], age: { note: EVIL } })] });
  build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  for (const f of walk(join(dir, 'dist')).filter((x) => /\.(html|xml)$/.test(x))) { const s = readFileSync(f, 'utf8'); assert.ok(!s.includes('<script>alert') && !s.includes('<img src=x'), f); }
});
test('the day of the notice stands beside its source and passes the scan; a source without it looks as before', (t) => {
  const src = [{ name: 'First', url: 'https://bpsc.bihar.gov.in/a.pdf', date: '2026-12-30' }, { name: 'Second', url: 'https://bpsc.bihar.gov.in/b.pdf' }], dir = sandbox(t, { posts: [post({ sources: src })] }), { files } = build({ root: dir, write: false, production: true, today: TODAY });
  const li = [.../<h2 id="h-src">[\s\S]*?<\/ul>/.exec(files.get('test-board-clerk/index.html').toString())[0].matchAll(/<\/a> ([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(li, ['<small><span class="lc">bpsc.bihar.gov.in</span>, date of the notice: <time datetime="2026-12-30">30 December 2026</time></small>', '<small><span class="lc">bpsc.bihar.gov.in</span></small>']);
  const site = JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8')); assert.deepEqual(scanFiles(files, { site, base: new URL(site.url).origin }).problems, []);
  const bad = sandbox(t, { posts: [post({ sources: [{ ...src[0], date: '2027-02-31' }] })] }); assert.throws(() => build({ root: bad, write: false, today: TODAY }), /date printed on the notice/);
});

test('progress line: no "date still to come" for a stage that is already over', (t) => {
  const none = { applyStart: '', applyEnd: '', feeEnd: '', correctionEnd: '', admitDate: '', examDate: '', resultDate: '' };
  const mk = (slug, type, dates) => post({ slug, type, title: `Test Board ${slug}`, dates: { ...none, ...dates } });
  const dir = sandbox(t, { posts: [mk('r-over', 'result', { examDate: '2026-01-10', resultDate: '2026-02-10' }), mk('r-ahead', 'admit-card', { admitDate: '2026-01-10', examDate: '2099-01-10' }), mk('r-form', 'job', { applyStart: '2026-01-10', applyEnd: '2099-01-10' }), mk('r-exam', 'job', { applyEnd: '2026-01-10', examDate: '2099-01-10' }), { ...mk('r-iti', 'job', { applyStart: '2026-01-10', applyEnd: '2099-01-10' }), noExam: true }, mk('r-iti-cbt', 'job', { applyEnd: '2099-01-10', admitDate: '2099-02-10' })] });
  build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  const steps = (s) => [...(/<section class="route"[\s\S]*?<\/section>/.exec(read(dir, `${s}/index.html`))?.[0] ?? '').matchAll(/<li[^>]*><b>(?:<a[^>]*>)?([^<]+)[\s\S]*?<span>([^<]*)/g)].map((m) => m[1] + (m[2].includes('not announced') ? '?' : ''));
  assert.deepEqual(steps('r-over'), ['Exam', 'Result']);
  assert.deepEqual(steps('r-ahead'), ['Admit Card', 'Exam', 'Result?']);
  assert.deepEqual(steps('r-form'), ['Form starts', 'Last Date', 'Admit Card?', 'Exam?', 'Result?']);
  assert.deepEqual(steps('r-exam'), ['Last Date', 'Admit Card?', 'Exam', 'Result?']);
  assert.deepEqual(steps('r-iti'), ['Form starts', 'Last Date', 'Merit List?'], 'chosen from marks: nobody waits for an admit card that never comes'); assert.deepEqual(steps('r-iti-cbt'), ['Last Date', 'Admit Card', 'Exam?', 'Result?']); assert.match(checkPost(cleanPost(post({ noExam: true, dates: { examDate: '2099-02-10' } })), { today: TODAY }).errors.join(), /"No written exam" is ticked, but an exam date is written/);
});

test('what the site keeps in the browser stands by name on the cookie page; nothing else is kept', () => {
  const src = join(ROOT, 'src/assets'), all = readdirSync(src).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(src, f), 'utf8')).join('\n'), page = readFileSync(join(ROOT, 'content/pages/cookies-and-ads.md'), 'utf8');
  const keys = new Set([...all.matchAll(/(?:localStorage\.(?:setItem|getItem|removeItem)\(|KEY = |read\(|CACHE = |HELP = )'([\w-]+)'/g)].map((m) => m[1])); assert.deepEqual([...keys].sort(), ['fd-filter', 'fd-list', 'fd-seen', 'help-v1', 'pages-v5', 'saved']); for (const k of keys) assert.ok(page.includes(`| ${k} |`), k); assert.ok(!/document\.cookie|sessionStorage|indexedDB/.test(all));
});
test('the share button is hidden until app.js runs, which shows it and makes it work', async (t) => {
  const dir = sandbox(t, { posts: [post()] }), { files } = build({ root: dir, write: false, today: TODAY }), tag = /<button[^>]*id="share"[^>]*>/.exec(files.get('test-board-clerk/index.html').toString())[0]; assert.match(tag, /\shidden[\s>]/);
  const wa = new URL(/href="(https:\/\/wa\.me\/[^"]+)"/.exec(files.get('test-board-clerk/index.html').toString())[1]).searchParams.get('text').split('\n'); assert.ok(wa.some((l) => l.startsWith('Last Date: '))); assert.ok(wa.at(-1).endsWith('/test-board-clerk/'), 'the facts first, the address last');
  const clicks = [], sent = [], go = { hidden: true, addEventListener: (n, f) => { if (n === 'click') clicks.push(f); } }, main = { dataset: { slug: 'test-board-clerk', title: 'Test' }, addEventListener() {} };
  const box = { addEventListener() {}, setTimeout: () => 0, navigator: { share: async (x) => { sent.push(x.url); } }, localStorage: { getItem: () => null }, location: { hostname: 'test-portal.in', origin: 'https://test-portal.in', pathname: '/test-board-clerk/', protocol: 'https:' }, document: { addEventListener() {}, querySelectorAll: () => [], getElementById: () => null, querySelector: (q) => ({ '#share': go, '.post[data-slug]': main })[q] ?? null } };
  box.window = box; vm.runInNewContext(readFileSync(join(ROOT, 'src/assets/app.js'), 'utf8'), box); assert.equal(go.hidden, false); assert.equal(clicks.length, 1); await clicks[0](); assert.deepEqual(sent, ['https://test-portal.in/test-board-clerk/']);
});
test('practice questions: checked, shown with the answer closed, marked as our own', (t) => {
  const q = { q: 'Capital of Bihar?', options: ['Gaya', 'Patna', 'Ara'], answer: 1, why: 'Patna is the capital.' }, err = (x) => checkPost(cleanPost(post({ practice: [{ ...q, ...x }] })), { today: TODAY }).errors; assert.deepEqual(err({}), []);
  for (const x of [{ answer: 3 }, { answer: '' }, { options: ['one'] }, { options: ['a', 'a'] }, { q: '' }]) assert.ok(err(x).length, JSON.stringify(x)); const dir = sandbox(t, { posts: [post({ practice: [q, { ...q, q: EVIL, why: EVIL }] })] }); build({ root: dir, out: join(dir, 'dist'), today: TODAY }); const s = read(dir, 'test-board-clerk/index.html');
  assert.match(s, /<details><summary>See the answer<\/summary><p><b>B: Patna<\/b>/); assert.ok(s.includes('We wrote these 2 questions in our own words. They are not questions released by a commission.')); assert.doesNotMatch(s, /coming (?:paper|exam)/i); assert.ok(!s.includes('<script>alert') && !/<details open/.test(s));
});

const digits = (e) => Number(e.textContent.replace(/[^\d]/g, ''));
/** Built on 5 January: two forms are over by the 8th, two are not. */
const four = (t) => build({ root: sandbox(t, { posts: [['a', 'bihar', '2027-01-06', 100], ['b', 'uttar-pradesh', '2027-01-07', 200], ['c', 'bihar', '2027-01-20', 1200], ['d', 'bihar', '2027-02-20', 40]].map(([slug, state, applyEnd, totalPosts]) => post({ slug: 'test-' + slug, title: 'Test Board ' + slug, state, totalPosts, dates: { applyStart: '2027-01-01', applyEnd } })) }), write: false, today: TODAY }).files;
const inSight = (e) => { for (let x = e; x; x = x.up) if (x.hidden) return false; return true; };

test('the list, opened three days after it was made: every number beside it is about the rows that are still there', async (t) => {
  const files = four(t), page = 'sabhi-bharti/index.html', same = await visit(files, page, TODAY, '', LISTS); assert.equal(digits(same.querySelector('#total')), 4); assert.equal(digits(same.querySelector('#posts')), 1540); assert.ok(same.querySelectorAll('#lv i').every((i) => !i.hidden));
  const d = await visit(files, page, '2027-01-08', '', LISTS), rows = d.querySelectorAll('.rows>li'); assert.equal(rows.length, 2); assert.equal(digits(d.querySelector('#total')), 2); assert.equal(digits(d.querySelector('#posts')), 1240); assert.equal(digits(d.querySelector('#show')), 2);
  assert.deepEqual(d.querySelectorAll('.strip li').filter(inSight).map((x) => [x.dataset.m, digits(x.querySelector('i'))]), [['Jan', 1], ['Feb', 1]], 'days that are over are gone, and the month still has its name');
  assert.deepEqual(d.querySelectorAll('#lv i').filter(inSight).map(digits), [], 'the numbers of the levels are not known without the whole list'); assert.equal(d.querySelectorAll('#sift label i').length, 0); assert.ok(d.querySelectorAll('#sift option').every((o) => !/\d/.test(o.textContent))); assert.doesNotMatch(d.title, /: 4 /);
  const one = await visit(files, page, '2027-01-08', '#state=bihar', LISTS); assert.equal(one.querySelectorAll('.rows>li').length, 2); assert.equal(digits(one.querySelector('#total')), 2); assert.equal(digits(one.querySelector('#posts')), 1240); const levels = one.querySelectorAll('#lv i'); assert.ok(levels.every(inSight), 'with the whole list the numbers are back'); assert.equal(digits(levels[0]), 2);
});
test('home and state page, opened three days later: no number of the day they were made is left without its day', async (t) => {
  const files = four(t), home = await visit(files, 'index.html', '2027-01-08'), was = await visit(files, 'index.html', TODAY); assert.ok(was.querySelectorAll('.omr span,.steps5 a b,.states a b').some(inSight)); assert.match(was.querySelector('.soon a.more').textContent, /4/);
  assert.equal(home.querySelectorAll('.omr span,.steps5 a b,.states a b,.soon .sub').filter(inSight).length, 0); assert.equal(home.querySelector('.soon a.more').textContent, 'See all Jobs'); for (const h of ['.steps5 h2', '.states h2']) { assert.ok(home.querySelector(h + ' b').hidden === false, h + ': only numbers go, the heading keeps its name'); assert.doesNotMatch(home.querySelector(h).textContent, /\d/); } assert.equal(home.querySelector('.hero .now').textContent, '4 government jobs were open on 5 January'); assert.equal(home.querySelectorAll('.omr small').filter(inSight).length, 0, 'no "Jobs" without its number');
  const count = (d) => d.querySelectorAll('.lvl').map((s) => [digits(s.querySelector('h2 i')), s.querySelectorAll('.rows>li').length]), state = 'state/bihar/index.html'; for (const day of [TODAY, '2027-01-08']) { const d = await visit(files, state, day), l = count(d); for (const [said, there] of l) assert.equal(said, there, day); assert.equal(digits(d.querySelector('.ph p')), l.reduce((a, [n]) => a + n, 0), day + ', the sentence under the heading'); }
  const none = await visit(files, 'state/uttar-pradesh/index.html', '2027-01-08'); assert.equal(none.querySelectorAll('.rows>li').length, 0); assert.match(none.querySelector('.lvl .empty').textContent, /is over/); assert.equal(none.querySelectorAll('.lvl h2 i').filter(inSight).length, 0); assert.ok(!inSight(none.querySelector('.ph p')), 'nothing is open any more, so nothing is said to be'); assert.doesNotMatch(none.querySelector('.lvl .empty').textContent, /full list/, 'this page had them all');
});
test('a page that carries only the first 100 forms, opened when these are over: the total stays right, and it says that the full list has more', async (t) => {
  const all = Array.from({ length: 120 }, (_, i) => post({ slug: 'test-' + (i + 100), title: 'Test Board ' + (i + 100), totalPosts: 1000 - i, dates: { applyStart: '2027-01-01', applyEnd: i < 3 ? '2027-01-06' : i < 100 ? '2027-01-07' : '2027-01-20' } })), { files } = build({ root: sandbox(t, { posts: all }), write: false, today: TODAY }), state = 'state/bihar/index.html';
  for (const [day, open, there] of [[TODAY, 120, 100], ['2027-01-07', 117, 97]]) { const d = await visit(files, state, day); assert.equal(digits(d.querySelector('.ph p')), open, day); assert.equal(d.querySelectorAll('.rows>li').length, there, day); assert.equal(d.querySelectorAll('.lvl .empty').length, 0); assert.deepEqual(d.querySelectorAll('.lvl h2 i').map(digits), [open], day + ': the number of the level is that of the state, not of the rows on the page'); assert.match(d.querySelector('.lvl .rest').textContent, /The rest is in the full list/); }
  for (const page of [state, 'yogyata/12th/index.html', 'latest-jobs/index.html', 'last-date/index.html']) { const d = await visit(files, page, '2027-01-08'), more = d.querySelector('a.more'); assert.equal(d.querySelectorAll('.rows>li').length, 0, page); assert.match(d.querySelector('.lvl .empty').textContent, /^The last date of the jobs shown here is over\. The full list has more\.$/, page); assert.ok(inSight(more), page); assert.match(more.getAttribute('href'), /^\/sabhi-bharti\//, page); if (page === state) { assert.ok(!inSight(d.querySelector('.ph p')), 'how many of the others are open is not known here'); assert.equal(d.querySelectorAll('.lvl .rest').length, 0); assert.equal(d.querySelectorAll('.lvl h2 i').filter(inSight).length, 0); } }
  const own = await visit(files, 'test-150/index.html', '2027-01-08'), side = own.querySelectorAll('.lvl').find((s) => /^More Bihar Jobs/.test(s.querySelector('h2').textContent)); assert.match(side.querySelector('.empty').textContent, /The full list has more/, 'five of 120 are not all of them'); assert.equal(side.querySelector('a.more').getAttribute('href'), '/state/bihar/');
});
test('every page, opened one day later: app.js runs to its last line, also on a post whose form had not opened yet', async (t) => {
  const page = 'test-kal/index.html', { files } = build({ root: sandbox(t, { posts: [post(), post({ slug: 'test-kal', title: 'Test Board Kal', dates: { applyStart: '2027-01-10', applyEnd: '2027-01-30' } })] }), write: false, today: TODAY }); assert.match(files.get(page).toString(), /class="big soon"/);
  for (const day of [TODAY, '2027-01-06', '2027-01-12']) { const d = await visit(files, page, day); for (const q of ['#share', '[data-save]', '[data-ics]']) assert.equal(d.querySelector(q).hidden, false, q + ' ' + day); assert.equal(d.worker, '/sw.js', day); }
  for (const f of files.keys()) if (f.endsWith('.html')) assert.equal((await visit(files, f, '2027-01-06')).worker, '/sw.js', f);
});
test('a phone whose clock is behind the day the page was made counts from that day, in the page and in the list', async (t) => {
  const files = four(t), left = (d) => d.querySelectorAll('.d[data-end]').map((c) => c.querySelector('b').textContent); const want = ['1', '2', '15', '46'];
  for (const day of [TODAY, '2026-12-20', '2020-01-01']) { assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', day, '', LISTS)), want, day); assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', day, '#within=', LISTS)), want, day + ', rows drawn by the phone'); const p = await visit(files, 'test-c/index.html', day); assert.equal(p.querySelector('.big b').textContent, '15', day); assert.equal(p.querySelector('.chip').textContent, '15 days left', day); }
  assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', '2027-01-08', '', LISTS)), ['12', '43'], 'a later day counts as before'); assert.match(files.get('test-c/index.html').toString(), /This page was made on <time datetime="2027-01-05">5 January 2027<\/time>\./); assert.doesNotMatch(files.get('privacy-policy/index.html').toString(), /This page was made on/, 'a page without days does not change every day');
});
test('the calendar button goes when the last date is over: on a new build, and on an old page opened later', async (t) => {
  const make = (today) => build({ root: sandbox(t, { posts: [post()] }), write: false, today }).files, page = 'test-board-clerk/index.html', files = make(TODAY), there = async (f, day) => (await visit(f, page, day)).querySelector('[data-ics]');
  assert.equal((await there(files, TODAY)).hidden, false); assert.ok(await there(files, '2027-01-20'), 'the last day itself is still a day'); assert.ok(!(await there(files, '2027-01-21'))); assert.ok((await visit(files, page, '2027-01-21')).querySelector('[data-save]'), 'keeping the post still works');
  assert.match(make('2027-01-20').get(page).toString(), /data-ics/); assert.doesNotMatch(make('2027-01-21').get(page).toString(), /data-ics/);
});
test('a post about an answer key, a result or an admit card names the day only when it is known, and never calls it missing', (t) => {
  const page = (type, dates) => { const p = post({ type, dates: { applyStart: '', applyEnd: '', examDate: '2027-01-02', ...dates } }); return build({ root: sandbox(t, { posts: [p] }), write: false, today: TODAY }).files.get(`${p.slug}/index.html`).toString(); };
  for (const [type, key, word] of [['answer-key', 'resultDate', 'Answer Key'], ['result', 'resultDate', 'Result'], ['admit-card', 'admitDate', 'Admit Card']]) {
    const box = (s) => /<dl class="nums"[\s\S]*?<\/dl>/.exec(s)?.[0] ?? s.slice(s.indexOf('class="nums"'), s.indexOf('class="nums"') + 900);
    assert.doesNotMatch(page(type, {}), /not announced|still to come/, type); assert.ok(!box(page(type, {})).includes(`>${word}<`), type);
    const known = box(page(type, { [key]: type === 'admit-card' ? '2026-12-30' : '2027-01-04' })); assert.ok(known.includes(`>${word}<`), type); assert.match(known, type === 'admit-card' ? /30 December 2026/ : /4 January 2027/);
  }
});
test('a paper form is never called "Apply Online": the row says "Form", in the page and in the list the browser draws, and a closed or cancelled post says "How to Apply"', async (t) => {
  const row = (id, mode) => ({ id, org: 'Test', title: `Clerk ${id}`, posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode, applyEnd: '2027-02-01', notice: `https://ssc.gov.in/${id}.pdf`, apply: `https://ssc.gov.in/${id}`, checkedOn: '2027-01-02' });
  const files = build({ root: sandbox(t, { posts: [post({ cancelled: true, howTo: ['one'] })] }), vacancies: [row('kagaz', 'offline'), row('net', 'online')], write: false, today: TODAY }).files, page = 'sabhi-bharti/index.html', words = (d, id) => d.querySelectorAll('.rows>li').find((l) => l.id === 'v-' + id).querySelectorAll('.l a').map((a) => a.textContent);
  for (const hash of ['', '#state=bihar']) { const d = await visit(files, page, TODAY, hash, LISTS); assert.deepEqual(words(d, 'kagaz'), ['Notice', 'Form'], hash); assert.deepEqual(words(d, 'net'), ['Notice', 'Apply'], hash); }
  const own = files.get('test-board-clerk/index.html').toString(); assert.match(own, /<b>How to Apply<\/b>/); assert.doesNotMatch(own.slice(own.indexOf('<main')), /Apply Online/);
  const app = readFileSync(join(ROOT, 'src/assets/app.js'), 'utf8'); assert.match(app, /Form: 'See the form'/); assert.match(app, /'Form'\) \? 'Offline' : 'Online'/);
});
test('an age limit that stands in words, or that there is none: page and finder send the reader to the words and claim nothing', async (t) => {
  const none = { min: 30, max: null, note: 'There is no upper age limit.' }, { files } = build({ root: sandbox(t, { posts: [post({ age: none }), post({ slug: 'test-both', title: 'Test Board Both', age: { min: 18, max: 30, note: 'Relaxation by the rules.' } })] }), write: false, today: TODAY }), text = files.get('test-board-clerk/index.html').toString();
  assert.match(text, /30 <i>years or older; read the details below<\/i>/); assert.doesNotMatch(text, /limit is (?:written|given|stated) below/); const index = JSON.parse(files.get('search-index.json')); assert.deepEqual(index.map((p) => [p.s, !!p.y]).sort(), [['test-board-clerk', true], ['test-both', false]]);
  const said = /p\.y\) li\.append\(make\('small', 'edge', '([^']+)'/.exec(readFileSync(join(ROOT, 'src/assets/finder.js'), 'utf8'))[1]; assert.equal(said, 'The full age rule is in the post, read it there before you fill in the form.');
});
test('a row of the list that is too long is named by the build; an apprentice post without the mark is asked about', (t) => {
  const row = { id: 'lamba', org: 'Test', title: 'Clerk', posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode: 'offline', applyEnd: '2027-02-01', notice: 'https://ssc.gov.in/n.pdf', checkedOn: '2027-01-02', note: 'x'.repeat(400) }, dir = sandbox(t, { posts: [] }); writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ items: [row] })); assert.match(build({ root: dir, write: false, today: TODAY }).warnings.join(), /Job list, lamba: would not be shown completely: note: 400/);
  const asks = (o) => checkPost(cleanPost(post({ title: 'Railway Apprentice Online Form 2027', dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20' }, ...o })), { today: TODAY }).warnings.filter((w) => /If there is no written exam/.test(w)).length; assert.deepEqual([asks({}), asks({ noExam: true }), asks({ dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20', examDate: '2027-03-01' } }), asks({ title: 'Railway Group D Online Form 2027' })], [1, 0, 0, 0]);
});
test('search words: a short name is added to a page, not to what was typed; an ending belongs to its number, initials do not', () => {
  const box = { document: {}, navigator: {}, Intl, URL, AbortSignal: { timeout: () => null } }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src/assets/lookup.js'), 'utf8') + ';this.L = Lookup;', box); const { plain, words, hits } = box.L, finds = (typed, text) => hits(plain(text), words(typed));
  assert.ok(finds('bpsc cce', 'BPSC 72nd Combined Competitive Examination')); assert.ok(finds('jharkhand combined competitive exam', 'Jharkhand Para-Medical Combined Entrance Competitive Examination')); assert.ok(finds('72 nd bpsc', 'BPSC 72nd CCE')); assert.ok(finds('71 st bpsc', '71st BPSC')); assert.ok(finds('12 th pass', '12th pass'));
  assert.ok(finds('svnit professor st', 'SVNIT Professor, 1 ST, 3 ST posts')); assert.ok(finds('tamil nadu v o c agriculture college', 'Tamil Nadu 6-1-2027 V.O.C. Agriculture College')); assert.ok(!finds('cce', 'success rate'));
});
