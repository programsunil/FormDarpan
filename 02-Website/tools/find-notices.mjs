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
const MAX_BYTES = 3e6, WEEK = 7, KEEP = 45, PAGES = 5, MAX_ITEMS = 4000, AT_ONCE = 150, PER_SITE = 300, MAX_SEEN = 8000, SITE_TIME = 100e3, HOUR = 36e5;
/** Why a site could not be read, in the words of the panel. */
export const WHY = { time: 'समय पर जवाब नहीं दिया', net: 'साइट का पता इंटरनेट पर नहीं मिला', certificate: 'सुरक्षा प्रमाणपत्र में गड़बड़ी', refused: 'प्रोग्राम को पढ़ने से मना करती है', gone: 'सूची वाला पेज अब नहीं है', more: 'सूची लंबी थी, बाकी अगली बार पढ़ी जाएगी', server: 'साइट में अंदर की गड़बड़ी', moved: 'किसी अनजान या असुरक्षित पते पर भेज रही है', odd: 'पेज खुला, पर उसकी सूची समझ नहीं आई', spam: 'पेज पर सट्टे जैसे शब्द मिले', many: 'एक साथ बहुत ज़्यादा नए नोटिस, साइट में गड़बड़ी हो सकती है; सब नहीं लिए गए' };
const write = (f, o) => { writeFileSync(f + '.tmp', JSON.stringify(o), { flush: true }); renameSync(f + '.tmp', f); };
const back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
class Stop extends Error { constructor(why) { super(why); this.why = why; } }
const reason = (e) => { const c = String(e.cause?.code || e.code || e.name); return /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO/i.test(c) ? 'certificate' : /ENOTFOUND|EAI_|ENETUNREACH|ENETDOWN/.test(c) ? 'net' : 'time'; };
const byCode = (n) => ([401, 403, 406, 429, 451].includes(n) ? 'refused' : n === 404 || n === 410 ? 'gone' : n >= 500 ? 'server' : n >= 400 ? 'refused' : '');

