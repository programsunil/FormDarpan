// Reads the notice lists of the district sites and writes down what was not there before: data/notices.json, shown in the panel under
// "नए नोटिस". It only says "new notice, please read". It never adds a vacancy, never fills in a last date and never publishes anything.
//   node tools/find-notices.mjs                      every site whose last reading is more than three hours old, the oldest first
//   node tools/find-notices.mjs --only gaya.nic.in   these sites only, also when they were just read
//   node tools/find-notices.mjs --data <folder>      another folder for the memory, for a trial
// Manners: six sites at a time, one question at a time to each, a true program name. A site that refuses programs, asks for it in
// robots.txt or has a faulty certificate is left alone and named; there is no second way in, on purpose.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { officialKind, unsafe } from '../src/lib/taxonomy.mjs';
import { hostOf, safeUrl, todayIST, isDate } from '../src/lib/util.mjs';
import { strip, notices, listsOf, languages, isList, saysEmpty, keysOf, robots, mayRead } from '../src/lib/notices.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), UA = 'Mozilla/5.0 (compatible; notice-list-reader/1.0)';
export const FILE = 'notices.json', LOCK = 'notices.lock';
const MAX_BYTES = 3e6, WEEK = 7, KEEP = 45, MAX_ITEMS = 4000, SITE_TIME = 100e3, HOUR = 36e5;
/** Why a site could not be read, in the words of the panel. */
export const WHY = { time: 'समय पर जवाब नहीं दिया', certificate: 'सुरक्षा प्रमाणपत्र में गड़बड़ी', refused: 'प्रोग्राम को पढ़ने से मना करती है', gone: 'पता या सूची वाला पेज नहीं मिला', server: 'साइट में अंदर की गड़बड़ी', moved: 'किसी अनजान या असुरक्षित पते पर भेज रही है', odd: 'पेज खुला, पर उसकी सूची समझ नहीं आई', spam: 'पेज पर सट्टे जैसे शब्द मिले' };
const write = (f, o) => { writeFileSync(f + '.tmp', JSON.stringify(o), { flush: true }); renameSync(f + '.tmp', f); };
const back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
class Stop extends Error { constructor(why) { super(why); this.why = why; } }
const reason = (e) => { const c = String(e.cause?.code || e.code || e.name); return /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO/i.test(c) ? 'certificate' : /ENOTFOUND|EAI_/.test(c) ? 'gone' : 'time'; };
const byCode = (n) => ([401, 403, 406, 429, 451].includes(n) ? 'refused' : n === 404 || n === 410 ? 'gone' : n >= 500 ? 'server' : n >= 400 ? 'refused' : '');

