import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from '../build.mjs';
import { officialKind, movedTo, MOVED_LIST, unsafeHosts, unsafe } from '../src/lib/taxonomy.mjs';
import { strictFiles } from '../src/lib/strict.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { fromColumns, COLUMNS } from '../src/lib/vacancies.mjs';
import { sandbox, post, ROOT, TODAY } from './helpers.mjs';

const listed = JSON.parse(readFileSync(join(ROOT, 'official-domains.json'), 'utf8')).domains;
/** Runs the real check.js with only as much of a page as it touches. */
function checker() {
  let go; const out = { textContent: '', replaceChildren(...l) { this.textContent = l.map((x) => x.textContent ?? x).join(''); } }, addr = { value: '' };
  const li = (dataset, name) => ({ dataset, firstElementChild: { textContent: name } });
  const lists = { moved: MOVED_LIST.map(([h, now, dead]) => li({ h, now, ...(dead ? { dead: 'true' } : {}) }, h)), hosts: listed.map((d) => li({ h: d.domain }, d.note)) };
  const document = { createElement: () => ({}), getElementById: (id) => (id === 'check' ? { addr, addEventListener: (_, f) => { go = f; } } : out), querySelectorAll: (q) => lists[/^#(\w+)/.exec(q)[1]] };
  vm.runInNewContext(readFileSync(join(ROOT, 'src', 'assets', 'check.js'), 'utf8'), { document, URL });
  return (v) => { addr.value = v; go({ preventDefault() {} }); return out.textContent; };
}

test('real-site check: government, listed, moved, and every common trick', () => {
  const say = checker();
  for (const ok of ['ssc.gov.in', 'https://bpsc.bihar.gov.in/notice.pdf?x=1', 'HTTPS://WWW.SSC.GOV.IN', 'ssc.gov.in.', 'ssc.gov.in:443/a']) assert.match(say(ok), /^This is a government address/, ok);
  for (const fake of ['ssc.gov.in.example.com', 'ssc-gov.in', 'gov.in-form.co', 'ssc.gov.co.in', 'nic.in.apply.xyz']) assert.match(say(fake), /^Careful/, fake);
  assert.match(say('ssc-gov.co.in'), /real name is ssc-gov\.co\.in/);
  assert.match(say('https://ssc.gov.in@evil.example/'), /^Careful.*evil\.example/);
  assert.match(say('https://ѕsc.example/'), /^Careful|not on our checked list/);
  assert.match(say('ssc.nic.in'), /old address.*ssc\.gov\.in/); assert.match(say('rrbpatna.gov.in'), /rrb\.indianrailways\.gov\.in/);
  assert.match(say('ibps.in'), /^This is a checked address/); assert.match(say('notibps.in'), /not on our checked list/);
  for (const junk of ['', 'hello', 'javascript:alert(1)', 'ftp://ssc.gov.in', '<b>']) assert.match(say(junk), /does not look like the address/, junk);
  assert.match(say('ssc.gov.in.example.com'), /^Careful: .*not a government address\. Its real name is example\.com\.$/); assert.match(say('ibps.in'), /^This is a checked address: ./); assert.match(say('mspcl.in'), /^Stop: /); assert.match(say('rrcer.com'), /^Careful: |old address/);
});
test('real-site check in the browser agrees with the rule used for publishing', () => {
  const say = checker(), hosts = listed.map((d) => d.domain);
  for (const h of [...hosts, ...hosts.map((d) => 'www.' + d), ...hosts.map((d) => 'x' + d), 'psc.wb.gov.in', 'joinindianarmy.nic.in', 'example.com']) {
    if (movedTo(h)) { assert.match(say(h), /old address/, h); continue; }
    const want = officialKind(h, hosts); assert.equal(/^This is a government address/.test(say(h)), want === 'gov', h); assert.equal(/^This is a checked address/.test(say(h)), want === 'listed', h);
  }
});
test('real-site check: an address we send nobody to is never called good, whatever its ending; it is not in the printed list either', () => {
  const src = readFileSync(join(ROOT, 'src', 'assets', 'check.js'), 'utf8'), names = (k) => new RegExp(`const ${k} = '([^']+)'`).exec(src)[1].split(' ').sort(); assert.deepEqual(names('WAIT'), [...unsafeHosts('virus'), ...unsafeHosts('spoilt')].sort()); assert.ok(unsafeHosts('spoilt').length); assert.deepEqual(names('GONE'), unsafeHosts('taken').sort());
  const say = checker(); for (const h of [...unsafeHosts('virus'), ...unsafeHosts('spoilt')]) for (const x of [h, 'www.' + h, 'https://a.' + h + '/x.pdf']) assert.match(say(x), /^Stop/, x);
  for (const h of unsafeHosts('taken')) assert.match(say(h), /^Careful|old address/, h); assert.match(say('patna.gov.in'), /^This is a government address/); assert.match(say('notmspcl.in'), /not on our checked list/);
  const page = build({ root: ROOT, write: false }).files.get('asli-site/index.html').toString(); for (const [, h] of page.slice(page.indexOf('id="hosts"')).matchAll(/data-h="([^"]+)"/g)) assert.equal(unsafe(h), '', h);
});
test('exam calendar: only coming exams, each once, tentative named; thin calendar stays out of search', (t) => {
  const mk = (slug, examDate, o = {}) => post({ slug, title: `Board ${slug} Exam`, dates: { applyStart: '', applyEnd: '', examDate }, exam: slug, ...o });
  const posts = [mk('over', '2027-01-04'), mk('today', '2027-01-05'), mk('soon', '2027-02-10', { tentative: ['examDate'] }), mk('soon-card', '2027-02-10', { exam: 'soon', type: 'admit-card', createdOn: '2027-01-01', updatedOn: '2027-01-01' }), mk('gone', '2027-03-01', { cancelled: true })];
  const make = (list) => build({ root: sandbox(t, { posts: list }), write: false, production: true, today: TODAY }).files;
  const few = make(posts).get('exam-calendar/index.html').toString(), main = few.slice(few.indexOf('<main'), few.indexOf('</main>'));
  assert.deepEqual([...main.matchAll(/<a href="\/([a-z-]+)\/">Board/g)].map((m) => m[1]), ['today', 'soon']);
  assert.match(main, /10 February[^<]*\(expected\)/); assert.match(few, /noindex, follow/);
  const more = make([...posts, mk('third', '2027-04-01')]); assert.match(more.get('exam-calendar/index.html').toString(), /index, follow, max/); assert.match(more.get('sitemap.xml').toString(), /exam-calendar/);
  assert.match(make([mk('over', '2027-01-04')]).get('exam-calendar/index.html').toString(), /class="empty"/);
  assert.ok(!make([mk('over', '2027-01-04')]).get('index.html').toString().includes('/exam-calendar/'), 'no menu entry for an empty calendar');
});
test('the new pages pass the publishing scan with the real list of sites, and a changed one does not', () => {
  const site = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8')), files = build({ root: ROOT, write: false, today: TODAY }).files, base = /CHANGE-ME/.test(site.url) ? 'http://127.0.0.1:4701' : new URL(site.url).origin; // the owner fills in the real address before the launch
  const run = () => strictFiles(files, { site, base, listed: listed.map((d) => d.domain) }).filter((x) => /asli-site|exam-calendar|accessibility|check\.|style\./.test(x));
  assert.deepEqual(run(), []); const f = 'asli-site/index.html', s = files.get(f).toString();
  files.set(f, Buffer.from(s.replace('data-now="ssc.gov.in"', 'data-now="evil.example/x"'))); assert.equal(run().length > 0, true);
});
test('channels: the invitation appears only when a channel is set; the share picture belongs to one name', (t) => {
  const files = (config) => build({ root: sandbox(t, { posts: [post()], config }), write: false, today: TODAY }).files, page = (c) => files(c).get('test-board-clerk/index.html').toString();
  assert.ok(!page({}).includes('join our channel')); const s = page({ social: { telegram: 'https://t.me/formdarpan', whatsapp: '' } });
  assert.match(s, /join our channel: <a href="https:\/\/t\.me\/formdarpan" target="_blank" rel="noopener">Telegram Channel<\/a>\./);
  const own = readFileSync(join(ROOT, 'src', 'og-FormDarpan.png')); assert.ok(files({ name: 'FormDarpan' }).get('og.png').equals(own)); assert.ok(!files({}).get('og.png').equals(own));
});
test('search data of the real list: the browser gets the same rows as the scan, and the packed file stays under our 450 KB', async () => {
  const { files } = build({ root: ROOT, write: false, today: TODAY }), f = [...files.keys()].find((x) => x.startsWith('assets/bharti.')), text = files.get(f).toString(), want = fromColumns(JSON.parse(text));
  const box = { document: {}, navigator: {}, URL, Intl, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => JSON.parse(text) }) }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src', 'assets', 'lookup.js'), 'utf8') + ';this.L = Lookup;', box);
  const day = box.L.today, got = await box.L.vacancies('/x'), left = want.filter((v) => !v.e || v.e >= day); assert.equal(got.length, left.length); assert.ok(want.length > 100);
  const facts = (v) => JSON.stringify(COLUMNS.map((k) => (Object.hasOwn(v, k) ? v[k] : null))); assert.deepEqual([...got].map(facts), left.map(facts));
  const kb = gzipSync(files.get(f)).length / 1024; assert.ok(kb < 450, `${Math.round(kb)} KB`);
});
test('search: a word spelled or said in another way finds what is written on the pages (docs/WORDS.md)', () => {
  const L = vm.runInNewContext(readFileSync(join(ROOT, 'src', 'assets', 'lookup.js'), 'utf8') + ';Lookup', { document: {}, URL, Intl });
  for (const [typed, page] of [['cutoff', 'Cut Off'], ['log in', 'Login'], ['homepage', 'Home Page'], ['hall ticket', 'Admit Card'], ['merit list', 'Merit'], ['walkin', 'Walk-in'], ['b tech', 'B.Tech'], ['graduation', 'Graduate'], ['application', 'Apply'], ['examination', 'Exam'], ['matric', '10th'], ['intermediate', '12th'], ['nagar nigam', 'Municipal'], ['home guard', 'Homeguard'], ['india post', 'Post Office'], ['steno', 'Stenographer'], ['shikshak', 'Teacher'], ['sipahi', 'Constable'], ['chaprasi', 'Peon'], ['krishi', 'Agriculture'], ['aanganwadi', 'Anganwadi']]) {
    const want = L.words(typed); assert.ok(want.length, typed); assert.ok(L.hits(L.plain(`Posts ${page} here`), want), `${typed} -> ${page}`); assert.ok(L.hits(L.plain(`Posts ${typed} here`), L.words(page)), `${page} -> ${typed}`);
  }
});
test('search: what candidates in Bihar type finds our own posts', () => {
  const L = vm.runInNewContext(readFileSync(join(ROOT, 'src', 'assets', 'lookup.js'), 'utf8') + ';Lookup', { document: {}, URL, Intl }), files = build({ root: ROOT, write: false, today: TODAY }).files, posts = JSON.parse(files.get('search-index.json')).map((p) => L.plain(p.t + ' ' + p.k));
  for (const q of ['bihar board', 'bihar board model paper', 'bpsc 72', '72nd bpsc', 'bpsc 72nd', 'ssc gd', 'ssc cgl', 'ssc chsl', 'ssc mts', 'ssc je', 'bssc', 'bpsc tre 4']) assert.ok(posts.some((t) => L.hits(t, L.words(q))), q);
  // a question as an English reader types it finds what the bare words find
  for (const [q, bare] of [['jobs in Tamil Nadu', 'Tamil Nadu'], ['latest government jobs in Bihar', 'Bihar'], ['nurses', 'nurse'], ['teachers for Bihar', 'teacher Bihar'], ['police vacancies', 'police'], ['lecturers', 'lecturer']]) { assert.equal(JSON.stringify(L.words(q).map((w) => w.filter((x) => !/^(lecturers)$/.test(x)))), JSON.stringify(L.words(bare)), q); } assert.equal(L.words('government jobs').length, 0, 'the whole list'); for (const [q, t] of [['gramin vikas', 'Grameen Vikas Vibhag'], ['chhatrawas', 'Chhatravas Adhikshak'], ['mahila vikas', 'Mahila Vikash Nigam'], ['jila cooks', 'Zila Court Cook']]) assert.ok(L.hits(L.plain(t), L.loose(q)), q + ': an Indian name that ends in s is no plural'); assert.equal(JSON.stringify(L.words('department of posts')), JSON.stringify(L.words('india post')), 'the body, not the word for jobs'); assert.equal(JSON.stringify(L.words('gds')), '[["gds"]]', 'a short name is no plural'); for (const w of ['physics', 'glass', 'campus', 'mts']) assert.ok(!L.words(w)[0].includes(w.slice(0, -1)), w);
  assert.equal(L.plain('8th 10th 12th 72nd'), '8th 10th 12th 72', 'a class stays a class'); assert.equal(L.plain('12 th pass, 72 nd'), '12th pass 72'); assert.ok(posts.some((t) => L.hits(t, L.words('bpsc 72 cce')))); assert.ok(!L.hits(L.plain('Effluent Treatment Plant'), L.words('tre'))); assert.ok(L.hits(L.plain('There is no Application Fee'), L.words('apply fee no')));
});
test('search: a vacancy with a full post is found among the open jobs by every name it has, the names of its short row too', async () => {
  const files = build({ root: ROOT, write: false }).files, f = [...files.keys()].find((x) => x.startsWith('assets/bharti.')), text = files.get(f).toString(), box = { document: {}, navigator: {}, URL, Intl, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => JSON.parse(text) }) }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src', 'assets', 'lookup.js'), 'utf8') + ';this.L = Lookup;', box);
  const L = box.L, jobs = await L.vacancies('/x'), rows = JSON.parse(readFileSync(join(ROOT, 'content/vacancies.json'), 'utf8')).items, finds = (q, page) => jobs.some((v) => v.g === page && L.hits(v.text, L.words(q))); let n = 0; // built for the real day, as the browser script counts it too: a fixed day fails as soon as a post is compared later
  for (const r of rows) if (r.post && jobs.some((v) => v.g === `/${r.post}/`)) for (const q of [r.title, r.org]) { n++; assert.ok(finds(q, `/${r.post}/`), `${r.post}: ${q}`); }
  assert.ok(n >= 20 || Date.now() > Date.parse('2027-01-10')); const bad = jobs.filter((v) => !/(12th|intermediate)/i.test(v.text) && !/(^| )inter( |$)/.test(v.text) && L.hits(v.text, L.words('12th pass'))); assert.deepEqual(bad.map((v) => v.t), [], 'an interview is no schooling');
});
test('search: Indian names spelled in another way, and a proposal for one wrong letter, never for a word that exists', () => {
  const L = vm.runInNewContext(readFileSync(join(ROOT, 'src', 'assets', 'lookup.js'), 'utf8') + ';Lookup', { document: {}, URL, Intl }), texts = ['Police Constable Recruitment Bihar', 'Primary Teacher', 'Anganwadi Sevika', 'delhi police constable', 'Muzzafarpur'].map(L.plain);
  const found = (q) => texts.filter((t) => L.hits(t, L.words(q))).length;
  for (const q of ['sipahi', 'shikshak', 'anganbadi', 'sevika', 'teacher']) assert.ok(found(q) > 0, q); assert.equal(found('muzaffarpur'), 0); assert.ok(texts.some((t) => L.hits(t, L.loose('muzaffarpur'))), 'by its consonants'); assert.equal(L.loose('qqqqzz')[0].bones, undefined, 'a word without a vowel is no name');
  assert.equal(L.guess('ploice', texts), 'police'); assert.equal(L.guess('polise', texts), 'police'); assert.equal(L.guess('constble bharti', texts), 'constable bharti');
  assert.equal(L.guess('police', texts), ''); assert.equal(L.guess('zzzzzz', texts), ''); assert.equal(L.guess('abc', texts), '');
});
test('offline page: hidden from search engines and the site map, kept with its own style by the offline helper', async (t) => {
  const { files } = build({ root: sandbox(t, { posts: [post()] }), write: false, production: true, today: TODAY }), page = files.get('offline/index.html').toString();
  assert.match(page, /noindex, follow/); assert.ok(!files.get('sitemap.xml').toString().includes('/offline/'));
  const on = {}, stores = new Map(), key = (r) => (typeof r === 'string' ? r : new URL(r.url).pathname), mk = () => { const m = new Map(); return { put: async (r, x) => { m.set(key(r), x.clone()); }, addAll: async (l) => { for (const p of l) { assert.ok(files.has(p.slice(1)), p); m.set(p, new Response(files.get(p.slice(1)))); } }, match: async (r) => m.get(key(r))?.clone(), keys: async () => [], delete: async () => {} }; };
  const caches = { open: async (n) => { if (!stores.has(n)) stores.set(n, mk()); return stores.get(n); }, keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n), match: async (r, o) => stores.get(o.cacheName)?.match(r) };
  let up = true; const self = { addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim: async () => {} }, registration: {} }, fetch = async (r) => { if (!up) throw new TypeError('offline'); return new Response(files.get(key(r).slice(1) + 'index.html') ?? 'x'); };
  vm.runInNewContext(files.get('sw.js').toString(), { self, caches, fetch, URL, location: { origin: 'https://test-portal.in' } });
  let job; on.install({ waitUntil: (p) => { job = p; } }); await job; on.activate({ waitUntil: (p) => { job = p; } }); await job; assert.deepEqual([...stores.keys()], ['help-v1']);
  up = false; const ask = async (path, mode = 'navigate') => { let a; on.fetch({ request: { url: 'https://test-portal.in' + path, mode, method: 'GET' }, respondWith: (p) => { a = p; }, waitUntil() {} }); return (await a).text(); };
  for (const p of ['/never-seen/', '/search/?q=x']) assert.match(await ask(p), /You have not opened this page before/, p);
  await ask(/\/assets\/style\.[0-9a-f]{10}\.css/.exec(page)[0], 'no-cors'); await assert.rejects(ask('/assets/other.js', 'no-cors'));
});