/** One page. Forwarding is followed by hand: every stop must be https and on an official site that is not on the list of taken-over names. */
async function page(url, { fetchFn, listed, signal, wait, gate }) {
  let u = url;
  for (let i = 0; i < 6; i++) {
    let r; try { r = await fetchFn(u, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept-Language': 'en,hi;q=0.8', Accept: 'text/html,text/plain;q=0.9' }, signal: AbortSignal.any([signal, AbortSignal.timeout(wait)]) }); } catch (e) { throw new Stop(reason(e)); }
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (to) { await r.body?.cancel(); let n = null; try { n = safeUrl(new URL(to, u).href); } catch { /* no address at all */ } n = n?.replace(/^http:/, 'https:'); if (!n || unsafe(hostOf(n)) || !officialKind(hostOf(n), listed)) throw new Stop('moved'); if (gate && !(await gate(n))) throw new Stop('refused'); u = n; continue; }
    const why = byCode(r.status); if (why) { await r.body?.cancel(); throw new Stop(why); }
    if (!/html|text\/plain|xml/i.test(r.headers.get('content-type') || 'text/html')) { await r.body?.cancel(); throw new Stop('odd'); }
    const d = new TextDecoder(); let text = '', n = 0, cut = false; try { for await (const c of r.body ?? []) { text += d.decode(c, { stream: true }); if ((n += c.length) > MAX_BYTES) { cut = true; break; } } } catch (e) { throw new Stop(reason(e)); }
    return { url: u, html: text, cut };
  }
  throw new Stop('moved');
}

/** Reads one site. `was` is what we remember of it; the new memory is given back only when the reading worked.
 *  Answers { s, fresh, seenAgain }: `seenAgain` holds rows known before, so that a notice whose time was extended is kept up to date. */
async function readSite(site, was, ctx) {
  const { today, since, pause } = ctx, s = { ...was, seen: { ...was.seen }, pages: { ...was.pages }, lists: (was.lists ?? []).map((l) => ({ ...l })) }, signal = AbortSignal.timeout(ctx.siteTime), root = `https://${site.host}/`;
  const fresh = [], seenAgain = [], done = new Set(), dead = new Set(), mine = new Map(), okPaths = new Set(); let asked = 0, spam = 0, read = 0, fault = '';
  const ask = async (u, wait, gate) => { if (asked++) await sleep(pause); const p = await page(u, { ...ctx, signal, wait, gate }); if (p.cut) fault ||= 'more'; return p; }, get = (u, wait = 20e3) => ask(u, wait, gate), others = new Map();
  /** Where a site sends us on to, its robots.txt counts again, and that of the new host too. */
  const gate = async (u) => { const h = new URL(u).hostname; if (h === site.host) return mayRead(u, s.robots); if (!others.has(h)) { let r = { no: [], yes: [] }; try { r = robots((await ask(`https://${h}/robots.txt`, 12e3)).html); } catch (e) { if (['time', 'net', 'certificate', 'moved', 'server'].includes(e.why)) throw e; } others.set(h, r); } return mayRead(u, others.get(h)); };
  const may = (u) => { const h = new URL(u).hostname; return mayRead(u, others.get(h) ?? s.robots); }, nameOf = (u) => u.replace(/^https:\/\/(www\.)?/, ''), bare = (u) => new URL(u).pathname.replace(/^\/[a-z]{2}\//, '/');
  if (!s.robots || s.robots.on < back(today, WEEK)) { let r = { no: [], yes: [] }; try { r = robots((await ask(root + 'robots.txt', 12e3)).html); } catch (e) { if (['time', 'net', 'certificate', 'moved', 'server'].includes(e.why)) throw e; /* no such file, or not for us to read: nothing is forbidden */ } s.robots = { ...r, on: today }; }
  if (!may(root)) throw new Stop('refused');
  const home = await get(root), homePage = { url: home.url, html: strip(home.html) }; if (!home.html.trim()) throw new Stop('odd');
  /** `start` is the start page: a bare link there is the same notice as the row of that name in a list. */
  const take = (p, jobs, listing, start = false) => {
    const n = notices(p.html, p.url, jobs), known = !!s.pages[nameOf(p.url)], here = new Set(); spam += n.bad; s.pages[nameOf(p.url)] ||= today;
    // Is there more to read behind this page? Judged by its last row, whatever that row is about.
    const end = n.table.at(-1), endKey = end && keysOf(site.host, end).row, deeper = !!end && !s.seen[endKey] && (!end.start || end.start >= since);
    for (const x of n.list) {
      const k = keysOf(site.host, x), has = (y) => !!s.seen[y], live = !x.down || x.down >= today, unseen = k.files.filter((y) => !has(y)), all = [...k.files, k.day]; let isNew;
      if (x.down && !live) continue; // over already: not written down as seen, so that it comes up if the district extends it
      const twin = mine.get(k.files[0]); // the same notice in another language, read a moment ago; a form that many notices share does not make them one
      if (twin) { for (const [i, u] of x.urls.entries()) if (!has(k.files[i])) twin.urls.push(u); for (const y of [...all, k.name]) s.seen[y] = today; continue; }
      if (!x.start) isNew = known && unseen.length > 0 && !(start && has(k.name)); // no day beside it: only against an earlier reading of the same page
      else if (k.files.length ? !unseen.length : has(k.day)) isNew = false;
      else isNew = known ? x.start >= back(today, KEEP) || !!x.down || !n.more : x.start >= since; // a list with more pages lets very old rows slip up when a newer one goes
      const older = k.files.length - unseen.length > 0 && (has(k.day) || has(k.name) || has(k.files[0]));
      if (isNew && fresh.length >= ctx.room) { fault = 'many'; continue; } // one site must not push the others out; what is left stays unseen
      if (!isNew) seenAgain.push({ keys: all, down: x.down });
      else { const it = { id: unseen[0] ?? (x.start ? k.day : k.name), keys: all, host: site.host, page: listing, title: x.title, more: x.more, start: x.start, down: x.down, urls: older ? x.urls.filter((_, i) => unseen.includes(k.files[i])) : [...x.urls], ...(older ? { with: x.urls.filter((_, i) => !unseen.includes(k.files[i])) } : {}), kind: x.kind, again: older, found: today }; fresh.push(it); for (const y of k.files) here.add([y, it]); }
      for (const y of [...all, k.name]) s.seen[y] = today;
    }
    for (const [y, it] of here) mine.set(y, it); for (const x of n.table) s.seen[keysOf(site.host, x).row] = today; { const l = Object.keys(s.seen); for (const k of l.slice(0, Math.max(0, l.length - MAX_SEEN))) delete s.seen[k]; } return { ...n, deeper };
  };
  if (!s.lists.length || !s.listsOn || s.listsOn < back(today, WEEK) || was.why) {
    const all = [homePage], lost = []; s.listsOn = today; for (const u of languages(home.html, home.url)) { if (!may(u)) continue; try { const p = await get(u); all.push({ url: p.url, html: strip(p.html) }); } catch (e) { if (e.why === 'refused' || !e.why) throw e; if (e.why !== 'gone') { fault ||= e.why; lost.push(new URL(u).pathname); s.listsOn = ''; } } }
    const l = listsOf(all), old = new Map(s.lists.map((x) => [x.url, x])); if (l.left) fault ||= 'more'; if (!l.some((x) => x.jobs) && /s3waas/i.test(home.html)) l.unshift({ url: root + 'notice_category/recruitment/', jobs: true, guess: true });
    for (const x of s.lists) if (lost.some((p) => new URL(x.url).pathname.startsWith(p)) && !l.some((y) => y.url === x.url)) l.push(x); // the page of that language did not open: its lists are kept as they were
    s.lists = [...l].map((x) => ({ ...x, ...(old.get(x.url)?.next ? { next: old.get(x.url).next } : {}) }));
  }
  let odd = 0; for (const l of s.lists) {
    if (!may(l.url)) continue; let at = 1;
    try {
      const p = await get(l.url); if (isList(l.url) && !isList(p.url)) continue; // forwarded to one single notice: that is no list
      if (done.has(p.url)) continue; done.add(p.url); okPaths.add(bare(l.url)); let n = take(p, l.jobs, p.url); read++; if (!n.rows && !n.list.length && !saysEmpty(p.html) && (l.jobs || isList(l.url) || !n.files)) { odd++; fault ||= 'odd'; }
      if (n.rows && (n.deeper || l.next)) for (at = Math.max(2, l.next ?? 2); n.more && (n.deeper || l.next); at++) { // `next`: where an earlier reading had to stop
        if (at - (l.next ?? 2) >= PAGES) { l.next = at; fault ||= 'more'; break; }
        const u = p.url.replace(/\/(page\/\d+\/)?$/, `/page/${at}/`); if (!may(u)) { delete l.next; break; } n = take(await get(u), l.jobs, p.url); if (!n.deeper) { delete l.next; break; }
      } else if (n.rows) delete l.next; if (!n.more) delete l.next;
    } catch (e) { if (e.why === 'refused' || !e.why) throw e; if (at > 1 && e.why === 'gone') { delete l.next; fault ||= 'more'; continue; } if (at > 1) l.next = at; else if (e.why === 'gone') { dead.add(l); if (l.guess) continue; } if (e.why !== 'gone' || at > 1) fault ||= e.why; }
  }
  // A list that is gone is named and not asked again; the start page is searched anew next time. One that lives on in the main language is no loss.
  for (const l of dead) if (!l.guess && !okPaths.has(bare(l.url))) { fault ||= 'gone'; s.listsOn = ''; } s.lists = s.lists.filter((l) => l.guess || !dead.has(l));
  if ((s.lists.length || dead.size) && !read && fault && fault !== 'odd') throw new Stop(fault);
  const start = take(homePage, false, home.url, true); // last, so that the row in the list, which has its days, comes before the bare link
  for (const k in s.seen) if (s.seen[k] < back(today, 200)) delete s.seen[k];
  if (new URL(home.url).hostname !== site.host) s.now = new URL(home.url).hostname; else delete s.now;
  const jobs = s.lists.filter((x) => x.jobs).length; s.on = ctx.at; s.fails = 0; s.why = spam ? 'spam' : (odd && odd === Math.max(jobs, read)) || (!read && !start.list.length) ? 'odd' : ''; s.lost = fault; // a page that brought nothing we understand must not look like "nothing new"
  s.read = read; return { s, fresh, seenAgain };
}

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
/** The reading that goes on now: { pid, at, done, all, found }, or null. A lock of a program that is gone does not count. */
export function running(data) { try { const l = JSON.parse(readFileSync(join(data, LOCK), 'utf8')); return Number.isSafeInteger(l.pid) && l.pid > 0 && Date.now() - Date.parse(l.at) < 3 * HOUR && alive(l.pid) ? l : null; } catch { return null; } }
export function readMemory(data) { const f = join(data, FILE); if (!existsSync(f)) return { v: 1, on: '', sites: {}, items: [] }; const m = JSON.parse(readFileSync(f, 'utf8')); if (m?.v !== 1 || !m.sites || typeof m.sites !== 'object' || !Array.isArray(m.items)) throw new Error('नए नोटिस की फाइल समझ नहीं आई'); return m; }
export const readSites = (root) => JSON.parse(readFileSync(join(root, 'district-sites.json'), 'utf8'));
/** These may pass by themselves: asked once more at the end of the round, and again as soon as the button is pressed. */
const PASSING = ['time', 'net'];

export async function findNotices({ root = ROOT, data = join(root, 'data'), only = null, fetchFn = fetch, now = () => new Date(), lanes = 6, pause = 300, siteTime = SITE_TIME, every = 3 * HOUR, say = () => {} } = {}) {
  mkdirSync(data, { recursive: true }); const lockFile = join(data, LOCK), file = join(data, FILE), started = now(), at = started.toISOString(), today = todayIST(started), busy = { code: 3, text: 'नोटिस ढूँढने का काम पहले से चल रहा है।' };
  if (running(data)) return busy; const mark = (o) => JSON.stringify({ pid: process.pid, at: new Date().toISOString(), done: 0, all: 0, found: 0, ...o });
  rmSync(lockFile, { force: true }); try { writeFileSync(lockFile, mark(), { flag: 'wx' }); } catch (e) { if (e.code === 'EEXIST') return busy; throw e; } // of two that start at once only one can make the file
  try {
    const conf = readSites(root), dom = join(root, 'official-domains.json'), listed = existsSync(dom) ? JSON.parse(readFileSync(dom, 'utf8')).domains.map((d) => d.domain) : [], notes = [], tell = (m) => { notes.push(m); say(m); };
    let mem; try { mem = readMemory(data); } catch { renameSync(file, file + '.kharab'); mem = readMemory(data); tell('नोटिस की पुरानी याददाश्त वाली फाइल खराब थी, इसलिए नई शुरू की। पिछले 30 दिन के नोटिस दोबारा दिख सकते हैं।'); }
    const due = (s) => { const m = mem.sites[s.host]; return !m?.tried || PASSING.includes(m.why) || Date.parse(at) - Date.parse(m.tried) > every || Date.parse(m.tried) > Date.parse(at); }, open = conf.sites.filter((s) => !s.skip && !unsafe(s.host) && officialKind(s.host, listed));
    const list = open.filter((s) => (only ? only.includes(s.host) : due(s))).sort((a, b) => (mem.sites[a.host]?.tried ?? '').localeCompare(mem.sites[b.host]?.tried ?? '')); if (!list.length) return { code: 0, text: only ? 'इनमें से कोई साइट हमारी सूची में नहीं है।' : 'सारी साइटें पिछले तीन घंटे में देखी जा चुकी हैं।', done: 0, found: 0 };
    // Sites that were silent last time say nothing about our own line; the others do.
    const total = list.length, telling = new Set(list.filter((s) => !PASSING.includes(mem.sites[s.host]?.why)).map((s) => s.host)), again = [], went = new Set(); let i = 0, done = 0, found = 0, answered = 0, mute = 0, lost = 0, cut = false, saved = Date.now(), failed = 0, dropped = 0;
    const byKey = new Map(), index = (x) => { for (const k of x.keys ?? [x.id]) byKey.set(k, x); }; mem.items.forEach(index); const ids = new Set(mem.items.map((x) => x.id)), lock = () => write(lockFile, { pid: process.pid, at: new Date().toISOString(), done, all: total, found });
    const save = (last) => {
      const keep = (x) => x.found >= back(today, 60) && !(x.down && x.down < back(today, 30)), gone = mem.items.filter((x) => !keep(x)); let items = mem.items.filter(keep).sort((a, b) => b.found.localeCompare(a.found)), cutOff = []; if (items.length > MAX_ITEMS) { cutOff = items.slice(MAX_ITEMS); items = items.slice(0, MAX_ITEMS); }
      let done = {}; try { done = JSON.parse(readFileSync(join(data, 'notices-seen.json'), 'utf8')).done ?? {}; } catch { /* nothing put aside yet */ } dropped += [...gone, ...cutOff].filter((x) => !Object.hasOwn(done, x.id) && x.kind === 'job').length; mem.items = items; if (last && dropped) tell(`${dropped} नोटिस बिना देखे पुराने होकर सूची से हटे।`); if (last) mem.last = last(); write(file, mem); saved = Date.now(); };
    lock();
    const dark = (site, why) => { // is the fault here and not there?
      mute = why === 'net' ? mute + 1 : 0; if (telling.has(site.host)) lost++; if ((!answered && telling.size > 3 && lost >= Math.min(12, telling.size)) || mute >= 15) cut = true; };
    const work = () => Promise.all(Array.from({ length: Math.min(lanes, list.length) }, async () => {
      while (i < list.length && !cut) {
        const site = list[i++], second = went.has(site.host), was = mem.sites[site.host] ?? {}, since = [site.since ?? conf.since, back(today, 30)].filter(isDate).sort().at(-1);
        try {
          const { s, fresh, seenAgain } = await readSite(site, was, { fetchFn, listed, today, at, since, pause, siteTime, room: Math.max(0, Math.min(AT_ONCE, PER_SITE - mem.items.filter((x) => x.host === site.host).length)) }); answered++; mute = 0; s.tried = at; mem.sites[site.host] = s;
          for (const x of fresh) if (!ids.has(x.id)) { ids.add(x.id); mem.items.push(x); index(x); found++; }
          for (const r of seenAgain) for (const x of new Set(r.keys.map((k) => byKey.get(k)).filter(Boolean))) if (x.host === site.host && r.down !== x.down) { if (x.down && (!r.down || r.down > x.down)) x.longer = today; x.down = r.down; }
        } catch (e) { if (!e.why) console.error(site.host, e); const why = e.why || 'odd'; if (PASSING.includes(why)) { if (!second) dark(site, why); if (!second && !only) { went.add(site.host); again.push(site); continue; } } else { answered++; mute = 0; } if (cut) continue; failed++; mem.sites[site.host] = { ...was, tried: at, why, fails: (was.fails || 0) + 1 }; }
        done++; lock(); if (answered && Date.now() - saved > 15e3) save();
      }
    }));
    await work(); if (!cut && again.length) { i = 0; list.splice(0, list.length, ...again); await work(); } // those that gave no answer are asked once more at the end
    if (cut) { if (answered) save(() => ({ ...mem.last, notes })); return { code: 1, text: answered ? `${done} साइटों के बाद इंटरनेट कट गया लगता है। जो पढ़ा गया वह रखा है; जोड़कर "अभी ढूँढें" दबाएँ।` : `${lost} साइटें खोलीं, एक भी नहीं खुली। शायद इंटरनेट बंद है। जोड़कर दोबारा चलाएँ।`, done, found }; } // nothing of this is written down as a fault of the sites
    if (!only && open.every((s) => mem.sites[s.host]?.tried && todayIST(new Date(mem.sites[s.host].tried)) === today)) mem.on = at; // a round over a few sites is not the round of the day
    save(() => ({ at, done, found, failed, notes })); return { code: 0, text: `${done} साइटें देखीं, ${failed} पढ़ी नहीं जा सकीं। नए नोटिस: ${found}।`, done, found, failed };
  } finally { rmSync(lockFile, { force: true }); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), after = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  try {
    const d = after('--data'), o = after('--only'), r = await findNotices({ ...(d ? { data: resolve(d) } : {}), ...(o ? { only: o.split(',').map((x) => x.trim().toLowerCase()) } : {}), say: (m) => console.log(m) });
    console.log(r.text); process.exitCode = r.code;
  } catch (e) { console.error('नोटिस नहीं ढूँढे जा सके: ' + e.message); process.exitCode = 1; }
}
