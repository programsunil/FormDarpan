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
  assert.deepEqual(li, ['<small>bpsc.bihar.gov.in, Notice की तारीख: <time datetime="2026-12-30">30 दिसंबर 2026</time></small>', '<small>bpsc.bihar.gov.in</small>']);
  const site = JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8')); assert.deepEqual(scanFiles(files, { site, base: new URL(site.url).origin }).problems, []);
  const bad = sandbox(t, { posts: [post({ sources: [{ ...src[0], date: '2027-02-31' }] })] }); assert.throws(() => build({ root: bad, write: false, today: TODAY }), /नोटिस पर छपी तारीख/);
});

test('progress line: no "date still to come" for a stage that is already over', (t) => {
  const none = { applyStart: '', applyEnd: '', feeEnd: '', correctionEnd: '', admitDate: '', examDate: '', resultDate: '' };
  const mk = (slug, type, dates) => post({ slug, type, title: `Test Board ${slug}`, dates: { ...none, ...dates } });
  const dir = sandbox(t, { posts: [mk('r-over', 'result', { examDate: '2026-01-10', resultDate: '2026-02-10' }), mk('r-ahead', 'admit-card', { admitDate: '2026-01-10', examDate: '2099-01-10' }), mk('r-form', 'job', { applyStart: '2026-01-10', applyEnd: '2099-01-10' }), mk('r-exam', 'job', { applyEnd: '2026-01-10', examDate: '2099-01-10' }), { ...mk('r-iti', 'job', { applyStart: '2026-01-10', applyEnd: '2099-01-10' }), noExam: true }, mk('r-iti-cbt', 'job', { applyEnd: '2099-01-10', admitDate: '2099-02-10' })] });
  build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  const steps = (s) => [...(/<section class="route"[\s\S]*?<\/section>/.exec(read(dir, `${s}/index.html`))?.[0] ?? '').matchAll(/<li[^>]*><b>(?:<a[^>]*>)?([^<]+)[\s\S]*?<span>([^<]*)/g)].map((m) => m[1] + (m[2].includes('आनी बाकी') ? '?' : ''));
  assert.deepEqual(steps('r-over'), ['Exam', 'Result']);
  assert.deepEqual(steps('r-ahead'), ['Admit Card', 'Exam', 'Result?']);
  assert.deepEqual(steps('r-form'), ['Form शुरू', 'Last Date', 'Admit Card?', 'Exam?', 'Result?']);
  assert.deepEqual(steps('r-exam'), ['Last Date', 'Admit Card?', 'Exam', 'Result?']);
  assert.deepEqual(steps('r-iti'), ['Form शुरू', 'Last Date', 'Merit List?'], 'chosen from marks: nobody waits for an admit card that never comes'); assert.deepEqual(steps('r-iti-cbt'), ['Last Date', 'Admit Card', 'Exam?', 'Result?']); assert.match(checkPost(cleanPost(post({ noExam: true, dates: { examDate: '2099-02-10' } })), { today: TODAY }).errors.join(), /लिखित परीक्षा नहीं है/);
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
  assert.match(s, /<details><summary>Answer देखें<\/summary><p><b>B: पटना<\/b>/); assert.ok(s.includes('ये 2 सवाल हमने अपने शब्दों में लिखे हैं। ये किसी आयोग के जारी किए हुए सवाल नहीं हैं।')); assert.doesNotMatch(s, /आने वाले पेपर/); assert.ok(!s.includes('<script>alert') && !/<details open/.test(s));
});