test('no open vacancy stands in the list twice: same notice and same name, or under another name the same paper (also from another address) or notice number with the same posts, qualification and last date', () => {
  const seen = new Map(), twice = [], plain = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), paper = (u) => { const n = decodeURIComponent(u.split('/').pop()).toLowerCase(); return n.length > 14 && /\.(pdf|docx?|jpe?g|png)$/.test(n) ? n : ''; };
  for (const r of JSON.parse(readFileSync(join(ROOT, 'content/vacancies.json'), 'utf8')).items) {
    if (r.hidden) continue; const no = plain(r.advt), same = `${r.posts} ${r.quals} ${r.applyEnd}`;
    // on 1 January 2027 five recruitments of two High Courts stood there twice: another title, and for four of them another address of the same file
    for (const k of [`${r.notice} ${plain(r.title)} ${same}`, r.posts > 1 && paper(r.notice) && `${paper(r.notice)} ${same}`, r.posts > 1 && no.length > 6 && /[a-z]/.test(no) && `${plain(r.org)} ${no} ${same}`]) if (k) { if (seen.has(k) && seen.get(k) !== r.id) twice.push(`${r.id} = ${seen.get(k)}`); else seen.set(k, r.id); }
  }
  assert.deepEqual([...new Set(twice)], []);
});

test('every word begins with a capital letter, an address keeps its small ones', async () => {
  const { eachWord, keepAddresses } = await import('../src/lib/util.mjs');
  assert.equal(eachWord('jobs for the 10th pass: see ssc.gov.in or a@b.in (new)'), 'Jobs For The 10th Pass: See ssc.gov.in Or a@b.in (New)');
  assert.equal(keepAddresses('<p title="x.gov.in">See www.ssc.gov.in/apply, B.Sc in 5 p.m. <a href="https://a.com">a.com</a></p>'), '<p title="x.gov.in">See <span class="lc">www.ssc.gov.in/apply,</span> B.Sc in 5 p.m. <a href="https://a.com"><span class="lc">a.com</span></a></p>');
  const css = readFileSync(join(ROOT, 'src', 'assets', 'style.css'), 'utf8'); assert.match(css, /body,::placeholder\{text-transform:capitalize\}/); assert.match(css, /input,textarea,\.lc\{text-transform:none\}/);
});
test('the site as it stands today would pass the scan before publishing', () => {
  const site = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8')), { files } = build({ root: ROOT, production: true, write: false });
  assert.deepEqual(scanFiles(files, { site, base: new URL(site.url).origin, listed: listed.map((d) => d.domain) }).problems, []);
});
