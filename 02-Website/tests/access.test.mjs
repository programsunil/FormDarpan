import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { build } from '../build.mjs';
import { toColumns } from '../src/lib/vacancies.mjs';
import { checkAccess } from '../tools/check-access.mjs';
import { checkPanel, VIEWS } from '../tools/check-panel.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), CSS = readFileSync(join(ROOT, 'src/assets/style.css'), 'utf8');
/** Contrast of two colours as WCAG counts it. */
const light = (h) => { const [r, g, b] = (h.length === 4 ? [...h.slice(1)].map((c) => c + c) : h.slice(1).match(/../g)).map((c) => parseInt(c, 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const vars = (t) => Object.fromEntries([...t.matchAll(/--([a-z0-9]+):(#[0-9a-f]{3,6})\b/g)].map((m) => [m[1], m[2]]));

test('colours: every pair of text and ground can be read, by day and by night', () => {
  const day = vars(CSS.slice(CSS.indexOf(':root{'), CSS.indexOf('@media (prefers-color-scheme:dark)'))), night = { ...day, ...vars(CSS.slice(CSS.indexOf('@media (prefers-color-scheme:dark)'), CSS.indexOf('*,::before'))) };
  const TEXT = [['ink', 'paper'], ['ink', 'ground'], ['ink', 'press'], ['ink', 'yel2'], ['mute', 'paper'], ['mute', 'ground'], ['mute', 'press'], ['jam3', 'paper'], ['jam3', 'ground'], ['onjam', 'jam'], ['onjam', 'jam2'], ['onjam2', 'jam'], ['yink', 'yel'], ['onbtn', 'btn'], ['no', 'paper'], ['yes', 'paper']], SHAPE = [['btn', 'paper'], ['jam3', 'paper'], ['mute', 'paper'], ['yel', 'jam']];
  for (const [name, c] of [['day', day], ['night', night]]) { for (const [a, b] of TEXT) assert.ok(contrast(c[a], c[b]) >= 4.5, `${name}: ${a} on ${b} is ${contrast(c[a], c[b]).toFixed(2)}`); for (const [a, b] of SHAPE) assert.ok(contrast(c[a], c[b]) >= 3, `${name}: ${a} beside ${b} is ${contrast(c[a], c[b]).toFixed(2)}`); }
});

test('panel: every pair of text and ground can be read', () => {
  const css = readFileSync(join(ROOT, 'admin/ui/admin.css'), 'utf8'), c = { ...vars(css.slice(0, css.indexOf('}'))), white: '#ffffff', red: /\.err,\.wrn,\.fine\{[^}]*background:(#\w+)/.exec(css)[1], amber: /\.wrn\{[^}]*background:(#\w+)/.exec(css)[1], green: /\.fine\{[^}]*background:(#\w+)/.exec(css)[1], hover: /button:hover[^{]*\{background:(#\w+)/.exec(css)[1] };
  for (const [a, b] of [['k', 'white'], ['k', 'bg'], ['k', 'y'], ['k', 'red'], ['k', 'amber'], ['k', 'green'], ['k', 'hover'], ['y', 'k'], ['soft', 'white'], ['soft', 'bg'], ['soft', 'red'], ['white', 'go'], ['white', 'stop'], ['white', 'k'], ['stop', 'white'], ['stop', 'hover'], ['go', 'white']]) assert.ok(contrast(c[a], c[b]) >= 4.5, `${a} on ${b}: ${contrast(c[a], c[b]).toFixed(2)}`);
  for (const b of ['white', 'bg', 'y']) assert.ok(contrast(c.link, c[b]) >= 3, 'the ring of the keyboard on ' + b);
});
// Needs Edge or Chrome, as the photo tool does: without one this fails and says so. The whole of it, every page and view: node tools/check-panel.mjs
const some = (...names) => VIEWS.filter((v) => names.includes(v.name));
test('panel in a real browser: the login, the first page, the editor and the question before a post goes, on a phone and with letters twice as big', { timeout: 180000 }, async () => {
  const r = await checkPanel({ pages: ['login', 'aaj', 'editor', 'sawal'], views: some('375', '375-bade-akshar') }); assert.deepEqual(r, { looked: 8, out: [] });
});
test('panel check: it names what is wrong, and takes its folders, its port and its browser away, also after an error', { timeout: 180000 }, async (t) => {
  const own = mkdtempSync(join(tmpdir(), 'check-')), was = process.env.TEMP, port = 45100 + (process.pid % 900); process.env.TEMP = own; t.after(() => { process.env.TEMP = was; rmSync(own, { recursive: true, force: true, maxRetries: 9, retryDelay: 200 }); });
  const left = () => readdirSync(own).filter((x) => /^(portal|panel)-/.test(x)), free = () => new Promise((ok, no) => { const s = createServer().once('error', no).listen(port, '127.0.0.1', () => s.close(ok)); });
  const spoil = `const m = document.querySelector('main'), add = (tag, css, text = '') => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; m.prepend(e); return e; }; add('div', 'width:3000px;height:4px'); add('textarea', ''); add('p', 'color:#aaa', 'pale'); add('h4', '', 'deep'); add('button', 'width:30px;white-space:nowrap;overflow:hidden', 'a long name here'); add('button', 'outline:none', 'no ring');`;
  const r = await checkPanel({ pages: ['trash'], views: some('375'), before: spoil, port }), bad = r.out[0].bad.join('\n'); for (const x of [/moves sideways/, /box without a name: <textarea/, /colour contrast 2\.\d+:1, "pale"/, /heading h1 is followed directly by h4/, /squeezed and cannot be read/, /ring of the keyboard is not seen: no ring/]) assert.match(bad, x); assert.deepEqual(left(), []); await free();
  await assert.rejects(checkPanel({ pages: ['trash'], views: some('375'), before: 'throw new Error("in the middle")', port }), /in the middle/); assert.deepEqual(left(), []); await free();
  await assert.rejects(checkPanel({ browser: '' }), { code: 'NO_BROWSER' }); await assert.rejects(checkPanel({ pages: ['nothing'] }), /There is no such page/); assert.deepEqual(left(), []);
});

test('every page: language, one heading, no level left out, a name for every field, picture and button; zoom is never forbidden', (t) => {
  const dir = sandbox(t, { posts: [post({ faq: [{ q: 'What?', a: 'This.' }], howTo: ['One'] }), post({ slug: 'test-result', type: 'result', links: [{ kind: 'result', url: 'https://bpsc.bihar.gov.in/r' }] })] }); build({ root: dir, today: TODAY });
  const pages = readdirSync(join(dir, 'dist'), { recursive: true }).map(String).filter((f) => f.endsWith('.html')); assert.ok(pages.length > 30);
  for (const f of pages) {
    const s = readFileSync(join(dir, 'dist', f), 'utf8'), main = s.replace(/<dialog[\s\S]*?<\/dialog>/g, ''); assert.match(s, /<html lang="en">/, f); assert.equal((s.match(/<h1[ >]/g) || []).length, 1, f + ': h1'); assert.doesNotMatch(s, /user-scalable|maximum-scale/, f); assert.match(s, /<a class="skip" href="#main">/, f); assert.match(s, /<main id="main">/, f);
    let was = 1; for (const [, n] of main.matchAll(/<h([1-6])[ >]/g)) { assert.ok(+n <= was + 1, `${f}: h${n} after h${was}`); was = +n; }
    for (const [x] of s.matchAll(/<(?:input|select)\b[^>]*>/g)) { const id = /\bid="([^"]+)"/.exec(x)?.[1], at = s.indexOf(x), before = s.slice(0, at); assert.ok(/aria-label="/.test(x) || (id && s.includes(`for="${id}"`)) || before.lastIndexOf('<label') > before.lastIndexOf('</label>'), `${f}: ${x}`); }
    for (const [x] of s.matchAll(/<img\b[^>]*>/g)) assert.match(x, /\balt="/, f); for (const [, a, k] of s.matchAll(/<(?:button|a)\b([^>]*)>([\s\S]*?)<\/(?:button|a)>/g)) assert.ok(/aria-label="[^"]/.test(a) || k.replace(/<[^>]*>/g, '').trim(), `${f}: without a name: ${a}`);
    for (const [, d] of s.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) assert.ok(s.includes(`id="${d}"`), `${f}: ${d}`);
  }
});

test('every page speaks one language, and every heading of a section has the same form: a name, a few smaller words, a number', (t) => {
  const dir = sandbox(t, { posts: [post({ featured: true, faq: [{ q: 'What?', a: 'Yes.' }], howTo: ['One'], selection: ['One'], documents: ['One'] })] }), { files } = build({ root: dir, write: false, today: TODAY }), text = new Set(readdirSync(join(ROOT, 'content', 'pages')).map((f) => f.replace(/\.md$/, '/index.html'))); let seen = 0;
  for (const [f, b] of files) { if (!f.endsWith('.html')) continue; const s = b.toString(), body = s.slice(s.indexOf('<main'), s.indexOf('</main>')), menu = /<nav class="tabs"[\s\S]*?<\/nav>/.exec(s)[0]; for (const w of ['Home', 'Jobs', 'Admit Card', 'Result', 'My List']) assert.ok(menu.includes(`<span>${w}</span>`), `${f}: ${w}`);
    assert.match(s, /^<!doctype html>\n<html lang="en">/, f); assert.doesNotMatch(s.slice(s.indexOf('<head>')), /\slang=/, f + ': no second language inside a page'); assert.doesNotMatch(s, /[\u0900-\u0dff]/, f); if (text.has(f)) continue;
    for (const [, c, h] of body.matchAll(/<h2( class="vh")?[^>]*>([\s\S]*?)<\/h2>/g)) if (!c && h !== 'How far did you study?') { /* the question of the first page stands alone */ assert.match(h.replace(/<span class="lc">([^<]*)<\/span>/g, '$1'), /^<b>[^<]*[A-Z][^<]*<\/b>(?: <small>[^<]*[a-z][^<]*<\/small>)?(?: <i>[\d,]+<\/i>)?$/, `${f}: ${h}`); seen++; } }
  assert.ok(seen > 30, String(seen));
});

test('the menu in the header opens without a script and leads to pages that exist and that the bar does not show', (t) => {
  const { files } = build({ root: sandbox(t, { posts: [post()] }), write: false, today: TODAY });
  for (const [f, b] of files) { if (!f.endsWith('.html')) continue; const s = b.toString(), m = /<div class="menu"><details><summary>Menu<\/summary>([\s\S]*?)<\/details>/.exec(s); assert.ok(m, f);
    const to = [...m[1].matchAll(/href="([^"]+)"/g)].map((x) => x[1]), bar = [.../<nav class="tabs"[\s\S]*?<\/nav>/.exec(s)[0].matchAll(/href="([^"]+)"/g)].map((x) => x[1]); assert.ok(to.length > 5, f);
    for (const h of to) { assert.ok(files.has(h.slice(1) + 'index.html'), `${f}: ${h}`); assert.ok(!bar.includes(h), `${f}: ${h} twice`); } }
});

test('a form that is over does not invite any more: no button, the box and the description say so, the notice stays', (t) => {
  const p = post({ dates: { applyStart: '2026-12-01', applyEnd: '2027-01-02' }, links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }, { kind: 'notification', url: 'https://bpsc.bihar.gov.in/n.pdf' }] }), at = (today) => { const dir = sandbox(t, { posts: [p] }); build({ root: dir, today }); return readFileSync(join(dir, 'dist', p.slug, 'index.html'), 'utf8'); };
  const open = at('2027-01-02'), shut = at('2027-01-03'); assert.match(open, /data-kind="apply"/); assert.match(open, /data-big="2027-01-02"/); assert.doesNotMatch(open, /form closed|The form is closed/);
  assert.doesNotMatch(shut, /data-kind="apply"|data-big/); assert.match(shut, /class="big done"><p><b>Closed<\/b>/); assert.match(shut, /<meta name="description" content="The form is closed\. /); assert.match(shut, /class="btn"[^>]*>Read the notice/); assert.match(shut, /bpsc\.bihar\.gov\.in<\/span>[^<]*, form closed/);
});

test('words of a row are worked out only when asked for, and once', () => {
  const box = { document: { createElement: () => ({}) }, navigator: {}, Intl, URL, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => toColumns([{ i: 'a', t: 'Constable', o: 'Bihar Police', s: 'bihar', q: ['12th'], k: 'regular', l: 'state', e: '2999-01-01' }]) }) }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src/assets/lookup.js'), 'utf8') + ';this.L = Lookup;', box);
  return box.L.vacancies('/x').then((l) => { const v = l[0]; assert.equal(typeof Object.getOwnPropertyDescriptor(v, 'text').get, 'function'); assert.ok(box.L.hits(v.text, box.L.words('police sipahi'))); assert.equal(Object.getOwnPropertyDescriptor(v, 'text').get, undefined); assert.match(v.head, /constable/); });
});

test('the bar at the foot of a post is one line high on a phone: short names, and one button to the list where both links are of one kind', (t) => {
  const url = 'https://bpsc.bihar.gov.in/', a = 'Notice about the answer key of Telecommunication, 9 December (PDF)', b = 'Notice about the answer key of the other subjects, 19 November (PDF)', of = (links, type = 'job') => { const { files } = build({ root: sandbox(t, { posts: [post({ type, links })] }), write: false, today: TODAY }), s = files.get('test-board-clerk/index.html').toString(); return { s, bar: /<div class="act[\s\S]*?<\/div>/.exec(s)[0] }; };
  const names = (x) => [...x.matchAll(/<a class="(btn[^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]), two = of([{ kind: 'notification', url: url + '1.pdf', label: a }, { kind: 'notification', url: url + '2.pdf', label: b }], 'answer-key');
  assert.match(two.bar, /^<div class="act twins">/); assert.deepEqual(names(two.bar), [['btn', a], ['btn alt', b], ['btn jump', 'See the notice links']]); assert.match(two.bar, /class="btn jump" href="#h-links"/); const list = two.s.slice(two.s.indexOf('id="h-links"')); assert.ok(list.includes(a) && list.includes(b), 'the full names stand where the button leads');
  const apart = of([{ kind: 'login', url: url + 'l' }, { kind: 'admit', url: url + 'a' }]); assert.match(apart.bar, /^<div class="act">/); for (const [, n] of names(apart.bar)) assert.ok([...n].length <= 13, n); assert.equal(names(apart.bar).length, 2);
  // A phone gets either the two or the one, never all three; nothing in the bar is lower than 44 pixels, and the smallest screens leave out only the address.
  const phone = /@media \(max-width:47\.99em\)\{([^@]*)\}/.exec(CSS)[1], small = /@media \(max-width:22em\)\{(\.act\{[^@]*)\}/.exec(CSS)[1]; assert.match(CSS, /\.act \.jump\{display:none\}/); assert.match(phone, /\.act\.twins \.btn\{display:none\}\.act\.twins \.jump\{display:flex\}/); assert.ok(Number(/min-height:(\d+)px/.exec(small)[1]) >= 44); assert.match(small, /\.act \.host\{display:none\}/); assert.match(apart.bar, /<small class="host"><span class="lc">bpsc\.bihar\.gov\.in<\/span><\/small>/);
  assert.match(of([{ kind: 'apply', url: url + 'x', from: '2027-02-01' }]).bar, /<small>works from 1 February 2027<\/small>/, 'a link that does not work yet says so on every screen');
});
test('Exam Calendar, first page and a post in a real browser: with bigger letters a long word (also in the folded State Wise list) moves nothing sideways, and the check sees it when it does', { timeout: 120000 }, async (t) => {
  const EXAM = { exam: 'JKSSB Sub Inspector (Home, Telecommunication) Written Exam 2027', org: 'Services Selection Board (JKSSB)', state: 'jammu-kashmir', from: '2027-08', to: '2027-09', tentative: true, notice: 'https://jkssb.nic.in/a.pdf', noticeDate: '2026-12-24', checkedOn: TODAY, post: '', note: '' };
  const root = sandbox(t, { posts: [post()] }), out = mkdtempSync(join(tmpdir(), 'cal-')); t.after(() => rmSync(out, { recursive: true, force: true, maxRetries: 9, retryDelay: 200 })); writeFileSync(join(root, 'content/exams.json'), JSON.stringify({ updatedOn: TODAY, items: ['a', 'b', 'c'].map((x) => ({ ...EXAM, id: 'jkssb-' + x, state: x === 'c' ? 'bihar' : EXAM.state })) }));
  for (const [f, b] of build({ root, write: false, today: TODAY }).files) { mkdirSync(dirname(join(out, f)), { recursive: true }); writeFileSync(join(out, f), b); } const views = [[390, 24], [360, 22], [320, 32], [412, 20], [320, 16]].map(([w, font]) => ({ name: `${w}/${font}`, w, h: 800, font }));
  assert.ok(readFileSync(join(out, 'exam-calendar/index.html'), 'utf8').includes('class="by"'), 'the list is there'); assert.deepEqual(await checkAccess({ dir: out, pages: ['/exam-calendar/', '/', '/test-board-clerk/'], views, port: 46100 + (process.pid % 900) }), { looked: 15, out: [] });
  const css = readdirSync(join(out, 'assets')).find((f) => f.endsWith('.css')), at = join(out, 'assets', css), was = readFileSync(at, 'utf8'); assert.ok(was.includes('.by i{') && was.includes('(max-width:19.99em)')); writeFileSync(at, was.replace(/\.by i\{[^}]*\}/, '').replace('(max-width:19.99em)', '(max-width:16em)'));
  const bad = await checkAccess({ dir: out, pages: ['/exam-calendar/'], views, port: 46100 + (process.pid % 900) }); assert.ok(bad.out.some((x) => /moves sideways/.test(x.bad.join())), JSON.stringify(bad));
});
test('every page once on a usual phone: a long date label in the narrow column of our posts wraps, and the check names the label when it does not', { timeout: 120000 }, async (t) => {
  const root = sandbox(t, { posts: [post({ advtNo: 'NPCIL/MAPS/HRM/2026/01' }), post({ slug: 'university-form', type: 'admission', title: 'Test University Admission Online Form', subtitle: 'Admission to the Test University', dates: { applyStart: '2027-02-28' }, tentative: ['applyStart'] })] }), out = mkdtempSync(join(tmpdir(), 'chip-')); t.after(() => rmSync(out, { recursive: true, force: true, maxRetries: 9, retryDelay: 200 }));
  for (const [f, b] of build({ root, write: false, today: TODAY }).files) { mkdirSync(dirname(join(out, f)), { recursive: true }); writeFileSync(join(out, f), b); } assert.match(readFileSync(join(out, 'admission/index.html'), 'utf8'), /class="chip[^>]*>[^<]*28 February 2027 \(expected\)/, 'the long label is there');
  const look = () => checkAccess({ dir: out, pages: [], views: [], every: true, port: 47100 + (process.pid % 900) }), good = await look(); assert.deepEqual(good.out, []); assert.ok(good.looked > 40, 'all pages, twice');
  const at = join(out, 'assets', readdirSync(join(out, 'assets')).find((f) => f.endsWith('.css'))), was = readFileSync(at, 'utf8'); writeFileSync(at, was.replace('.news .chip{white-space:normal}', '')); const bad = (await look()).out.find((x) => x.page === '/admission/'); assert.match(bad?.bad.join() ?? '', /moves sideways by \d+px \([^)]*chip/);
});
