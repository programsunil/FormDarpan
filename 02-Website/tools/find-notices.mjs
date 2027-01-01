// Reads the notice lists of the district sites and writes down what was not there before: data/notices.json, shown in the panel under
// "New notices". It only says "new notice, please read". It never adds a job, never fills in a last date and never publishes anything.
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
import { strip, notices, listsOf, languages, isList, saysEmpty, saysGone, keysOf, short, robots, mayRead } from '../src/lib/notices.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  UA = 'Mozilla/5.0 (compatible; notice-list-reader/1.0)';
export const FILE = 'notices.json',
  LOCK = 'notices.lock';
const MAX_BYTES = 3e6,
  WEEK = 7,
  KEEP = 45,
  PAGES = 25,
  MAX_ITEMS = 4000,
  AT_ONCE = 150,
  PER_SITE = 300,
  MAX_SEEN = 8000,
  SITE_TIME = 200e3,
  HOUR = 36e5;
/** Why a site could not be read, in the words of the panel. */
export const WHY = {
  time: 'did not answer in time',
  net: 'the address of the site was not found on the internet',
  certificate: 'trouble with the security certificate',
  refused: 'forbids programs to read it',
  gone: 'the page with the list is no longer there',
  more: 'the further pages of the list could not be read completely',
  server: 'trouble inside the site',
  moved: 'leads to an unknown or unsafe address',
  odd: 'the page opened, but its list was not understood',
  spam: 'words that look like betting were found on the page',
  many: 'far too many new notices at once, there may be trouble in the site; not all were taken',
};
/** Raise this when the reading of pages changes: every site then begins a new comparison, or old links it now understands would all come up as new. */
const READER = 1;
const write = (f, o) => {
  writeFileSync(f + '.tmp', JSON.stringify(o), { flush: true });
  renameSync(f + '.tmp', f);
};
const back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10),
  sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
class Stop extends Error {
  constructor(why) {
    super(why);
    this.why = why;
  }
}
const reason = (e) => {
  const c = String(e.cause?.code || e.code || e.name);
  return /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO/i.test(c) ? 'certificate' : /ENOTFOUND|EAI_|ENETUNREACH|ENETDOWN/.test(c) ? 'net' : 'time';
};
const byCode = (n) =>
  [401, 403, 406, 429, 451].includes(n) ? 'refused' : n === 404 || n === 410 ? 'gone' : n >= 500 ? 'server' : n >= 400 ? 'refused' : '';

/** One page. Forwarding is followed by hand: every stop must be https and on an official site that is not on the list of taken-over names. */
async function page(url, { fetchFn, listed, signal, wait, gate }) {
  let u = url;
  for (let i = 0; i < 6; i++) {
    let r;
    try {
      r = await fetchFn(u, {
        redirect: 'manual',
        headers: { 'User-Agent': UA, 'Accept-Language': 'en,hi;q=0.8', Accept: 'text/html,text/plain;q=0.9' },
        signal: AbortSignal.any([signal, AbortSignal.timeout(wait)]),
      });
    } catch (e) {
      throw new Stop(reason(e));
    }
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (to) {
      await r.body?.cancel();
      let n = null;
      try {
        n = safeUrl(new URL(to, u).href);
      } catch {
        /* no address at all */
      }
      n = n?.replace(/^http:/, 'https:');
      if (!n || unsafe(hostOf(n)) || !officialKind(hostOf(n), listed)) throw new Stop('moved');
      if (gate && !(await gate(n))) throw new Stop('refused');
      u = n;
      continue;
    }
    const why = byCode(r.status);
    if (why) {
      await r.body?.cancel();
      throw new Stop(why);
    }
    if (!/html|text\/plain|xml/i.test(r.headers.get('content-type') || 'text/html')) {
      await r.body?.cancel();
      throw new Stop('odd');
    }
    const d = new TextDecoder();
    let text = '',
      n = 0,
      cut = false;
    try {
      for await (const c of r.body ?? []) {
        text += d.decode(c, { stream: true });
        if ((n += c.length) > MAX_BYTES) {
          cut = true;
          break;
        }
      }
    } catch (e) {
      throw new Stop(reason(e));
    }
    return { url: u, html: text, cut };
  }
  throw new Stop('moved');
}

