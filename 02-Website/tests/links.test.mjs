import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { checkLinks, runCurl } from '../tools/check-links.mjs';
import { build } from '../build.mjs';
import { cleanPost, checkPost } from '../src/lib/content.mjs';
import { movedTo, nameProblem, officialKind } from '../src/lib/taxonomy.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

const page = (title, status = 200, headers = {}) => new Response(`<title>${title}</title>`, { status, headers: { 'content-type': 'text/html', ...headers } });
const to = (location, more = {}) => new Response(null, { status: 302, headers: { location, ...more } });
const no = async () => ({ exit: 7, code: 0, final: '' });
const one = (t, url) => sandbox(t, { posts: [post({ links: [{ kind: 'other', label: 'link', url }], sources: [{ name: 's', url }] })] });
const run = (dir, answer, o = {}) => checkLinks({ root: dir, fetchFn: async (u, x) => answer(u, x), curl: no, ...o });

test('good links pass; each address is asked once however often it is used; drafts and samples are left alone', async (t) => {
  const dir = sandbox(t, { posts: [post({ body: '[x](https://ssc.gov.in/a)' }), post({ slug: 'two' }), post({ slug: 'three', status: 'draft', links: [{ kind: 'other', url: 'https://draft.gov.in/' }] })] }); const asked = [];
  const r = await run(dir, (u) => { asked.push(u); return page('OK'); }); assert.deepEqual([r.ok, r.total, r.bad, r.note], [true, 3, [], []]); assert.equal(new Set(asked).size, 3); assert.equal(asked.length, 3); assert.ok(existsSync(join(dir, 'data', 'links.json')));
});
test('a link that ends on somebody else\'s site is the worst case, also when the forwarding needs a cookie', async (t) => {
  const url = 'https://er.indianrailways.gov.in/rrc'; const r = await run(one(t, url), (u, x) => (u === url ? (x.headers.Cookie === 'a=1' ? to('https://ww38.rrcer.com/') : to(url, { 'set-cookie': 'a=1; Path=/' })) : page('For sale'))); assert.equal(r.ok, false); assert.match(r.bad[0].m, /ww38\.rrcer\.com/); assert.equal(r.bad[0].more, 1);
  assert.match((await run(one(t, url), () => to('javascript:alert(1)'))).note[0].m, /wrong address/);
  const seen = [], detour = await run(one(t, url), (u) => { seen.push(u); return u === url ? to('https://evil-gate.example/r') : to('https://er.indianrailways.gov.in/asli'); }); assert.match(detour.bad[0].m, /evil-gate\.example/); assert.deepEqual(seen, [url], 'the stranger is not even opened'); const home = await run(one(t, url), () => to('http://192.168.1.1/reboot')); assert.match(home.bad[0].m, /192\.168\.1\.1/);
  const viaCurl = await run(one(t, url), () => page('x', 403), { curl: async () => ({ exit: 0, code: 0, final: url, strange: 'evil-gate.example' }) }); assert.match(viaCurl.bad[0].m, /evil-gate/);
});
test('missing pages, moved sites, refused programs and expired certificates are told apart', async (t) => {
  const url = 'https://ssc.gov.in/a'; let r = await run(one(t, url), () => page('x', 404)); assert.match(r.bad[0].m, /no longer/);
  r = await run(one(t, url), () => page('x', 403)); assert.ok(r.ok); assert.match(r.note[0].m, /in the browser/);
  r = await run(one(t, 'https://crpf.gov.in/'), (u) => (u.includes('mha') ? page('CRPF') : to('https://crpf.mha.gov.in/'))); assert.ok(r.ok); assert.match(r.note[0].m, /crpf\.mha\.gov\.in/);
  r = await run(one(t, url), (u) => (u === url ? to('/') : page('Home'))); assert.match(r.note[0].m, /main page/);
  r = await run(one(t, url), () => { throw new Error('x'); }, { curl: async () => ({ exit: 60, code: 0, final: '' }) }); assert.match(r.bad[0].m, /certificate/);
  r = await run(one(t, url), () => { throw new Error('x'); }, { curl: async () => ({ exit: 0, code: 200, final: url }) }); assert.deepEqual([r.ok, r.note], [true, []]);
});
test('a site that is down is called broken only the second time; a changed page title is pointed out', async (t) => {
  const dir = one(t, 'https://ssc.gov.in/a'), down = () => { throw new Error('ECONNREFUSED'); }; let r = await run(dir, down); assert.ok(r.ok); assert.match(r.note[0].m, /did not open now/); r = await run(dir, down); assert.ok(!r.ok); assert.match(r.bad[0].m, /did not open last time either/);
  assert.ok((await run(dir, () => page('first'))).ok); assert.equal(JSON.parse(readFileSync(join(dir, 'data/links.json'), 'utf8'))['https://ssc.gov.in/a'].fails, 0); r = await run(dir, () => page('second')); assert.match(r.note[0].m, /first.*second/);
  mkdirSync(join(dir, 'data'), { recursive: true }); writeFileSync(join(dir, 'data', 'links.json'), '{broken'); assert.ok((await run(dir, () => page('OK'))).ok);
});
test('old addresses are refused or pointed out, with the new one named', () => {
  const c = (url) => checkPost(cleanPost(post({ links: [{ kind: 'notification', url }] })), { today: TODAY });
  assert.match(c('https://ssc.nic.in/x').errors.join(), /ssc\.gov\.in/); assert.match(c('https://www.crpf.gov.in/').warnings.join(), /crpf\.mha\.gov\.in/); assert.deepEqual(c('https://rect.crpf.gov.in/').errors, []);
  assert.equal(movedTo('rrbpatna.gov.in').to, 'rrb.indianrailways.gov.in'); assert.equal(movedTo('rrbapply.gov.in'), null); assert.equal(movedTo('constructor'), null); assert.equal(officialKind('xn--d1.xn--11b7cb3a6a.xn--h2brj9c'), 'gov');
  assert.match(checkPost(cleanPost(post({ body: '[x](https://sscmpr.org/a)' })), { today: TODAY }).errors.join(), /inside the post/);
});
test('dates marked "tentative" say so on the page; unknown or empty ones are dropped', (t) => {
  assert.deepEqual(cleanPost(post({ tentative: ['examDate', 'examDate', 'admitDate', '__proto__', 5] })).tentative, ['examDate']);
  const { files } = build({ root: sandbox(t, { posts: [post({ tentative: ['examDate'] })] }), production: true, write: false, today: TODAY }), s = files.get('test-board-clerk/index.html').toString(); assert.equal(s.split('10 March 2027 (expected)').length - 1, 2); assert.ok(!s.includes('20 January 2027 (expected)'));
  const soon = build({ root: sandbox(t, { posts: [post({ dates: { applyStart: '2027-01-15' }, tentative: ['applyStart'] })] }), production: true, write: false, today: TODAY }).files; assert.match(soon.get('last-date/index.html').toString(), /Start date of the form expected[\s\S]*Form from 15 Jan/); assert.equal(JSON.parse(soon.get('search-index.json').toString())[0].bt, true);
});
test('a disputed or government-like website name never goes live', (t) => {
  for (const n of ['Sarkari Result Bihar', 'sarkariresult.co', 'my-sarkari-exam.in', 'Rojgar Bihar', 'NaukriDarpan', 'BhartiDarpan', 'bhartisuchak.in', '\u0938\u0930\u0915\u093e\u0930\u0940 \u0930\u093f\u091c\u0932\u094d\u091f', 'job-gov.in', 'Bihar Sarkar Jobs', 'official jobs']) assert.ok(nameProblem(n), n);
  for (const n of ['Form Darpan', 'FormDarpan', 'formdarpan.com', 'Bhrti Darpan', 'Picnic Technic', 'test-portal.in']) assert.equal(nameProblem(n), '', n);
  assert.throws(() => build({ root: sandbox(t, { posts: [post()], config: { url: 'https://sarkari-result-new.in' } }), production: true, write: false, today: TODAY }), /Change the name/);
});
test('the second reader works with the real curl: cookies, big files, forwarding and forged answers', { skip: process.platform !== 'win32' }, async (t) => {
  const big = Buffer.alloc(2e6, 'x'), s = http.createServer((q, r) => {
    if (q.url === '/ok') { r.writeHead(200, { 'Set-Cookie': 'a=1' }); return r.end('hi'); } if (q.url === '/big') { r.writeHead(200, { 'Content-Length': big.length }); return r.end(big); }
    if (q.url === '/loop') { r.writeHead(q.headers.cookie ? 200 : 302, q.headers.cookie ? {} : { 'Set-Cookie': 'k=1; Path=/', Location: '/loop' }); return r.end(); } if (q.url === '/go') { r.writeHead(302, { Location: '/scam' }); return r.end(); } r.writeHead(200, { 'Set-Cookie': 'x=200 https://right.gov.in/' }); r.end('scam');
  }).listen(0, '127.0.0.1'); await new Promise((r) => s.once('listening', r)); t.after(() => { s.closeAllConnections(); s.close(); }); const base = `http://127.0.0.1:${s.address().port}`;
  const seen = []; s.on('request', (q) => seen.push(q.url)); const [ok, large, loop, go, none] = await Promise.all([...['/ok', '/big', '/loop'].map((p) => runCurl(base + p)), runCurl(base + '/go', () => false), runCurl('http://127.0.0.1:9/')]);
  assert.deepEqual([ok.exit, ok.code, ok.final], [0, 200, base + '/ok']); assert.deepEqual([large.exit, large.code], [0, 200]); assert.equal(loop.code, 200); assert.equal(go.strange, '127.0.0.1'); assert.ok(!seen.includes('/scam'), 'a strange stop is never opened'); assert.notEqual(none.exit, 0);
});
test('a slow site cannot swallow the whole result, and a page whose title is gone or carries screen commands is handled', async (t) => {
  const url = 'https://ssc.gov.in/a', dir = one(t, url); assert.ok((await run(dir, () => page('SSC'))).ok); const late = await run(dir, () => page('SSC'), { limit: -1 }); assert.deepEqual([late.ok, late.total, late.skipped, late.sites], [true, 0, 1, ['ssc.gov.in']]); assert.equal(JSON.parse(readFileSync(join(dir, 'data/links.json'), 'utf8'))[url].title, 'SSC', 'what was known is kept');
  const many = sandbox(t, { posts: Array.from({ length: 12 }, (_, i) => post({ slug: 'p-' + i, links: [{ kind: 'other', url: `https://ssc.gov.in/${i}` }], sources: [{ name: 's', url: `https://ssc.gov.in/${i}` }] })) }), got = new Set(); let cut = 0; for (let i = 0; i < 40 && got.size < 12; i++) cut += (await run(many, async (u) => { got.add(u); await new Promise((r) => setTimeout(r, 60)); return page('x'); }, { limit: 100 })).skipped; assert.ok(cut > 0, 'the limit was reached'); assert.equal(got.size, 12, 'what was left out comes first the next time');
  const hang = sandbox(t, { posts: Array.from({ length: 9 }, (_, i) => post({ slug: 'p-' + i, links: [{ kind: 'other', url: `https://${i < 8 ? 'slow' : 'ok'}.gov.in/${i}` }], sources: [{ name: 's', url: `https://${i < 8 ? 'slow' : 'ok'}.gov.in/${i}` }] })) }); let tries = 0; const h = await run(hang, (u) => { if (u.includes('ok.')) return page('x'); tries++; throw new Error('slow'); }, { curl: async () => ({ exit: 28, code: 0, final: '' }) }); assert.ok(tries <= 3, String(tries)); assert.deepEqual(h.sites, ['slow.gov.in']);
  assert.match((await run(dir, () => new Response('<h1>Lottery</h1>', { headers: { 'content-type': 'text/html' } }))).note[0].m, /has no name/); const r = await run(dir, () => page('\u001b[2JAll fine')); assert.ok(!r.note[0].m.includes('\u001b'));
});
test('e-mail and WhatsApp number links are stopped in the panel, not at publishing; brackets in an address work', (t) => {
  const c = (o) => checkPost(cleanPost(post(o)), { today: TODAY }).errors.join(); assert.match(c({ body: '[email](mailto:a@bpsc.gov.in)' }), /plain words/); assert.match(c({ links: [{ kind: 'other', url: 'https://wa.me/919999999999' }] }), /WhatsApp/); assert.match(c({ body: '[x](HTTPS://bit.ly/x)' }), /bit\.ly/); assert.match(c({ type: 'result', dates: { resultDate: '2027-02-20', examDate: '2027-05-10' } }), /Other dates/);
  const { files, warnings } = build({ root: sandbox(t, { posts: [post({ body: '[a](https://ssc.gov.in/Notice(1).pdf) [b](/about/) [c](/hat-gaya/)\n\n|---|---|' })] }), production: true, write: false, today: TODAY }), s = files.get('test-board-clerk/index.html').toString(); assert.ok(s.includes('href="https://ssc.gov.in/Notice(1).pdf"')); assert.deepEqual(warnings.filter((w) => w.includes('links to a page of ours')), ['test-board-clerk: it links to a page of ours that does not exist any more: /hat-gaya/']);
});
test('a cancelled recruitment keeps its page but leaves every open list; a link that starts later says so on the button', (t) => {
  const { files } = build({ root: sandbox(t, { posts: [post({ cancelled: true, featured: true }), post({ slug: 'admit', type: 'admit-card', quals: ['12th'], links: [{ kind: 'admit', url: 'https://ssc.gov.in/a', from: '2027-02-01' }] })] }), production: true, write: false, today: TODAY }), s = (f) => files.get(f).toString(), page = s('test-board-clerk/index.html');
  assert.match(page, /This recruitment has been cancelled/); assert.ok(!page.includes('bpsc.bihar.gov.in/apply')); assert.ok(!page.includes('data-ics')); assert.ok(!s('last-date/index.html').includes('test-board-clerk')); assert.ok(!s('index.html').includes('v-test-board-clerk')); assert.ok(!s('index.html').includes('id="top"')); assert.match(page, /<title>Cancelled: Test Board/); assert.match(s('feed.xml'), /<title>Cancelled: Test Board/); assert.ok(page.includes(encodeURIComponent('Cancelled: '))); assert.match(s('latest-jobs/index.html'), /<span class="chip closed">Cancelled<\/span>/); assert.equal(JSON.parse(s('search-index.json')).find((x) => x.s === 'test-board-clerk').x, true);
  assert.match(s('admit/index.html'), /class="btn"[^>]*>Admit Card Download<small>works from 1 February 2027/); assert.ok(files.has('yogyata/12th/index.html')); assert.match(s('yogyata/12th/index.html'), /test-board-clerk[\s\S]*Cancelled/); assert.ok(!s('sabhi-bharti/index.html').includes('test-board-clerk'));
});
test('the finder counts only forms that can be filled today', async () => {
  const Lookup = { tell: (el, hi, en) => { el.textContent = hi; el.en = en; }, today: '2027-01-05', num: String, make: () => ({}), canApply: (m, a) => a.includes(m), item: (p) => ({ id: p.s, append() {} }), row: (v) => ({ id: v.i }), vacancies: async () => [{ i: 'short', s: 'bihar', q: ['10th'] }, { i: 'has-page', s: 'bihar', q: ['10th'], g: '/open/' }, { i: 'other', s: 'bihar', q: ['any'] }], load: async () => [{ s: 'open', c: 'job', r: 'bihar', q: ['any'], a: [null, null], e: '2027-01-20', b: '2027-01-01' }, { s: 'soon', c: 'job', r: 'bihar', q: ['any'], a: [null, null], e: '2027-01-10', b: '2027-01-08' }, { s: 'gone', c: 'job', r: 'bihar', q: ['any'], a: [null, null], x: true }] }, found = {}, more = { firstElementChild: {} }; let rows, short, submit;
  found.scrollIntoView = () => {}; const box = { value: '10th', checked: true, dataset: { rank: '2' }, setAttribute() {}, removeAttribute() {}, closest: () => ({ setAttribute() {}, removeAttribute() {} }) }, written = [], form = { dob: { value: '' }, st: { value: '' }, relax: { checked: false }, querySelectorAll: () => [box], addEventListener: (_, f) => { submit = f; } };
  vm.runInNewContext(readFileSync(new URL('../src/assets/finder.js', import.meta.url), 'utf8'), { Lookup, URLSearchParams, location: { hash: '' }, history: { replaceState: (a, b, u) => written.push(u) }, document: { getElementById: (i) => ({ finder: form, found, 'qual-err': {}, hits: { replaceChildren: (...r) => { rows = r.map((x) => x.id); } }, more, rows: { dataset: { src: '' }, replaceChildren: (...r) => { short = r.map((x) => x.id); } } })[i] } }); await submit({ preventDefault() {} }); assert.equal(found.textContent, '1 open form fits what you chose, 1 form opens soon. 1 more job matches your qualification. No age limit was checked, because no date of birth was given: see the notice.'); assert.deepEqual([rows, short], [['open', 'soon'], ['short']]); assert.deepEqual(written, ['#qual=10th']); form.dob.value = '2001-02-03'; await submit({ preventDefault() {} }); assert.ok(!written.join().includes('2001'), 'the birth date never goes into the address');
});
test('the weekly check opens the links of the open vacancies too, not those that are over, hidden or refused by the build', async (t) => {
  const dir = sandbox(t, { posts: [] }), v = (id, x) => ({ id, org: 'Test Office', title: 'Clerk ' + id, posts: 1, state: 'bihar', quals: ['12th'], kind: 'regular', applyEnd: '2027-02-01', notice: `https://${id}.gov.in/n`, apply: `https://${id}.gov.in/a`, mode: 'online', checkedOn: '2027-01-01', ...x });
  mkdirSync(join(dir, 'content'), { recursive: true }); writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: [v('khuli'), v('purani', { applyEnd: '2026-12-31' }), v('chhipi', { hidden: true }), v('bahar', { notice: 'https://evil.example/n' }), v('ghar', { apply: 'http://192.168.1.1/reboot' })] }));
  const seen = [], r = await checkLinks({ root: dir, today: TODAY + 'T05:00:00.000Z', fetchFn: async (u) => { seen.push(u); return new Response('', { status: u.endsWith('/a') ? 404 : 200 }); }, curl: async () => ({ exit: 1, code: 0 }) });
  assert.deepEqual(seen.sort(), ['https://khuli.gov.in/a', 'https://khuli.gov.in/n']); assert.match(r.bad[0].at, /Job list: Clerk khuli › Apply/);
});

