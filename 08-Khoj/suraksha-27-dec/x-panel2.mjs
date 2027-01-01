import test from 'node:test';
import http from 'node:http';
import vm from 'node:vm';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createAdmin } from '../admin/server.mjs';
import { codeAt } from '../admin/totp.mjs';
import { packedServer } from '../tools/speed.mjs';
import { sandbox, post, ROOT } from './helpers.mjs';
let port = 48900 + (process.pid % 300);
async function panel(t, clock) {
  const root = sandbox(t), p = ++port, a = createAdmin({ root, port: p, cost: { N: 1024, r: 8, p: 1 }, lookPort: p + 700, now: () => clock.t }); const origin = await a.start(); t.after(() => { a.stopLook(); for (const x of [a.server, a.server6]) { x.closeAllConnections(); x.close(); } });
  const send = (method, path, { body, headers = {} } = {}) => new Promise((ok, no) => { const data = body === undefined ? undefined : JSON.stringify(body); const r = http.request({ host: '127.0.0.1', port: p, method, path, headers: { Host: new URL(origin).host, ...(method === 'POST' ? { Origin: origin, 'Content-Type': 'application/json' } : {}), ...headers } }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => { let j = null; try { j = JSON.parse(s); } catch {} ok({ code: res.statusCode, headers: res.headers, json: j }); }); }); r.on('error', no); if (data) r.write(data); r.end(); });
  const s1 = await send('POST', '/api/setup-start', { body: { code: a.auth.setupCode, password: 'neela-hathi-udta-patang' } }), code = () => codeAt(s1.json.secret, Math.floor(clock.t / 30000)); const s2 = await send('POST', '/api/setup-finish', { body: { code: code() } }); const jar = (r) => ({ Cookie: r.headers['set-cookie'][0].split(';')[0], 'X-CSRF': r.json.csrf }); return { root, send, code, jar, first: jar(s2) };
}
test('sessions, codes and a new password', async (t) => {
  const clock = { t: Date.now() }, { send, code, jar, first, root } = await panel(t, clock), pw = 'neela-hathi-udta-patang', state = async (h) => (await send('GET', '/api/state', { headers: h })).code;
  console.log('setup code used again for the login:', (await send('POST', '/api/login', { body: { password: pw, code: code() } })).code); clock.t += 31e3;
  const c1 = code(), l1 = await send('POST', '/api/login', { body: { password: pw, code: c1 } }), two = jar(l1); console.log('login', l1.code, '| older session after it', await state(first), '| new one', await state(two));
  const cp = (h, b) => send('POST', '/api/password', { body: b, headers: h }), fresh = 'harit-naav-chaand-imli-ret';
  console.log('new password without code', (await cp(two, { old: pw, fresh })).code, '| with the code of the login', (await cp(two, { old: pw, fresh, code: c1 })).code, '| code as a list', (await cp(two, { old: pw, fresh, code: [code()] })).code); clock.t += 31e3;
  const both = await Promise.all([cp(two, { old: pw, fresh, code: code() }), cp(two, { old: pw, fresh: fresh + '-aur', code: code() })]); console.log('two at once with one code:', both.map((x) => x.code).join()); const three = jar(both.find((x) => x.code === 200)); console.log('session from before', await state(two), 'after', await state(three));
  clock.t += 15 * 60e3 + 1; console.log('after 15 idle minutes', await state(three)); const log = readFileSync(join(root, 'data/audit.jsonl'), 'utf8'); console.log('password or code in the log:', [pw, fresh, c1].some((x) => log.includes(x)));
});
test('half-written work in the browser', () => {
  const src = readFileSync(join(ROOT, 'admin/ui/admin.js'), 'utf8'), out = src.match(/'Logout'/g).length; console.log('clearDesk at: ', [...src.matchAll(/^.*clearDesk\(\).*$/gm)].map((m) => src.slice(0, m.index).split('\n').length).join(', '), '| in the 401 branch:', /r\.status === 401[^\n]*clearDesk/.test(src), '| in go():', /function go\([^\n]*clearDesk/.test(src));
});
test('speed server and a broken address', async () => {
  const dir = join(ROOT, 'src'), s = packedServer(dir); await new Promise((r) => { s.listen(0, '127.0.0.1', r); }); const p = s.address().port, get = (path, Host = 'x') => new Promise((ok) => { http.get({ host: '127.0.0.1', port: p, path, headers: { Host } }, (r) => { r.resume(); ok(r.statusCode); }).on('error', (e) => ok(e.code)); });
  console.log('foreign Host', await get('/assets/app.js', 'evil.example'), '| up', await get('/..%2f..%2fpackage.json'), await get('/%5c..%5cpackage.json')); let crash = ''; const old = process.listeners('uncaughtException'); process.removeAllListeners('uncaughtException'); process.once('uncaughtException', (e) => { crash = e.name; }); const r = get('/%'); await new Promise((x) => { setTimeout(x, 300); }); for (const l of old) process.on('uncaughtException', l); console.log('address /% ends the tool with:', crash); s.close(); s.closeAllConnections(); await r;
});
