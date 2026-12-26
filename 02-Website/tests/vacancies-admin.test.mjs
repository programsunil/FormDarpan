// The part of the panel that keeps the list of all vacancies (content/vacancies.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import vm from 'node:vm';
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createAdmin } from '../admin/server.mjs';
import { codeAt } from '../admin/totp.mjs';
import { todayIST, dateHi } from '../src/lib/util.mjs';
import { STATES, QUALS } from '../src/lib/taxonomy.mjs';
import { KINDS, MODES, LEVELS, MAX_ROWS, cleanVacancy } from '../src/lib/vacancies.mjs';
import { toCsv, readTable, readDate, COLUMNS, LABEL } from '../src/lib/table.mjs';
import { createStore, restoreBackup } from '../admin/store.mjs';
import { ROOT, sandbox, post } from './helpers.mjs';

let port = 49300 + (process.pid % 700);
const today = todayIST(), add = (n) => new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10);
const row = (o = {}) => ({ id: 'test-body-clerk', org: 'Test Body', orgHi: 'जाँच विभाग', title: 'Clerk', titleHi: 'क्लर्क', posts: 12, state: 'bihar', level: 'state', place: '', quals: ['12th'], kind: 'regular', advt: '1/2026', applyStart: add(-5), applyEnd: add(20), notice: 'https://test.bihar.gov.in/n.pdf', apply: 'https://test.bihar.gov.in/', mode: 'online', note: '', post: '', checkedOn: add(-2), proof: 'p. 1', hidden: false, ...o });
async function panel(t, items, extra = {}) {
  const root = sandbox(t), file = join(root, 'content/vacancies.json'), p = ++port; if (items) writeFileSync(file, JSON.stringify({ updatedOn: '2026-12-01', items }));
  const a = createAdmin({ root, port: p, cost: { N: 1024, r: 8, p: 1 }, runBuild: async () => ({ code: 0, out: 'ok' }), ...extra }), origin = await a.start(); t.after(() => { for (const x of [a.server, a.server6]) { x.closeAllConnections(); x.close(); } });
  const send = (method, name, body, headers = {}) => new Promise((ok, no) => { const r = http.request({ host: '127.0.0.1', port: p, method, path: '/api/' + name, headers: { Host: new URL(origin).host, ...(method === 'POST' ? { Origin: origin, 'Content-Type': 'application/json' } : {}), ...headers } }, (res) => { let s = ''; res.on('data', (d) => { s += d; }); res.on('end', () => ok({ code: res.statusCode, headers: res.headers, json: JSON.parse(s) })); }); r.on('error', no); if (body) r.write(JSON.stringify(body)); r.end(); });
  const s1 = await send('POST', 'setup-start', { code: a.auth.setupCode, password: 'neela-hathi-udta-patang' }), s2 = await send('POST', 'setup-finish', { code: codeAt(s1.json.secret, Math.floor(Date.now() / 30000)) }), auth = { Cookie: s2.headers['set-cookie'][0].split(';')[0], 'X-CSRF': s2.json.csrf };
  const disk = () => JSON.parse(readFileSync(file, 'utf8')), files = (d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).map((x) => [x, JSON.parse(readFileSync(join(root, d, x), 'utf8')).items]) : []);
  return { root, file, send, auth, disk, files, call: (name, body) => send('POST', name, body, auth), list: async () => (await send('GET', 'vacancies', undefined, auth)).json, log: () => readFileSync(join(root, 'data/audit.jsonl'), 'utf8') };
}

