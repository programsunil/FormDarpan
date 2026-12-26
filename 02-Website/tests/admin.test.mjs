import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createAdmin } from '../admin/server.mjs';
import { restoreBackup, readBackup, createStore } from '../admin/store.mjs';
import { raise, SHAPE } from '../src/lib/shape.mjs';
import { cleanPost } from '../src/lib/content.mjs';
import { codeAt } from '../admin/totp.mjs';
import { build } from '../build.mjs';
import { todayIST } from '../src/lib/util.mjs';
import { sandbox, post } from './helpers.mjs';

let port = 47100 + (process.pid % 700);
const add = (n) => new Date(Date.parse(todayIST()) + n * 864e5).toISOString().slice(0, 10);
const good = (o = {}) => post({ dates: { applyStart: add(-3), applyEnd: add(20) }, checkedOn: todayIST(), createdOn: '', updatedOn: '', ...o });
async function panel(t, extra = {}) {
  const root = sandbox(t), p = ++port, a = createAdmin({ root, port: p, cost: { N: 1024, r: 8, p: 1 }, runBuild: async () => ({ code: 0, out: 'ok' }), ...extra }); const origin = await a.start(); t.after(() => { for (const x of [a.server, a.server6]) { x.closeAllConnections(); x.close(); } });
  const send = (method, path, { body, headers = {}, raw } = {}) => new Promise((ok, no) => { const data = raw ?? (body === undefined ? undefined : JSON.stringify(body)); const r = http.request({ host: '127.0.0.1', port: p, method, path, headers: { Host: new URL(origin).host, ...(method === 'POST' ? { Origin: origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' } : {}), ...headers } }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => { let j = null; try { j = JSON.parse(s); } catch { /* page */ } ok({ code: res.statusCode, headers: res.headers, text: s, json: j }); }); }); r.on('error', no); if (data) r.write(data); r.end(); });
  const s1 = await send('POST', '/api/setup-start', { body: { code: a.auth.setupCode, password: 'neela-hathi-udta-patang' } }); const s2 = await send('POST', '/api/setup-finish', { body: { code: codeAt(s1.json.secret, Math.floor(Date.now() / 30000)) } });
  const auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': s2.json.csrf }; return { root, a, origin, p, send, auth, setCookie: s2.headers['set-cookie'][0], call: (name, body) => send('POST', '/api/' + name, { body, headers: auth }) };
}

test('requests from other websites and other names are refused', async (t) => {
  const { send, auth, p, setCookie, a } = await panel(t); assert.equal(a.server.address().address, '127.0.0.1');
  for (const x of ['HttpOnly', 'SameSite=Strict', 'Secure', '__Host-']) assert.ok(setCookie.includes(x), x);
  for (const Host of ['evil.com', `evil.com:${p}`, `localhost:${p}`, `127.0.0.1:${p}.evil.com`, '127.0.0.1']) assert.equal((await send('GET', '/', { headers: { Host } })).code, 421, Host);
  const save = { body: { post: good() } }; const code = async (headers) => (await send('POST', '/api/save', { ...save, headers: { ...auth, ...headers } })).code;
  assert.equal(await code({ Origin: 'https://evil.com' }), 403); assert.equal(await code({ Origin: 'null' }), 403); assert.equal(await code({ 'Sec-Fetch-Site': 'cross-site' }), 403); assert.equal(await code({ 'X-CSRF': 'x' }), 403); assert.equal(await code({ 'Content-Type': 'text/plain' }), 415); assert.equal(await code({ Cookie: '' }), 401); assert.equal(await code({ Cookie: '__Host-sid=' + 'a'.repeat(43) }), 401);
  assert.equal((await send('GET', '/api/state')).code, 401); assert.equal((await send('GET', '/api/state', { headers: auth })).code, 200); assert.equal((await send('GET', '/api/state', { headers: { ...auth, 'Sec-Fetch-Site': 'cross-site' } })).code, 403); assert.equal(await code({}), 200);
});
test('refused requests are written down, but nobody can fill the log with them', async (t) => {
  const { send, root, auth } = await panel(t); for (let i = 0; i < 30; i++) await send('POST', '/api/save', { body: {}, headers: { ...auth, Origin: 'https://evil.com' } });
  const l = readFileSync(join(root, 'data/audit.jsonl'), 'utf8').split('\n').filter((x) => x.includes('अनुरोध रोका')); assert.ok(l.length >= 20 && l.length <= 40, String(l.length)); assert.match(l[0], /दूसरे पते से: \/api\/save/); assert.ok(!l.join().includes('evil.com')); assert.equal((await send('GET', '/api/audit', { headers: auth })).json.ok, true, 'the chain of the log holds');
});
test('odd addresses, methods and oversized data', async (t) => {
  const { send, auth, call } = await panel(t); const page = await send('GET', '/'); assert.match(page.headers['content-security-policy'], /default-src 'none'.*trusted-types 'none'/); assert.equal(page.headers['x-frame-options'], 'DENY'); assert.equal(page.headers['access-control-allow-origin'], undefined);
  for (const path of ['/../server.mjs', '/..%2f..%2fdata%2fadmin.json', '/data/admin.json', '/api/__proto__', '/api/constructor']) assert.ok([404, 401].includes((await send('GET', path)).code), path); assert.equal((await send('DELETE', '/api/save', { headers: auth })).code, 405);
  for (const slug of ['../../site.config', '..', 'a/b', 'con', '', null, {}, '..\\..\\x']) { assert.ok((await call('get', { slug })).code >= 400); assert.ok((await call('trash', { slug })).code >= 400); assert.ok((await call('save', { post: { ...good(), slug } })).code >= 400); } assert.ok((await call('version', { slug: 'test-board-clerk', name: '../../../site.config.json' })).code >= 400);
  assert.equal((await send('POST', '/api/save', { raw: '{bad', headers: auth })).code, 400); assert.equal((await send('POST', '/api/save', { raw: '[1]', headers: auth })).code, 400); await assert.rejects(async () => { const r = await send('POST', '/api/save', { raw: '"' + 'x'.repeat(700 * 1024) + '"', headers: auth }); if (r.code === 413) throw new Error('413'); });
});
test('post life: draft, publish, correct, old version, trash', async (t) => {
  const { call, root } = await panel(t); const f = join(root, 'content/posts/test-board-clerk.json');
  assert.equal((await call('save', { post: { ...good({ sources: [] }), status: 'draft' } })).code, 200); const no = await call('save', { post: { ...good({ sources: [] }), status: 'published' }, was: 'test-board-clerk' }); assert.equal(no.code, 400); assert.match(no.json.error, /स्रोत/);
  const ok = await call('save', { post: { ...good(), evil: '<script>' }, was: 'test-board-clerk' }); assert.equal(ok.code, 200); assert.ok(!('evil' in ok.json.post)); assert.equal(ok.json.post.createdOn, todayIST());
  const two = await call('save', { post: { ...ok.json.post, totalPosts: 1500 }, was: 'test-board-clerk', change: 'पद बढ़े' }); assert.equal(two.json.post.changes.at(-1).text, 'पद बढ़े'); assert.equal((await call('version', { slug: 'test-board-clerk', name: two.json.versions[0] })).json.post.totalPosts, 1200);
  assert.match((await call('save', { post: { ...good(), slug: 'other-slug' }, was: 'test-board-clerk' })).json.error, /पता नहीं बदलता/); assert.match((await call('save', { post: good(), was: '' })).json.error, /पहले से है/);
  assert.equal(build({ root, out: join(root, 'dist') }).posts, 1); assert.equal((await call('trash', { slug: 'test-board-clerk' })).code, 200); assert.ok(!existsSync(f)); assert.equal(readdirSync(join(root, 'data/trash')).length, 1);
});
test('unknown site cannot be used for "apply" until it is checked and listed with a reason', async (t) => {
  const { call } = await panel(t); const p = { ...good({ links: [{ kind: 'apply', url: 'https://licindia.in/x' }] }) }; assert.equal((await call('save', { post: p })).code, 400); assert.equal((await call('domain', { domain: 'licindia.in', note: '' })).code, 400); for (const d of ['in', 'gov', '*.in', 'a b.in', '-x.in']) assert.equal((await call('domain', { domain: d, note: 'long enough' })).code, 400, d);
  assert.equal((await call('domain', { domain: 'https://www.licindia.in/', note: 'Employment News में छपा' })).code, 200); assert.equal((await call('save', { post: p })).code, 200);
});
test('settings are checked; backup restores exactly; damaged or crafted backups are refused', async (t) => {
  const { call, root } = await panel(t); for (const site of [{ url: 'http://a.in' }, { email: 'x' }, { ads: { mode: 'live', client: 'abc' } }, { social: { telegram: 'javascript:alert(1)' } }, { social: { telegram: 'https://wa.me/919999999999' } }]) assert.equal((await call('settings', { site })).code, 400, JSON.stringify(site)); assert.equal((await call('settings', { site: { name: 'नया <b>नाम', url: 'https://naya.in' } })).code, 200); assert.equal(JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')).name, 'नया bनाम');
  await call('save', { post: good() }); const b = await call('backup', {}); const text = readFileSync(join(root, 'data/backups', b.json.name), 'utf8'); const to = join(root, 'restored'); mkdirSync(to); const r = restoreBackup(text, to); assert.equal(r.files, b.json.files); assert.equal(readFileSync(join(to, 'content/posts/test-board-clerk.json'), 'utf8'), readFileSync(join(root, 'content/posts/test-board-clerk.json'), 'utf8')); assert.ok(!Object.keys(readBackup(text).files).some((x) => /admin/.test(x)));
  assert.throws(() => readBackup(text.replace('Test Board', 'Evil Board')), /खराब/); const { createHash } = await import('node:crypto'); const files = { '../../evil.json': '{}' }; assert.throws(() => restoreBackup(JSON.stringify({ made: '2026-12-26T00:00:00Z', files, sha256: createHash('sha256').update(JSON.stringify(files)).digest('hex') }), to), /गलत/);
});
test('activity log shows when someone edits it', async (t) => { const { send, auth, root, call } = await panel(t); await call('backup', {}); assert.equal((await send('GET', '/api/audit', { headers: auth })).json.ok, true); const f = join(root, 'data/audit.jsonl'); writeFileSync(f, readFileSync(f, 'utf8').replace('बैकअप', 'कुछ नहीं')); assert.equal((await send('GET', '/api/audit', { headers: auth })).json.ok, false); });
test('Telegram: sends only published posts and never shows the token', async (t) => {
  const seen = []; const token = '123456789:' + 'A'.repeat(35); const { call, send, auth } = await panel(t, { fetchFn: async (u, o) => { seen.push([u, JSON.parse(o.body)]); return { json: async () => ({ ok: seen.length > 1, description: 'chat not found' }) }; } });
  await call('settings', { prefs: { telegramChat: '@mychannel', backupDir: '' } }); assert.equal((await call('telegram-token', { token })).code, 200); assert.ok(!(await send('GET', '/api/state', { headers: auth })).text.includes(token)); await call('save', { post: { ...good(), status: 'draft' } }); assert.equal((await call('telegram', { slug: 'test-board-clerk', text: 'x' })).code, 400); assert.equal(seen.length, 0);
  await call('save', { post: good(), was: 'test-board-clerk' }); const bad = await call('telegram', { slug: 'test-board-clerk', text: 'नमस्ते' }); assert.equal(bad.code, 502); assert.ok(!bad.text.includes(token)); assert.equal((await call('telegram', { slug: 'test-board-clerk', text: 'नमस्ते' })).code, 200); assert.deepEqual(seen[1][1], { chat_id: '@mychannel', text: 'नमस्ते' });
});
test('going live asks the owner when the scan has a question, and passes only fixed options on', async (t) => {
  const ran = []; const { call } = await panel(t, { runTool: async (n, a) => { ran.push([n, ...a]); return a.includes('--accept') ? { code: 0, out: 'हो गया' } : { code: 2, out: 'पूछना है\nपुष्टि कोड: 0123456789ab\n' }; } });
  assert.deepEqual((await call('publish', { send: true })).json, { ok: false, ask: true, key: '0123456789ab', out: 'पूछना है\n' }); assert.equal((await call('publish', { send: true, accept: '0123456789ab', message: '--evil' })).json.ok, true); await call('publish', { send: 'yes', accept: 1 });
  assert.deepEqual(ran, [['publish', '--send'], ['publish', '--send', '--accept', '0123456789ab'], ['publish']]);
});
test('the update date moves only when the change is written down; a second page for the same notice is pointed out', async (t) => {
  const { a, call } = await panel(t), today = todayIST(); assert.equal((await call('save', { post: { ...good(), advtNo: '16/2026', status: 'published' } })).code, 200); const old = { ...a.store.get('test-board-clerk'), createdOn: '2026-01-05', updatedOn: '2026-01-05' }; a.store.save(old, 'test-board-clerk');
  const save = async (change) => (await call('save', { post: { ...old, summary: old.summary + ' और।' }, was: 'test-board-clerk', change })).json.post; assert.equal((await save('')).updatedOn, '2026-01-05'); const b = await save('आखिरी तारीख बढ़ी'); assert.equal(b.updatedOn, today); assert.equal(b.changes.at(-1).text, 'आखिरी तारीख बढ़ी');
  const twin = async (o, was) => (await call('check', { post: { ...good(), slug: 'doosra', title: 'Bilkul Alag Naam Yahan', ...o }, was })).json.warnings.filter((w) => w.includes('पहले से है')).length; assert.equal(await twin({ advtNo: '16 / 2026' }), 1); assert.equal(await twin({ advtNo: '17/2026' }), 0); assert.equal(await twin({ advtNo: '16/2026', type: 'result' }), 0); assert.equal(await twin({ slug: 'test-board-clerk', advtNo: '16/2026' }, 'test-board-clerk'), 0);
});

test('a published post: facts change only with a line for the readers, two windows do not undo each other, the day of publishing is kept', async (t) => {
  const { call, root } = await panel(t), draft = (await call('save', { post: { ...good(), status: 'draft' } })).json; assert.equal(draft.post.publishedOn, ''); const a = (await call('save', { post: { ...draft.post, status: 'published' }, was: draft.post.slug, rev: draft.rev })).json; assert.equal(a.post.publishedOn, todayIST()); assert.equal(a.post.checkedBy, 'owner');
  for (const o of [{ dates: { ...a.post.dates, applyEnd: add(30) } }, { totalPosts: 5 }, { cancelled: true }, { fees: [{ label: 'सब', amount: '₹1' }] }]) { const no = await call('save', { post: { ...a.post, ...o }, was: a.post.slug, rev: a.rev }); assert.equal(no.code, 400); assert.match(no.json.error, /क्या बदला/); }
  const spelling = (await call('save', { post: { ...a.post, summary: a.post.summary + ' ठीक।' }, was: a.post.slug, rev: a.rev })).json; assert.ok(spelling.rev && spelling.rev !== a.rev); const late = await call('save', { post: a.post, was: a.post.slug, rev: a.rev }); assert.equal(late.code, 409); assert.match(late.json.error, /दूसरी खिड़की/);
  const ok = await call('save', { post: { ...spelling.post, totalPosts: 5 }, was: a.post.slug, rev: spelling.rev, change: 'पद घटे' }); assert.equal(ok.json.post.changes.at(-1).text, 'पद घटे'); assert.equal((await call('save', { post: ok.json.post, was: a.post.slug, change: 'क'.repeat(301) })).code, 400); assert.equal((await call('version', { slug: a.post.slug, name: '2020-01-01T00-00-00-000Z.json' })).code, 404);
  assert.equal(JSON.parse(readFileSync(join(root, 'content/posts/test-board-clerk.json'), 'utf8')).v, SHAPE);
});
test('the same message goes to Telegram once; a failure inside gets a number that also stands in the log; too much data gets an answer', async (t) => {
  let n = 0, late = false; const { call, send, auth, root, a } = await panel(t, { fetchFn: async () => { n++; if (late) throw Object.assign(new Error('x'), { name: 'TimeoutError' }); return { json: async () => ({ ok: true }) }; } }); await call('settings', { prefs: { telegramChat: '@c', backupDir: '' } }); await call('telegram-token', { token: '123456789:' + 'A'.repeat(35) }); await call('save', { post: good() });
  const m = { slug: 'test-board-clerk', text: 'नमस्ते' }; assert.equal((await call('telegram', m)).code, 200); const two = await call('telegram', m); assert.equal(two.code, 409); assert.match(two.json.error, /भेजा जा चुका/); assert.equal(n, 1); assert.equal((await call('telegram', { ...m, again: true })).code, 200); late = true; assert.match((await call('telegram', { ...m, text: 'और' })).json.error, /शायद चला गया/);
  const was = console.error; console.error = () => {}; a.store.audit = () => { throw new TypeError('boom'); }; const r = await send('GET', '/api/audit', { headers: auth }); console.error = was; assert.equal(r.code, 500); const no = /नंबर ([0-9a-f]{6})/.exec(r.json.error)[1]; assert.ok(readFileSync(join(root, 'data/audit.jsonl'), 'utf8').includes(no)); assert.ok(!r.text.includes('boom'));
  assert.equal((await send('POST', '/api/save', { raw: '"' + 'x'.repeat(700 * 1024) + '"', headers: auth })).code, 413);
});
test('data has a number for its shape: old files are brought up, files of a newer program are refused, nothing is lost silently', (t) => {
  const old = { ...good(), createdOn: '2026-12-01' }; delete old.v; assert.equal(cleanPost(old).publishedOn, '2026-12-01'); assert.equal(cleanPost({ ...old, status: 'draft' }).publishedOn, ''); assert.equal(cleanPost(old).v, SHAPE); assert.throws(() => cleanPost({ ...old, v: SHAPE + 1 }), /नए प्रोग्राम/); for (const v of [0, '1', 1.5, null]) assert.throws(() => raise('post', { v }), /रूप-नंबर/);
  const root = sandbox(t), store = createStore(root), f = join(root, 'content/vacancies.json'); writeFileSync(f, JSON.stringify({ v: SHAPE + 1, items: [] })); assert.throws(() => store.vacancies('2026-12-27'), /नए प्रोग्राम/); writeFileSync(f, '{"items":[]}'); const b = JSON.parse(readFileSync(join(root, 'data/backups', store.backup().name), 'utf8')); assert.equal(b.v, SHAPE); assert.throws(() => readBackup(JSON.stringify({ ...b, v: SHAPE + 1 })), /नए प्रोग्राम/);
});

test('the whole way of a notice: draft unseen, looked at, published and seen, withdrawn and gone everywhere', async (t) => {
  const { call, root, a } = await panel(t, { lookPort: ++port - 2000 }); t.after(() => a.stopLook()); const out = join(root, 'dist'), slug = 'test-board-clerk', files = () => { build({ root, out }); const l = []; (function walk(d) { for (const e of readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(join(d, e.name)) : l.push(join(d, e.name)); })(out); return l.filter((f) => /\.(html|xml|json)$/.test(f) && readFileSync(f, 'utf8').includes(slug)).map((f) => f.slice(out.length + 1).replaceAll('\\', '/')); };
  const d = (await call('save', { post: { ...good(), status: 'draft' } })).json; assert.deepEqual(files(), [], 'a draft is nowhere'); const bad = await call('preview', { post: { ...d.post, sources: [] }, was: slug }); assert.equal(bad.code, 400); assert.match(bad.json.error, /स्रोत|नोटिस/);
  const look = await call('preview', { post: { ...d.post, title: 'Test Board Clerk Dekho Form' }, was: slug }); assert.equal(look.code, 200); const page = await fetch(look.json.url); assert.equal(page.status, 200); assert.match(await page.text(), /Dekho Form/); assert.deepEqual(files(), [], 'looking publishes nothing'); assert.equal(JSON.parse(readFileSync(join(root, `content/posts/${slug}.json`), 'utf8')).status, 'draft');
  const p = (await call('save', { post: { ...d.post, status: 'published' }, was: slug, rev: d.rev })).json, seen = files(); for (const f of [`${slug}/index.html`, 'index.html', 'sitemap.xml', 'search-index.json', 'latest-jobs/index.html']) assert.ok(seen.includes(f), f); assert.match(readFileSync(join(out, slug, 'index.html'), 'utf8'), /Test Board Clerk Online Form/);
  assert.equal((await call('save', { post: { ...p.post, status: 'draft' }, was: slug, rev: p.rev })).code, 200); assert.deepEqual(files(), [], 'gone from every page'); assert.match(readFileSync(join(root, 'data/audit.jsonl'), 'utf8'), /साइट से हटाकर ड्राफ्ट/);
});
