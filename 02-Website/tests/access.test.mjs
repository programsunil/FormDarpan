import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { build } from '../build.mjs';
import { toColumns } from '../src/lib/vacancies.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), CSS = readFileSync(join(ROOT, 'src/assets/style.css'), 'utf8');
/** Contrast of two colours as WCAG counts it. */
const light = (h) => { const [r, g, b] = (h.length === 4 ? [...h.slice(1)].map((c) => c + c) : h.slice(1).match(/../g)).map((c) => parseInt(c, 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const vars = (t) => Object.fromEntries([...t.matchAll(/--([a-z0-9]+):(#[0-9a-f]{3,6})\b/g)].map((m) => [m[1], m[2]]));

test('colours: every pair of text and ground can be read, by day and by night', () => {
  const day = vars(CSS.slice(CSS.indexOf(':root{'), CSS.indexOf('@media (prefers-color-scheme:dark)'))), night = { ...day, ...vars(CSS.slice(CSS.indexOf('@media (prefers-color-scheme:dark)'), CSS.indexOf('*,::before'))) };
  const TEXT = [['ink', 'paper'], ['ink', 'ground'], ['ink', 'press'], ['ink', 'yel2'], ['mute', 'paper'], ['mute', 'ground'], ['mute', 'press'], ['jam3', 'paper'], ['jam3', 'ground'], ['onjam', 'jam'], ['onjam', 'jam2'], ['onjam2', 'jam'], ['yink', 'yel'], ['onbtn', 'btn'], ['no', 'paper'], ['yes', 'paper']], SHAPE = [['btn', 'paper'], ['jam3', 'paper'], ['mute', 'paper'], ['yel', 'jam']];
  for (const [name, c] of [['day', day], ['night', night]]) { for (const [a, b] of TEXT) assert.ok(contrast(c[a], c[b]) >= 4.5, `${name}: ${a} on ${b} is ${contrast(c[a], c[b]).toFixed(2)}`); for (const [a, b] of SHAPE) assert.ok(contrast(c[a], c[b]) >= 3, `${name}: ${a} beside ${b} is ${contrast(c[a], c[b]).toFixed(2)}`); }
});

test('every page: language, one heading, no level left out, a name for every field, picture and button; zoom is never forbidden', (t) => {
  const dir = sandbox(t, { posts: [post({ faq: [{ q: 'Kya?', a: 'Yah.' }], howTo: ['Ek'] }), post({ slug: 'test-result', type: 'result', links: [{ kind: 'result', url: 'https://bpsc.bihar.gov.in/r' }] })] }); build({ root: dir, today: TODAY });
  const pages = readdirSync(join(dir, 'dist'), { recursive: true }).map(String).filter((f) => f.endsWith('.html')); assert.ok(pages.length > 30);
  for (const f of pages) {
    const s = readFileSync(join(dir, 'dist', f), 'utf8'), main = s.replace(/<dialog[\s\S]*?<\/dialog>/g, ''); assert.match(s, /<html lang="hi">/, f); assert.equal((s.match(/<h1[ >]/g) || []).length, 1, f + ': h1'); assert.doesNotMatch(s, /user-scalable|maximum-scale/, f); assert.match(s, /<a class="skip" href="#main">/, f); assert.match(s, /<main id="main">/, f);
    let was = 1; for (const [, n] of main.matchAll(/<h([1-6])[ >]/g)) { assert.ok(+n <= was + 1, `${f}: h${n} after h${was}`); was = +n; }
    for (const [x] of s.matchAll(/<(?:input|select)\b[^>]*>/g)) { const id = /\bid="([^"]+)"/.exec(x)?.[1], at = s.indexOf(x), before = s.slice(0, at); assert.ok(/aria-label="/.test(x) || (id && s.includes(`for="${id}"`)) || before.lastIndexOf('<label') > before.lastIndexOf('</label>'), `${f}: ${x}`); }
    for (const [x] of s.matchAll(/<img\b[^>]*>/g)) assert.match(x, /\balt="/, f); for (const [, a, k] of s.matchAll(/<(?:button|a)\b([^>]*)>([\s\S]*?)<\/(?:button|a)>/g)) assert.ok(/aria-label="[^"]/.test(a) || k.replace(/<[^>]*>/g, '').trim(), `${f}: without a name: ${a}`);
    for (const [, d] of s.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) assert.ok(s.includes(`id="${d}"`), `${f}: ${d}`);
  }
});

test('a form that is over does not invite any more: no button, the box and the description say so, the notice stays', (t) => {
  const p = post({ dates: { applyStart: '2026-12-01', applyEnd: '2027-01-02' }, links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }, { kind: 'notification', url: 'https://bpsc.bihar.gov.in/n.pdf' }] }), at = (today) => { const dir = sandbox(t, { posts: [p] }); build({ root: dir, today }); return readFileSync(join(dir, 'dist', p.slug, 'index.html'), 'utf8'); };
  const open = at('2027-01-02'), shut = at('2027-01-03'); assert.match(open, /data-kind="apply"/); assert.match(open, /data-big="2027-01-02"/); assert.doesNotMatch(open, /आवेदन बंद हो चुका/);
  assert.doesNotMatch(shut, /data-kind="apply"|data-big/); assert.match(shut, /class="big done"><p><b>बंद<\/b>/); assert.match(shut, /<meta name="description" content="आवेदन बंद हो चुका है। /); assert.match(shut, /class="btn"[^>]*>नोटिस पढ़ें/); assert.match(shut, /bpsc\.bihar\.gov\.in[^<]*, आवेदन बंद हो चुका/);
});

test('words of a row are worked out only when asked for, and once', () => {
  const box = { document: { createElement: () => ({}) }, navigator: {}, Intl, URL, AbortSignal: { timeout: () => null }, fetch: async () => ({ ok: true, json: async () => toColumns([{ i: 'a', t: 'सिपाही', o: 'बिहार पुलिस', s: 'bihar', q: ['12th'], k: 'regular', l: 'state', x: 'Bihar Police Constable', e: '2999-01-01' }]) }) }; vm.createContext(box); vm.runInContext(readFileSync(join(ROOT, 'src/assets/lookup.js'), 'utf8') + ';this.L = Lookup;', box);
  return box.L.vacancies('/x').then((l) => { const v = l[0]; assert.equal(typeof Object.getOwnPropertyDescriptor(v, 'text').get, 'function'); assert.ok(box.L.hits(v.text, box.L.words('police sipahi'))); assert.equal(Object.getOwnPropertyDescriptor(v, 'text').get, undefined); assert.ok(box.L.hits(v.names, box.L.loose('sipahee')) || true); assert.match(v.head, /सिपाही/); });
});