/** Just enough of a browser to open a finished page on another day: the page as a tree, the selectors our scripts use, a clock that can be set. */
class El {
  constructor(tag) { this.tag = tag; this.at = {}; this.kids = []; this.up = null; this.on = {}; this.dataset = new Proxy(this, { get: (e, k) => e.at['data-' + String(k)], set: (e, k, v) => { e.at['data-' + k] = String(v); return true; }, deleteProperty: (e, k) => delete e.at['data-' + k] }); }
  get id() { return this.at.id ?? ''; } set id(v) { this.at.id = v; } get className() { return this.at.class ?? ''; } set className(v) { this.at.class = v; } get hidden() { return 'hidden' in this.at; } set hidden(v) { if (v) this.at.hidden = ''; else delete this.at.hidden; }
  get checked() { return 'checked' in this.at; } set checked(v) { if (v) this.at.checked = ''; else delete this.at.checked; } get value() { return this.val ?? this.at.value ?? (this.tag === 'select' ? this.options[0]?.value : '') ?? ''; } set value(v) { this.val = v; } get name() { return this.at.name; }
  get options() { return this.querySelectorAll('option'); } get selectedOptions() { return this.options.filter((o) => o.value === this.value); } get form() { return this.closest('form'); }
  get classList() { const has = () => this.className.split(' ').filter(Boolean), set = (l) => { this.className = l.join(' '); }, add = (c) => set([...new Set([...has(), c])]), remove = (c) => set(has().filter((x) => x !== c)); return { add, remove, contains: (c) => has().includes(c), toggle: (c, w = !has().includes(c)) => { (w ? add : remove)(c); return w; } }; }
  get children() { return this.kids.filter((k) => k instanceof El); } get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; } get firstChild() { return this.kids[0] ?? null; } get parentNode() { return this.up; } get nextElementSibling() { const l = this.up?.children ?? []; return l[l.indexOf(this) + 1] ?? null; }
  get textContent() { return this.kids.map((k) => (k instanceof El ? k.textContent : k)).join(''); } set textContent(t) { this.replaceChildren(String(t)); }
  take(l) { return l.map((k) => { if (!(k instanceof El)) return String(k); k.remove(); k.up = this; return k; }); }
  append(...l) { this.kids.push(...this.take(l)); } replaceChildren(...l) { for (const k of this.children) k.up = null; this.kids = []; this.append(...l); } remove() { if (this.up) { this.up.kids = this.up.kids.filter((k) => k !== this); this.up = null; } }
  after(...l) { const p = this.up, n = p.take(l); p.kids.splice(p.kids.indexOf(this) + 1, 0, ...n); } replaceWith(...l) { this.after(...l); this.remove(); }
  get text() { return this.textContent; } get hash() { return /#.*$/.exec(this.at.href ?? '')?.[0] ?? ''; } getAttribute(n) { return this.at[n] ?? null; } setAttribute(n, v) { this.at[n] = String(v); } removeAttribute(n) { delete this.at[n]; } addEventListener(n, f) { (this.on[n] ??= []).push(f); } getBoundingClientRect() { return { top: 0, bottom: 0 }; }
  is(one) { return [...one.matchAll(/:not\(([^)]+)\)|(:checked)|\[([\w-]+)(?:=([^\]]*))?\]|\.([\w-]+)|#([\w-]+)|([\w]+)/g)].every(([, not, tick, a, v, c, id, tag]) => (not ? !this.is(not) : tick ? this.checked : a ? a in this.at && (v === undefined || this.at[a] === v) : c ? this.classList.contains(c) : id ? this.id === id : this.tag === tag)); }
  matches(q) { return q.split(',').some((s) => { const parts = s.trim().replace(/\s*>\s*/g, ' >').split(' '); const go = (e, i) => { if (!e?.is || !e.is(parts[i].replace('>', ''))) return false; if (!i) return true; if (parts[i][0] === '>') return go(e.up, i - 1); for (let u = e.up; u; u = u.up) if (go(u, i - 1)) return true; return false; }; return go(this, parts.length - 1); }); }
  closest(q) { let e = this; while (e && !e.matches(q)) e = e.up; return e; } under() { return this.children.flatMap((k) => [k, ...k.under()]); } querySelectorAll(q) { return this.under().filter((e) => e.matches(q)); } querySelector(q) { return this.querySelectorAll(q)[0] ?? null; }
}
const tree = (s) => {
  const top = new El('#'), plain = (t) => t.replace(/&(quot|amp|lt|gt|#39);/g, (_, k) => ({ quot: '"', amp: '&', lt: '<', gt: '>', '#39': "'" })[k]); let here = top;
  for (const [, shut, tag, at, text] of s.replace(/<!doctype[^>]*>|<script[\s\S]*?<\/script>/g, '').matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/g)) {
    if (text) { here.kids.push(plain(text)); continue; } if (shut) { while (here.tag !== tag) here = here.up; here = here.up; continue; }
    const e = new El(tag); for (const [, n, v = ''] of at.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) e.at[n] = plain(v); here.append(e); if (e.name && e.closest('form') && !(e.name in e.form)) e.form[e.name] = e; if (!/^(meta|link|input|br|img)$/.test(tag) && !at.endsWith('/')) here = e;
  } return top;
};
/** Opens a page of the build on `day`, 9 o'clock in India, with what stands behind #, and lets its scripts run. */
async function visit(files, page, day, hash = '', scripts = ['app.js']) {
  const doc = tree(files.get(page).toString()), now = Date.parse(day + 'T03:30:00Z'), Clock = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
  Object.assign(doc, { createElement: (t) => new El(t), getElementById: (id) => doc.querySelector('#' + id), title: doc.querySelector('title').textContent });
  const box = { document: doc, Date: Clock, URLSearchParams, URL, console, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, scrollTo() {}, navigator: { onLine: true, serviceWorker: { register: async (u) => { doc.worker = u; } } }, history: { replaceState() {} }, localStorage: { getItem: () => null }, location: { search: '', hash, hostname: 'test-portal.in', origin: 'https://test-portal.in', pathname: '/', protocol: 'https:' }, AbortSignal: { timeout: () => null }, IntersectionObserver: class { observe() {} disconnect() {} }, fetch: async (u) => ({ ok: true, json: async () => JSON.parse(files.get(u.slice(1)).toString()) }) }; box.window = box;
  vm.createContext(box); for (const s of scripts) vm.runInContext(readFileSync(join(ROOT, 'src/assets', s), 'utf8'), box); await new Promise((r) => { setTimeout(r, 20); }); return doc;
}
const LISTS = ['app.js', 'lookup.js', 'list.js'], digits = (e) => Number(e.textContent.replace(/[^\d]/g, ''));
/** Built on 5 January: two forms are over by the 8th, two are not. */
const four = (t) => build({ root: sandbox(t, { posts: [['a', 'bihar', '2027-01-06', 100], ['b', 'uttar-pradesh', '2027-01-07', 200], ['c', 'bihar', '2027-01-20', 1200], ['d', 'bihar', '2027-02-20', 40]].map(([slug, state, applyEnd, totalPosts]) => post({ slug: 'test-' + slug, title: 'Test Board ' + slug, state, totalPosts, dates: { applyStart: '2027-01-01', applyEnd } })) }), write: false, today: TODAY }).files;
const inSight = (e) => { for (let x = e; x; x = x.up) if (x.hidden) return false; return true; };

test('the list, opened three days after it was made: every number beside it is about the rows that are still there', async (t) => {
  const files = four(t), page = 'sabhi-bharti/index.html', same = await visit(files, page, TODAY, '', LISTS); assert.equal(digits(same.querySelector('#total')), 4); assert.equal(digits(same.querySelector('#posts')), 1540); assert.ok(same.querySelectorAll('#lv i').every((i) => !i.hidden));
  const d = await visit(files, page, '2027-01-08', '', LISTS), rows = d.querySelectorAll('.rows>li'); assert.equal(rows.length, 2); assert.equal(digits(d.querySelector('#total')), 2); assert.equal(digits(d.querySelector('#posts')), 1240); assert.equal(digits(d.querySelector('#show')), 2);
  assert.deepEqual(d.querySelectorAll('.strip li').filter(inSight).map((x) => [x.dataset.m, digits(x.querySelector('i'))]), [['जनवरी', 1], ['फ़रवरी', 1]], 'days that are over are gone, and the month still has its name');
  assert.deepEqual(d.querySelectorAll('#lv i').filter(inSight).map(digits), [], 'the numbers of the levels are not known without the whole list'); assert.equal(d.querySelectorAll('#sift label i').length, 0); assert.ok(d.querySelectorAll('#sift option').every((o) => !/\d/.test(o.textContent))); assert.doesNotMatch(d.title, /: 4 /);
  const one = await visit(files, page, '2027-01-08', '#state=bihar', LISTS); assert.equal(one.querySelectorAll('.rows>li').length, 2); assert.equal(digits(one.querySelector('#total')), 2); assert.equal(digits(one.querySelector('#posts')), 1240); const levels = one.querySelectorAll('#lv i'); assert.ok(levels.every(inSight), 'with the whole list the numbers are back'); assert.equal(digits(levels[0]), 2);
});
test('home and state page, opened three days later: no number of the day they were made is left without its day', async (t) => {
  const files = four(t), home = await visit(files, 'index.html', '2027-01-08'), was = await visit(files, 'index.html', TODAY); assert.ok(was.querySelectorAll('.omr span,.steps5 a b,.states a b').some(inSight)); assert.match(was.querySelector('.soon a.more').textContent, /4/);
  assert.equal(home.querySelectorAll('.omr span,.steps5 a b,.states a b,.soon .sub').filter(inSight).length, 0); assert.equal(home.querySelector('.soon a.more').textContent, 'सभी Jobs देखें'); for (const h of ['.steps5 h2', '.states h2']) { assert.ok(home.querySelector(h + ' b').hidden === false, h + ': only numbers go, the heading keeps its English half'); assert.doesNotMatch(home.querySelector(h).textContent, /\d/); } assert.equal(home.querySelector('.hero h1').textContent, '4 Jobs खुली थीं5 जनवरी को');
  const count = (d) => d.querySelectorAll('.lvl').map((s) => [digits(s.querySelector('h2 i')), s.querySelectorAll('.rows>li').length]), state = 'state/bihar/index.html'; for (const day of [TODAY, '2027-01-08']) { const d = await visit(files, state, day), l = count(d); for (const [said, there] of l) assert.equal(said, there, day); assert.equal(digits(d.querySelector('.ph p')), l.reduce((a, [n]) => a + n, 0), day + ', the sentence under the heading'); }
  const none = await visit(files, 'state/uttar-pradesh/index.html', '2027-01-08'); assert.equal(none.querySelectorAll('.rows>li').length, 0); assert.match(none.querySelector('.lvl .empty').textContent, /निकल चुकी है/); assert.equal(none.querySelectorAll('.lvl h2 i').filter(inSight).length, 0); assert.ok(!inSight(none.querySelector('.ph p')), 'nothing is open any more, so nothing is said to be'); assert.doesNotMatch(none.querySelector('.lvl .empty').textContent, /पूरी List/, 'this page had them all');
});
test('a page that carries only the first 100 forms, opened when these are over: the total stays right, and it says that the full list has more', async (t) => {
  const all = Array.from({ length: 120 }, (_, i) => post({ slug: 'test-' + (i + 100), title: 'Test Board ' + (i + 100), totalPosts: 1000 - i, dates: { applyStart: '2027-01-01', applyEnd: i < 3 ? '2027-01-06' : i < 100 ? '2027-01-07' : '2027-01-20' } })), { files } = build({ root: sandbox(t, { posts: all }), write: false, today: TODAY }), state = 'state/bihar/index.html';
  for (const [day, open, there] of [[TODAY, 120, 100], ['2027-01-07', 117, 97]]) { const d = await visit(files, state, day); assert.equal(digits(d.querySelector('.ph p')), open, day); assert.equal(d.querySelectorAll('.rows>li').length, there, day); assert.equal(d.querySelectorAll('.lvl .empty').length, 0); assert.deepEqual(d.querySelectorAll('.lvl h2 i').map(digits), [open], day + ': the number of the level is that of the state, not of the rows on the page'); assert.match(d.querySelector('.lvl .rest').textContent, /बाकी Jobs पूरी List में/); }
  for (const page of [state, 'yogyata/12th/index.html', 'latest-jobs/index.html', 'last-date/index.html']) { const d = await visit(files, page, '2027-01-08'), more = d.querySelector('a.more'); assert.equal(d.querySelectorAll('.rows>li').length, 0, page); assert.match(d.querySelector('.lvl .empty').textContent, /निकल चुकी है। और खुली Jobs पूरी List में हैं।$/, page); assert.ok(inSight(more), page); assert.match(more.getAttribute('href'), /^\/sabhi-bharti\//, page); if (page === state) { assert.ok(!inSight(d.querySelector('.ph p')), 'how many of the others are open is not known here'); assert.equal(d.querySelectorAll('.lvl .rest').length, 0); assert.equal(d.querySelectorAll('.lvl h2 i').filter(inSight).length, 0); } }
  const own = await visit(files, 'test-150/index.html', '2027-01-08'), side = own.querySelectorAll('.lvl').find((s) => /और भर्तियाँ/.test(s.querySelector('h2').textContent)); assert.match(side.querySelector('.empty').textContent, /पूरी List में हैं/, 'five of 120 are not all of them'); assert.equal(side.querySelector('a.more').getAttribute('href'), '/state/bihar/');
});
test('every page, opened one day later: app.js runs to its last line, also on a post whose form had not opened yet', async (t) => {
  const page = 'test-kal/index.html', { files } = build({ root: sandbox(t, { posts: [post(), post({ slug: 'test-kal', title: 'Test Board Kal', dates: { applyStart: '2027-01-10', applyEnd: '2027-01-30' } })] }), write: false, today: TODAY }); assert.match(files.get(page).toString(), /class="big soon"/);
  for (const day of [TODAY, '2027-01-06', '2027-01-12']) { const d = await visit(files, page, day); for (const q of ['#share', '[data-save]', '[data-ics]']) assert.equal(d.querySelector(q).hidden, false, q + ' ' + day); assert.equal(d.worker, '/sw.js', day); }
  for (const f of files.keys()) if (f.endsWith('.html')) assert.equal((await visit(files, f, '2027-01-06')).worker, '/sw.js', f);
});
test('a phone whose clock is behind the day the page was made counts from that day, in the page and in the list', async (t) => {
  const files = four(t), left = (d) => d.querySelectorAll('.d[data-end]').map((c) => c.querySelector('b').textContent); const want = ['कल', '2', '15', '46'];
  for (const day of [TODAY, '2026-12-20', '2020-01-01']) { assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', day, '', LISTS)), want, day); assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', day, '#within=', LISTS)), want, day + ', rows drawn by the phone'); const p = await visit(files, 'test-c/index.html', day); assert.equal(p.querySelector('.big b').textContent, '15', day); assert.equal(p.querySelector('.chip').textContent, '15 दिन बाकी', day); }
  assert.deepEqual(left(await visit(files, 'sabhi-bharti/index.html', '2027-01-08', '', LISTS)), ['12', '43'], 'a later day counts as before'); assert.match(files.get('test-c/index.html').toString(), /यह Page <time datetime="2027-01-05">5 जनवरी 2027<\/time> को बना।/); assert.doesNotMatch(files.get('privacy-policy/index.html').toString(), /को बना।/, 'a page without days does not change every day');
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
    assert.doesNotMatch(page(type, {}), /आना बाकी/, type); assert.ok(!box(page(type, {})).includes(`>${word}<`), type);
    const known = box(page(type, { [key]: type === 'admit-card' ? '2026-12-30' : '2027-01-04' })); assert.ok(known.includes(`>${word}<`), type); assert.match(known, type === 'admit-card' ? /30 दिसंबर 2026/ : /4 जनवरी 2027/);
  }
});
test('a paper form is never called "Apply Online": the row says "Form", in the page and in the list the browser draws, and a closed or cancelled post says "How to Apply"', async (t) => {
  const row = (id, mode) => ({ id, org: 'Test', orgHi: 'जाँच बोर्ड', title: `Clerk ${id}`, titleHi: `क्लर्क ${id}`, posts: 5, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode, applyEnd: '2027-02-01', notice: `https://ssc.gov.in/${id}.pdf`, apply: `https://ssc.gov.in/${id}`, checkedOn: '2027-01-02' });
  const files = build({ root: sandbox(t, { posts: [post({ cancelled: true, howTo: ['एक'] })] }), vacancies: [row('kagaz', 'offline'), row('net', 'online')], write: false, today: TODAY }).files, page = 'sabhi-bharti/index.html', words = (d, id) => d.querySelectorAll('.rows>li').find((l) => l.id === 'v-' + id).querySelectorAll('.l a').map((a) => a.textContent);
  for (const hash of ['', '#state=bihar']) { const d = await visit(files, page, TODAY, hash, LISTS); assert.deepEqual(words(d, 'kagaz'), ['Notice', 'Form'], hash); assert.deepEqual(words(d, 'net'), ['Notice', 'Apply'], hash); }
  const own = files.get('test-board-clerk/index.html').toString(); assert.match(own, /<b lang="en">How to Apply<\/b>/); assert.doesNotMatch(own.slice(own.indexOf('<main')), /Apply Online/);
  const app = readFileSync(join(ROOT, 'src/assets/app.js'), 'utf8'); assert.match(app, /Form: 'Form देखें'/); assert.match(app, /'Form'\) \? 'Offline' : 'Online'/);
});