/** Name, day and first file: offices put up ten notices on one day under the name of the office. */
const own = (k) => (k.files.length ? short(k.files[0] + k.day) : k.day);
/** Reads one site. `was` is what we remember of it; the new memory is given back only when the reading worked.
 *  Every list is read to its end each time, so that an extended time or an added file on a later page is seen too.
 *  Answers { s, fresh, met }: `met` names every dated row of today with its take-down day. */
async function readSite(site, was, ctx) {
  const { today, since, pause } = ctx,
    s = {
      ...was,
      seen: { ...was.seen },
      pages: was.reader === READER ? { ...was.pages } : {},
      lists: (was.lists ?? []).map((l) => ({ ...l })),
    },
    signal = AbortSignal.timeout(ctx.siteTime),
    root = `https://${site.host}/`;
  const fresh = [],
    met = [],
    done = new Set(),
    dead = new Set(),
    okPaths = new Set(),
    mine = new Map(),
    now = new Set();
  let asked = 0,
    spam = 0,
    read = 0,
    odd = 0,
    fault = '';
  const ask = async (u, wait, gate) => {
      if (asked++) await sleep(pause);
      const p = await page(u, { ...ctx, signal, wait, gate });
      if (p.cut) fault ||= 'more';
      return p;
    },
    get = (u, wait = 20e3) => ask(u, wait, gate),
    others = new Map();
  /** Where a site sends us on to, its robots.txt counts again, and that of the new host too. */
  const gate = async (u) => {
    const h = new URL(u).hostname;
    if (h === site.host) return mayRead(u, s.robots);
    if (!others.has(h)) {
      let r = { no: [], yes: [] };
      try {
        r = robots((await ask(`https://${h}/robots.txt`, 12e3)).html);
      } catch (e) {
        if (['time', 'net', 'certificate', 'moved', 'server'].includes(e.why)) throw e;
      }
      others.set(h, r);
    }
    return mayRead(u, others.get(h));
  };
  const may = (u) => {
      const h = new URL(u).hostname;
      return mayRead(u, others.get(h) ?? s.robots);
    },
    nameOf = (u) => u.replace(/^https:\/\/(www\.)?/, ''),
    langOf = (u) => /^\/([a-z]{2})\//.exec(new URL(u).pathname)?.[1] ?? '',
    bare = (u) => new URL(u).pathname.replace(/^\/[a-z]{2}\//, '/');
  if (!s.robots || s.robots.on < back(today, WEEK)) {
    let r = { no: [], yes: [] };
    try {
      r = robots((await ask(root + 'robots.txt', 12e3)).html);
    } catch (e) {
      if (['time', 'net', 'certificate', 'moved', 'server'].includes(e.why))
        throw e; /* no such file, or not for us to read: nothing is forbidden */
    }
    s.robots = { ...r, on: today };
  }
  if (!may(root)) throw new Stop('refused');
  const home = await get(root),
    homePage = { url: home.url, html: strip(home.html) };
  if (!home.html.trim()) throw new Stop('odd');
  /** `known`: this list was read to its end before. `start`: the start page, where a bare link is the same notice as the row of that name in a list. */
  const take = (p, jobs, listing, known, start = false) => {
    const n = notices(p.html, p.url, jobs),
      lang = langOf(p.url);
    spam += n.bad;
    for (const x of n.list) {
      const k = keysOf(site.host, x),
        has = (y) => !!s.seen[y],
        unseen = k.files.filter((y) => !has(y));
      if (x.start) met.push({ own: own(k), pair: k.pair, lang, down: x.down });
      if (x.down && x.down < today) continue; // over already: not written down as seen, so that it comes up if the district extends it
      const all = [...k.files, k.day, k.name, ...(k.pair ? [k.pair] : [])],
        keep = () => {
          for (const y of all) {
            if (!has(y)) now.add(y);
            s.seen[y] = today;
          }
        },
        twin = k.pair && mine.get(k.pair);
      if (twin && twin.lang !== lang) {
        x.urls.forEach((u, i) => {
          if (!has(k.files[i])) twin.it.urls.push(u);
        });
        keep();
        continue;
      } // the same notice in another language, read a moment ago
      let isNew;
      if (!x.start)
        isNew = known && unseen.length > 0 && !(start && has(k.name)); // no day beside it: only against an earlier reading of the same page
      else if (!unseen.length && (has(k.day) || (k.pair && has(k.pair))))
        isNew = false; // a shared form or application page alone makes no two notices one
      else isNew = known ? x.start >= back(today, KEEP) || !!x.down || k.files.some((y) => has(y) && !now.has(y)) : x.start >= since;
      if (isNew && fresh.length >= ctx.room) {
        fault = 'many';
        continue;
      } // one site must not push the others out; what is left stays unseen and comes next time
      if (isNew) {
        const older = k.files.filter((y) => has(y) && !now.has(y)),
          again = older.length > 0 && ((has(k.day) && !now.has(k.day)) || (has(k.name) && !now.has(k.name))),
          part = again && unseen.length > 0;
        const it = {
          id: short(`${unseen[0] ?? ''} ${k.day}`),
          own: own(k),
          day: k.day,
          ...(k.pair ? { pair: k.pair, lang } : {}),
          host: site.host,
          page: listing,
          title: x.title,
          more: x.more,
          start: x.start,
          down: x.down,
          urls: part ? x.urls.filter((_, i) => unseen.includes(k.files[i])) : [...x.urls],
          ...(part ? { with: x.urls.filter((_, i) => !unseen.includes(k.files[i])) } : {}),
          kind: x.kind,
          again,
          found: today,
        };
        fresh.push(it);
        if (k.pair) mine.set(k.pair, { it, lang });
      }
      keep();
    }
    return n;
  };
  if (!s.lists.length || !s.listsOn || s.listsOn < back(today, WEEK) || was.why || was.reader !== READER) {
    const all = [homePage],
      lost = [];
    s.listsOn = today;
    for (const u of languages(home.html, home.url)) {
      if (!may(u)) continue;
      try {
        const p = await get(u);
        all.push({ url: p.url, html: strip(p.html) });
      } catch (e) {
        if (e.why === 'refused' || !e.why) throw e;
        if (e.why !== 'gone') {
          fault ||= e.why;
          lost.push(new URL(u).pathname);
          s.listsOn = '';
        }
      }
    }
    const l = listsOf(all);
    s.left = l.left;
    if (!l.some((x) => x.jobs) && /s3waas/i.test(home.html))
      l.unshift({ url: root + 'notice_category/recruitment/', jobs: true, guess: true });
    for (const x of s.lists) if (lost.some((p) => new URL(x.url).pathname.startsWith(p)) && !l.some((y) => y.url === x.url)) l.push(x); // the page of that language did not open: its lists are kept as they were
    // A list that was there and is missing from the menu today: the page may be incomplete. If it is really gone, it says so itself when it is asked.
    for (const x of was.reader === READER ? s.lists : [])
      if (!x.guess && !l.some((y) => y.url === x.url) && l.length < 40) {
        l.push(x);
        s.listsOn = '';
      }
    s.lists = [...l];
  }
  if (s.left) fault ||= 'more';
  // Where the time ran out last time this reading begins, so that the last lists of a slow site get their turn.
  const from = s.lists.findIndex((l) => l.url === s.from),
    order = from > 0 ? [...s.lists.slice(from), ...s.lists.slice(0, from)] : s.lists;
  delete s.from;
  for (const l of order) {
    if (!may(l.url)) {
      if (!l.guess) fault ||= 'refused';
      continue;
    }
    let at = 1,
      whole = true;
    try {
      let p = await get(l.url);
      if (isList(l.url) && !isList(p.url)) {
        if (!l.guess && !/\/notice\//.test(p.url)) fault ||= 'gone';
        continue;
      } // forwarded to one single notice: that is no list
      if (done.has(p.url)) continue;
      done.add(p.url);
      const first = p.url,
        name = nameOf(first),
        known = !!s.pages[name];
      if (saysGone(p.html)) throw new Stop('gone');
      okPaths.add(bare(l.url));
      read++;
      let n = take(p, l.jobs, first, known);
      if (!n.rows && !n.list.length && !saysEmpty(p.html) && (isList(l.url) || (l.jobs && !n.files))) {
        odd++;
        whole = false;
        fault ||= 'odd';
      }
      // On to the end, or until a whole page holds only rows that are long past.
      // A list without days is read on its first page only: new links stand on top, and without a day nothing tells an old one from a new one.
      for (at = 2; n.rows && Math.max(n.last, n.turn) >= at && n.table.some((x) => x.down >= today || x.start >= back(today, 60)); at++) {
        if (at > PAGES) {
          fault ||= 'more';
          whole = false;
          break;
        }
        const u = n.last >= at ? first.replace(/\/(page\/\d+\/)?$/, `/page/${at}/`) : `${first.split('?')[0]}?page=${at - 1}`;
        if (!may(u)) {
          fault ||= 'refused';
          whole = false;
          break;
        }
        p = await get(u);
        n = take(p, l.jobs, first, known);
        if (!n.rows && !saysEmpty(p.html)) {
          fault ||= 'more';
          whole = false;
        }
      }
      if (whole) s.pages[name] ||= today;
    } catch (e) {
      if (e.why === 'refused' || !e.why) throw e;
      if (at === 1 && e.why === 'gone') dead.add(l);
      else fault ||= e.why === 'gone' ? 'more' : e.why;
      if (signal.aborted) {
        s.from = l.url;
        break;
      }
    }
  }
  // A list that is gone is named and not asked again; the start page is searched anew next time. One that lives on in the main language is no loss.
  for (const l of dead)
    if (!l.guess && !okPaths.has(bare(l.url))) {
      fault ||= 'gone';
      s.listsOn = '';
    }
  s.lists = s.lists.filter((l) => l.guess || !dead.has(l));
  if ((s.lists.length || dead.size) && !read && fault && fault !== 'odd') throw new Stop(fault);
  const homeName = nameOf(home.url),
    start = take(homePage, false, home.url, !!s.pages[homeName], true);
  s.pages[homeName] ||= today; // last, so that the row in the list, which has its days, comes before the bare link
  const keys = Object.entries(s.seen).filter(([, d]) => d >= back(today, 200));
  if (keys.length > MAX_SEEN) keys.sort((a, b) => b[1].localeCompare(a[1]));
  s.seen = Object.fromEntries(keys.filter(([, d], i) => i < MAX_SEEN || d === today));
  if (new URL(home.url).hostname !== site.host) s.now = new URL(home.url).hostname;
  else delete s.now;
  s.reader = READER;
  s.on = ctx.at;
  s.fails = 0;
  s.why = spam ? 'spam' : (odd && odd === read) || (!read && !start.list.length) ? 'odd' : '';
  s.lost = fault; // a page that brought nothing we understand must not look like "nothing new"
  s.read = read;
  return { s, fresh, met };
}

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
/** The reading that goes on now: { pid, at, done, all, found }, or null. A lock of a program that is gone does not count. */
export function running(data) {
  try {
    const l = JSON.parse(readFileSync(join(data, LOCK), 'utf8'));
    return Number.isSafeInteger(l.pid) && l.pid > 0 && Date.now() - Date.parse(l.at) < 3 * HOUR && alive(l.pid) ? l : null;
  } catch {
    return null;
  }
}
export function readMemory(data) {
  const f = join(data, FILE);
  if (!existsSync(f)) return { v: 1, on: '', sites: {}, items: [] };
  const m = JSON.parse(readFileSync(f, 'utf8'));
  if (m?.v !== 1 || !m.sites || typeof m.sites !== 'object' || !Array.isArray(m.items)) throw new Error('the file with the new notices was not understood');
  return m;
}
export const readSites = (root) => JSON.parse(readFileSync(join(root, 'district-sites.json'), 'utf8'));
/** These may pass by themselves: asked once more at the end of the round, and again as soon as the button is pressed. */
const PASSING = ['time', 'net'];

export async function findNotices({
  root = ROOT,
  data = join(root, 'data'),
  only = null,
  fetchFn = fetch,
  now = () => new Date(),
  lanes = 6,
  pause = 300,
  siteTime = SITE_TIME,
  every = 3 * HOUR,
  say = () => {},
} = {}) {
  mkdirSync(data, { recursive: true });
  const lockFile = join(data, LOCK),
    file = join(data, FILE),
    started = now(),
    at = started.toISOString(),
    today = todayIST(started),
    busy = { code: 3, text: 'The search for notices is already running.' };
  if (running(data)) return busy;
  const mark = (o) => JSON.stringify({ pid: process.pid, at: new Date().toISOString(), done: 0, all: 0, found: 0, ...o });
  rmSync(lockFile, { force: true });
  try {
    writeFileSync(lockFile, mark(), { flag: 'wx' });
  } catch (e) {
    if (e.code === 'EEXIST') return busy;
    throw e;
  } // of two that start at once only one can make the file
  try {
    const conf = readSites(root),
      carry = (m) => (Array.isArray(m.last?.carry) ? m.last.carry : []),
      dom = join(root, 'official-domains.json'),
      listed = existsSync(dom) ? JSON.parse(readFileSync(dom, 'utf8')).domains.map((d) => d.domain) : [],
      notes = [],
      tell = (m) => {
        notes.push(m);
        say(m);
      };
    let mem;
    try {
      mem = readMemory(data);
    } catch {
      renameSync(file, file + '.kharab');
      mem = readMemory(data);
      mem.last = {};
      tell('The file with the old memory of the notices was damaged, so a new one was started. Notices of the last 30 days may be shown again.');
      mem.last = { notes: [...notes], carry: [...notes] };
      write(file, mem);
    }
    for (const m of carry(mem)) if (!notes.includes(m)) notes.push(m);
    const due = (s) => {
        const m = mem.sites[s.host];
        return !m?.tried || PASSING.includes(m.why) || Date.parse(at) - Date.parse(m.tried) > every || Date.parse(m.tried) > Date.parse(at);
      },
      open = conf.sites.filter((s) => !s.skip && !unsafe(s.host) && officialKind(s.host, listed));
    const list = open
      .filter((s) => (only ? only.includes(s.host) : due(s)))
      .sort((a, b) => (mem.sites[a.host]?.tried ?? '').localeCompare(mem.sites[b.host]?.tried ?? ''));
    if (!list.length)
      return {
        code: 0,
        text: only ? 'None of these sites is in our list.' : 'All sites were looked at in the last three hours.',
        done: 0,
        found: 0,
      };
    // Sites that were silent last time say nothing about our own line; the others do.
    const total = list.length,
      telling = new Set(list.filter((s) => !PASSING.includes(mem.sites[s.host]?.why)).map((s) => s.host)),
      again = [],
      went = new Set();
    let i = 0,
      done = 0,
      found = 0,
      answered = 0,
      mute = 0,
      lost = 0,
      cut = false,
      saved = Date.now(),
      failed = 0,
      dropped = 0;
    let aside = {};
    try {
      aside = JSON.parse(readFileSync(join(data, 'notices-seen.json'), 'utf8')).done ?? {};
    } catch {
      /* nothing put aside yet */
    }
    const ids = new Set(mem.items.map((x) => x.id)),
      lock = () => write(lockFile, { pid: process.pid, at: new Date().toISOString(), done, all: total, found });
    const save = (last) => {
      const keep = (x) => (x.down ? x.down >= back(today, 30) : x.found >= back(today, 60)),
        gone = mem.items.filter((x) => !keep(x));
      let items = mem.items.filter(keep).sort((a, b) => b.found.localeCompare(a.found)),
        cutOff = [];
      if (items.length > MAX_ITEMS) {
        cutOff = items.slice(MAX_ITEMS);
        items = items.slice(0, MAX_ITEMS);
      }
      dropped += [...gone, ...cutOff].filter((x) => !Object.hasOwn(aside, x.id) && x.kind === 'job').length;
      for (const x of gone) if (mem.sites[x.host]?.seen) for (const y of [x.day, x.pair]) delete mem.sites[x.host].seen[y];
      /* if the district extends it after all, it is new once more */ mem.items = items;
      if (last && dropped) tell(`${dropped} notices became too old without being looked at and left the list.`);
      if (last) mem.last = last();
      write(file, mem);
      saved = Date.now();
    };
    lock();
    const dark = (site, why) => {
      // is the fault here and not there?
      mute = why === 'net' ? mute + 1 : 0;
      if (telling.has(site.host)) lost++;
      if ((!answered && telling.size > 3 && lost >= Math.min(12, telling.size)) || mute >= 15) cut = true;
    };
    const work = () =>
      Promise.all(
        Array.from({ length: Math.min(lanes, list.length) }, async () => {
          while (i < list.length && !cut) {
            const site = list[i++],
              second = went.has(site.host),
              was = mem.sites[site.host] ?? {},
              since = [site.since ?? conf.since, back(today, 30)].filter(isDate).sort().at(-1);
            try {
              const { s, fresh, met } = await readSite(site, was, {
                fetchFn,
                listed,
                today,
                at,
                since,
                pause,
                siteTime,
                room: Math.max(
                  0,
                  Math.min(AT_ONCE, PER_SITE - mem.items.filter((x) => x.host === site.host && !Object.hasOwn(aside, x.id)).length),
                ),
              });
              answered++;
              mute = 0;
              s.tried = at;
              mem.sites[site.host] = s;
              for (const x of fresh)
                if (!ids.has(x.id)) {
                  const bare = x.start && mem.items.find((y) => y.host === site.host && !y.start && y.urls[0] === x.urls[0]);
                  if (bare) {
                    Object.assign(bare, {
                      start: x.start,
                      down: x.down,
                      own: x.own,
                      day: x.day,
                      pair: x.pair,
                      lang: x.lang,
                      page: x.page,
                      title: x.title,
                      more: x.more,
                      kind: x.kind,
                    });
                    continue;
                  } // first met as a bare link, now with its days
                  ids.add(x.id);
                  mem.items.push(x);
                  found++;
                }
              for (const x of mem.items)
                if (x.host === site.host) {
                  const same = met.filter(
                      (r) =>
                        r.own === x.own ||
                        (x.pair &&
                          r.pair === x.pair &&
                          new Set(met.filter((q) => q.pair === x.pair && q.lang === r.lang).map((q) => q.own)).size === 1),
                    ),
                    day = same
                      .map((r) => r.down)
                      .sort()
                      .at(-1);
                  if (same.length && day !== x.down) {
                    if (x.down && (!day || day > x.down)) x.longer = today;
                    x.down = day;
                  }
                } // one row in one language may lag behind: the latest day counts. A first file stands for the notice only where it is not shared by several
            } catch (e) {
              if (!e.why) console.error(site.host, e);
              const why = e.why || 'odd';
              if (PASSING.includes(why)) {
                if (!second) dark(site, why);
                if (!second && !only) {
                  went.add(site.host);
                  again.push(site);
                  continue;
                }
              } else {
                answered++;
                mute = 0;
              }
              if (cut) continue;
              failed++;
              mem.sites[site.host] = { ...was, tried: at, why, fails: (was.fails || 0) + 1 };
            }
            done++;
            lock();
            if (answered && Date.now() - saved > 15e3) save();
          }
        }),
      );
    await work();
    if (!cut && again.length) {
      i = 0;
      list.splice(0, list.length, ...again);
      await work();
    } // those that gave no answer are asked once more at the end
    if (cut) {
      if (answered) save(() => ({ ...mem.last, notes, carry: notes }));
      return {
        code: 1,
        text: answered
          ? `After ${done} sites the internet seems to be cut. What was read is kept; connect and press "Search now".`
          : `${lost} sites were tried, not one opened. The internet may be off. Connect and run it again.`,
        done,
        found,
      };
    } // nothing of this is written down as a fault of the sites
    if (!only && open.every((s) => mem.sites[s.host]?.tried && todayIST(new Date(mem.sites[s.host].tried)) === today)) mem.on = at; // a round over a few sites is not the round of the day
    save(() => (only ? { ...mem.last, notes } : { at, done, found, failed, notes }));
    return { code: 0, text: `${done} sites looked at, ${failed} could not be read. New notices: ${found}.`, done, found, failed };
  } finally {
    rmSync(lockFile, { force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    after = (k) => {
      const i = a.indexOf(k);
      return i >= 0 ? a[i + 1] : undefined;
    };
  try {
    const d = after('--data'),
      o = after('--only'),
      r = await findNotices({
        ...(d ? { data: resolve(d) } : {}),
        ...(o ? { only: o.split(',').map((x) => x.trim().toLowerCase()) } : {}),
        say: (m) => console.log(m),
      });
    console.log(r.text);
    process.exitCode = r.code;
  } catch (e) {
    console.error('The notices could not be searched: ' + e.message);
    process.exitCode = 1;
  }
}