test('with the internet off nothing is written and no good link is blamed; one dead name is still told', async (t) => {
  const urls = ['https://ssc.gov.in/a', 'https://bpsc.bihar.gov.in/b', 'https://upsc.gov.in/c'], dir = sandbox(t, { posts: [post({ links: urls.map((url) => ({ kind: 'other', label: 'link', url })), sources: [{ name: 's', url: urls[0] }] })] });
  const gone = () => { throw Object.assign(new Error('fetch failed'), { cause: { code: 'ENOTFOUND' } }); }, file = () => readFileSync(join(dir, 'data/links.json'), 'utf8');
  await run(dir, () => page('OK')); const was = file(); await assert.rejects(run(dir, gone), /internet seems to be off/); assert.equal(file(), was);
  const r = await run(dir, (u) => (u.includes('ssc') ? gone() : page('OK'))); assert.equal(r.note.length, 1); assert.match(r.note[0].m, /ENOTFOUND/);
});
test('a broken link stays on the list until it was opened again, also when a run did not reach it', async (t) => {
  const dir = sandbox(t, { posts: [post({ links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }] })] }), last = () => JSON.parse(readFileSync(join(dir, 'data/links-last.json'), 'utf8')), at = (d) => ({ today: d + 'T05:00:00.000Z' });
  await run(dir, (u) => new Response('', { status: u.endsWith('/apply') ? 404 : 200 }), at('2027-01-05')); assert.equal(last().bad.length, 1); await run(dir, () => new Response(''), { ...at('2027-01-06'), limit: -1 }); assert.equal(last().bad.length, 1, 'not reached'); assert.ok(last().skipped > 0);
  await run(dir, () => new Response('ok'), at('2027-01-07')); assert.equal(last().bad.length, 0); assert.equal(last().never, 0);
});

