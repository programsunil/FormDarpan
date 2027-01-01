import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const read = (d, f) => readFileSync(join(d, 'dist', f), 'utf8');
const EVIL = '"><script>alert(1)</script><img src=x onerror=alert(1)>';

test('the build stops instead of publishing a wrong post, and leaves the old site alone', (t) => {
  const dir = sandbox(t, { posts: [post()] }); build({ root: dir, out: join(dir, 'dist'), today: TODAY }); const before = read(dir, 'index.html');
  writeFileSync(join(dir, 'content/posts/test-board-clerk.json'), JSON.stringify(post({ dates: { applyStart: '2027-02-01', applyEnd: '2027-01-01' } })));
  assert.throws(() => build({ root: dir, out: join(dir, 'dist'), today: TODAY }), /is before/); assert.equal(read(dir, 'index.html'), before);
});
test('a post whose only source is a private site is never published; a draft with it waits outside, a sample is checked where it is shown', (t) => {
  const sources = [{ name: 'News', url: 'https://sarkariresult.com/x' }], go = (o, production) => { const dir = sandbox(t, { posts: [post({ sources, ...o })] }); return build({ root: dir, write: false, production, today: TODAY }).posts; };
  for (const production of [true, false]) { assert.throws(() => go({}, production), /None of the sources is a government or checked site/); assert.equal(go({ status: 'draft' }, production), 0); }
  assert.equal(go({ sample: true }, true), 0); assert.throws(() => go({ sample: true }, false), /None of the sources is a government/);
});
test('removed posts disappear; unknown files in the folder are kept; unchanged files are not rewritten', (t) => {
  const dir = sandbox(t, { posts: [post(), post({ slug: 'second-post' })] }); const go = () => build({ root: dir, out: join(dir, 'dist'), today: TODAY });
  go(); assert.equal(go().written, 0); writeFileSync(join(dir, 'dist', 'mine.txt'), 'x'); rmSync(join(dir, 'content/posts/second-post.json')); go();
  assert.ok(!existsSync(join(dir, 'dist/second-post/index.html'))); assert.ok(existsSync(join(dir, 'dist/mine.txt')));
});
test('live build refuses unfinished settings and sample posts', (t) => {
  const dir = sandbox(t, { config: { email: 'CHANGE-ME' } }); assert.throws(() => build({ root: dir, out: join(dir, 'dist'), production: true, today: TODAY }), /email/);
  const d2 = sandbox(t, { posts: [post({ sample: true })] }); assert.equal(build({ root: d2, out: join(d2, 'dist'), production: true, today: TODAY }).posts, 0);
});
test('ads appear only when switched on, never on policy pages', (t) => {
  const ads = { mode: 'live', client: 'ca-pub-1234567890123456', slots: { postTop: '444444', postMid: '555555', postEnd: '666666' }, extraAdsTxt: [] };
  const dir = sandbox(t, { posts: [post({ faq: [{ q: 'What?', a: 'Yes' }] })], config: { ads } }); build({ root: dir, out: join(dir, 'dist'), production: true, today: TODAY });
  assert.match(read(dir, 'test-board-clerk/index.html'), /adsbygoogle/); assert.equal(read(dir, 'ads.txt').trim(), 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0');
  for (const p of ['privacy-policy', 'contact', 'search', 'mere-liye']) assert.ok(!read(dir, p + '/index.html').includes('adsbygoogle'), p);
  const off = sandbox(t, { posts: [post()] }); build({ root: off, out: join(off, 'dist'), today: TODAY }); assert.ok(!read(off, 'test-board-clerk/index.html').includes('googlesyndication'));
  build({ root: dir, out: join(dir, 'dist'), today: TODAY }); const here = read(dir, 'test-board-clerk/index.html'); assert.ok(!here.includes('googlesyndication') && here.includes('ad-demo'), 'no real ads on this computer'); assert.match(read(dir, 'privacy-policy/index.html'), /Google AdSense/);
});
