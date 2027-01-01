// Attacks found by the security review of the admin panel. Each one worked once; none may work again.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import fs, { existsSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createAdmin } from '../admin/server.mjs';
import { createAuth, passwordProblem } from '../admin/auth.mjs';
import { createStore } from '../admin/store.mjs';
import { codeAt } from '../admin/totp.mjs';
import { restore } from '../tools/restore.mjs';
import { previewServer } from '../preview.mjs';
import { cleanPost, checkPost } from '../src/lib/content.mjs';
import { build } from '../build.mjs';
import { sandbox, post, ROOT, TODAY } from './helpers.mjs';

const cost = { N: 1024, r: 8, p: 1 }, PW = 'neela-hathi-udta-patang', step = () => Math.floor(Date.now() / 30000); let port = 48200 + (process.pid % 700);
const ask = (p, { method = 'GET', path = '/', headers = {}, body, host = '127.0.0.1' } = {}) => new Promise((ok, no) => { const r = http.request({ host, port: p, method, path, headers }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => ok({ code: res.statusCode, headers: res.headers, text: s })); }); r.on('error', no); if (body) r.write(body); r.end(); });
async function start(t, root, extra = {}) { const p = ++port, a = createAdmin({ root, port: p, cost, ...extra }), origin = await a.start(); t.after(() => { for (const x of [a.server, a.server6]) { x.closeAllConnections(); x.close(); } }); const Host = new URL(origin).host; return { a, p, origin, Host, post: (name, body, headers = {}) => ask(p, { method: 'POST', path: '/api/' + name, body: JSON.stringify(body), headers: { Host, Origin: origin, 'Content-Type': 'application/json', ...headers } }) }; }

