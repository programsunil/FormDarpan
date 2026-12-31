import test from 'node:test';
import http from 'node:http';
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createAdmin } from '../admin/server.mjs';
import { codeAt } from '../admin/totp.mjs';
import { build } from '../build.mjs';
import { todayIST, dateHi } from '../src/lib/util.mjs';
import { sandbox, post } from './helpers.mjs';
let port = 48100 + (process.pid % 700);
const add = (n) => new Date(Date.parse(todayIST()) + n * 864e5).toISOString().slice(0, 10);
const good = (o = {}) => post({ dates: { applyStart: add(-3), applyEnd: add(20) }, checkedOn: todayIST(), createdOn: '', updatedOn: '', ...o });
const get = (p, path, Host = `127.0.0.1:${p}`) => new Promise((ok, no) => { const r = http.request({ host: '127.0.0.1', port: p, path, headers: { Host } }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => ok({ code: res.statusCode, headers: res.headers, text: s })); }); r.on('error', (e) => ok({ code: 0, text: e.code })); r.setTimeout(4000, () => { r.destroy(); ok({ code: -1, text: 'no answer in 4 s' }); }); r.end(); });
async function panel(t, extra = {}) {
  const root = sandbox(t), p = ++port, a = createAdmin({ root, port: p, cost: { N: 1024, r: 8, p: 1 }, runBuild: async () => ({ code: 0, out: 'ok' }), lookPort: p + 1000, ...extra }); const origin = await a.start(); t.after(() => { a.stopLook(); for (const x of [a.server, a.server6]) { x.closeAllConnections(); x.close(); } });
  const send = (method, path, { body, headers = {}, raw } = {}) => new Promise((ok, no) => { const data = raw ?? (body === undefined ? undefined : JSON.stringify(body)); const r = http.request({ host: '127.0.0.1', port: p, method, path, headers: { Host: new URL(origin).host, ...(method === 'POST' ? { Origin: origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' } : {}), ...headers } }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => { let j = null; try { j = JSON.parse(s); } catch {} ok({ code: res.statusCode, headers: res.headers, text: s, json: j }); }); }); r.on('error', no); if (data) r.write(data); r.end(); });
  const s1 = await send('POST', '/api/setup-start', { body: { code: a.auth.setupCode, password: 'neela-hathi-udta-patang' } }); const s2 = await send('POST', '/api/setup-finish', { body: { code: codeAt(s1.json.secret, Math.floor(Date.now() / 30000)) } });
  const auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': s2.json.csrf }; return { root, a, origin, p, send, auth, look: p + 1000, call: (name, body) => send('POST', '/api/' + name, { body, headers: auth }) };
}
const HEAD = 'titleHi,title,orgHi,org,posts,state,quals,kind,mode,applyEnd,notice,apply,checkedOn,checkedBy';
const line = (i, apply, by = 'मैंने') => `भर्ती नंबर ${i} चालक,Driver number ${i},विभाग ${i},Office ${i},10,bihar,10th,regular,online,${dateHi(add(9))},https://a${i}.bihar.gov.in/n.pdf,${apply},${dateHi(todayIST())},${by}`;
test('A foreign Excel table', async (t) => {
  const { call, root } = await panel(t); const url = 'https://www.example-office.gov.in/redirect?url=https%3A%2F%2Ffraud.example%2Fform';
  const text = [HEAD, line(1, url)].join('\n'), c = await call('vacancy-import-check', { text });
  console.log('kind:', c.json.out[0].kind, '| errors', c.json.out[0].errors, '| warnings', c.json.out[0].warnings); console.log('fields the owner is shown:', Object.keys(c.json.out[0]).join(' ')); console.log('address anywhere in the answer:', /redirect|gov\.in/.test(c.text));
  const y = await call('vacancy-import', { text, mark: c.json.mark }); console.log('import:', y.code, y.json); const row = JSON.parse(readFileSync(join(root, 'content/vacancies.json'), 'utf8')).items[0]; console.log('saved: checkedBy =', row.checkedBy, 'checkedOn =', row.checkedOn, 'apply =', row.apply);
  const r = build({ root, out: join(root, 'dist'), write: false }), html = r.files.get('sabhi-bharti/index.html').toString(); console.log('page says a person compared it (data-h):', /data-h="1"/.test(html), '| button:', /<a href="([^"]+)"[^>]*>फॉर्म भरें/.exec(html)?.[1]);
  const many = [HEAD, ...Array.from({ length: 400 }, (_, i) => line(i + 10, `https://b${i}.bihar.gov.in/a`))].join('\n'), m = await call('vacancy-import-check', { text: many }); console.log('400 lines: new', m.json.out.filter((x) => x.kind === 'new').length, '(the page draws the first 300, admin.js:265)');
});
test('B names and paths', async (t) => {
  const { call, root } = await panel(t); mkdirSync(join(root, 'data/history/_vacancies'), { recursive: true });
  for (const file of ['../../trash/x', '..\\..\\x', 'a.2026-12-27T01-02-03-004Z.json/../../x', 'con.2026-12-27T01-02-03-004Z.json', 'a.2026-12-27T01-02-03-004Z.json:x', 'a.2026-12-27T01-02-03-004Z.json\n', { toString: 1 }, ['a'], null]) { const u = await call('vacancy-undo', { file }), r = await call('trash-restore', { kind: 'posts', file }), v = await call('trash-restore', { kind: 'vacancies', file }); console.log(JSON.stringify(file), u.code, r.code, v.code); }
  for (const was of ['../x', { a: 1 }, ['x']]) console.log('preview was', JSON.stringify(was), (await call('preview', { post: good(), was })).code, 'save was', (await call('save', { post: good(), was })).code);
  for (const slug of ['assets', 'sw', 'feed', 'search', '../x', 'con', 'state']) console.log('preview slug', slug, (await call('preview', { post: good({ slug }) })).code);
  console.log('outside data/preview:', readdirSync(root).join(' '), '|', readdirSync(join(root, 'data')).join(' '));
});
test('C preview server', async (t) => {
  const { call, look, a, send, auth } = await panel(t); const r = await call('preview', { post: good({ status: 'draft' }) }); console.log(r.json); await new Promise((ok) => { setTimeout(ok, 200); });
  for (const p of ['/test-board-clerk/', '/con', '/CON', '/nul', '/aux/', '/com1', '/%5c..%5c..%5cadmin.json', '/..%2f..%2fadmin.json', '/%2e%2e/admin.json', '/index.html::$DATA', '/index.html.', '/%00', '/%', '//evil.example/', '/\\evil.example', '/test-board-clerk', '/c:/windows/win.ini', '/preview.build-files.json']) { const x = await get(look, p); console.log(p.padEnd(28), x.code, x.headers?.location ?? '', x.code === 200 ? x.text.slice(0, 15).replace(/\n/g, ' ') : ''); }
  console.log('other Host', (await get(look, '/', 'evil.example')).code, (await get(look, '/', `localhost:${look}`)).code);
  await send('POST', '/api/logout', { body: {}, headers: auth }); console.log('draft after logout:', (await get(look, '/test-board-clerk/')).code);
});
test('D somebody else already sits on the preview port', async (t) => {
  const { call, look } = await panel(t); const s = createServer((q, r) => r.end('NOT OURS')).listen(look, '127.0.0.1'); t.after(() => s.close()); await new Promise((ok) => { s.once('listening', ok); });
  const r = await call('preview', { post: good() }); await new Promise((ok) => { setTimeout(ok, 200); }); console.log('panel answers', r.code, r.json, '| what opens there:', (await get(look, '/test-board-clerk/')).text);
});
