import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TYPES, STATES, QUALS, LINK_KINDS, DATE_FIELDS } from '../src/lib/taxonomy.mjs';
import { cleanPost, loadPosts, lost } from '../src/lib/content.mjs';
import { ROOT, post } from './helpers.mjs';

/** Just enough of a browser page to run the real editor: elements that keep what is put into them. */
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.on = {}; this.attrs = {}; this.dataset = {}; Object.assign(this, { className: '', type: '', checked: false, selected: false, hidden: false, readOnly: false, placeholder: '', disabled: false, title: '', textContent: '', rows: 0, maxLength: 0, min: '', max: '', inputMode: '', name: '', width: 0, height: 0, href: '' }); this.val = ''; }
  get value() { if (this.tagName !== 'SELECT') return this.val; const o = this.kids.filter((k) => k.tagName === 'OPTION'); return (o.find((k) => k.selected) ?? o[0])?.val ?? ''; }
  set value(v) { this.val = String(v); }
  append(...k) { this.kids.push(...k.map((x) => (x instanceof El ? x : { text: String(x) }))); } replaceChildren(...k) { this.kids = []; this.append(...k); }
  addEventListener(n, f) { this.on[n] = f; } setAttribute(k, v) { this.attrs[k] = v; } toggleAttribute() {} remove() {} querySelectorAll() { return []; } scrollIntoView() {}
  *all() { yield this; for (const k of this.kids) if (k instanceof El) yield* k.all(); }
  get words() { return this.kids.map((k) => (k instanceof El ? k.words : k.text)).join(''); }
}
function open(p, was = p?.slug ?? '', ask = () => true, answer = null) {
  const byId = { app: new El('div'), toast: new El('div') }, calls = [], opened = []; El.prototype.click = function () { opened.push([this.tagName, this.href, this.attrs.target ?? this.target, this.attrs.rel ?? this.rel]); };
  const ctx = vm.createContext({ document: { createElement: (t) => new El(t), getElementById: (i) => byId[i] }, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, scrollTo() {}, navigator: {}, URL, Intl, console, confirm: ask, fetch: async (u, o) => { calls.push([u, o?.body && JSON.parse(o.body)]); const a = answer?.(u, o); return { ok: !a?.error, status: a?.error ? 400 : 200, json: async () => a ?? ({ errors: [], warnings: [], hosts: {}, post: p, versions: [] }) }; } });
  vm.runInContext(readFileSync(join(ROOT, 'admin/ui/admin.js'), 'utf8') + '\n;globalThis.T = { start(s, m) { S = s; main = m; }, editor: (...a) => editor(...a), site: () => { main.replaceChildren(); sitePage(); }, poster: (p) => poster(p), share: (p) => share(p), setup2: (r) => setup2(r), now: () => current().post, dirty: (v) => { dirty = v; }, cells: (x) => cells(x) };', ctx);
  const main = new El('main'), lists = { TYPES, STATES, QUALS, LINK_KINDS, DATE_FIELDS }; ctx.T.start({ today: '2027-01-05', lists, site: { name: 'x', url: 'https://x.in' }, prefs: {}, domains: [], posts: [] }, main); ctx.T.editor(p, ['2027-01-01T00-00-00-000Z.json'], was);
  return { T: ctx.T, main, calls, opened, app: byId.app, toast: byId.toast, press: async (word) => { const b = [...main.all()].find((e) => e.tagName === 'BUTTON' && e.words.includes(word)); assert.ok(b, word); await b.on.click({ currentTarget: b, preventDefault() {} }); await new Promise((r) => setImmediate(r)); } };
}
const same = (p) => { const { checkedOn, checkedBy, publishedOn, createdOn, updatedOn, changes, status, ...rest } = cleanPost(p); return rest; };