test('nothing works without a login, the CSRF mark and our own page', async (t) => {
  const { send, auth, file } = await panel(t); assert.equal((await send('GET', 'vacancies')).code, 401);
  for (const n of ['vacancy-check', 'vacancy-save', 'vacancy-mark', 'vacancy-delete', 'vacancy-clear']) { assert.equal((await send('POST', n, { row: row({ id: '' }) })).code, 401, n); assert.equal((await send('POST', n, { row: row({ id: '' }) }, { Cookie: auth.Cookie })).code, 403, n); assert.equal((await send('POST', n, { row: row({ id: '' }) }, { ...auth, Origin: 'https://evil.com' })).code, 403, n); assert.equal((await send('GET', n, undefined, auth)).code, 404, n); }
  assert.ok(!existsSync(file));
});
test('add: the file is made, the id comes from body and post and stays unique, foreign fields are dropped', async (t) => {
  const { call, disk, list, log } = await panel(t); assert.deepEqual((await list()).rows, []);
  const a = await call('vacancy-save', { row: { ...row({ id: '' }), evil: '<script>', __proto__: { x: 1 } } }); assert.equal(a.code, 200); assert.equal(a.json.row.id, 'test-body-clerk'); assert.ok(!('evil' in disk().items[0])); assert.equal(disk().updatedOn, today);
  assert.match((await call('vacancy-save', { row: row({ id: '', advt: '2/2026' }) })).json.error, /यही भर्ती सूची में पहले से है/, 'pressed twice'); assert.equal((await call('vacancy-save', { row: row({ id: '', notice: 'https://test.bihar.gov.in/doosra.pdf' }) })).json.row.id, 'test-body-clerk-2'); const long = (await call('vacancy-save', { row: row({ id: '', org: 'Aa bb '.repeat(19), title: 'Cc dd '.repeat(20) }) })).json.row.id; assert.ok(long.length <= 74 && /[a-z]$/.test(long)); assert.equal((await call('vacancy-save', { row: row({ id: '', org: 'विभाग', title: 'क्लर्क' }) })).json.row.id, 'bharti');
  assert.ok((await call('vacancy-check', { row: row({ id: '' }) })).json.warnings.some((w) => w.includes('पहले से है'))); assert.equal(disk().items.length, 4); assert.match(log(), /भर्ती सूची: जोड़ी/); assert.deepEqual((await list()).rows.map((x) => x.errors.length), [0, 0, 0, 0]);
});
test('a refused row names every mistake in Hindi and writes nothing; a taken id is refused', async (t) => {
  const { call, disk, file } = await panel(t, [row()]), was = readFileSync(file, 'utf8');
  const no = await call('vacancy-save', { row: row({ id: 'naya', titleHi: '', state: 'mars', applyEnd: '2026-02-30', notice: 'http://evil.example/x', posts: '1.5', note: 'क'.repeat(300) }) }); assert.equal(no.code, 400); for (const w of ['भर्ती का नाम (हिंदी)', 'राज्य चुनें', 'आखिरी तारीख सही नहीं', 'https://', 'कुल पद', 'ध्यान दें: बहुत लंबा']) assert.ok(no.json.error.includes(w), w);
  const dup = await call('vacancy-save', { row: row() }); assert.equal(dup.code, 400); assert.match(dup.json.error, /पहले से है/); for (const body of [{}, { row: null }, { row: [] }, { row: 'x' }, { row: { ...row({ id: 'b' }), org: ['Test'] } }, { row: { ...row({ id: 'c' }), quals: '12th' } }]) assert.equal((await call('vacancy-save', body)).code, 400, JSON.stringify(body));
  assert.equal(readFileSync(file, 'utf8'), was); assert.equal(disk().items.length, 1);
});
test('change: only its own row, the old form is kept, a save over a newer row is refused', async (t) => {
  const odd = { ...row({ id: 'doosri', proof: 'x'.repeat(500) }), from: 'another tool' }, { call, disk, list, files, file } = await panel(t, [odd, row()]), { rows } = await list(), { rev } = rows[1], id = 'test-body-clerk';
  const ok = await call('vacancy-save', { row: row({ applyEnd: add(40), note: 'आखिरी तारीख बढ़ी' }), id, rev }); assert.equal(ok.code, 200); assert.notEqual(ok.json.rev, rev); assert.deepEqual(disk().items[0], odd); assert.equal(disk().items[1].applyEnd, add(40)); const old = files('data/history/_vacancies'); assert.equal(old.length, 1); assert.match(old[0][0], /^test-body-clerk\./); assert.equal(old[0][1][0].applyEnd, add(20));
  const now = readFileSync(file, 'utf8'); for (const [name, body] of [['vacancy-save', { row: row({ applyEnd: add(9) }) }], ['vacancy-mark', { what: 'hide' }], ['vacancy-delete', {}]]) { const r = await call(name, { ...body, id, rev }); assert.equal(r.code, 409, name); assert.match(r.json.error, /बदल गई/); assert.match((await call(name, { ...body, id: 'gayab', rev })).json.error, /नहीं है/); assert.ok((await call(name, { ...body, id, rev: undefined })).code >= 400); assert.ok((await call(name, { ...body, id: { x: 1 }, rev: ['a'] })).code >= 400); } assert.equal(readFileSync(file, 'utf8'), now);
  assert.match((await call('vacancy-save', { row: row({ id: 'doosri' }), id, rev: ok.json.rev })).json.error, /पहले से है/); assert.equal((await call('vacancy-save', { row: row({ id: 'naya-id' }), id, rev: ok.json.rev })).code, 200); assert.deepEqual(disk().items.map((x) => x.id), ['doosri', 'naya-id']);
});
test('hide, show and "matched today"; a row with a mistake can be hidden but not shown', async (t) => {
  const { call, disk, list, log } = await panel(t, [row(), row({ id: 'galat', state: '' })]); let { rows } = await list(); const mark = (i, what) => call('vacancy-mark', { id: rows[i].row.id, rev: rows[i].rev, what });
  assert.equal((await mark(0, 'hide')).code, 200); assert.equal((await mark(1, 'hide')).code, 200); assert.deepEqual(disk().items.map((x) => x.hidden), [true, true]); ({ rows } = await list());
  assert.equal((await mark(0, 'show')).code, 200); const no = await mark(1, 'show'); assert.equal(no.code, 400); assert.match(no.json.error, /राज्य चुनें/); ({ rows } = await list()); assert.equal((await mark(0, 'checked')).json.row.checkedOn, today); assert.equal(disk().items[0].checkedOn, today); assert.deepEqual(disk().items.map((x) => x.checkedBy ?? ''), ['owner', '']); assert.deepEqual(disk().items.map((x) => x.hidden), [false, true]);
  for (const what of ['__proto__', 'constructor', '', null, {}, ['hide']]) assert.equal((await mark(1, what)).code, 400, String(what)); for (const w of ['छिपाई', 'दिखाई', 'आज मिलाई']) assert.ok(log().includes(w), w);
});
test('delete takes one row away and keeps a copy; of two equal rows one stays', async (t) => {
  const { call, disk, list, files } = await panel(t, [row(), row(), row({ id: 'Bad Id/../..' })]), { rows } = await list(); assert.ok(rows[0].errors.some((e) => e.includes('दो बार'))); const kill = (i) => call('vacancy-delete', { id: rows[i].row.id, rev: rows[i].rev });
  assert.equal((await kill(2)).code, 200); assert.equal((await kill(0)).code, 200); assert.equal(disk().items.length, 1); assert.deepEqual(files('data/trash/_vacancies').map(([, x]) => x[0].id).sort(), ['Bad Id/../..', 'test-body-clerk']); assert.equal((await list()).rows[0].errors.length, 0);
});
test('"remove all that are over" removes exactly what was shown, after a full backup that can be put back', async (t) => {
  const items = [row({ applyEnd: add(-1) }), row({ id: 'aaj', applyEnd: today }), row({ id: 'bina', applyEnd: '', note: 'बाद में' }), row({ id: 'purani', applyEnd: add(-30), hidden: true })], { call, disk, list, files, root, file } = await panel(t, items); let R = await list();
  assert.equal((await call('vacancy-clear', {})).code, 409); const x = R.rows[0]; assert.equal((await call('vacancy-save', { row: row({ applyEnd: add(10) }), id: x.row.id, rev: x.rev })).code, 200); assert.equal((await call('vacancy-clear', { rev: R.over })).code, 409); assert.equal(disk().items.length, 4); assert.ok(!existsSync(join(root, 'data/backups')) || !readdirSync(join(root, 'data/backups')).length);
  const was = readFileSync(file, 'utf8'); R = await list(); const done = await call('vacancy-clear', { rev: R.over }); assert.equal(done.json.n, 1); assert.deepEqual(disk().items.map((r) => r.id), ['test-body-clerk', 'aaj', 'bina']); assert.equal(files('data/trash/_vacancies')[0][1][0].id, 'purani'); assert.equal((await list()).over, ''); assert.equal((await call('vacancy-clear', { rev: '' })).code, 409);
  const [b] = readdirSync(join(root, 'data/backups')), to = join(root, 'wapas'); mkdirSync(to); restoreBackup(readFileSync(join(root, 'data/backups', b), 'utf8'), to); assert.equal(readFileSync(join(to, 'content/vacancies.json'), 'utf8'), was);
});
test('a damaged or full file is never written over', async (t) => {
  const { call, send, auth, file } = await panel(t); for (const bad of ['{"items":[', '{"items":3}', '[]']) { writeFileSync(file, bad); const r = await send('GET', 'vacancies', undefined, auth); assert.equal(r.code, 400); assert.match(r.json.error, /vacancies\.json/); assert.equal((await call('vacancy-save', { row: row({ id: '' }) })).code, 400); assert.equal(readFileSync(file, 'utf8'), bad); }
  writeFileSync(file, JSON.stringify({ items: Array.from({ length: MAX_ROWS }, (_, i) => row({ id: 'r-' + i })) })); assert.match((await call('vacancy-save', { row: row({ id: 'ek-aur', title: 'Aur' }) })).json.error, /पहले पुरानी हटाएँ/);
});
test('600 rows: opened and changed quickly', async (t) => {
  const { call, list } = await panel(t, Array.from({ length: 600 }, (_, i) => row({ id: 'r-' + i, title: 'Post ' + i }))); const t0 = performance.now(), { rows } = await list(); assert.equal(rows.length, 600); assert.equal((await call('vacancy-save', { row: row({ id: 'r-300', title: 'Post 300', applyEnd: add(50) }), id: 'r-300', rev: rows[300].rev })).code, 200); assert.ok(performance.now() - t0 < 4000);
});
test('builds run one after another', async (t) => {
  let now = 0, most = 0; const { call } = await panel(t, [], { runBuild: async () => { most = Math.max(most, ++now); await new Promise((r) => setTimeout(r, 40)); now--; return { code: 0, out: '' }; } }); assert.deepEqual((await Promise.all([call('build', {}), call('build', {}), call('build', {})])).map((r) => r.json.ok), [true, true, true]); assert.equal(most, 1);
});