test('sites that want to be asked first: their vacancies stay off the live site until the permission is written down', (t) => {
  const dir = sandbox(t, { posts: [] }), v = (id, host) => ({ id, org: 'Test Office', title: 'Clerk ' + id, posts: 1, state: 'bihar', quals: ['12th'], kind: 'regular', applyEnd: '2027-02-01', notice: `https://${host}/n.pdf`, mode: 'offline', checkedOn: '2027-01-01' });
  mkdirSync(join(dir, 'content'), { recursive: true }); writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: [v('khuli', 'patna.nic.in'), v('poochho', 'www.esic.gov.in'), v('do-jawab', 'igrua.gov.in')] }));
  const list = (o, hosts) => { writeFileSync(join(dir, 'ask-first.json'), JSON.stringify({ hosts })); const f = join(dir, 'site.config.json'); writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), askFirst: '', ...o })); const r = build({ root: dir, today: TODAY, production: true, write: false }); return [r.open, r.warnings.filter((w) => /asks? to be asked/.test(w)).length]; };
  const esic = { host: 'esic.gov.in', kind: 'ask', allowedOn: '' }, two = { host: 'igrua.gov.in', kind: 'unclear', allowedOn: '' };
  assert.deepEqual(list({}, [esic, two]), [2, 1]); assert.deepEqual(list({ askFirst: 'show' }, [esic, two]), [3, 1]); assert.deepEqual(list({}, [{ ...esic, allowedOn: '2027-01-03' }, two]), [3, 0]); assert.equal(build({ root: dir, today: TODAY, write: false }).open, 3, 'on this computer everything is seen');
});