/** One page. Forwarding is followed by hand: every stop must be https and on an official site that is not on the list of taken-over names. */
async function page(url, { fetchFn, listed, signal, wait }) {
  let u = url;
  for (let i = 0; i < 6; i++) {
    let r; try { r = await fetchFn(u, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept-Language': 'en,hi;q=0.8', Accept: 'text/html,text/plain;q=0.9' }, signal: AbortSignal.any([signal, AbortSignal.timeout(wait)]) }); } catch (e) { throw new Stop(reason(e)); }
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (to) { await r.body?.cancel(); let n = null; try { n = safeUrl(new URL(to, u).href); } catch { /* no address at all */ } n = n?.replace(/^http:/, 'https:'); if (!n || unsafe(hostOf(n)) || !officialKind(hostOf(n), listed)) throw new Stop('moved'); u = n; continue; }
    const why = byCode(r.status); if (why) { await r.body?.cancel(); throw new Stop(why); }
    if (!/html|text\/plain|xml/i.test(r.headers.get('content-type') || 'text/html')) { await r.body?.cancel(); throw new Stop('odd'); }
    const d = new TextDecoder(); let text = '', n = 0; try { for await (const c of r.body ?? []) { text += d.decode(c, { stream: true }); if ((n += c.length) > MAX_BYTES) break; } } catch (e) { throw new Stop(reason(e)); }
    return { url: u, html: text };
  }
  throw new Stop('moved');
}

/** Reads one site. `s` is what we remember of it and is changed only when the reading worked. */
async function readSite(site, was, ctx) {
  const { today, since, pause } = ctx, s = { ...was, seen: { ...was.seen }, pages: { ...was.pages } }, signal = AbortSignal.timeout(ctx.siteTime), first = !was.on, root = `https://${site.host}/`, fresh = [], done = new Set(), dead = new Set(); let asked = 0, spam = 0, read = 0, odd = 0, fault = '';
  const get = async (u, wait = 20e3) => { if (asked++) await sleep(pause); return page(u, { ...ctx, signal, wait }); }, may = (u) => mayRead(u, s.robots);
  if (!s.robots || s.robots.on < back(today, WEEK)) { let r = { no: [], yes: [] }; try { r = robots((await get(root + 'robots.txt', 12e3)).html); } catch (e) { if (['time', 'certificate', 'moved', 'server'].includes(e.why)) throw e; /* no such file, or not for us to read: nothing is forbidden */ } s.robots = { ...r, on: today }; }
  if (!may(root)) throw new Stop('refused');
  const home = await get(root), homePage = { url: home.url, html: strip(home.html) }; if (!home.html.trim()) throw new Stop('odd');
  const take = (p, jobs, listing) => {
    const n = notices(p.html, p.url, jobs), name = p.url.replace(/^https:\/\/(www\.)?/, ''), known = s.pages[name]; let last = false; spam += n.bad; s.pages[name] = known || today;
    for (const x of n.list) {
      const k = keysOf(site.host, x), has = (y) => !!s.seen[y], old = x.start && x.start < since, unseen = k.files.filter((y) => !has(y)); let isNew;
      if (!x.start) isNew = !!known && !first && unseen.length === k.files.length && !has(k.name); // no day beside it: only against an earlier reading of the same page
      else if (!k.files.length) isNew = !has(k.day) && !old; else isNew = unseen.length > 0 && !(first && old) && (x.start >= back(today, KEEP) || unseen.length < k.files.length);
      const again = isNew && unseen.length < k.files.length; last = isNew; for (const y of [...k.files, k.day, k.name]) s.seen[y] = today;
      if (isNew && !(x.down && x.down < today)) fresh.push({ id: unseen[0] ?? (x.start ? k.day : k.name), host: site.host, page: listing, title: x.title, more: x.more, start: x.start, down: x.down, urls: again ? x.urls.filter((_, i) => unseen.includes(k.files[i])) : x.urls, kind: x.kind, again, found: today });
    }
    return { ...n, last };
  };
  if (!s.lists || !s.listsOn || s.listsOn < back(today, WEEK) || was.why) {
    const all = [homePage]; for (const u of languages(home.html, home.url)) { if (!may(u)) continue; try { const p = await get(u); all.push({ url: p.url, html: strip(p.html) }); } catch (e) { if (e.why === 'refused') throw e; } }
    const l = listsOf(all); if (!l.some((x) => x.jobs) && /s3waas/i.test(home.html)) l.unshift({ url: root + 'notice_category/recruitment/', jobs: true, guess: true }); s.lists = l; s.listsOn = today;
  }
  for (const l of s.lists) {
    if (!may(l.url)) continue;
    try {
      let p = await get(l.url), n; if (isList(l.url) && !isList(p.url)) continue; // forwarded to one single notice: that is no list
      if (done.has(p.url)) continue; done.add(p.url); n = take(p, l.jobs, p.url); read++; if (!n.rows && !n.list.length && l.jobs && !saysEmpty(p.html)) odd++;
      for (let i = 2; i <= 3 && n.more && n.last; i++) { const next = p.url.replace(/\/(page\/\d+\/)?$/, `/page/${i}/`); if (!may(next)) break; const q = await get(next); n = take(q, l.jobs, p.url); }
    } catch (e) { if (e.why === 'refused') throw e; if (!e.why) throw e; if (e.why === 'gone') { dead.add(l.url); if (l.jobs && !l.guess) s.listsOn = ''; continue; } fault ||= e.why; }
  }
  if (dead.size) s.lists = s.lists.filter((l) => l.guess || !dead.has(l.url)); // a list that is gone is not asked again; if it held the vacancies, the start page is searched anew next time
  if (s.lists.length && !read && fault) throw new Stop(fault);
  const start = take(homePage, false, home.url); // last, so that the row in the list, which has its days, comes before the bare link
  for (const k in s.seen) if (s.seen[k] < back(today, 200)) delete s.seen[k];
  if (new URL(home.url).hostname !== site.host) s.now = new URL(home.url).hostname; else delete s.now;
  s.on = ctx.at; s.fails = 0; s.lost = read && fault ? fault : ''; s.why = spam ? 'spam' : (odd && odd === s.lists.filter((x) => x.jobs).length) || (!read && !start.list.length) ? 'odd' : ''; // a page that brought nothing we understand must not look like "nothing new"
  s.read = read; return { s, fresh };
}

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
/** The reading that goes on now: { pid, at, done, all, found }, or null. A lock of a program that is gone does not count. */
export function running(data) { try { const l = JSON.parse(readFileSync(join(data, LOCK), 'utf8')); return Number.isSafeInteger(l.pid) && l.pid > 0 && Date.now() - Date.parse(l.at) < 3 * HOUR && alive(l.pid) ? l : null; } catch { return null; } }
export function readMemory(data) { const f = join(data, FILE); if (!existsSync(f)) return { v: 1, on: '', sites: {}, items: [] }; const m = JSON.parse(readFileSync(f, 'utf8')); if (m?.v !== 1 || !m.sites || typeof m.sites !== 'object' || !Array.isArray(m.items)) throw new Error('नए नोटिस की फाइल समझ नहीं आई'); return m; }
export const readSites = (root) => JSON.parse(readFileSync(join(root, 'district-sites.json'), 'utf8'));

export async function findNotices({ root = ROOT, data = join(root, 'data'), only = null, fetchFn = fetch, now = () => new Date(), lanes = 6, pause = 300, siteTime = SITE_TIME, every = 3 * HOUR, say = () => {} } = {}) {
  mkdirSync(data, { recursive: true }); if (running(data)) return { code: 3, text: 'नोटिस ढूँढने का काम पहले से चल रहा है।' };
  const conf = readSites(root), dom = join(root, 'official-domains.json'), listed = existsSync(dom) ? JSON.parse(readFileSync(dom, 'utf8')).domains.map((d) => d.domain) : [], started = now(), at = started.toISOString(), today = todayIST(started), lockFile = join(data, LOCK), file = join(data, FILE);
  let mem; try { mem = readMemory(data); } catch { renameSync(file, file + '.kharab'); mem = readMemory(data); say('पिछली याददाश्त की फाइल खराब थी, इसलिए नई शुरू की।'); }
  const due = (s) => { const m = mem.sites[s.host]; return !m?.tried || m.why === 'time' || Date.parse(at) - Date.parse(m.tried) > every || Date.parse(m.tried) > Date.parse(at); }, open = conf.sites.filter((s) => !s.skip && !unsafe(s.host) && officialKind(s.host, listed));
  const list = open.filter((s) => (only ? only.includes(s.host) : due(s))).sort((a, b) => (mem.sites[a.host]?.tried ?? '').localeCompare(mem.sites[b.host]?.tried ?? '')); if (!list.length) return { code: 0, text: only ? 'इनमें से कोई साइट हमारी सूची में नहीं है।' : 'सारी साइटें पिछले तीन घंटे में देखी जा चुकी हैं।', done: 0, found: 0 };
  const total = list.length; let i = 0, done = 0, found = 0, answered = 0, cut = false, saved = Date.now(); const ids = new Set(mem.items.map((x) => x.id)), failed = [];
  const lock = () => write(lockFile, { pid: process.pid, at, done, all: total, found }), save = () => {
    const dead = back(today, 60); let items = mem.items.filter((x) => x.found >= dead && !(x.down && x.down < back(today, 30))).sort((a, b) => b.found.localeCompare(a.found)); if (items.length > MAX_ITEMS) { say(`${items.length - MAX_ITEMS} सबसे पुराने नोटिस सूची से हटे, क्योंकि ${MAX_ITEMS} से ज़्यादा नहीं रखे जाते।`); items = items.slice(0, MAX_ITEMS); } mem.items = items; write(file, mem); saved = Date.now(); };
  const again = [], went = new Set(), dark = () => { if (!answered && total > 3 && done + went.size >= Math.min(12, total)) cut = true; }; lock(); // nobody answers at all: the fault is here, not there
  try {
    const work = () => Promise.all(Array.from({ length: Math.min(lanes, list.length) }, async () => {
      while (i < list.length && !cut) {
        const site = list[i++], second = went.has(site.host), was = mem.sites[site.host] ?? {}, since = [site.since ?? conf.since, back(today, 30)].filter(isDate).sort().at(-1);
        try {
          const { s, fresh } = await readSite(site, was, { fetchFn, listed, today, at, since, pause, siteTime }); answered++; s.tried = at; mem.sites[site.host] = s;
          for (const x of fresh) if (!ids.has(x.id)) { ids.add(x.id); mem.items.push(x); found++; }
        } catch (e) { if (!e.why) console.error(site.host, e); const why = e.why || 'odd'; if (why === 'time' && !second && !only) { went.add(site.host); again.push(site); dark(); continue; } failed.push(why); if (['refused', 'certificate', 'moved', 'server', 'odd'].includes(why)) answered++; mem.sites[site.host] = { ...mem.sites[site.host], tried: at, why, fails: (was.fails || 0) + 1 }; }
        done++; lock(); dark(); if (answered && Date.now() - saved > 15e3) save();
      }
    }));
    await work(); if (!cut && again.length) { i = 0; list.splice(0, list.length, ...again); await work(); } // those that gave no answer are asked once more at the end
    if (cut) return { code: 1, text: `${done + went.size} साइटें खोलीं, एक भी नहीं खुली। शायद इंटरनेट बंद है। जोड़कर दोबारा चलाएँ।`, done, found: 0 }; // nothing of this is written down as a fault of the sites
    mem.on = now().toISOString(); mem.last = { done, all: open.length, found, failed: failed.length }; save(); return { code: 0, text: `${done} साइटें देखीं, ${failed.length} पढ़ी नहीं जा सकीं। नए नोटिस: ${found}।`, done, found, failed: failed.length };
  } finally { rmSync(lockFile, { force: true }); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), after = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  try {
    const d = after('--data'), o = after('--only'), r = await findNotices({ ...(d ? { data: resolve(d) } : {}), ...(o ? { only: o.split(',').map((x) => x.trim().toLowerCase()) } : {}), say: (m) => console.log(m) });
    console.log(r.text); process.exitCode = r.code;
  } catch (e) { console.error('नोटिस नहीं ढूँढे जा सके: ' + e.message); process.exitCode = 1; }
}