/** Just enough of a browser page to run the real screen, as in editor.test.mjs. */
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.on = {}; this.attrs = {}; this.dataset = {}; Object.assign(this, { className: '', type: '', checked: false, selected: false, hidden: false, readOnly: false, placeholder: '', disabled: false, title: '', textContent: '', maxLength: 0, min: '', max: '', href: '', colSpan: 1 }); this.val = ''; }
  get value() { if (this.tagName !== 'SELECT') return this.val; const o = this.kids.filter((k) => k.tagName === 'OPTION'); return (o.find((k) => k.selected) ?? o[0])?.val ?? ''; }
  set value(v) { if (this.tagName === 'SELECT') for (const k of this.kids) k.selected = k.val === v; else this.val = String(v); }
  append(...k) { this.kids.push(...k.map((x) => (x instanceof El ? x : { text: String(x) }))); } replaceChildren(...k) { this.kids = []; this.append(...k); }
  addEventListener(n, f) { this.on[n] = f; } setAttribute(k, v) { this.attrs[k] = v; } toggleAttribute() {} remove() {} querySelectorAll() { return []; } scrollIntoView() {} click() { El.opened.push(this.href); }
  *all() { yield this; for (const k of this.kids) if (k instanceof El) yield* k.all(); }
  get words() { return this.textContent + this.kids.map((k) => (k instanceof El ? k.words : k.text)).join(''); }
}
async function screen(items, { ask = () => true, refuse } = {}) {
  El.opened = []; const byId = { app: new El('div'), toast: new El('div') }, calls = [], lists = { TYPES: {}, STATES, QUALS, LINK_KINDS: {}, DATE_FIELDS: {}, KINDS, MODES, LEVELS }, state = { today, lists, site: { name: 'x', url: 'https://x.in' }, prefs: {}, domains: [], broken: [], posts: [{ slug: 'puri-post', title: 'पूरी', type: 'job', status: 'published', updated: today }] };
  const answer = (u, b) => { if (u.endsWith('/state')) return state; if (u.endsWith('/vacancies')) return { today, updatedOn: today, over: 'aaaa', rows: items.map((r) => ({ row: r, rev: 'rev-' + r.id, errors: r.state ? [] : ['राज्य चुनें'], warnings: [] })) }; if (u.endsWith('/build')) return { ok: true }; if (u.endsWith('/today')) return { today, open: items.length, ends: [1, 0, 2], stale: 0, wrong: 1, hidden: 0, over: 1, added: { posts: 0, checked: 0 }, drafts: [{ slug: 'kachcha', title: 'कच्चा ड्राफ्ट', end: '', checked: '' }], closing: [], recheck: [], links: null, backup: today, broken: [] }; return refuse?.(u, b) ?? { errors: [], warnings: [], hosts: { 'naya.example': null } }; };
  const ctx = vm.createContext({ document: { createElement: (t) => new El(t), getElementById: (i) => byId[i] }, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, scrollTo() {}, scrollY: 0, navigator: {}, URL, Intl, console, confirm: ask, prompt: () => 'x', fetch: async (u, o) => { const b = o?.body && JSON.parse(o.body); calls.push([u.slice(5), b]); const a = answer(u, b); return { ok: !a.error, status: a.code ?? (a.error ? 400 : 200), json: async () => a }; } });
  vm.runInContext(readFileSync(join(ROOT, 'admin/ui/admin.js'), 'utf8') + '\n;globalThis.T = { home, now: () => current?.(), dirty: () => dirty };', ctx); const idle = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r)); }; await idle(); await ctx.T.home();
  const { app } = byId, all = (tag) => [...app.all()].filter((e) => e.tagName === tag), press = async (word, n = 0) => { const b = all('BUTTON').filter((e) => e.words.startsWith(word))[n]; assert.ok(b, word); await b.on.click({ currentTarget: b, preventDefault() {} }); await idle(); };
  const box = (label) => [...app.all()].find((e) => ['INPUT', 'SELECT'].includes(e.tagName) && e.attrs['aria-label'] === label) ?? all('LABEL').find((l) => l.words.startsWith(label)).kids.at(-1); const type = async (label, v) => { const e = box(label); e.value = v; (e.oninput ?? e.onchange)?.(); await idle(); };
  await press('भर्ती सूची'); return { T: ctx.T, app, calls, press, type, box, idle, toast: byId.toast, names: () => all('TBODY').at(-1).kids.map((r) => r.kids[0].words) };
}
const three = [row(), row({ id: 'delhi', orgHi: 'दिल्ली पुलिस', org: 'Delhi Police', titleHi: 'सिपाही', title: 'Constable', state: 'delhi', applyEnd: add(2) }), row({ id: 'beeti', titleHi: 'बीती भर्ती', title: 'Gone', applyEnd: add(-3) }), row({ id: 'galat', titleHi: 'गलत वाली', state: '', applyEnd: add(30) })];

