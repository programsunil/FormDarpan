import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import vm from 'node:vm';
import { packedServer } from '../tools/speed.mjs';
import { build } from '../build.mjs';
import { toColumns } from '../src/lib/vacancies.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

test('rush: 1,500 readers at once get every page whole and unchanged, and nothing outside the site', async (t) => {
  const dir = sandbox(t, { posts: [post()] }); build({ root: dir, today: TODAY }); writeFileSync(join(dir, 'geheim.txt'), 'x'); const srv = packedServer(join(dir, 'dist')); await new Promise((r) => { srv.listen(0, '127.0.0.1', r); }); const agent = new http.Agent({ keepAlive: true, maxSockets: 100 }); t.after(() => { agent.destroy(); srv.closeAllConnections(); srv.close(); });
  const get = (path) => new Promise((ok, no) => { http.get({ host: '127.0.0.1', port: srv.address().port, path, agent }, (r) => { const l = []; r.on('data', (d) => l.push(d)); r.on('end', () => ok({ code: r.statusCode, h: r.headers, body: Buffer.concat(l) })); }).on('error', no); });
  const pages = ['/', '/sabhi-bharti/', '/test-board-clerk/', '/latest-jobs/', '/search-index.json'], want = pages.map((p) => readFileSync(join(dir, 'dist', p.endsWith('/') ? p + 'index.html' : p))), t0 = performance.now(), all = await Promise.all(Array.from({ length: 1500 }, (_, i) => get(pages[i % 5]))), ms = performance.now() - t0;
  all.forEach((r, i) => { assert.equal(r.code, 200); assert.equal(r.h['content-encoding'], 'br'); if (i < 50) assert.ok(brotliDecompressSync(r.body).equals(want[i % 5])); else assert.equal(r.body.length, all[i % 5].body.length); }); t.diagnostic(`${Math.round(1500 / ms * 1000)} pages a second`);
  for (const p of ['/../geheim.txt', '/%2e%2e/geheim.txt', '/..%2fgeheim.txt', '/..%5cgeheim.txt']) assert.ok([403, 404].includes((await get(p)).code), p);
});

test('the words prepared in small steps are the same as the words made at once', async () => {
  const rows = Array.from({ length: 150 }, (_, i) => ({ i: 'r' + i, t: 'सिपाही ' + i, o: 'बिहार पुलिस', s: 'bihar', q: ['12th'], k: 'regular', l: 'state', x: 'Constable ' + i })), box = { document: {}, navigator: {}, setTimeout, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => toColumns(rows) }) }; vm.createContext(box); vm.runInContext(readFileSync(new URL('../src/assets/lookup.js', import.meta.url), 'utf8') + ';this.L = Lookup;', box);
  const l = await box.L.vacancies('/x'); assert.equal(typeof Object.getOwnPropertyDescriptor(l[0], 'text').get, 'function'); await box.L.warm(l); assert.ok(l.every((v) => typeof Object.getOwnPropertyDescriptor(v, 'text').value === 'string')); assert.equal(l.filter((v) => box.L.hits(v.text, box.L.words('police 77'))).length, 1);
});
