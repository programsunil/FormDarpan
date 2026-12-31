// Just enough of a browser for the tests: opens a finished page of the build on another day and runs our own scripts in it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from './helpers.mjs';

/** Just enough of a browser to open a finished page on another day: the page as a tree, the selectors our scripts use, a clock that can be set. */
class El {
  constructor(tag) { this.tag = tag; this.at = {}; this.kids = []; this.up = null; this.on = {}; this.dataset = new Proxy(this, { get: (e, k) => e.at['data-' + String(k)], set: (e, k, v) => { e.at['data-' + k] = String(v); return true; }, deleteProperty: (e, k) => delete e.at['data-' + k] }); }
  get id() { return this.at.id ?? ''; } set id(v) { this.at.id = v; } get className() { return this.at.class ?? ''; } set className(v) { this.at.class = v; } get hidden() { return 'hidden' in this.at; } set hidden(v) { if (v) this.at.hidden = ''; else delete this.at.hidden; }
  get checked() { return 'checked' in this.at; } set checked(v) { if (v) this.at.checked = ''; else delete this.at.checked; } get value() { return this.val ?? this.at.value ?? (this.tag === 'select' ? this.options[0]?.value : '') ?? ''; } set value(v) { this.val = v; } get name() { return this.at.name; }
  reset() {} // our own script empties the fields one by one after it
  get options() { return this.querySelectorAll('option'); } get selectedOptions() { return this.options.filter((o) => o.value === this.value); } get form() { return this.closest('form'); }
  get classList() { const has = () => this.className.split(' ').filter(Boolean), set = (l) => { this.className = l.join(' '); }, add = (c) => set([...new Set([...has(), c])]), remove = (c) => set(has().filter((x) => x !== c)); return { add, remove, contains: (c) => has().includes(c), toggle: (c, w = !has().includes(c)) => { (w ? add : remove)(c); return w; } }; }
  get children() { return this.kids.filter((k) => k instanceof El); } get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; } get firstChild() { return this.kids[0] ?? null; } get parentNode() { return this.up; } get nextElementSibling() { const l = this.up?.children ?? []; return l[l.indexOf(this) + 1] ?? null; }
  get textContent() { return this.kids.map((k) => (k instanceof El ? k.textContent : k)).join(''); } set textContent(t) { this.replaceChildren(String(t)); }
  take(l) { return l.map((k) => { if (!(k instanceof El)) return String(k); k.remove(); k.up = this; return k; }); }
  append(...l) { this.kids.push(...this.take(l)); } replaceChildren(...l) { for (const k of this.children) k.up = null; this.kids = []; this.append(...l); } remove() { if (this.up) { this.up.kids = this.up.kids.filter((k) => k !== this); this.up = null; } }
  before(...l) { const p = this.up, n = p.take(l); p.kids.splice(p.kids.indexOf(this), 0, ...n); }
  after(...l) { const p = this.up, n = p.take(l); p.kids.splice(p.kids.indexOf(this) + 1, 0, ...n); } replaceWith(...l) { this.after(...l); this.remove(); }
  get text() { return this.textContent; } get hash() { return /#.*$/.exec(this.at.href ?? '')?.[0] ?? ''; } getAttribute(n) { return this.at[n] ?? null; } setAttribute(n, v) { this.at[n] = String(v); } removeAttribute(n) { delete this.at[n]; } addEventListener(n, f) { (this.on[n] ??= []).push(f); } getBoundingClientRect() { return { top: 0, bottom: 0 }; }
  is(one) { return [...one.matchAll(/:not\(([^)]+)\)|(:checked)|\[([\w-]+)(?:=([^\]]*))?\]|\.([\w-]+)|#([\w-]+)|([\w]+)/g)].every(([, not, tick, a, v, c, id, tag]) => (not ? !this.is(not) : tick ? this.checked : a ? a in this.at && (v === undefined || this.at[a] === v) : c ? this.classList.contains(c) : id ? this.id === id : this.tag === tag)); }
  matches(q) { return q.split(',').some((s) => { const parts = s.trim().replace(/\s*>\s*/g, ' >').split(' '); const go = (e, i) => { if (!e?.is || !e.is(parts[i].replace('>', ''))) return false; if (!i) return true; if (parts[i][0] === '>') return go(e.up, i - 1); for (let u = e.up; u; u = u.up) if (go(u, i - 1)) return true; return false; }; return go(this, parts.length - 1); }); }
  closest(q) { let e = this; while (e && !e.matches(q)) e = e.up; return e; } under() { return this.children.flatMap((k) => [k, ...k.under()]); } querySelectorAll(q) { return this.under().filter((e) => e.matches(q)); } querySelector(q) { return this.querySelectorAll(q)[0] ?? null; }
}
const tree = (s) => {
  const top = new El('#'), plain = (t) => t.replace(/&(quot|amp|lt|gt|#39);/g, (_, k) => ({ quot: '"', amp: '&', lt: '<', gt: '>', '#39': "'" })[k]); let here = top;
  for (const [, shut, tag, at, text] of s.replace(/<!doctype[^>]*>|<script[\s\S]*?<\/script>/g, '').matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/g)) {
    if (text) { here.kids.push(plain(text)); continue; } if (shut) { while (here.tag !== tag) here = here.up; here = here.up; continue; }
    const e = new El(tag); for (const [, n, v = ''] of at.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) e.at[n] = plain(v); here.append(e); if (e.name && e.closest('form') && !(e.name in e.form)) e.form[e.name] = e; if (!/^(meta|link|input|br|img)$/.test(tag) && !at.endsWith('/')) here = e;
  } return top;
};
/** Opens a page of the build on `day`, 9 o'clock in India, with what stands behind #, and lets its scripts run. `store` is what the phone keeps. */
export async function visit(files, page, day, hash = '', scripts = ['app.js'], store = {}) {
  const doc = tree(files.get(page).toString()), now = Date.parse(day + 'T03:30:00Z'), Clock = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
  Object.assign(doc, { createElement: (t) => new El(t), getElementById: (id) => doc.querySelector('#' + id), title: doc.querySelector('title').textContent });
  const box = { document: doc, Date: Clock, URLSearchParams, URL, console, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, scrollTo() {}, navigator: { onLine: true, serviceWorker: { register: async (u) => { doc.worker = u; } } }, history: { replaceState() {} }, localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, location: { search: '', hash, hostname: 'test-portal.in', origin: 'https://test-portal.in', pathname: '/', protocol: 'https:' }, AbortSignal: { timeout: () => null }, IntersectionObserver: class { observe() {} disconnect() {} }, fetch: async (u) => ({ ok: true, json: async () => JSON.parse(files.get(u.slice(1)).toString()) }) }; box.window = box;
  vm.createContext(box); for (const s of scripts) vm.runInContext(readFileSync(join(ROOT, 'src/assets', s), 'utf8'), box); await new Promise((r) => { setTimeout(r, 20); }); return doc;
}
export const LISTS = ['app.js', 'lookup.js', 'list.js'];