test('screen: search by body, post and state, days left, mistakes, and the rows that are over apart', async () => {
  const e = await screen(three); assert.equal(e.names().length, 3); assert.match(e.names()[0], /सिपाही/); const w = e.app.words; for (const x of ['2 दिन बाकी', '20 दिन बाकी', 'राज्य चुनें', 'जिनकी आखिरी तारीख निकल चुकी है: 1']) assert.ok(w.includes(x), x);
  for (const [q, n] of [['police', 1], ['सिपाही', 1], ['दिल्ली', 1], ['bihar clerk', 1], ['बीती', 1], ['zzz', 1]]) { await e.type('विभाग, भर्ती या राज्य से खोजें', q); assert.equal(e.names().length, n, q); } assert.match(e.names()[0], /नहीं मिली/); await e.type('विभाग, भर्ती या राज्य से खोजें', '');
  await e.press('इन्हें अलग देखें'); assert.equal(e.names().length, 1); assert.match(e.names()[0], /बीती भर्ती/); await e.press('सभी 1 हटाएँ'); assert.deepEqual(e.calls.find(([u]) => u === 'vacancy-clear')[1], { rev: 'aaaa' }); await e.type('कौन सी', 'bad'); assert.equal(e.names().length, 1); assert.match(e.names()[0], /गलत वाली/);
});
test('screen: buttons of a row send only the row they stand in; nothing is removed when the owner says no', async () => {
  const e = await screen(three); await e.press('नोटिस'); await e.press('आवेदन'); assert.deepEqual(El.opened, ['https://test.bihar.gov.in/n.pdf', 'https://test.bihar.gov.in/']); await e.press('आज मिलाया', 1); await e.press('छिपाएँ'); await e.press('हटाएँ');
  assert.deepEqual(e.calls.filter(([u]) => u.startsWith('vacancy-')), [['vacancy-mark', { id: 'test-body-clerk', rev: 'rev-test-body-clerk', what: 'checked' }], ['vacancy-mark', { id: 'delhi', rev: 'rev-delhi', what: 'hide' }], ['vacancy-delete', { id: 'delhi', rev: 'rev-delhi' }]]); assert.equal(e.calls.filter(([u]) => u === 'build').length, 3);
  const no = await screen(three, { ask: () => false }); await no.press('हटाएँ'); await no.press('सभी 1 हटाएँ'); assert.ok(!no.calls.some(([u]) => /delete|clear|build/.test(u)));
});
test('screen: opening a row and saving it changes nothing but what was typed; a refused save keeps the form', async () => {
  const full = row({ note: 'बात', post: 'puri-post', quals: ['12th', 'pg'], hidden: true }), e = await screen([full]); await e.press('बदलें'); assert.deepEqual(JSON.parse(JSON.stringify(e.T.now())), { vac: { ...full, posts: '12' }, id: full.id, rev: 'rev-' + full.id }); assert.ok(e.app.words.includes('naya.example सरकारी सूची में नहीं है'));
  await e.type('आखिरी तारीख', add(60)); await e.press('आज मिलाया'); assert.ok(e.T.dirty()); await e.press('बदलाव सेव करें'); const [, b] = e.calls.find(([u]) => u === 'vacancy-save'); assert.deepEqual(b, { row: { ...full, posts: '12', applyEnd: add(60), checkedOn: today }, id: full.id, rev: 'rev-' + full.id }); assert.ok(!e.T.dirty()); assert.equal(e.names().length, 1); assert.equal(e.calls.filter(([u]) => u === 'build').length, 1);
  const no = await screen([full], { refuse: (u) => (u.endsWith('/vacancy-save') ? { error: 'यह भर्ती इस बीच कहीं और से बदल गई है', code: 409 } : null) }); await no.press('बदलें'); await no.press('आज मिलाया'); await no.press('बदलाव सेव करें'); assert.match(no.toast.textContent, /बदल गई/); assert.ok(no.T.dirty()); assert.equal(no.T.now().vac.checkedOn, today); assert.ok(!no.calls.some(([u]) => u === 'build'));
});
test('screen: a half-filled row survives a login that ran out', async () => {
  let out = true; const e = await screen([row()], { refuse: (u) => (u.endsWith('/vacancy-save') && out ? { error: 'लॉगिन करें', code: 401 } : null) }); await e.press('नई भर्ती जोड़ें'); await e.type('भर्ती का नाम (हिंदी)', 'आधी लिखी'); await e.press('आज मिलाया'); await e.press('सूची में जोड़ें'); assert.ok(e.app.words.includes('अधूरा काम सुरक्षित है')); out = false; await e.T.home(); await e.idle(); assert.equal(e.T.now().vac.titleHi, 'आधी लिखी'); assert.equal(e.T.now().rev, ''); assert.ok(e.T.dirty());
});