test('opening and saving a post in the editor changes nothing, for every real post and for the difficult cases', () => {
  const odd = cleanPost(post({ tentative: ['examDate'], cancelled: true, noExam: true, otherDates: [{ label: 'स्किल टेस्ट', text: 'जल्द' }], fees: [{ label: 'SC / ST', amount: '₹25' }], links: [{ kind: 'admit', from: '2027-02-01' }], tables: [{ title: '', head: ['', 'UR', 'EWS'], rows: [['बिहार', '1', ''], ['', '2', '3'], ['', '4', ''], ['', '', '5']] }, { title: 'क', head: ['पद', ''], rows: [['x', 'y']] }] }));
  const all = [odd, ...loadPosts(join(ROOT, 'content/posts'))]; assert.ok(all.length > 10);
  for (const p of all) { const back = JSON.parse(JSON.stringify(open(p).T.now())); assert.deepEqual(same(back), same(p), p.slug); assert.deepEqual(lost(back), [], p.slug); }
});
test('the day of the notice stays with its own source: open, type, save, reload, preview, old version', async () => {
  const a = { name: 'पहला', url: 'https://ssc.gov.in/a.pdf', date: '2026-12-30' }, b = { name: 'दूसरा', url: 'https://ssc.gov.in/b.pdf', date: '' }, c = { name: '', url: 'https://ssc.gov.in/c.pdf', date: '2026-11-05' }, plain = (x) => JSON.parse(JSON.stringify(x));
  const p = cleanPost(post({ sources: [a, b, c] })), old = cleanPost(post({ sources: [c, a] })), server = (u, o) => { const post = o?.body && JSON.parse(o.body).post; return u.endsWith('/save') ? { post: cleanPost(post), versions: [], rev: 'r' } : u.endsWith('/version') ? { post: old } : u.endsWith('/state') ? { today: '2027-01-05', lists: { TYPES, STATES, QUALS, LINK_KINDS, DATE_FIELDS }, site: {}, prefs: {}, domains: [], posts: [] } : null; };
  const e = open(p, p.slug, () => true, server), days = () => [...e.main.all()].filter((x) => x.tagName === 'LABEL' && x.words.startsWith('नोटिस पर छपी तारीख')).map((l) => [...l.all()].find((x) => x.tagName === 'INPUT')), sent = (end) => e.calls.findLast(([u]) => u.endsWith(end))[1].post.sources;
  assert.deepEqual(days().map((x) => [x.type, x.value, x.max]), [['date', '2026-12-30', '2027-01-05'], ['date', '', '2027-01-05'], ['date', '2026-11-05', '2027-01-05']]); assert.deepEqual(plain(e.T.now().sources), [a, b, c]);
  assert.deepEqual(days().map((x) => x.min), Array(3).fill('2000-01-01'), 'the same first day as in the check of the build');
  days()[1].value = '2027-01-01'; const now = [a, { ...b, date: '2027-01-01' }, c]; await e.press('देखें, कैसी दिखेगी'); assert.deepEqual(sent('/preview'), now);
  await e.press('बदलाव छापें'); for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)); assert.deepEqual(sent('/save'), now); assert.deepEqual(plain(e.T.now().sources), now, 'opened again from what was saved'); assert.deepEqual(days().map((x) => x.value), now.map((x) => x.date));
  const v = open(p, p.slug, () => true, server); await v.press('5:30'); assert.deepEqual(plain(v.T.now().sources), [c, a]);
});
test('tables pasted from Excel or typed with outer bars are read correctly', () => {
  assert.deepEqual([...open(cleanPost(post())).T.cells('पद | Post\tसंख्या')], ['पद / Post', 'संख्या']);
  const { T } = open(cleanPost(post())), c = (x) => [...T.cells(x)]; assert.deepEqual(c('\tOBC\t5'), ['', 'OBC', '5']); assert.deepEqual(c('| a | b |'), ['a', 'b']); assert.deepEqual(c(' | UR | EWS'), ['', 'UR', 'EWS']); assert.deepEqual(c('a | b | '), ['a', 'b', '']);
});
test('unsaved work is not thrown away by "share" or an old version; a follow-up post needs the exam code first', async () => {
  const p = cleanPost(post({ exam: 'x-2027' })); let e = open(p); e.T.dirty(true); await e.press('शेयर का संदेश'); assert.match(e.toast.textContent, /पहले सेव करें/); assert.ok(e.main.words.includes('बुनियादी बातें'));
  let asked = 0; e = open(p, p.slug, () => { asked++; return false; }); e.T.dirty(true); await e.press('5:30'); assert.equal(asked, 1); assert.ok(!e.calls.some(([u]) => u.endsWith('/version')));
  e = open(cleanPost(post({ exam: '' }))); await e.press('इसी का रिजल्ट'); assert.match(e.toast.textContent, /भर्ती का कोड/); e = open(p); await e.press('इसी का रिजल्ट'); const n = e.T.now(); assert.equal(n.exam, 'x-2027'); assert.equal(n.type, 'result'); assert.equal(n.cancelled, false);
});
test('the questions before sending stand on the page in full; only the button "go on" sends the code back', async () => {
  const long = Array.from({ length: 60 }, (_, i) => 'लाइन ' + i).join('\n'), answer = (u, o) => { if (!u.endsWith('/publish')) return null; const b = JSON.parse(o.body); return b.accept === 'abcdefabcdef' ? { ok: true, out: 'भेज दिया' } : { ok: false, ask: true, key: 'abcdefabcdef', out: long }; };
  for (const [button, sent] of [['आगे बढ़ें', 2], ['रुकें', 1]]) { const e = open(cleanPost(post()), undefined, () => { throw new Error('no browser box'); }, answer); e.T.site(); const job = e.press('live फोल्डर'); for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)); const pre = [...e.main.all()].find((x) => x.tagName === 'PRE'); assert.equal(pre.textContent, long); await e.press(button); await job; assert.equal(e.calls.filter(([u]) => u.endsWith('/publish')).length, sent); assert.equal(pre.textContent, sent === 2 ? 'भेज दिया' : long); }
});
test('the poster shows a last date only when there is one, and says when a recruitment is cancelled', () => {
  const words = (o) => { const e = open(cleanPost(post(o))), out = []; El.prototype.getContext = () => new Proxy({}, { get: (_, k) => (k === 'fillText' ? (x) => out.push(x) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); e.T.poster(cleanPost(post(o))); return out; };
  assert.ok(words({}).includes('आखिरी तारीख')); assert.ok(!words({ dates: {} }).includes('आखिरी तारीख')); for (const dates of [{}, { applyEnd: '2027-01-20' }]) { const w = words({ cancelled: true, dates }); assert.ok(w.includes('भर्ती रद्द')); assert.ok(!w.includes('आखिरी तारीख')); }
});
test('"open this link" opens web addresses in a new tab and nothing else', async () => {
  const mk = (url) => cleanPost(post({ links: [{ kind: 'notification', label: 'x', url, from: '' }], sources: [{ name: 'n', url: 'https://ssc.gov.in/s.pdf' }] }));
  let e = open(mk('https://ssc.gov.in/a.pdf')); assert.equal([...e.main.all()].filter((x) => x.tagName === 'BUTTON' && x.words === 'यह लिंक खोलकर देखें').length, 2);
  await e.press('यह लिंक खोलकर देखें'); assert.deepEqual(e.opened.map((x) => [...x]), [['A', 'https://ssc.gov.in/a.pdf', '_blank', 'noopener noreferrer']]);
  for (const bad of ['', 'javascript:alert(1)', 'data:text/html,x', 'file:///C:/x']) { const p = mk('https://ssc.gov.in/a.pdf'); p.links[0].url = bad; e = open(p); await e.press('यह लिंक खोलकर देखें'); assert.deepEqual(e.opened, [], bad); assert.match(e.toast.textContent, /https/); }
});
test('a dead setup page leads back to the start; a simple typing mistake does not', async () => {
  for (const [error, back] of [['बहुत बार गलत कोड। सेटअप फिर से शुरू करें।', true], ['सेटअप फिर से शुरू करें', true], ['6 अंकों का कोड नहीं मिला। फोन और कंप्यूटर का समय "ऑटोमैटिक" रखें।', false]]) {
    const e = open(cleanPost(post()), undefined, undefined, (u) => (u.endsWith('/setup-finish') ? { error } : null)); for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)); e.T.setup2({ qr: '<svg/>', secret: 'ABCDEFGH', codes: ['A-B'] });
    const form = [...e.app.all()].find((x) => x.tagName === 'FORM'); await form.on.submit({ preventDefault() {} }); await new Promise((r) => setImmediate(r));
    assert.equal(e.app.words.includes('पहली बार का सेटअप'), back, error); assert.equal(e.app.words.includes('रिकवरी कोड काट दें'), back); if (!back) assert.match(e.toast.textContent, /6 अंकों/);
  }
});
test('share text and poster name the last date that counts today, and nothing is shared while a name in the file is unknown', () => {
  const D = { applyStart: '2026-12-26', applyEnd: '2027-01-03', lateEnd: '2027-01-07' }, both = (o) => { const p = cleanPost(post({ dates: D, ...o })), e = open(p), out = []; El.prototype.getContext = () => new Proxy({}, { get: (_, k) => (k === 'fillText' ? (x) => out.push(x) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); e.T.poster(p); const drawn = [...out]; e.T.share({ ...p, ...(o?.odd ? { odd: o.odd } : {}) }); return { drawn, text: [...e.main.all()].find((x) => x.tagName === 'TEXTAREA' && /पूरी जानकारी/.test(x.value))?.value, toast: e.toast.textContent }; };
  const late = both(); assert.match(late.text, /^Late Fee के साथ आखिरी तारीख: 07\/01\/2027$/m); assert.doesNotMatch(late.text, /03\/01\/2027/); assert.ok(late.drawn.includes('Late Fee के साथ आखिरी तारीख')); assert.match(both({ tentative: ['lateEnd'] }).text, /07\/01\/2027 \(संभावित\)/);
  const before = both({ dates: { ...D, applyEnd: '2027-01-06', lateEnd: '2027-01-10' } }); assert.match(before.text, /^आखिरी तारीख: 06\/01\/2027\nLate Fee के साथ: 10\/01\/2027 तक$/m); assert.match(both({ dates: { ...D, applyEnd: '2027-01-02', lateEnd: '2027-01-04' } }).text, /^आखिरी तारीख: 02\/01\/2027$/m);
  const odd = both({ odd: ['संभावित तारीख: "applyend" हम नहीं जानते'] }); assert.equal(odd.text, undefined); assert.match(odd.toast, /पहले पोस्ट खोलकर/);
});
test('the day for looking again and the late-fee day go through the editor; a follow-up post starts without the first', async () => {
  const p = cleanPost(post({ exam: 'x-2027', reviseOn: '2027-01-09', dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20', lateEnd: '2027-01-24' } })), e = open(p), now = e.T.now(); assert.deepEqual([now.reviseOn, now.dates.lateEnd], ['2027-01-09', '2027-01-24']); await e.press('इसी का रिजल्ट'); assert.equal(e.T.now().reviseOn, '');
});
test('the poster: a long label gets smaller letters and never runs under the value beside it', () => {
  const p = cleanPost(post({ dates: { applyStart: '2026-12-26', applyEnd: '2027-01-03', lateEnd: '2027-01-07' } })), e = open(p), drawn = [], g = { font: '', fillText(x, at) { drawn.push([x, at, Number(/(\d+)px/.exec(this.font)?.[1] ?? 0)]); }, measureText(x) { return { width: [...x].length * Number(/(\d+)px/.exec(this.font)?.[1] ?? 0) * 0.55 }; }, fillRect() {}, strokeRect() {} }; El.prototype.getContext = () => g; e.T.poster(p);
  const labels = drawn.filter(([, at]) => at === 85); assert.ok(labels.some(([x]) => x === 'Late Fee के साथ आखिरी तारीख')); for (const [x, at, size] of labels) { assert.ok(size > 16, x); assert.ok(at + [...x].length * size * 0.55 < 420, x + ' ends before the value'); } assert.equal(labels.find(([x]) => x === 'कुल पद')?.[2] ?? 36, 36, 'a short one stays as it was');
});
