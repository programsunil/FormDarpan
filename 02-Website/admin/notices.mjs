// New notices of the district sites for the panel. tools/find-notices.mjs writes data/notices.json; only this file writes data/notices-seen.json
// (what the owner has put aside). So neither can undo the work of the other. Nothing here reaches the site: a vacancy comes only from the form.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeSafe } from './store.mjs';
import { readMemory, readSites, running, WHY } from '../tools/find-notices.mjs';
import { fileKey, safeLinks } from '../src/lib/notices.mjs';
import { askFirst } from '../src/lib/ask.mjs';
import { todayIST, isDate } from '../src/lib/util.mjs';
import { STATES } from '../src/lib/taxonomy.mjs';

const text = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
/** `listed` gives the checked sites, `rows` the vacancies as they lie in the list, `find` runs the tool and ends with it. */
export function createNotices({ root, listed, rows, find, log }) {
  const data = join(root, 'data'),
    seenFile = join(data, 'notices-seen.json'),
    there = () => existsSync(join(root, 'district-sites.json'));
  let job = null,
    last = '';
  /** A damaged file of marks only means that things are shown once more. */
  const marks = () => {
    let j = {};
    try {
      j = JSON.parse(readFileSync(seenFile, 'utf8'));
    } catch {
      /* none yet */
    }
    return { auto: j?.auto !== false, done: j?.done && typeof j.done === 'object' ? j.done : {} };
  };
  const memory = () => {
    try {
      return { ...readMemory(data), broken: false };
    } catch {
      return { on: '', sites: {}, items: [], broken: true };
    }
  };
  const now = () => {
    const r = running(data);
    return r ? { done: r.done, all: r.all, found: r.found } : job ? { done: 0, all: 0, found: 0 } : null;
  };
  /** Every notice with the name of its district, the links that may be shown, and the vacancy that already names one of its files. */
  const items = (mem, conf) => {
    const at = new Map(conf.sites.map((s) => [s.host, s])),
      have = new Map(),
      ok = listed(),
      wait = askFirst(root),
      { done } = marks(),
      today = todayIST();
    for (const r of rows()) if (/\/.{6,}/.test(fileKey(r.notice ?? ''))) have.set(fileKey(r.notice), r.id); // the notice alone: one address for the forms serves many vacancies
    return mem.items
      .filter((x) => x && typeof x.id === 'string' && at.has(x.host) && Array.isArray(x.urls))
      .map((x) => {
        const s = at.get(x.host),
          urls = x.urls.filter((u) => typeof u === 'string'),
          links = safeLinks(urls, ok),
          row = [...urls, ...(Array.isArray(x.with) ? x.with : [])].map((u) => have.get(fileKey(u))).find(Boolean) ?? '';
        return {
          id: x.id,
          state: s.state,
          place: s.name,
          body: s.body ?? '',
          title: text(x.title, 300),
          more: text(x.more, 500),
          start: isDate(x.start) ? x.start : '',
          down: isDate(x.down) ? x.down : '',
          over: isDate(x.down) && x.down < today,
          found: isDate(x.found) ? x.found : '',
          kind: x.kind === 'after' ? 'after' : 'job',
          again: x.again === true,
          longer: isDate(x.longer) ? x.longer : '',
          links,
          strange: urls.length - links.length,
          page: safeLinks([text(x.page, 900)], ok)[0] ?? '',
          ask: links.length ? wait(...links) : '',
          row,
          done: Object.hasOwn(done, x.id),
        };
      })
      .sort((a, b) => b.found.localeCompare(a.found) || a.state.localeCompare(b.state) || a.place.localeCompare(b.place));
  };
  /** Waits to be read. A new file on a notice whose vacancy we have is shown too: it may be a new last date. */
  const waits = (x) => !x.done && (!x.row || x.again) && !x.over && x.kind === 'job';
  const api = {
    list() {
      if (!there()) return { off: true, items: [] };
      const conf = readSites(root),
        mem = memory(),
        groups = {},
        name = (s) => `${s.name}${s.body ? ` ${s.body}` : ''} (${STATES[s.state] ?? s.state})`;
      let read = 0,
        never = 0,
        partly = 0;
      for (const s of conf.sites) {
        const m = mem.sites[s.host],
          part = !s.skip && !m?.why && m?.lost,
          why = s.skip ? 'certificate' : m?.why || (part ? 'part ' + m.lost : '');
        if (why) (groups[why] ??= []).push(name(s));
        if (part) partly++;
        if (!why || part || why === 'spam') m?.on ? read++ : never++;
      }
      return {
        on: mem.last?.at ?? mem.on ?? '',
        notes: (Array.isArray(mem.last?.notes) ? mem.last.notes : []).filter((x) => typeof x === 'string').slice(0, 5),
        broken: mem.broken,
        last,
        running: now(),
        auto: marks().auto,
        all: conf.sites.length,
        read,
        never,
        partly,
        missing: conf.missing.map(name),
        trouble: Object.entries(groups)
          .map(([k, names]) => ({
            why: (k.startsWith('part ') ? 'Read, but not completely: ' : '') + (WHY[k.replace('part ', '')] ?? 'Reason not known'),
            names,
          }))
          .sort((a, b) => b.names.length - a.names.length),
        items: items(mem, conf),
      };
    },
    /** For the first page of the day. */
    brief() {
      if (!there()) return null;
      const l = api.list(),
        w = l.items.filter(waits);
      return {
        n: w.length,
        today: w.filter((x) => x.found === todayIST()).length,
        on: l.on,
        running: l.running,
        all: l.all,
        unread: l.all - l.read,
        partly: l.partly,
        last: l.last,
        broken: l.broken,
      };
    },
    /** Put aside, or taken back. Marks of notices that are no longer kept go with them. */
    mark(ids, done) {
      const all = new Set(memory().items.map((x) => x.id)),
        want = Array.isArray(ids) ? [...new Set(ids)].filter((x) => typeof x === 'string' && all.has(x)) : [];
      if (!want.length) throw Object.assign(new Error('This notice is no longer in the list. Open the page again'), { code: 409 });
      const m = marks(),
        left = Object.fromEntries(Object.entries(m.done).filter(([k]) => all.has(k)));
      for (const id of want)
        if (done) left[id] = todayIST();
        else delete left[id];
      writeSafe(seenFile, JSON.stringify({ ...m, done: left }));
      return { n: want.length };
    },
    auto(on) {
      writeSafe(seenFile, JSON.stringify({ ...marks(), auto: on === true }));
      return { auto: on === true };
    },
    /** Starts the reading and does not wait for it: a full round takes a quarter of an hour. */
    start() {
      if (!there()) throw new Error('The file with the district sites (district-sites.json) was not found');
      if (now()) return { started: false };
      last = '';
      job = find()
        .then(
          (r) => {
            last =
              r.code === 0
                ? ''
                : String(r.out ?? '')
                    .trim()
                    .split('\n')
                    .at(-1)
                    .slice(0, 300) || 'The work stopped midway.';
            log('New notices searched', r.code === 0 ? 'OK' : 'stopped');
          },
          (e) => {
            last = 'The program did not run.';
            console.error(e);
          },
        )
        .finally(() => {
          job = null;
        });
      return { started: true };
    },
    /** Once a day by itself, when the panel is opened. */
    daily() {
      if (!there() || !marks().auto || now()) return false;
      const { on } = memory();
      return on && todayIST(new Date(on)) === todayIST() ? false : api.start().started;
    },
    done: () => job,
  };
  return api;
}
