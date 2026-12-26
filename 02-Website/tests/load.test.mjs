// A site with 5000 posts, built completely in memory (writing thousands of files only measures the disk).
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build.mjs';
import { cleanPost } from '../src/lib/content.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';
test('5000 posts build in reasonable time', (t) => {
  const source = Array.from({ length: 5000 }, (_, i) => cleanPost(post({ slug: `load-post-${i}`, title: `Load Test Post Number ${i} Online Form` })));
  const dir = sandbox(t); const s = process.cpuUsage(); const { files, pages } = build({ root: dir, source, write: false, today: TODAY }); const used = process.cpuUsage(s), ms = (used.user + used.system) / 1000; // the work itself: other programs on this computer make the clock run longer, but not this
  t.diagnostic(`${pages} pages, ${Math.round(ms)} ms, search index ${Math.round(files.get('search-index.json').length / 1024)} KB`);
  assert.ok(files.has('latest-jobs/page/98/index.html')); assert.ok(files.has('sitemap-2.xml')); assert.ok(files.has('sabhi-bharti/page/50/index.html') && files.get('sabhi-bharti/index.html').length < 200e3); assert.ok(files.has('load-post-4999/index.html')); assert.ok(ms < 25000, `${Math.round(ms)} ms`);
});