test('table for Excel: every field comes back unchanged; formulas are text; dates cannot turn round unseen', () => {
  const all = [row({ note: '=HYPERLINK("http://evil.example")', proof: 'पेज 1, "नोट"\nदूसरी लाइन'.replace('\n', ' '), titleHi: 'क्लर्क, सहायक "A"' }), row({ id: 'b', posts: null, quals: ['btech', 'bed', 'any', 'none', '4th'], applyStart: '', applyEnd: '', note: '-10 अंक', level: 'village', hidden: true, mode: 'walkin', kind: 'exam', state: 'all-india' })].map(cleanVacancy), csv = toCsv(all);
  assert.ok(csv.startsWith('\ufeff')); assert.ok(csv.includes(`"'=HYPERLINK(`)); assert.ok(!/(^|,)[=+@-]/m.test(csv.slice(1))); assert.deepEqual(readTable(csv).rows.map((x) => [cleanVacancy(x.row), x.errors, x.warnings]), all.map((r) => [r, [], []]));
  assert.deepEqual(COLUMNS.map(([k]) => k).sort(), Object.keys(cleanVacancy({})).sort(), 'every field has a column');
  for (const [s, d] of [['5 जनवरी 2027', '2027-01-05'], ['2027-1-5', '2027-01-05'], ['25/01/2027', '2027-01-25'], ['31/02/2027', ''], ['कल', '']]) assert.equal(readDate(s)[0], d, s); assert.match(readDate('05/02/2027')[1], /5 फरवरी 2027/); assert.equal(readDate('25/01/2027')[1], '');
  assert.throws(() => readTable('????? ???\n1'), /CSV UTF-8/); assert.throws(() => readTable('a\tb\n1\t2'), /खानों के नाम/); assert.throws(() => readTable(`${LABEL.id}\tid\nx\ty`), /दो बार/); assert.deepEqual(readTable(`id;${LABEL.applyEnd}\r\nx;5 मार्च 2027\r\n`).rows[0].row, { id: 'x', applyEnd: '2027-03-05' });
});
test('Excel to the list: compared first, wrong and double lines stay out, a short table changes only its column', async (t) => {
  const p = await panel(t, [row(), row({ id: 'do', org: 'Two', title: 'Peon', notice: 'https://two.bihar.gov.in/a.pdf' })]), H = ['titleHi', 'title', 'orgHi', 'org', 'state', 'quals', 'kind', 'mode', 'applyEnd', 'notice', 'checkedOn'], line = (o) => H.map((k) => ({ titleHi: 'नई', title: 'New Post', orgHi: 'नया', org: 'New Office', state: 'बिहार', quals: '12वीं', kind: 'संविदा', mode: 'ऑनलाइन', applyEnd: add(30), notice: 'https://new.bihar.gov.in/n.pdf', checkedOn: today, ...o })[k]).join('\t'), text = [H.join('\t'), line({}), line({}), line({ org: 'Test Body', title: 'Clerk' }), line({ title: 'X', notice: 'https://evil.example/n' })].join('\n');
  const c = (await p.call('vacancy-import-check', { text })).json; assert.deepEqual(c.out.map((x) => x.kind), ['new', 'new', 'twin', 'bad']); assert.notEqual(c.out[0].id, c.out[1].id); assert.equal(p.disk().items.length, 2, 'looking writes nothing');
  assert.equal((await p.call('vacancy-import', { text, mark: 'x' })).code, 409); const r = await p.call('vacancy-import', { text, mark: c.mark }); assert.deepEqual([r.json.added, r.json.changed, r.json.left], [2, 0, 2]); assert.equal(p.disk().items.length, 4); assert.equal(readdirSync(join(p.root, 'data/backups')).length, 1); assert.match(p.log(), /Excel से/);
  const short = `id\tapplyEnd\ndo\t${add(40)}\ntest-body-clerk\t${add(20)}`, s = (await p.call('vacancy-import-check', { text: short })).json; assert.deepEqual(s.out.map((x) => [x.kind, x.changes.length]), [['change', 1], ['same', 0]]); assert.equal((await p.call('vacancy-import', { text: short, mark: s.mark })).code, 400, 'changes need the tick');
  await p.call('vacancy-import', { text: short, mark: s.mark, change: true }); assert.deepEqual(p.disk().items[1], { ...row({ id: 'do', org: 'Two', title: 'Peon', notice: 'https://two.bihar.gov.in/a.pdf', applyEnd: add(40) }), checkedBy: '', note: `आखिरी तारीख ${dateHi(add(20))} से बदलकर ${dateHi(add(40))} हुई।` }); assert.equal(p.files('data/history/_vacancies').at(-1)[1][0].applyEnd, add(20), 'the old form is kept');
  const cut = await p.send('POST', 'vacancy-import-check', { text: 'x'.repeat(700e3) }).then((x) => x.code, (e) => e.code); assert.ok(cut === 413 || cut === 'ECONNRESET', 'a big table only after the login: ' + cut); assert.equal((await p.call('vacancy-import-check', { text: 'id\n' + 'a\n'.repeat(1001) })).code, 400); const e = (await p.call('vacancy-export', {})).json; assert.equal(readTable(e.csv).rows.length, 4);
});
test('many rows at once: all or nothing, the number has to be right, and what was removed can come back', async (t) => {
  const items = [row(), row({ id: 'b', titleHi: 'दूसरी' }), row({ id: 'c', titleHi: 'तीसरी', state: '' })], p = await panel(t, items), l = (await p.list()).rows, keys = l.map((x) => ({ id: x.row.id, rev: x.rev })), two = keys.slice(0, 2);
  const look = (await p.call('vacancy-bulk-check', { keys, set: { what: 'field', field: 'applyEnd', value: add(50) } })).json; assert.deepEqual([look.n, look.bad], [3, 1]); assert.equal((await p.call('vacancy-bulk', { keys, set: { what: 'field', field: 'applyEnd', value: add(50) }, sure: 3 })).code, 400); assert.deepEqual(p.disk().items, items, 'one mistake stops all');
  for (const set of [{ what: 'checked' }, { what: 'field', field: 'notice', value: 'https://x.gov.in/' }, { what: 'field', field: '__proto__', value: 'x' }, {}]) assert.equal((await p.call('vacancy-bulk', { keys: two, set, sure: 2 })).code, 400, JSON.stringify(set));
  assert.equal((await p.call('vacancy-bulk', { keys: two, set: { what: 'field', field: 'applyEnd', value: add(50) }, sure: 2 })).code, 200); assert.deepEqual(p.disk().items.map((x) => x.applyEnd), [add(50), add(50), add(20)]); assert.equal((await p.call('vacancy-bulk', { keys: two, set: { what: 'hide' }, sure: 2 })).code, 409, 'the rows are not the ones shown any more');
  const k2 = (await p.list()).rows.map((x) => ({ id: x.row.id, rev: x.rev })); assert.equal((await p.call('vacancy-bulk', { keys: k2, set: { what: 'delete' }, sure: 2 })).code, 400); const d = (await p.call('vacancy-bulk', { keys: k2, set: { what: 'delete' }, sure: 3 })).json; assert.equal(p.disk().items.length, 0);
  const T = (await p.send('GET', 'trash', undefined, p.auth)).json; assert.equal(T.vacancies[0].file, d.file); assert.equal(T.vacancies[0].n, 3); for (const file of ['../../x.json', 'a.json', d.file.replace('many', 'x/y')]) assert.equal((await p.call('trash-restore', { kind: 'vacancies', file })).code, 400, file);
  await p.call('vacancy-save', { row: row({ id: 'b', titleHi: 'नई दूसरी', title: 'Other' }) }); const r = (await p.call('trash-restore', { kind: 'vacancies', file: d.file })).json; assert.deepEqual([r.n, r.left], [2, 1]); assert.deepEqual(p.disk().items.map((x) => x.id), ['b', 'test-body-clerk', 'c']); assert.equal(p.disk().items[0].titleHi, 'नई दूसरी', 'what is there is never replaced'); assert.equal((await p.call('trash-restore', { kind: 'vacancies', file: d.file })).code, 409);
});
test('a removed post comes back as it was, after a day as a draft; the day page counts what is there', async (t) => {
  const p = await panel(t, [row({ applyEnd: today }), row({ id: 'purani', checkedOn: add(-20) }), row({ id: 'galat', state: '' })]), s = createStore(p.root), a = post(), f = (n) => join(p.root, n); s.save(a, ''); const { file } = (await p.call('trash', { slug: a.slug })).json; assert.ok(!existsSync(f(`content/posts/${a.slug}.json`)));
  assert.equal((await p.call('trash-restore', { kind: 'posts', file })).json.draft, false); assert.equal(JSON.parse(readFileSync(f(`content/posts/${a.slug}.json`), 'utf8')).status, 'published'); s.trash(a.slug); const old = `${a.slug}.2026-01-01T00-00-00-000Z.json`; writeFileSync(f('data/trash/' + old), JSON.stringify(a)); assert.equal((await p.call('trash-restore', { kind: 'posts', file: old })).json.draft, true); assert.equal((await p.call('trash-restore', { kind: 'posts', file: readdirSync(f('data/trash')).find((x) => x.endsWith('.json')) })).code, 409, 'never over a post that is there');
  const T = (await p.send('GET', 'today', undefined, p.auth)).json; assert.deepEqual([T.open, T.ends, T.stale, T.wrong, T.drafts.length, T.links], [3, [1, 0, 1], 1, 1, 1, null]); for (const n of ['today', 'trash']) assert.equal((await p.send('GET', n)).code, 401);
});