test('setup: only five guesses at the phone code, then even the right one is refused', async (t) => {
  const dir = sandbox(t), a = createAuth(join(dir, 'data/admin.json'), { cost }), { secret } = await a.setupStart(a.setupCode, PW), right = codeAt(secret, step()), wrong = right === '000000' ? '111111' : '000000';
  for (let i = 0; i < 6; i++) assert.throws(() => a.setupFinish(wrong)); assert.throws(() => a.setupFinish(right)); assert.ok(!existsSync(join(dir, 'data/admin.json')));
});
test('the panel answers only under its own secret name, on both loopback addresses, and refuses to start beside another program', async (t) => {
  const dir = sandbox(t), { p, Host, origin, a } = await start(t, dir); assert.match(origin, /^http:\/\/panel-[0-9a-f]{20}\.localhost:\d+$/); assert.equal((await ask(p, { headers: { Host } })).code, 200); assert.equal((await ask(p, { headers: { Host: `127.0.0.1:${p}` } })).code, 421); assert.equal((await ask(p, { path: '/api/hello', headers: { Host: `localhost:${p}` } })).code, 421);
  if (a.server6.listening) assert.equal((await ask(p, { host: '::1', headers: { Host } })).code, 200); assert.equal(readFileSync(join(dir, 'data/panel-name.txt'), 'utf8'), Host.split(':')[0]);
  const q = ++port, thief = net.createServer().listen(q, '127.0.0.1'); await new Promise((r) => thief.once('listening', r)); t.after(() => thief.close()); const b = createAdmin({ root: dir, port: q, cost }); await assert.rejects(b.start(), /EADDRINUSE/); b.server6.close();
});
test('changing the password: five wrong guesses lock it and end every session', async (t) => {
  const dir = sandbox(t), a = createAuth(join(dir, 'data/admin.json'), { cost }), { secret } = await a.setupStart(a.setupCode, PW), s = a.setupFinish(codeAt(secret, step())); for (let i = 0; i < 5; i++) await assert.rejects(a.changePassword(a.session(s.id) ?? {}, 'galat', PW + '1'), /is wrong/); await assert.rejects(a.changePassword({}, PW, PW + '1'), /minutes/); assert.equal(a.session(s.id), null);
  for (const x of ['7#kQ9$2mP!4xR&8z', 'h7R2kq94TzVw31bN']) assert.equal(passwordProblem(x), '', x); for (const x of ['patna@9876512345', 'Raju@1990#2027$12', 'bihar@123456', 'Kumar@123456', 'bhartidarpan', 'password123456']) assert.ok(passwordProblem(x), x); for (const x of [PW, '\u0928\u0940\u0932\u093e \u0939\u093e\u0925\u0940 \u0909\u0921\u093c\u0924\u0940 \u092a\u0924\u0902\u0917', 'copper horse battery']) assert.equal(passwordProblem(x), '', x);
});
test('a cut, replaced or deleted activity log is reported at the next login', async (t) => {
  for (const how of ['cut', 'gone', 'forged']) {
    const dir = sandbox(t), one = await start(t, dir), f = join(dir, 'data/audit.jsonl'), s1 = JSON.parse((await one.post('setup-start', { code: one.a.auth.setupCode, password: PW })).text), s2 = await one.post('setup-finish', { code: codeAt(s1.secret, step()) }), auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': JSON.parse(s2.text).csrf };
    for (let i = 0; i < 6; i++) await one.post('backup', {}, auth); const good = JSON.parse((await ask(one.p, { path: '/api/audit', headers: { Host: one.Host, ...auth } })).text); assert.equal(good.ok, true);
    const rows = readFileSync(f, 'utf8').trim().split('\n'); if (how === 'gone') rmSync(f); else if (how === 'cut') writeFileSync(f, rows.slice(0, 2).join('\n') + '\n'); else { let prev = 'start'; writeFileSync(f, rows.map((r) => { const { h, ...e } = JSON.parse(r); e.p = prev; e.detail = 'x'; prev = createHash('sha256').update(JSON.stringify(e)).digest('hex'); return JSON.stringify({ ...e, h: prev }); }).join('\n') + '\n'); }
    const two = await start(t, dir); await two.post('login', { password: PW, code: s1.codes[0] }); assert.match(readFileSync(f, 'utf8'), /Warning/, how);
  }
});
test('sixty quick backups do not push out the older days', (t) => {
  const dir = sandbox(t), store = createStore(dir), d = join(dir, 'data/backups'); for (let i = 1; i <= 9; i++) writeFileSync(join(d, `backup-2026-12-0${i}T10-00-00-000Z.json`), '{}'); for (let i = 0; i < 60; i++) { store.backup(); } const l = readdirSync(d); for (let i = 1; i <= 9; i++) assert.ok(l.includes(`backup-2026-12-0${i}T10-00-00-000Z.json`)); assert.ok(l.length <= 31, String(l.length));
});
test('backup folder on a network address is refused', async (t) => {
  const dir = sandbox(t), x = await start(t, dir), s1 = JSON.parse((await x.post('setup-start', { code: x.a.auth.setupCode, password: PW })).text), s2 = await x.post('setup-finish', { code: codeAt(s1.secret, step()) }), auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': JSON.parse(s2.text).csrf };
  for (const backupDir of ['\\\\1.2.3.4\\x', '//1.2.3.4/x', ' \\\\a\\b', '\u0001\\\\a\\b', '<\\\\a\\b', '\\<\\a\\b']) assert.equal((await x.post('settings', { prefs: { backupDir } }, auth)).code, 400, backupDir); assert.equal((await x.post('settings', { prefs: { backupDir: 'E:\\backup' } }, auth)).code, 200);
  writeFileSync(join(dir, 'content/posts/tooti.json'), 'not json'); const st = await ask(x.p, { path: '/api/state', headers: { Host: x.Host, ...auth } }); assert.equal(st.code, 200); assert.match(JSON.parse(st.text).broken[0], /tooti\.json/);
});
test('restore refuses an empty, half or damaged backup and writes it into the activity log when it works', (t) => {
  const dir = sandbox(t, { posts: [post()] }), pack = (files) => { const f = join(dir, 'b.json'); writeFileSync(f, JSON.stringify({ made: '2026-12-26T00:00:00Z', sha256: createHash('sha256').update(JSON.stringify(files)).digest('hex'), files })); return f; }, was = readFileSync(join(dir, 'content/posts/test-board-clerk.json'), 'utf8'), full = { 'site.config.json': readFileSync(join(dir, 'site.config.json'), 'utf8'), 'content/pages/about.md': '# a\n> b\nc', 'content/posts/test-board-clerk.json': was };
  for (const bad of [{}, { 'site.config.json': '{}' }, { ...full, 'content/posts/nul.json': '{"slug":"nul"}' }, { ...full, 'content/posts/a.json': 'not json' }, { ...full, 'content/posts/a.json': '{"slug":"b"}' }, { ...full, 'content/posts/a.json': 5 }]) { assert.throws(() => restore({ root: dir, file: pack(bad), apply: true })); assert.equal(readFileSync(join(dir, 'content/posts/test-board-clerk.json'), 'utf8'), was); }
  restore({ root: dir, file: pack(full), apply: true }); assert.match(readFileSync(join(dir, 'data/audit.jsonl'), 'utf8'), /Backup restored/);
});
test('the preview survives odd addresses and never sends anyone to another site', async (t) => {
  const dir = join(sandbox(t), 'd'); mkdirSync(join(dir, 'assets'), { recursive: true }); mkdirSync(join(dir, 'about')); writeFileSync(join(dir, 'about/index.html'), 'ok'); const p = ++port, s = previewServer({ dir, port: p }); t.after(() => { s.closeAllConnections(); s.close(); }); await new Promise((r) => s.once('listening', r)); const headers = { Host: `127.0.0.1:${p}` };
  for (const path of ['/x%0a%5c..%5cassets', '/%5cevil.example%5c..', '/%00', '/%', '//evil.example/..', '/%2f%2fevil.example%2f..']) { const r = await ask(p, { path, headers }); assert.ok(!/evil|^\/\/|^\/\\/.test(r.headers.location ?? ''), path + ' ' + r.headers.location); } const r = await ask(p, { path: '/about', headers }); assert.equal(r.code, 301); assert.equal(r.headers.location, '/about/'); assert.equal((await ask(p, { path: '/about/', headers })).text, 'ok');
});
test('posts: a list instead of text cannot skip the official-site check; short links and broken characters are caught everywhere', () => {
  const see = (o) => checkPost(cleanPost(post(o)), { today: TODAY }), p = cleanPost(post({ links: [{ kind: ['apply'], url: 'https://evil-login.example/' }], type: ['job'], state: ['bihar'], quals: [['12th']] })); assert.equal(p.links[0].kind, 'other'); assert.equal(p.type, ''); assert.equal(p.state, ''); assert.deepEqual(p.quals, []);
  assert.ok(see({ body: 'See [here](https://bit.ly/x)' }).errors.length); assert.ok(see({ sources: [{ name: 'a', url: 'https://bit.ly/x' }] }).errors.length); assert.ok(see({ sources: [{ name: 'a', url: 'https://some-blog.example/x' }] }).warnings.some((w) => w.includes('some-blog')));
  const long = cleanPost(post({ title: 'A'.repeat(139) + '😀', body: 'a\nb', org: 'x\ny\uffff' })); assert.ok(long.title.isWellFormed()); encodeURIComponent(long.title); assert.equal(long.org, 'x y'); assert.equal(long.body, 'a\nb');
});
const login = async (t, dir, extra) => { const x = await start(t, dir, extra), s1 = JSON.parse((await x.post('setup-start', { code: x.a.auth.setupCode, password: PW })).text), s2 = await x.post('setup-finish', { code: codeAt(s1.secret, step()) }), auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': JSON.parse(s2.text).csrf }; return { ...x, auth, codes: s1.codes }; };
test('changing the password while a long job runs does not lock the owner out', async (t) => {
  const dir = sandbox(t); let done; const x = await login(t, dir, { runTool: () => new Promise((ok) => { done = () => ok({ code: 0, out: 'ok' }); }) }), job = x.post('check-links', {}, x.auth); while (!done) await new Promise((r) => setTimeout(r, 5));
  const c = await x.post('password', { old: PW, fresh: PW + '-naya', code: x.codes[2] }, x.auth); assert.equal(c.code, 200); done(); assert.equal((await job).code, 200); assert.equal((await x.post('login', { password: PW + '-naya', code: x.codes[0] })).code, 200); const y = await start(t, dir); assert.equal((await y.post('login', { password: PW + '-naya', code: x.codes[1] })).code, 200); assert.ok(!/Warning/.test(readFileSync(join(dir, 'data/audit.jsonl'), 'utf8')));
});
test('a log cut together with its marker, or with a spoiled marker, is reported and does not block the login', async (t) => {
  for (const how of ['gone', 'spoiled']) { const dir = sandbox(t), x = await login(t, dir), f = join(dir, 'data/audit.jsonl'), a = join(dir, 'data/admin.json'); await x.post('backup', {}, x.auth); writeFileSync(f, readFileSync(f, 'utf8').split('\n')[0] + '\n'); const j = JSON.parse(readFileSync(a, 'utf8')); assert.ok(j.box.audit); if (how === 'gone') delete j.box.audit; else j.box.audit = j.totp; if (how === 'spoiled') j.box.audit = j.box.audit.slice(0, -6) + 'AAAAAA'; writeFileSync(a, JSON.stringify(j));
    const y = await start(t, dir); assert.equal((await y.post('login', { password: PW, code: x.codes[0] })).code, 200, how); assert.match(readFileSync(f, 'utf8'), /Warning/, how); }
});
test('a post file that holds more than the page would show stops the build and is named; as a draft it stops nothing', (t) => {
  const make = (o) => { const dir = sandbox(t, { posts: [post()] }), f = join(dir, 'content/posts/test-board-clerk.json'), j = JSON.parse(readFileSync(f, 'utf8')); writeFileSync(f, JSON.stringify({ ...j, ...o(j) })); return () => build({ root: dir, write: false, today: TODAY }); };
  assert.throws(make((j) => ({ age: { ...j.age, note: 'A'.repeat(1001) } })), /test-board-clerk: this would not be shown completely.*Age relaxation: 1001/); assert.throws(make(() => ({ summary: 'A'.repeat(900) })), /Summary: 900/); assert.ok(make((j) => ({ age: { ...j.age, note: 'A'.repeat(1000) } }))());
  assert.ok(make(() => ({ status: 'draft', summary: 'A'.repeat(900) }))());
  // Names we do not know would vanish: a spelling mistake makes a tentative day look certain.
  for (const [o, why] of [[{ tentative: ['applyend'] }, /expected date: "applyend"/], [{ quals: ['12th', 'graduation'] }, /Qualification: "graduation"/], [{ links: [{ kind: 'aply', label: 'x', url: 'https://bpsc.bihar.gov.in/' }] }, /kind of link: "aply"/], [{ changes: [{ on: '2027-01-02', text: 'A'.repeat(301) }] }, /Line of changes: 301/]]) assert.throws(make(() => o), why);
});
test('a post that is too long opens in the panel uncut and is not saved until a person has shortened it', async (t) => {
  const dir = sandbox(t, { posts: [post()] }), f = join(dir, 'content/posts/test-board-clerk.json'), x = await login(t, dir), j = JSON.parse(readFileSync(f, 'utf8')), long = 'A'.repeat(1050) + ' Last condition.'; writeFileSync(f, JSON.stringify({ ...j, age: { ...j.age, note: long } })); const before = readFileSync(f, 'utf8');
  const open = JSON.parse((await x.post('get', { slug: 'test-board-clerk' }, x.auth)).text).post; assert.equal(open.age.note, long); const no = await x.post('save', { post: open, was: 'test-board-clerk' }, x.auth); assert.equal(no.code, 400); assert.match(no.text, /Age relaxation: 10\d\d/); assert.equal(readFileSync(f, 'utf8'), before, 'nothing was written');
  assert.equal(cleanPost({ ...j, age: { ...j.age, note: long } }).age.note.length, 1000, 'everybody else gets the short form as before');
});
test('a text that is too long comes back whole from the trash and from an older form, and is refused when it is saved', async (t) => {
  const dir = sandbox(t, { posts: [post({ checkedOn: '2026-12-20', createdOn: '2026-12-20', updatedOn: '2026-12-20' })] }), slug = 'test-board-clerk', f = join(dir, 'content/posts', slug + '.json'), x = await login(t, dir), j = JSON.parse(readFileSync(f, 'utf8')), note = 'A'.repeat(1050) + ' Last condition.', call = async (a, o) => { const r = await x.post(a, o, x.auth); return { code: r.code, ...JSON.parse(r.text) }; };
  writeFileSync(f, JSON.stringify({ ...j, tentative: ['applyend'], age: { ...j.age, note } })); const before = readFileSync(f, 'utf8'), { file } = await call('trash', { slug }); assert.ok(!existsSync(f)); assert.equal((await call('trash-restore', { kind: 'posts', file })).slug, slug); assert.equal(readFileSync(f, 'utf8'), before, 'the file is the same, letter by letter');
  const now = await call('get', { slug }), ok = await call('save', { post: { ...now.post, odd: [], age: { ...now.post.age, note: 'short text' } }, was: slug, rev: now.rev, change: 'Made shorter' }); assert.equal(ok.code, 200, ok.error); const [name] = ok.versions, old = await call('version', { slug, name }); assert.equal(old.post.age.note, note, 'the older form is not cut either');
  const no = await call('save', { post: old.post, was: slug, rev: ok.rev, change: 'x' }); assert.equal(no.code, 400); assert.match(no.error, /Age relaxation/);
});
test('a name in a file that nobody knows is shown when the post is opened, and it cannot be saved or printed before a person has looked', async (t) => {
  const slug = 'test-board-clerk', dir = sandbox(t, { posts: [post({ status: 'draft' })] }), f = join(dir, 'content/posts', slug + '.json'), x = await login(t, dir), j = JSON.parse(readFileSync(f, 'utf8')), call = async (a, o) => { const r = await x.post(a, o, x.auth); return { code: r.code, ...JSON.parse(r.text) }; };
  writeFileSync(f, JSON.stringify({ ...j, tentative: ['applyend'], quals: ['12th', 'graduation'] })); assert.match(build({ root: dir, write: false, today: TODAY }).warnings.join(), /Draft test-board-clerk: correct before publishing: .*"applyend" is not known to us.*"graduation"/);
  const { post: p, rev } = await call('get', { slug }); assert.equal(p.odd.length, 2); for (const status of ['draft', 'published']) { const no = await call('save', { post: { ...p, status }, was: slug, rev }); assert.equal(no.code, 400); assert.match(no.error, /applyend.*I have seen it/s); } assert.ok((await call('check', { post: p, was: slug })).errors.some((e) => /applyend/.test(e)));
  const ok = await call('save', { post: { ...p, odd: [], tentative: ['applyEnd'] }, was: slug, rev }); assert.equal(ok.code, 200, ok.error); assert.deepEqual([ok.post.tentative, 'odd' in ok.post], [['applyEnd'], false]); assert.ok(!('odd' in (await call('get', { slug })).post)); assert.match(readFileSync(join(ROOT, 'admin/ui/admin.js'), 'utf8'), /odd: F\.odd\?\.checked \? \[\] : p\.odd/);
  assert.equal(cleanPost({ ...j, dates: { applyEnd: '2027-01-20T23:59' } }).dates.applyEnd, '2027-01-20'); writeFileSync(f, JSON.stringify({ ...j, dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20T23:59' } })); assert.equal((await call('get', { slug })).post.dates.applyEnd, '2027-01-20', 'a date field shows only a day'); assert.match(build({ root: dir, write: false, today: TODAY }).warnings.join(), /has something else behind the date/);
});
test('nothing typed is thrown away silently: too long, half filled or too wide input is refused also for a draft', async (t) => {
  const dir = sandbox(t), x = await login(t, dir), save = async (o) => { const r = await x.post('save', { post: { ...post(o), status: 'draft' }, was: '' }, x.auth); return [r.code, JSON.parse(r.text).error ?? '']; }, many = (n, v) => Array.from({ length: n }, () => v);
  for (const [o, want] of [[{ tables: [{ title: 'Districts', head: ['A'], rows: many(301, ['x']) }] }, /301 lines/], [{ tables: [{ title: 'A', head: many(13, 'x'), rows: [['1']] }] }, /13 columns/], [{ tables: [{ title: 'A', head: ['a'], rows: [['1', '2']] }] }, /more cells/], [{ tables: [{ title: 'A', head: ['a'], rows: [] }] }, /at least one line/], [{ body: 'x'.repeat(12001) }, /12000/], [{ fees: [{ label: 'SC/ST: ₹25', amount: '' }] }, /SC\/ST: ₹25/], [{ otherDates: [{ label: 'x', text: '' }] }, /other dates/], [{ faq: [{ q: 'What?', a: '' }] }, /question/], [{ howTo: many(21, 'x') }, /21/], [{ age: { min: '17.5', max: 21 } }, /Minimum age/], [{ totalPosts: '1,200' }, /Total posts/], [{ tables: [{ title: 'A', head: ['x'.repeat(121)], rows: [['1']] }] }, /120 letters/], [{ links: [{ kind: 'other', label: 'x'.repeat(141), url: 'https://ssc.gov.in/' }] }, /Name of the link/]]) { const [code, error] = await save(o); assert.equal(code, 400, String(want)); assert.match(error, want); }
  assert.equal(existsSync(join(dir, 'content/posts/test-board-clerk.json')), false); assert.equal((await save({ tables: [{ title: '', head: [], rows: [] }, { title: 'x', head: ['Post', 'No', ...many(12, '')], rows: [['a', '1', ...many(12, '')]] }], faq: [{ q: '', a: '' }], tables2: 1 }))[0], 200);
  assert.equal(cleanPost(post({ changes: Array.from({ length: 41 }, (_, i) => ({ on: '2027-01-01', text: 'c' + i })) })).changes.at(-1).text, 'c40');
});
/** Every address handed to the file system while `fn` runs. One in the network is written down and refused, so the test itself asks nobody. */
async function watched(fn) {
  const seen = [], real = {}, kept = fs.realpathSync.native; for (const k of Object.keys(fs).filter((k) => /Sync$/.test(k) && typeof fs[k] === 'function')) { real[k] = fs[k]; }
  const spy = (f) => (p, ...r) => { if (typeof p === 'string' && /^\s*[\\/]{2}/.test(p)) { seen.push(p); throw Object.assign(new Error('network'), { code: 'ENOENT' }); } return f(p, ...r); };
  for (const k of Object.keys(real)) fs[k] = Object.assign(spy(real[k]), k === 'realpathSync' ? { native: spy(kept) } : {}); syncBuiltinESMExports();
  try { await fn(); } finally { Object.assign(fs, real); syncBuiltinESMExports(); } return seen;
}
test('a network folder for backups is never opened, not even to look: by the store, the settings, the first page or a login', async (t) => {
  const dir = sandbox(t), x = await login(t, dir), prefs = join(dir, 'data/prefs.json'), ask2 = (path) => ask(x.p, { path, headers: { Host: x.Host, ...x.auth } });
  assert.deepEqual(await watched(() => { try { existsSync('//1.2.3.4/x'); } catch { /* the watcher itself */ } }), ['//1.2.3.4/x'], 'the watcher sees such an address');
  for (const net of ['\\\\1.2.3.4\\x', '//1.2.3.4/x', ' \\\\1.2.3.4\\x']) {
    writeFileSync(prefs, JSON.stringify({ backupDir: net, telegramChat: '' })); for (const f of readdirSync(join(dir, 'data/backups'))) rmSync(join(dir, 'data/backups', f)); let r;
    const seen = await watched(async () => { const s = createStore(dir); assert.match(s.backup(net).second, /is not allowed/); s.backupTrouble(net); assert.equal((await x.post('settings', { prefs: { backupDir: net } }, x.auth)).code, 400); for (const p of ['/api/state', '/api/today']) { r = await ask2(p); assert.equal(r.code, 200); } assert.equal((await x.post('backup', {}, x.auth)).code, 200); x.a.daily(); });
    assert.deepEqual(seen, [], net);
  }
});
test('a network folder in the settings file is not touched; crafted backups with the wrong shape are refused', (t) => {
  const dir = sandbox(t, { posts: [post()] }); assert.match(createStore(dir).backup('\\\\1.2.3.4\\x').second, /is not allowed/); const usb = mkdtempSync(join(tmpdir(), 'usb-')); t.after(() => rmSync(usb, { recursive: true, force: true })); assert.match(createStore(dir).backup(join(usb, 'nahin-hai')).second, /was not found/);
  const cfg = readFileSync(join(dir, 'site.config.json'), 'utf8'), pack = (files, made = '2026-12-26T00:00:00Z') => { const f = join(dir, 'b.json'); writeFileSync(f, JSON.stringify({ made, sha256: createHash('sha256').update(JSON.stringify(files)).digest('hex'), files })); return f; }, full = { 'site.config.json': cfg, 'content/pages/about.md': '# a\n> b\nc', 'content/posts/test-board-clerk.json': JSON.stringify(post()) };
  for (const bad of [{ ...full, 'official-domains.json': '{}' }, { ...full, 'official-domains.json': '{"domains":[1]}' }, { ...full, 'site.config.json': '{"name":"x"}' }]) assert.throws(() => restore({ root: dir, file: pack(bad), apply: true }), /incomplete/i); assert.throws(() => restore({ root: dir, file: pack(full, null), apply: true }), /damaged/); assert.equal(readdirSync(join(dir, 'data')).filter((x) => x.startsWith('before-restore')).length, 0); restore({ root: dir, file: pack(full), apply: true });
});
