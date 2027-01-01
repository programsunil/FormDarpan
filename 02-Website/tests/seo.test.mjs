import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from '../build.mjs';
import { strictFiles } from '../src/lib/strict.mjs';
import { brief } from '../src/lib/util.mjs';
import { ROOT, TODAY, post, sandbox } from './helpers.mjs';

const real = build({ root: ROOT, write: false }).files, body = (f) => real.get(f).toString(), html = [...real.keys()].filter((f) => f.endsWith('.html'));
test('every page in the site map has a link from another page', () => {
  const linked = new Set(html.flatMap((f) => [...body(f).matchAll(/href="(\/[^"#?]*)/g)].filter((m) => m[1] !== '/' + f.replace(/index\.html$/, '')).map((m) => m[1])));
  const lost = [...body('sitemap.xml').matchAll(/<loc>https?:\/\/[^/]+([^<]*)/g)].map((m) => m[1]).filter((p) => !linked.has(p)); assert.deepEqual(lost, []);
});
test('titles and descriptions: none twice among open pages, none cut inside a word', () => {
  const open = html.filter((f) => !body(f).includes('content="noindex')), of = (re) => open.map((f) => re.exec(body(f))[1]);
  for (const l of [of(/<title>([^<]*)/), of(/<meta name="description" content="([^"]*)/)]) assert.deepEqual(l.filter((x, i) => l.indexOf(x) !== i), []);
  assert.equal(brief('a b c', 9), 'a b c'); assert.equal(brief('first second third', 14), 'first second…'); assert.ok([...Array(60)].every((_, n) => brief('one two three four five six seven eight nine ten eleven', n + 5).length <= n + 6));
});
test('weight: pages stay light on slow phones (compressed KB)', () => {
  const kb = (f) => gzipSync(real.get(f)).length / 1024, over = [], most = (f) => (f === 'index.html' ? 15 : /^(sabhi-bharti|state|yogyata|last-date|latest-jobs|asli-site|exam-calendar)\//.test(f) ? 40 : 18); // lists carry up to 100 rows, the exam calendar all coming exams
  for (const f of html) if (kb(f) > most(f)) over.push(`${f}: ${kb(f).toFixed(1)} KB`); assert.deepEqual(over, []);
  const extra = [...real.keys()].filter((f) => /^assets\/.*\.(js|css)$/.test(f)).map((f) => [f, kb(f)]); assert.ok(extra.reduce((s, [, n]) => s + n, 0) < 40, JSON.stringify(extra));
});
test('dates in the site map are those of the content, never simply today; a form that stands in both lists counts once', (t) => {
  const mk = (n) => [...Array(n)].map((_, i) => post({ slug: 'p-' + i, title: `Test Board Post Number ${i}`, state: 'goa', createdOn: '2027-01-02', updatedOn: '2027-01-02' })), make = (n) => build({ root: sandbox(t, { posts: mk(n) }), write: false, production: true, today: TODAY }).files;
  const map = make(5).get('sitemap.xml').toString(); assert.ok(!map.includes(TODAY)); assert.match(map, /state\/goa\/<\/loc><lastmod>2027-01-02/);
  assert.match(make(3).get('state/goa/index.html').toString(), /noindex, follow/); assert.match(make(5).get('state/goa/index.html').toString(), /index, follow, max/);
});
test('an old address leads to a page of our own and nowhere else', (t) => {
  const dir = sandbox(t, { posts: [post()] }), f = join(dir, 'content', 'pages', 'redirects.json'), site = { ads: { mode: 'off' } }, go = (o) => { writeFileSync(f, JSON.stringify(o)); return build({ root: dir, write: false, production: true, today: TODAY }).files; };
  const files = go({ 'old-post': '/test-board-clerk/', gone: '/result/' }); assert.match(files.get('_redirects').toString(), /^\/old-post \/test-board-clerk\/ 302\n\/old-post\/ \/test-board-clerk\/ 302\n/); assert.match(files.get('.htaccess').toString(), /RewriteRule \^old-post\/\?\$ \/test-board-clerk\/ \[R=302,L\]/);
  for (const o of [{ 'test-board-clerk': '/result/' }, { old: 'https://evil.example/' }, { old: '//evil.example/' }, { old: '/not-there/' }, { '../x': '/result/' }]) assert.throws(() => go(o), /redirects\.json/, JSON.stringify(o));
  const see = (s) => strictFiles(new Map([...files, ['_redirects', Buffer.from(s)]]), { site, base: 'https://test-portal.in' }).filter((x) => x.startsWith('_redirects')).length; assert.equal(see(files.get('_redirects').toString()), 0);
  for (const s of ['/ https://evil.example 302', '/old-post https://evil.example 302', '/old-post /test-board-clerk/ 200', '']) assert.ok(see(s), s);
});
test('text pages: the first line is heading and title, the second the description; a file without them stops the build', (t) => {
  const dir = sandbox(t, { posts: [post()] }), f = join(dir, 'content', 'pages', 'about.md'), see = () => build({ root: dir, write: false, today: TODAY }).files.get('about/index.html').toString();
  writeFileSync(f, '# Who We Are\n> One line about us.\n\nText.\n'); const h = see(); assert.match(h, /<h1>Who We Are<\/h1>/); assert.match(h, /<title>Who We Are \| Test ?Site<\/title>/); assert.match(h, /<meta name="description" content="One line about us\.">/); assert.match(h, /<p>Text\.<\/p>/); assert.ok(!h.includes('undefined'));
  writeFileSync(f, 'Who We Are\n\nText.\n'); assert.throws(see, /about\.md/);
});