test('a site that hangs up on programs is one to look at, not a broken link, however often it happens', async (t) => {
  const dir = sandbox(t, { posts: [post({ links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }] })] }), cut = (u) => { if (u.endsWith('/apply')) throw Object.assign(new Error('fetch failed'), { cause: { code: 'ECONNRESET' } }); return new Response(''); };
  for (const d of ['2027-01-05', '2027-01-06', '2027-01-07']) { const r = await checkLinks({ root: dir, today: d + 'T05:00:00.000Z', fetchFn: async (u) => cut(u), curl: async () => ({ exit: 56, code: 0 }) }); assert.equal(r.bad.length, 0); assert.match(r.note.find((x) => x.url.endsWith('/apply')).m, /Open it in the browser yourself/); }
});

test('the posts are looked at in every run, links left for lack of time are not blamed on their sites, and a certificate that is over is named', async (t) => {
  const v = (i) => ({ id: 'v-' + i, org: 'Test Office', title: 'Clerk ' + i, posts: 1, state: 'bihar', quals: ['12th'], kind: 'regular', applyEnd: '2027-02-01', notice: `https://zila${i}.gov.in/n`, mode: 'offline', checkedOn: '2027-01-01' }), dir = sandbox(t, { posts: [post({ links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }], sources: [] })] });
  mkdirSync(join(dir, 'content'), { recursive: true }); writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: Array.from({ length: 30 }, (_, i) => v(i)) }));
  for (const d of ['2027-01-05', '2027-01-06', '2027-01-07']) { const seen = [], r = await run(dir, async (u) => { seen.push(u); await new Promise((f) => setTimeout(f, 500)); return page('x'); }, { today: d + 'T05:00:00.000Z', limit: 900 }); assert.ok(seen.slice(0, 8).includes('https://bpsc.bihar.gov.in/apply'), d); assert.ok(r.late > 0 && r.late === r.skipped, 'time was over'); assert.deepEqual(r.slow, []); }
  const old = (u) => { if (u.endsWith('/apply')) throw Object.assign(new Error('fetch failed'), { cause: { code: 'CERT_HAS_EXPIRED' } }); return page('x'); };
  const c = await run(dir, old, { curl: async () => ({ exit: 35, code: 0 }) }); assert.match(c.bad.find((x) => x.url.endsWith('/apply')).m, /certificate/); const fine = await run(dir, old, { curl: async () => ({ exit: 0, code: 200, final: 'https://bpsc.bihar.gov.in/apply' }) }); assert.equal(fine.bad.length, 0, 'curl opened it'); assert.equal(fine.late, 0);
});
