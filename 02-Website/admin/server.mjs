// Admin panel. Listens on this computer only (127.0.0.1); it is never put on the internet.
import { createServer, request } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { randomBytes, createHash } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createAuth } from './auth.mjs';
import { createStore, writeSafe, badPlace, ownWords } from './store.mjs';
import { createNotices } from './notices.mjs';
import { qrSvg } from './qr.mjs';
import { otpauth } from './totp.mjs';
import { build } from '../build.mjs';
import { previewServer } from '../preview.mjs';
import { identity } from '../tools/publish.mjs';
import { cleanPost, checkPost, oldDays, lost, sharedHost, RESERVED } from '../src/lib/content.mjs';
import { cleanVacancy, checkVacancy, KINDS, MODES, LEVELS, LIM } from '../src/lib/vacancies.mjs';
import { COLUMNS, LABEL, show, toCsv, readTable } from '../src/lib/table.mjs';
import { todayIST, isSlug, isDate, dateEn, safeUrl, slugify, hostOf, bodyLinks, inr, isShut, isLate, lastDay } from '../src/lib/util.mjs';
import { loadExams, isOver } from '../src/lib/exams.mjs';
import { dayData, dayText, jobText, shortText, top } from '../tools/telegram-daily.mjs';
import { TYPES, STATES, QUALS, LINK_KINDS, DATE_FIELDS, officialKind, nameProblem, QUAL_NAME, SOCIAL, CHANNEL_DESK } from '../src/lib/taxonomy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'";
const STATIC = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/admin.css': ['admin.css', 'text/css; charset=utf-8'],
  '/admin.js': ['admin.js', 'text/javascript; charset=utf-8'],
};
const HOST_RE = /^(?=.{4,120}$)([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
const MAX_BODY = 600 * 1024,
  MAX_TABLE = 4e6,
  MANY = 1000;

/** What readers act on. Changed on a published page only together with a line that says so. */
const FACTS = {
  dates: 'dates',
  fees: 'fee',
  feeNote: 'fee remark',
  age: 'age',
  totalPosts: 'total posts',
  quals: 'qualification',
  links: 'links',
  cancelled: 'cancellation',
  noExam: 'the mark "no written exam"',
  otherDates: 'other dates',
  tentative: 'the mark "tentative"',
  tables: 'tables',
};
/** A value without its form: a missing key, null and an empty text are the same, and so is another order of ticks. Empty cells keep their place. */
const bare = (v, k = '') => {
  if (Array.isArray(v)) {
    let l = v.map((x) => bare(x));
    while (l.length && l.at(-1) === null) l.pop();
    if (['quals', 'tentative'].includes(k)) l = l.sort();
    return l.length ? l : null;
  }
  if (v && typeof v === 'object') {
    const l = Object.keys(v)
      .sort()
      .map((x) => [x, bare(v[x])])
      .filter(([, x]) => x !== null);
    return l.length ? l : null;
  }
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() || null : v === false || v === undefined ? null : v;
};
const filled = (v) => /[\p{L}\p{N}]/u.test(String(v ?? '')) && !/CHANGE-ME/.test(String(v));
const VAC_TEXT = {
  id: 'ID (id)',
  org: 'Office',
  title: 'Name of the job',
  advt: 'Notice number',
  applyStart: 'Form starts',
  applyEnd: 'Last Date',
  lateEnd: 'Last Date with late fee',
  notice: 'Address of the notice',
  apply: 'Address to apply',
  note: 'Note',
  post: 'Our post',
  checkedOn: 'Checked on',
  proof: 'Where the notice says it',
};
/** What may be set for many rows at once. The names and addresses belong to one vacancy each. */
const BULK = { applyEnd: 1, applyStart: 1, state: 1, level: 1, place: 1, kind: 1, mode: 1, note: 1 };
const VAC_MARK = {
  hide: ['hidden', () => ({ hidden: true })],
  show: ['shown', () => ({ hidden: false })],
  checked: ['checked today', () => ({ checkedOn: todayIST(), checkedBy: 'owner' })],
};

/** What the lines of data/releases.jsonl say; those written before 2 January 2027 have the Hindi word. */
const SENT = new Set(['sent', '\u092d\u0947\u091c\u093e']),
  CHECKED = new Set(['checked', '\u091c\u093e\u0901\u091a\u093e']);

/** A moment as the day it was in India. */
const istDay = (t) => (t ? new Date(Date.parse(t) + 5.5 * 36e5).toISOString().slice(0, 10) : '');
class Bad extends Error {
  constructor(m, code = 400) {
    super(m);
    this.code = code;
  }
}
/** Our own sentences may be shown. What the computer itself reports names folders; it goes to the black window and gets a number. */
const ours = (e) => e instanceof Bad || ownWords(e);
const NO_LINE =
  'Please note: the line for this work could not be written in the record "Who did what and when". The work itself is not affected, do not do it again. See that the disk has space and that audit.jsonl in the data folder is not open in another program.';
const CUT =
  'Warning: the record "Who did what and when" was cut or changed, and this could not even be written down in it. If you did not do this, see the guide "If you are hacked" in 06-Security.';
const BROKEN = 'Warning: the record "Who did what and when" was cut or changed from outside the panel, or stayed incomplete because of a power cut.',
  BROKEN_DO =
    ' If there was no power cut and you did not touch this file, see the guide "If you are hacked" in 06-Security. Details are written in "Security and backup".';
const NOT_READ =
  'Please note: the record "Who did what and when" could not be opened now, so it was not possible to see whether somebody has tampered with it. The panel will look again by itself.';
const NO_MARK =
  'Please note: the mark that guards the record could not be written in the login file. The work itself is not affected, do not do it again. See that the disk has space; the mark will be written again by itself with the next work.';

export function createAdmin({
  root = join(HERE, '..'),
  port = 4700,
  now,
  cost,
  runBuild,
  fetchFn = fetch,
  runTool,
  runFind,
  auto = false,
  name,
  lookPort = 4702,
  handDir = join(root, '..', '08-Khoj', 'post', 'instagram-whatsapp'),
} = {}) {
  const store = createStore(root),
    auth = createAuth(join(root, 'data', 'admin.json'), { now, cost });
  const cfgFile = join(root, 'site.config.json'),
    domFile = join(root, 'official-domains.json'),
    prefFile = join(root, 'data', 'prefs.json');
  const json = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
  const domains = () => json(domFile, { domains: [] }).domains;
  const listed = () => domains().map((d) => d.domain);
  const prefs = () => json(prefFile, { backupDir: '', telegramChat: '' });
  const nameFile = join(root, 'data', 'panel-name.txt');
  if (!name) {
    name = existsSync(nameFile) ? readFileSync(nameFile, 'utf8').trim() : '';
    if (!/^panel-[0-9a-f]{20}\.localhost$/.test(name)) writeSafe(nameFile, (name = `panel-${randomBytes(10).toString('hex')}.localhost`));
  }
  const host = `${name}:${port}`,
    origin = `http://${host}`;
  runBuild ??= () => run(process.execPath, [join(root, 'build.mjs')], root);
  runTool ??= (name, args = []) => run(process.execPath, [join(root, 'tools', name + '.mjs'), ...args], root);

  runFind ??= () => run(process.execPath, [join(root, 'tools', 'find-notices.mjs')], root, 90 * 60e3); // a full round over some 780 sites

  /** Two pages for one notice compete with each other in Google; better to correct the first one. */
  const twins = (p, was) => {
    const n = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
    return store
      .list()
      .filter(
        (x) =>
          x.slug !== was &&
          x.slug !== p.slug &&
          x.type === p.type &&
          ((p.advtNo && n(x.advtNo) === n(p.advtNo) && n(x.org) === n(p.org)) || (p.title && n(x.title) === n(p.title))),
      )
      .slice(0, 3)
      .map((x) => `The same information is already here: "${x.shortTitle || x.title}". Instead of making a new post, open that one and correct it.`);
  };

  const hostKinds = (urls) =>
    Object.fromEntries(
      urls
        .map((u) => {
          try {
            const h = new URL(u).hostname.replace(/^www\./, '');
            return [h, officialKind(h, listed())];
          } catch {
            return ['', null];
          }
        })
        .filter(([h]) => h),
    );

  /** One row of the vacancy list as it would be saved, with every mistake: those of the build, a taken id, and whatever cleaning would have cut off silently. */
  const same = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
  /** The list as it lies there now, prepared for looking up; read once for a whole table. */
  const snapshot = () => {
    const { rows } = store.vacancies(todayIST()),
      ids = new Map(),
      names = new Map(),
      known = listed();
    for (const x of rows) {
      ids.set(x.row.id, (ids.get(x.row.id) ?? 0) + 1);
      const n = same(x.row.org) + '|' + same(x.row.title);
      names.set(n, [...(names.get(n) ?? []), x]);
    }
    return { rows, ids, names, known, today: todayIST(), mark: store.vacMark(rows) };
  };
  const vet = (raw, was = '', rev = '', snap = snapshot()) => {
    const v = cleanVacancy(raw),
      used = (id) => snap.ids.get(id) ?? 0,
      bare = (s) => String(s ?? '').replace(/[\p{C}\s]+/gu, '');
    if (!v.id && !rev) {
      const base = slugify(`${v.org} ${v.title}`).slice(0, 74).replace(/-+$/, '') || 'bharti';
      for (let n = 1; !isSlug(v.id) || used(v.id); n++) v.id = n === 1 ? base : `${base}-${n}`;
    }
    const r = checkVacancy(v, { today: snap.today, listed: snap.known });
    if (used(v.id) > (rev && was === v.id ? 1 : 0)) r.errors.push(`A job with the ID "${v.id}" is already in the list`);
    for (const [k, n] of Object.entries(VAC_TEXT))
      if (bare(raw?.[k]) && bare(raw[k]) !== bare(v[k]))
        r.errors.push(`${n}: it is too long or has letters that are not allowed, a part would be lost when saving`);
    if (bare(raw?.posts) && v.posts === null) r.errors.push('Total posts: write a whole number, or leave it empty');
    const twin =
      v.org && v.title && (snap.names.get(same(v.org) + '|' + same(v.title)) ?? []).find((x) => x.rev !== rev && x.row.id !== v.id);
    if (twin) r.warnings.push(`A job of the same office and name is already here (${twin.row.id}). If it is the same one, do not make a second one, change that one.`);
    // Pressed twice, or sent again after a lost answer: the same vacancy in every respect is not taken a second time.
    if (!rev && twin && v.notice && ['notice', 'state', 'place', 'applyEnd'].every((k) => twin.row[k] === v[k]))
      r.errors.push(`The same job is already in the list (${twin.row.id})`);
    return { v, ...r, twin: twin ? twin.row.id : '' };
  };
  /** What differs, in the words of the screen. */
  const differs = (a, b) =>
    COLUMNS.filter(([k]) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(([k]) => [
      LABEL[k],
      show(k, a[k]) || 'empty',
      show(k, b[k]) || 'empty',
    ]);
  /** On which sites the addresses of a line lie: both for a new line, for an old one only what changes. The owner sees this before anything is added. */
  const sites = (v, old, known) =>
    ['notice', 'apply']
      .filter((k) => !old || (v[k] && v[k] !== old[k]))
      .map((k) => {
        const host = hostOf(v[k]);
        return { what: k, host, kind: host ? officialKind(host, known) : null, ...(host || !v[k] ? {} : { given: true }) };
      }); // given: something stands there, but no address can be read from it
  /** A table from Excel against the list: every line is new, a change, the same as now, or refused with its mistakes. Nothing is written here. */
  const compare = (text) => {
    const t = readTable(text),
      snap = snapshot(),
      byId = new Map(snap.rows.map((x) => [x.row.id, x])),
      taken = new Set(),
      lines = new Map(),
      notices = new Map(snap.rows.map((x) => [x.row.notice, x.row.id]));
    if (t.rows.length > MANY)
      throw new Bad(`At most ${MANY} lines at a time; this has ${t.rows.length}. Divide the table into parts`);
    const out = t.rows.map(({ line, row, errors, warnings }) => {
      const old = row.id ? byId.get(row.id) : undefined,
        r = vet(old ? { ...old.row, ...row } : { checkedOn: '', ...row }, old ? row.id : '', old?.rev ?? '', snap),
        all = [...errors, ...r.errors],
        id = r.v.id,
        name = r.v.title || `line ${line}`;
      if (id && taken.has(id)) all.push(`The same job (${id}) is also further up in this table`);
      taken.add(id);
      if (!old) snap.ids.set(id, (snap.ids.get(id) ?? 0) + 1); // an id given to one new line is taken for the next
      const changes = old ? differs(old.row, moved(old.row, r.v)) : [],
        like = old ? '' : r.twin || (notices.get(r.v.notice) ?? '');
      const twinKey = [same(r.v.org), same(r.v.title), r.v.notice, r.v.state, same(r.v.place), r.v.applyEnd].join('|');
      if (!old && r.v.org && r.v.title) {
        if (lines.has(twinKey)) all.push(`The same job is also in line ${lines.get(twinKey)} of this table`);
        else lines.set(twinKey, line);
      }
      const v = old ? moved(old.row, r.v) : r.v;
      return {
        line,
        id,
        name,
        org: r.v.org,
        end: show('applyEnd', r.v.applyEnd),
        kind: all.length ? 'bad' : old ? (changes.length ? 'change' : 'same') : like ? 'twin' : 'new',
        like,
        changes,
        hosts: sites(r.v, old?.row, snap.known),
        errors: all,
        warnings: [
          ...warnings,
          ...(r.v.checkedBy === 'owner' && old?.row.checkedBy !== 'owner'
            ? ['This line says that you checked it with the notice yourself. Add it only if you really did; otherwise empty that cell']
            : []),
          ...r.warnings,
        ],
        row: v,
        rev: old?.rev ?? '',
      };
    });
    return { mark: snap.mark, unknown: t.unknown, columns: t.columns, out };
  };
  /** The same step for many marked rows. A row with a mistake stops the whole step, except when rows are hidden or removed. */
  const together = ({ keys, set }) => {
    if (
      !Array.isArray(keys) ||
      !keys.length ||
      keys.length > MANY ||
      keys.some((k) => typeof k?.id !== 'string' || typeof k?.rev !== 'string')
    )
      throw new Bad('First choose jobs');
    const what = set?.what,
      snap = snapshot(),
      at = new Map(snap.rows.map((x) => [x.row.id + ' ' + x.rev, x.row])),
      part =
        what === 'field'
          ? Object.hasOwn(BULK, set.field)
            ? { [set.field]: String(set.value ?? '') }
            : null
          : what === 'delete'
            ? {}
            : ['hide', 'show'].includes(what)
              ? VAC_MARK[what][1]()
              : null; // "checked today" is not offered: every notice has to be opened for that
    if (!part) throw new Bad('This action is not known');
    return keys.map(({ id, rev }) => {
      const row = at.get(id + ' ' + rev);
      if (!row) throw new Bad('The list has changed in the meantime. Choose again', 409);
      const r = what === 'delete' ? { v: row, errors: [] } : vet({ ...row, ...part }, id, rev, snap);
      return {
        id,
        rev,
        name: row.title || id,
        org: row.org,
        row: moved(row, r.v),
        changes: differs(row, moved(row, r.v)),
        errors: what === 'hide' ? [] : r.errors,
      };
    });
  };
  /** A fact that changed is said to the readers by itself, in front of the note, unless the owner wrote something else there. Our sentences of an earlier change go, also when the fact was taken out. The owner's words are never cut: if there is no room, ours stay away. A row that came into the list today is still being typed, nobody has seen it. */
  const FACTS_OF_ROW = ['applyEnd', 'lateEnd', 'posts', 'quals', 'apply', 'notice'],
    SHORT = Object.values(QUAL_NAME)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');
  const TOLD = new RegExp(
    `^(?:Last Date changed from \\d+ \\S+ \\d{4} to \\d+ \\S+ \\d{4}\\.|The Form is also accepted with late fee until \\d+ \\S+ \\d{4}\\.|Posts changed from [\\d,]+ to [\\d,]+\\.|Qualification has changed, before it was (?:${SHORT})(?:, (?:${SHORT}))*\\.|The Form address has changed\\.|The Notice address has changed\\.) ?`,
  );
  const moved = (old, v) => {
    if (old.note !== v.note || !FACTS_OF_ROW.some((k) => JSON.stringify(old[k]) !== JSON.stringify(v[k]))) return v;
    let own = v.note;
    while (TOLD.test(own)) own = own.replace(TOLD, '');
    const now =
      old.addedOn === todayIST()
        ? []
        : [
            isDate(old.applyEnd) &&
              isDate(v.applyEnd) &&
              old.applyEnd !== v.applyEnd &&
              `Last Date changed from ${dateEn(old.applyEnd)} to ${dateEn(v.applyEnd)}.`,
            isDate(v.lateEnd) && old.lateEnd !== v.lateEnd && `The Form is also accepted with late fee until ${dateEn(v.lateEnd)}.`,
            old.posts && v.posts && old.posts !== v.posts && `Posts changed from ${inr(old.posts)} to ${inr(v.posts)}.`,
            old.quals.length &&
              !old.quals.includes('any') &&
              old.quals.join() !== v.quals.join() &&
              `Qualification has changed, before it was ${show('quals', old.quals)}.`,
            old.apply && v.apply && old.apply !== v.apply && 'The Form address has changed.',
            old.notice !== v.notice && 'The Notice address has changed.',
          ].filter(Boolean);
    while (now.length && [...now, own].join(' ').trim().length > LIM.note) now.pop();
    return { ...v, note: [...now, own].join(' ').trim() || (v.applyEnd ? '' : 'Last Date not announced yet, keep looking at the notice') };
  };
  /** The owner checked it himself when he set the day of checking. */
  const mine = (old, v) =>
    v.checkedOn && v.checkedOn !== old?.checkedOn ? { ...v, checkedBy: 'owner' } : { ...v, checkedBy: old?.checkedBy ?? '' };
  const refuse = (errors) => {
    if (errors.length) throw new Bad('Not saved. First correct these mistakes:\n' + errors.join('\n'));
  };
  /** Pages an old address may lead to: lists that are always there, and published posts. Anything else could be missing from the next build, and the build stops at an address that leads nowhere. */
  const GOALS = {
    '/': 'First page',
    '/sabhi-bharti/': 'All jobs',
    ...Object.fromEntries(Object.values(TYPES).map((T) => [`/${T.path}/`, T.hi])),
  };
  /** Where the address of a post that is taken away shall lead: a page, '' for nowhere, undefined when nothing was said and it stays as it is. Asked before anything is changed, so a refused answer changes nothing. */
  const wayFor = (to, slug, live, seen) => {
    if (to === undefined || to === '') return to;
    const no = (m) => new Bad(m + '. Nothing was changed');
    if (typeof to !== 'string') throw no('It is not written correctly where the old address should lead');
    if (live) throw no('The address of a published post cannot lead somewhere else');
    if (!seen) throw no('This post was never published, so it has no old address');
    if (
      !Object.hasOwn(GOALS, to) &&
      !store.list().some((p) => p.status === 'published' && !p.sample && p.slug !== slug && to === `/${p.slug}/`)
    )
      throw no(`The old address cannot lead to "${to.slice(0, 90)}", there is no such page on the site. Open the page again and choose from the list`);
    store.moves();
    return to;
  };
  /**
   * After a post has come or gone. One that is there again needs no way from its address, and the build would stop if it were left. What led to a page that went follows it to the new one, or ends.
   * data/moves-led.json remembers for every page that went which addresses led to it, in the order in which the pages went, so that they lead there again when it is back.
   */
  const reroute = (slug, live, to) => {
    const goal = `/${slug}/`,
      lost = [],
      back = [];
    try {
      const was = store.moves(),
        now = new Map(was),
        led = store.led(),
        // Whatever is decided about an address itself counts more than what we remember of it.
        forget = (k, from = 0) => {
          for (const [s, l] of [...led].slice(from))
            led.set(
              s,
              l.filter((x) => x !== k),
            );
        },
        // An address with a page of its own is left alone; `null` for a file that cannot be read.
        free = (k) => {
          if (k === slug || !isSlug(k) || RESERVED.has(k)) return false;
          try {
            return store.get(k)?.status !== 'published';
          } catch {
            return null;
          }
        };
      if (live || to !== undefined) forget(slug);
      if (live || to === '') now.delete(slug);
      else if (to) now.set(slug, to);
      if (live) {
        const at = [...led.keys()].indexOf(slug),
          list = led.get(slug) ?? [];
        for (const k of list.filter(free)) {
          now.set(k, goal);
          back.push(k);
          forget(k, at + 1); // pages that went later only got it from this one
        }
        led.set(
          slug,
          list.filter((k) => free(k) === null),
        ); // a damaged draft: asked again at the next save
      } else {
        const mine = [...was].filter(([, v]) => v === goal).map(([k]) => k);
        if (mine.length) {
          led.delete(slug); // to the end of the order
          led.set(slug, mine);
        }
        for (const k of mine.filter((x) => now.has(x))) {
          if (now.has(slug)) now.set(k, now.get(slug));
          else {
            now.delete(k);
            lost.push(k);
          }
        }
      }
      const changed = [...new Set([...was.keys(), ...now.keys()])].filter((k) => was.get(k) !== now.get(k));
      if (changed.length) {
        store.saveMoves(now);
        log('Old addresses changed', changed.map((k) => (now.has(k) ? `${k} now leads to ${now.get(k)}` : `${k} now leads nowhere`)).join(', '));
        if (lost.length)
          asides.getStore()?.add(`These old addresses led to this page, now they too will show "Page not found": ${lost.join(', ')}`);
        if (back.length) asides.getStore()?.add(`These old addresses lead to this post again: ${back.join(', ')}`);
      }
      try {
        store.saveLed(led); // only now: had the list not been written, the memory would still be needed
      } catch (e) {
        aside('The old addresses are fine, but it could not be remembered which address led to which post before. See that the disk has space', e);
      }
      return now.get(slug) ?? '';
    } catch (e) {
      aside(
        'The work on the post is done, but the list of old addresses was not changed: ' +
          (ours(e) ? e.message : 'The file could not be written. See that the disk has space. If the site cannot be built, publish the post again and remove it once more'),
        e,
      );
    }
  };
  let building = Promise.resolve(),
    look = null;
  /** The server that shows a draft. Another program may sit on its port, and the browser would open that one's page as if it were ours. So a fresh question is asked there each time, and only our own server, which knows the key, has the answer. */
  const lookKey = randomBytes(32),
    lookSign = (q) => createHash('sha256').update(lookKey).update(String(q)).digest('hex');
  const lookOpen = async () => {
    const taken = () =>
      new Bad(
        `The page was not shown: the door (port) ${lookPort} of this computer, where a draft opens, is used by another program. If a second black window of the panel is open, close it; if not, restart the computer. Then press the same button. Nothing in the post was changed.`,
        409,
      );
    if (!look) {
      const s = (look = previewServer({ dir: join(root, 'data', 'preview'), port: lookPort }));
      s.on('error', () => {
        if (look === s) look = null;
      });
      s.prependListener('request', (req, res) => {
        const q = req.headers['x-look'];
        if (q) res.setHeader('X-Look', lookSign(q));
      });
      s.up = new Promise((ok, no) => {
        s.once('listening', ok).once('error', no);
      });
    }
    await look.up.catch(() => {
      throw taken();
    });
    const q = randomBytes(16).toString('hex');
    const said = await new Promise((ok) => {
      const r = request(
        { host: '127.0.0.1', port: lookPort, method: 'HEAD', path: '/', agent: false, timeout: 3000, headers: { 'X-Look': q } },
        (x) => {
          x.resume();
          ok(x.headers['x-look']);
        },
      )
        .on('error', () => ok(''))
        .on('timeout', () => {
          r.destroy();
          ok('');
        });
      r.end();
    });
    if (said !== lookSign(q)) throw taken();
  };
  /** What went wrong beside a finished piece of work. It goes with the answer of its own request and never turns the answer into a failure. */
  const asides = new AsyncLocalStorage(),
    aside = (m, e) => {
      console.error(e.code ?? e.name, m);
      asides.getStore()?.add(m);
    },
    extra = () => {
      const l = [...(asides.getStore() ?? [])];
      return l.length ? { notice: l.join('\n') } : {};
    };
  const log = (...x) => {
    try {
      store.log(...x);
    } catch (e) {
      aside(NO_LINE, e);
    }
  };
  /** What the encrypted login file knows of the log: the mark of its end, and behind it the names of the breaks the owner was told. Unreadable counts as missing. */
  const guarded = (s) => {
    try {
      const [mark, ...known] = auth.getSecret(s, 'audit').split(' ');
      return { mark, known };
    } catch {
      return { mark: '', known: [] };
    }
  };
  const looked = (s, n) => {
    const { mark, known } = guarded(s),
      r = store.audit(n, mark),
      fresh = r.breaks.filter((x) => {
        const i = known.indexOf(x.name);
        if (i >= 0) known.splice(i, 1);
        return i < 0;
      });
    /* one name stands for one place, not for a copy of it */ return { ...r, mark, fresh, old: r.breaks.length - fresh.length };
  };
  /**
   * Was the log cut or changed? The rule: a break is known only by its own name, and the known names lie where nobody comes who can merely write into the log.
   * So a break that is not among them, or an end that does not fit the mark, is new and is warned about, however many old ones there are; one break cannot hide behind another.
   * It becomes known after the owner was told: the browser that got the warning has come back with a next request (`anchor`). An answer that was lost is given again.
   * Until the question is answered, and a warning is really in the file, `unsettled` stays set and the mark is not moved: it is the only proof.
   */
  let unsettled = false,
    told = [];
  const settle = (s) => {
    let bad = false;
    try {
      const r = looked(s, 1),
        { mark, cut, fresh, old } = r;
      bad = !mark || cut || fresh.length > 0;
      if (bad) {
        store.follow(r);
        store.log(
          'Warning: old record was cut or changed',
          [
            !mark ? 'the guarding mark was not found' : cut && 'the number of lines or the last line is not as before',
            fresh.length &&
              `new break in ${fresh.length} places, line ${fresh
                .slice(0, 5)
                .map((x) => x.line)
                .join(', ')}`,
            old && `apart from ${old} told before`,
          ]
            .filter(Boolean)
            .join('; '),
        );
        asides.getStore()?.add(BROKEN + (old ? ` This is a new break, apart from ${old} told before.` : '') + BROKEN_DO);
      }
      unsettled = false;
      told = r.breaks.slice(0, 200).map((x) => x.name);
      /* a log with more breaks than that is no record any more: then every login warns */ return !bad && old
        ? `The break in the record told before (${old}) is the same, no new one was found`
        : '';
    } catch (e) {
      unsettled = true;
      aside(bad ? CUT : NOT_READ, e);
      return '';
    }
  };
  /** What the finder brought from the district sites. It only shows; a vacancy comes from the form alone. */
  const finds = createNotices({
    root,
    listed,
    rows: () => {
      try {
        return store.vacancies(todayIST()).rows.map((x) => x.row);
      } catch {
        return [];
      }
    },
    find: () => runFind(),
    log: (...x) => log(...x),
  });
  const findDaily = () => {
    if (auto)
      try {
        finds.daily();
      } catch (e) {
        console.error(e);
      }
  };
  /** At most 20 lines in an hour of what somebody can cause without a login, so that nobody can fill the log. */
  const sparing = () => {
    let hour = 0,
      n = 0;
    return (action, detail) => {
      const h = Math.floor(Date.now() / 36e5);
      if (h !== hour) {
        hour = h;
        n = 0;
      }
      if (++n <= 20) log(action, `${detail}${n === 20 ? ' (no more will be written down for this hour)' : ''}`);
    };
  };
  /** Refused requests are written down too. */
  const refused = sparing(),
    stopped = (why, path) => refused('Request refused', `${why}: ${String(path).slice(0, 60)}`),
    halted = sparing(),
    strayed = sparing();
  /** What readers do not see yet: posts and lists that changed since the last time something was sent. */
  const waiting = () => {
    const sent = json(join(root, 'data', 'published.json'), null);
    if (!sent?.sent) return { never: true, n: 0, gone: 0 };
    const now = identity(root).posts,
      k = new Set([...Object.keys(now), ...Object.keys(sent.sent)]),
      d = [...k].filter((x) => now[x] !== sent.sent[x]);
    return { never: false, n: d.length, gone: d.filter((x) => !now[x]).length };
  };

  /** When the site was last really sent, and what the last live check said. The newest lines stand at the end; a broken line is passed over. */
  const online = () => {
    let l = [];
    try {
      l = readFileSync(join(root, 'data', 'releases.jsonl'), 'utf8').split('\n');
    } catch {
      /* nothing sent from here yet */
    }
    let sent = null,
      check = null,
      real = null,
      trial = null,
      passed = false;
    const num = (v) => (Number.isSafeInteger(v) && v >= 0 && v < 1e7 ? v : 0);
    for (let i = l.length - 1; i >= 0 && !(sent && check && passed); i--) {
      let e;
      try {
        e = JSON.parse(l[i]);
      } catch {
        continue;
      }
      if (!e || typeof e.at !== 'string' || !Number.isFinite(Date.parse(e.at))) continue;
      if (SENT.has(e.what)) sent ??= { at: e.at, pages: num(e.pages), posts: num(e.posts) };
      else if (CHECKED.has(e.what) && typeof e.url === 'string') {
        const c = {
          at: e.at,
          ok: e.ok === true,
          bad: num(e.bad),
          looked: num(e.looked),
          before: !!sent,
          trial: e.url === 'site' ? '' : e.url.slice(0, 80),
        };
        check ??= c;
        if (!sent) {
          if (c.trial) trial ??= c;
          else real ??= c;
        }
        if (!c.trial && c.ok) passed = true;
      }
    }
    // A check of the trial address says nothing about the real one. But until the real one has passed for the first time the domain may not be connected yet:
    // then the trial address is all there is, and the button, which asks the real one, finds nobody there (looked 0) and takes nothing away.
    // An address that did answer, and wrongly, is a real fault, also the first time.
    return { sent, check, due: !!sent && !real?.ok, passed, trialOk: !passed && !!sent && !!trial?.ok && !real?.looked };
  };

  /** Who counts on this entry of the list: published posts and open vacancies with a link that would no longer be on a checked site. */
  const needs = (d) => {
    const all = listed(),
      rest = all.filter((x) => x !== d),
      lean = (urls) =>
        urls.some((u) => {
          const h = hostOf(u);
          return officialKind(h, all) === 'listed' && !officialKind(h, rest);
        }),
      today = todayIST();
    return [
      ...store
        .list()
        .filter((p) => p.status === 'published' && lean([...p.links, ...p.sources].map((x) => x.url).concat(bodyLinks(p.body))))
        .map((p) => `post "${p.shortTitle || p.title}"`),
      ...store
        .vacancies(today)
        .rows.map((x) => x.row)
        .filter((r) => !r.hidden && !isShut(r, today) && lean([r.notice, r.apply]))
        .map((r) => `job "${r.title || r.id}" (${r.org})`),
      ...exams()
        .filter((e) => !isOver(e, today) && lean([e.notice]))
        .map((e) => `Exam Calendar "${e.exam}"`),
    ];
  };
  /** The rows of the exam calendar; a damaged file is told by the build, not here. */
  const exams = () => {
    try {
      return loadExams(join(root, 'content', 'exams.json'));
    } catch {
      return [];
    }
  };
  /** Tries while the lock is on: the first is written down at once, the number at 10, 100, 1000 and so on, and once more when the lock is over. A closed window or a power cut leaves no time for a last line, so the steps are what is sure to be there; ten times as many tries make only one line more, so nobody can fill the log with them. */
  const held = { until: 0, n: 0, timer: null };
  const heldEnd = () => {
    clearTimeout(held.timer);
    if (held.n > 1) log('Tries during the lock', `${held.n} in total`);
    held.n = held.until = 0;
  };
  const failed = (e, what) => {
    if (!e.locked) {
      heldEnd();
      if (auth.ready) {
        if (e.fault) halted(what + ' stopped', e.message);
        else log(what + ' failed');
      }
      return;
    }
    if (held.until !== e.until) {
      heldEnd();
      held.until = e.until;
      held.timer = setTimeout(heldEnd, Math.min(Math.max(e.until - (now ?? Date.now)(), 0) + 1000, 2 ** 31 - 1));
      held.timer.unref();
    }
    if (++held.n === 1) log('Locked, still a try', what);
    else if (/^10+$/.test(held.n)) log('Tries during the lock', `${held.n} so far`);
  };

  /** For the screen; a damaged file must not shut the panel. */
  const oldWays = () => {
    try {
      return Object.fromEntries(store.moves());
    } catch {
      return {};
    }
  };

  const api = {
    // Asked at every tab, so it also looks at the second folder while the stick is still in.
    'GET state': () => (
      store.backupTrouble(prefs().backupDir),
      {
        today: todayIST(),
        site: json(cfgFile, {}),
        prefs: prefs(),
        telegram: auth.hasSecret('telegram'),
        recoveryLeft: auth.recoveryLeft(),
        git: existsSync(join(root, 'live', '.git')),
        domains: domains(),
        backups: store.backups().slice(0, 5),
        goals: GOALS,
        moves: oldWays(),
        lists: { TYPES, STATES, QUALS, LINK_KINDS, DATE_FIELDS, KINDS, MODES, LEVELS, SOCIAL, CHANNEL_DESK },
        broken: store.broken(),
        posts: store
          .list()
          .map((p) => ({
            slug: p.slug,
            title: p.shortTitle || p.title,
            find: [p.org, p.subtitle, p.title, p.advtNo].join(' '),
            type: p.type,
            state: p.state,
            exam: p.exam,
            status: p.status,
            sample: p.sample,
            end: lastDay(p.dates, todayIST()),
            late: isLate(p.dates, todayIST()),
            updated: p.updatedOn || p.createdOn,
            checked: p.checkedOn,
            bad: checkPost(p, { today: todayIST(), listed: listed() }).errors.length,
          })),
      }
    ),
    'POST get': ({ slug }) => {
      const p = store.getWhole(slug);
      if (!p) throw new Bad('The post was not found', 404);
      return { post: p, versions: store.versions(slug), rev: store.rev(slug) };
    },
    'POST version': ({ slug, name }) => {
      if (!store.versions(slug).includes(name)) throw new Bad('This old version was not found', 404);
      return { post: store.version(slug, name) };
    },
    'POST check': ({ post, was = '' }) => {
      const p = cleanPost(post),
        r = checkPost(p, { today: todayIST(), listed: listed() });
      r.errors.push(...lost(post), ...oldDays(was ? store.get(was) : null, p));
      r.warnings.push(...twins(p, was));
      return { ...r, hosts: hostKinds(p.links.concat(p.sources).map((l) => l.url)) };
    },
    /** The page as readers would get it, made in a folder of its own; nothing is published. */
    'POST preview': async ({ post, was = '' }) => {
      const odd = Array.isArray(post?.odd) ? post.odd : [];
      if (odd.length) throw new Bad('Cannot be shown yet, because the file of this post has names that the panel does not know. Choose the correct thing and tick "I have seen it" at the top');
      const p = { ...cleanPost(post), status: 'published' };
      p.createdOn ||= todayIST();
      if (Object.hasOwn(oldWays(), p.slug)) p.slug = p.slug.slice(0, 70).replace(/-+$/, '') + '-dekhen';
      /* its own address leads somewhere else until it is published, and the build allows only one of the two */ p.updatedOn = todayIST();
      if (!isSlug(p.slug)) throw new Bad('First write the page address (slug) correctly');
      const { errors } = checkPost(p, { today: todayIST(), listed: listed() });
      if (errors.length) throw new Bad('Cannot be shown yet. First correct these mistakes:\n' + errors.join('\n'));
      await lookOpen();
      build({ root, out: join(root, 'data', 'preview'), source: [...store.list().filter((x) => x.slug !== was && x.slug !== p.slug), p] });
      return { url: `http://127.0.0.1:${lookPort}/${p.slug}/` };
    },
    /** `to`: where the old address leads, when a published post is taken off the site. */
    'POST save': ({ post, was = '', change = '', rev = '', to }) => {
      if (String(change).trim().length > 300) throw new Bad('Write "What changed" in less than 300 letters');
      if (was && rev && rev !== store.rev(was))
        throw new Bad(
          'This post was changed from another window in the meantime, so it was not saved. Copy what you wrote, open the post again and then change it',
          409,
        );
      const gone = lost(post);
      if (gone.length) throw new Bad('Not saved, otherwise a part of what you wrote would be lost:\n' + gone.join('\n'));
      const p = cleanPost(post);
      const today = todayIST();
      if (!isSlug(p.slug)) throw new Bad('First write the page address (slug) correctly');
      const old = was ? store.get(was) : null;
      if ((old?.status === 'published' || old?.publishedOn) && was !== p.slug)
        throw new Bad('The address of a published post does not change, otherwise the old links in Google and of other people would break');
      const r = checkPost(p, { today, listed: listed() });
      r.errors.push(...oldDays(old, p));
      if (p.status === 'published' && r.errors.length) throw new Bad('First correct these mistakes:\n' + r.errors.join('\n'));
      const note = String(change).trim(),
        facts =
          old?.status === 'published' && p.status === 'published'
            ? Object.keys(FACTS).filter((k) => JSON.stringify(bare(old[k], k)) !== JSON.stringify(bare(p[k], k)))
            : [];
      if (facts.length && !note)
        throw new Bad(`You have changed: ${facts.map((k) => FACTS[k]).join(', ')}. Write one line in "What changed", readers will see exactly that`);
      if (note) p.changes.push({ on: today, text: note });
      // The date readers and Google see moves only for a real change: a new post, or one whose change is written down.
      p.createdOn ||= today;
      const wasLive = old?.status === 'published'; // one written by hand may lack the day; it was online all the same
      p.publishedOn = old?.publishedOn || (wasLive ? old.createdOn || today : p.status === 'published' ? today : '');
      p.checkedBy = mine(old, p).checkedBy;
      p.updatedOn = old?.status === 'published' && p.status === 'published' && !note ? old.updatedOn || old.createdOn : today;
      const way = wayFor(to, p.slug, p.status === 'published', !!(wasLive || old?.publishedOn));
      store.save(p, was);
      const what = old
        ? Object.keys(p).filter(
            (k) => !['v', 'updatedOn', 'changes', 'publishedOn'].includes(k) && JSON.stringify(p[k]) !== JSON.stringify(old[k]),
          )
        : [];
      log(
        p.status === 'published'
          ? 'Post saved (published)'
          : old?.status === 'published'
            ? 'Post taken off the site, now a draft'
            : 'Post saved (draft)',
        p.slug + (what.length ? ': ' + what.join(', ') : ''),
      );
      const leads = p.status === 'published' || wasLive || old?.publishedOn ? reroute(p.slug, p.status === 'published', way) : '';
      return { leads, post: p, ...r, versions: store.versions(p.slug), rev: store.rev(p.slug) };
    },
    'POST trash': ({ slug, to }) => {
      let p = null,
        torn = false;
      try {
        p = store.get(slug);
      } catch {
        torn = true; /* a damaged file can go too */
      }
      if (!p && !torn) throw new Bad('This post is no longer here, it may have been removed from another window. Open the page again', 404);
      const way = wayFor(to, slug, false, torn || !!(p.status === 'published' || p.publishedOn)),
        file = store.trash(slug);
      log('Post put in the trash', slug);
      return { file, leads: reroute(slug, false, way) };
    },
    'GET trash': () => store.trashed(),
    'POST trash-restore': ({ kind, file }) => {
      const r = store.untrash(kind === 'vacancies' ? 'vacancies' : 'posts', String(file ?? ''));
      log(kind === 'vacancies' ? 'Job list: back from the trash' : 'Post back from the trash', r.slug ?? r.n);
      if (r.slug && store.get(r.slug)?.status === 'published') reroute(r.slug, true);
      return r;
    },
    /** The first page of the day: what is new, what closes, what is broken. */
    'GET today': () => {
      const today = todayIST(),
        { rows, known } = snapshot(),
        far = (d) => (Date.parse(d) - Date.parse(today)) / 864e5,
        live = rows.filter((x) => !x.row.hidden && !isShut(x.row, today)),
        ends = (n) => live.filter((x) => isDate(x.row.applyEnd) && far(lastDay(x.row, today)) === n).length,
        ok = (x) => !checkVacancy(x.row, { today, listed: known }).errors.length;
      const all = store.list(),
        pub = all.filter((p) => p.status === 'published' && !p.sample),
        brief = (p) => ({ slug: p.slug, title: p.shortTitle || p.title, end: lastDay(p.dates, today), checked: p.checkedOn, revise: p.reviseOn });
      const links = json(join(root, 'data', 'links-last.json'), null),
        old = (d) => !isDate(d) || far(d) < -14;
      return {
        today,
        open: live.length,
        ends: [ends(0), ends(1), live.filter((x) => isDate(x.row.applyEnd) && far(lastDay(x.row, today)) <= 7).length],
        stale: live.filter((x) => old(x.row.checkedOn)).length,
        wrong: live.filter((x) => !ok(x)).length,
        hidden: rows.filter((x) => x.row.hidden).length,
        over: rows.length - live.length - rows.filter((x) => x.row.hidden && !isShut(x.row, today)).length,
        added: {
          posts: all.filter((p) => p.createdOn === today).length,
          checked: rows.filter((x) => x.row.checkedOn === today).length,
          rows: rows.filter((x) => x.row.addedOn === today).length,
        },
        fresh: pub.filter((p) => (p.publishedOn || p.createdOn) === today).map(brief),
        drafts: all.filter((p) => p.status !== 'published' && !p.sample).map(brief),
        closing: pub
          .filter((p) => !p.cancelled && isDate(p.dates.applyEnd) && far(lastDay(p.dates, today)) >= 0 && far(lastDay(p.dates, today)) <= 3)
          .map(brief),
        recheck: pub.filter((p) => !p.cancelled && !isShut(p.dates, today) && old(p.checkedOn)).map(brief),
        revise: pub.filter((p) => isDate(p.reviseOn) && p.reviseOn <= today).map(brief),
        links: links && {
          on: istDay(links.on),
          total: links.total,
          skipped: links.skipped,
          never: links.never ?? links.skipped,
          bad: links.bad.slice(0, 40),
          note: links.note.length,
        },
        backup: istDay(
          store
            .backups()[0]
            ?.slice(7, -5)
            .replace(/T(\d\d)-(\d\d)-(\d\d)-/, 'T$1:$2:$3.'),
        ),
        trouble: store.backupTrouble(prefs().backupDir),
        waiting: waiting(),
        online: online(),
        broken: store.broken(),
        finds: finds.brief(),
      };
    },
    'GET notices': () => ({ today: todayIST(), ...finds.list() }),
    'POST notices-find': () => finds.start(),
    'POST notices-mark': ({ ids, done }) => {
      const r = finds.mark(ids, done === true);
      log(done === true ? 'New notices: marked as seen' : 'New notices: brought back', r.n);
      return r;
    },
    'POST notices-auto': ({ on }) => {
      const r = finds.auto(on);
      log('New notices by itself every day', r.auto ? 'on' : 'off');
      return r;
    },
    'GET vacancies': () => {
      const today = todayIST(),
        known = listed(),
        list = store.vacancies(today),
        ids = new Map();
      for (const { row } of list.rows) ids.set(row.id, (ids.get(row.id) ?? 0) + 1);
      return {
        today,
        ...list,
        rows: list.rows.map((x) => {
          const r = checkVacancy(x.row, { today, listed: known });
          if (ids.get(x.row.id) > 1) r.errors.push('The same ID (id) is there twice');
          return { ...x, ...r };
        }),
      };
    },
    'POST vacancy-check': ({ row, id, rev }) => {
      const { v, errors, warnings } = vet(row, id, rev);
      return { errors, warnings, id: v.id, hosts: hostKinds([v.notice, v.apply]) };
    },
    'POST vacancy-save': ({ row, id = '', rev = '' }) => {
      const old = id || rev ? store.vacancy(id, rev) : null,
        { v: typed, errors, warnings } = vet(row, id, rev),
        v = mine(old, old ? moved(old, typed) : typed);
      refuse(errors);
      const r = store.saveVacancy(v, id, rev);
      log(rev ? 'Job list: changed' : 'Job list: added', v.id);
      return { ...r, warnings };
    },
    // Hiding always works: a row with a mistake is the one that has to go.
    'POST vacancy-mark': ({ id, rev, what }) => {
      if (typeof what !== 'string' || !Object.hasOwn(VAC_MARK, what)) throw new Bad('This action is not known');
      const [word, part] = VAC_MARK[what],
        { v, errors, warnings } = vet({ ...store.vacancy(id, rev), ...part() }, id, rev);
      if (what !== 'hide') refuse(errors);
      const r = store.saveVacancy(v, id, rev);
      log('Job list: ' + word, v.id);
      return { ...r, warnings };
    },
    'POST vacancy-delete': ({ id, rev }) => {
      const file = store.dropVacancy(id, rev);
      log('Job list: removed', id);
      return { file };
    },
    'POST vacancy-export': ({ ids }) => {
      const want = Array.isArray(ids) ? new Set(ids) : null,
        l = store
          .vacancies(todayIST())
          .rows.map((x) => x.row)
          .filter((r) => !want || want.has(r.id));
      log('Job list: exported for Excel', l.length);
      return { n: l.length, csv: toCsv(l) };
    },
    'POST vacancy-import-check': ({ text }) => {
      const { out, ...r } = compare(text);
      return { ...r, out: out.map(({ row, rev, ...x }) => x) };
    },
    // Checked once more from the same text: what the browser says about a line does not count.
    'POST vacancy-import': ({ text, mark, change = false, twins = [] }) => {
      const { out, mark: now } = compare(text);
      if (mark !== now) throw new Bad('The list has changed in the meantime, so nothing was added. Press "Check" again', 409);
      const also = new Set(Array.isArray(twins) ? twins : []),
        add = out.filter((x) => x.kind === 'new' || (x.kind === 'twin' && also.has(x.line))),
        replace = change === true ? out.filter((x) => x.kind === 'change') : [];
      if (!add.length && !replace.length) throw new Bad('There is no line that can be added or changed');
      const { name } = store.backup();
      store.manyVacancies({ add: add.map((x) => x.row), replace: replace.map(({ id, rev, row }) => ({ id, rev, row })) });
      log(
        'Job list: from Excel',
        `added ${add.length}, changed ${replace.length}: ${[...add, ...replace]
          .slice(0, 8)
          .map((x) => x.id)
          .join(', ')}`,
      );
      return { added: add.length, changed: replace.length, left: out.length - add.length - replace.length };
    },
    'POST vacancy-bulk-check': (b) => {
      const l = together(b);
      return { n: l.length, bad: l.filter((x) => x.errors.length).length, out: l.slice(0, 200).map(({ row, rev, ...x }) => x) };
    },
    'POST vacancy-bulk': (b) => {
      const l = together(b),
        del = b.set.what === 'delete',
        bad = l.filter((x) => x.errors.length);
      if (b.sure !== l.length) throw new Bad(`To confirm, write the number ${l.length}`);
      if (bad.length) throw new Bad(`Nothing was changed. ${bad.length} jobs have a mistake, such as "${bad[0].name}": ${bad[0].errors[0]}`);
      const { name } = store.backup(),
        r = store.manyVacancies(del ? { drop: l } : { replace: l.filter((x) => x.changes.length) });
      log(
        'Job list: many at once',
        `${del ? 'removed' : 'changed'} ${l.length}${b.set.field ? ' (' + LABEL[b.set.field] + ')' : ''}: ${l
          .slice(0, 8)
          .map((x) => x.id)
          .join(', ')}`,
      );
      return { n: l.length, file: r.file, was: r.was, backup: name };
    },
    'POST vacancy-undo': ({ file }) => {
      const r = store.undoMany(String(file ?? ''));
      log('Job list: change of many undone', r.n);
      return r;
    },
    'POST vacancy-clear': ({ rev }) => {
      const { over } = store.vacancies(todayIST());
      if (over && over === rev) store.backup();
      const n = store.dropOver(todayIST(), rev);
      log('Job list: past ones removed', n);
      return { n };
    },
    // One after another: of two builds at once the older one could finish last and leave old pages behind.
    'POST build': () =>
      (building = building
        .catch(() => {})
        .then(async () => {
          const r = await runBuild();
          log('Site built', r.code === 0 ? 'OK' : 'mistake');
          return { ok: r.code === 0, out: r.out };
        })),
    'POST backup': () => {
      const r = store.backup(prefs().backupDir);
      log(r.problem ? 'Trouble with the backup' : 'Backup', r.name + (r.problem ? ': ' + r.problem : ''));
      return r;
    },
    'POST domain': ({ domain, note }) => {
      const d = String(domain || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/.*$/, '');
      if (!HOST_RE.test(d)) throw new Bad('Write the site address like this: ibps.in');
      if (sharedHost(d))
        throw new Bad(
          `${d} is not the site of one organisation, anybody can take a name or make a page here. Write the full address of the organisation's own site`,
        );
      const n = String(note || '')
        .trim()
        .slice(0, 160);
      if (n.length < 5) throw new Bad('Write where you made sure that this site is official');
      const list = domains();
      if (!list.some((x) => x.domain === d)) list.push({ domain: d, note: n, addedOn: todayIST() });
      writeSafe(domFile, JSON.stringify({ domains: list.sort((a, b) => a.domain.localeCompare(b.domain)) }, null, 2) + '\n');
      log('Checked site added', d);
      return { domains: list };
    },
    'POST domain-remove': ({ domain }) => {
      const list = domains(),
        gone = typeof domain === 'string' ? list.find((x) => x.domain === domain) : null;
      if (!gone) throw new Bad('This site is not in the list. Open "Settings" again', 404);
      const by = needs(domain),
        free = sharedHost(domain);
      if (by.length && !free)
        throw new Bad(
          `${domain} was not removed yet, because ${by.length} places have a link to this site:\n${by.slice(0, 6).join('\n')}${by.length > 6 ? `\nand ${by.length - 6} more` : ''}\nFirst change their link, or hide or remove them.`,
          409,
        );
      store.backup();
      const rest = list.filter((x) => x !== gone);
      writeSafe(domFile, JSON.stringify({ domains: rest }, null, 2) + '\n');
      log('Checked site removed', domain);
      // A host that never belonged on the list must be able to go, or the post could not be corrected either: its check fails as long as the host stands there.
      if (by.length)
        asides
          .getStore()
          ?.add(
            `${domain} was removed. These places have a link to it, change or remove the link before sending the site, otherwise it can reach readers:\n${by.slice(0, 6).join('\n')}${by.length > 6 ? `\nand ${by.length - 6} more` : ''}`,
          );
      return { domains: rest, gone };
    },
    'POST settings': ({ site, prefs: pr }) => {
      const cur = json(cfgFile, {}),
        old = { ...cur };
      const text = (v, n) =>
        String(v ?? '')
          .replace(/[\u0000-\u001f<>]/g, '')
          .trim()
          .slice(0, n);
      const second = pr ? text(pr.backupDir, 260) : '',
        wrong = second && badPlace(second, root);
      if (wrong) throw new Bad(wrong + '. Nothing was saved');
      if (site) {
        for (const k of [
          'name',
          'tagline',
          'ownerName',
          'city',
          'email',
          'grievanceEmail',
          'securityEmail',
          'hostName',
          'policyDate',
          'googleVerification',
          'bingVerification',
          'cloudflareAnalyticsToken',
        ])
          if (k in site) cur[k] = text(site[k], 160);
        // The build cannot do without these. A place that was never filled stays marked as such, so that the others can be saved before it.
        for (const [k, n] of [
          ['name', 'Name'],
          ['ownerName', 'Name of the owner'],
          ['city', 'City, State'],
        ])
          if (k in site && !filled(cur[k])) {
            if (filled(old[k]))
              throw new Bad(`"${n}" cannot be left empty, it is shown on the website. Nothing was saved; fill it in and save again`);
            cur[k] = old[k] ?? 'CHANGE-ME';
          }
        if (nameProblem(cur.name)) throw new Bad(nameProblem(cur.name) + '. Choose another name');
        for (const k of ['email', 'grievanceEmail', 'securityEmail'])
          if (cur[k] !== 'CHANGE-ME' && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(cur[k])) throw new Bad('The email is not correct: ' + cur[k]);
        if ('url' in site) {
          const u = text(site.url, 120).replace(/\/+$/, '');
          if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(u)) throw new Bad('Write the website address like this: https://example.com');
          if (nameProblem(new URL(u).hostname)) throw new Bad(nameProblem(new URL(u).hostname) + '. Take another address');
          cur.url = u;
        }
        for (const k of Object.keys(SOCIAL))
          if (site.social && k in site.social) {
            const v = text(site.social[k], 300);
            if (v && !safeUrl(v)?.startsWith('https://')) throw new Bad(`The ${k} link must start with https://`);
            if (/^https:\/\/(www\.)?wa\.me\//i.test(v))
              throw new Bad('A WhatsApp link with a number (wa.me) is not allowed; enter the link of the channel, such as https://whatsapp.com/channel/…');
            cur.social[k] = v;
          }
        if ('hostPolicy' in site) {
          const v = text(site.hostPolicy, 300);
          if (!safeUrl(v)?.startsWith('https://')) throw new Bad('The link to the privacy policy of the hosting must start with https://');
          cur.hostPolicy = v;
        }
        if ('httpsStep' in site) {
          const n = Number(site.httpsStep);
          if (![1, 2, 3, 4].includes(n)) throw new Bad('The https step goes from 1 to 4');
          cur.httpsStep = n;
        }
        if (site.ads) {
          const mode = ['off', 'preview', 'live'].includes(site.ads.mode) ? site.ads.mode : 'off',
            client = text(site.ads.client, 40);
          if (mode === 'live' && !/^ca-pub-\d{16}$/.test(client)) throw new Bad('The AdSense number is ca-pub- and 16 digits');
          cur.ads.mode = mode;
          cur.ads.client = client;
          for (const k of Object.keys(cur.ads.slots)) {
            const v = text(site.ads.slots?.[k], 20);
            if (v && !/^\d{6,14}$/.test(v)) throw new Bad(`Ad slot ${k} must have digits only`);
            cur.ads.slots[k] = v;
          }
        }
        writeSafe(cfgFile, JSON.stringify(cur, null, 2) + '\n');
      }
      if (pr) writeSafe(prefFile, JSON.stringify({ backupDir: second, telegramChat: text(pr.telegramChat, 80) }, null, 2));
      log('Settings changed');
      return { away: !!second && !existsSync(second) };
    },
    'GET day-text': () => {
      const d = dayData(root, todayIST());
      return { text: dayText(...d), short: shortText(...d), jobs: top(...d, 8).map((r) => ({ id: r.id, title: r.title, end: r.applyEnd, text: jobText(r, d[1]) })) };
    },
    // The posts for channels without a door for programs: "2027-01-03 1100 Documents Ready.txt" with a picture of the same name beside it
    'GET hand-posts': () => {
      const names = existsSync(handDir) ? readdirSync(handDir) : [],
        small = (f, most) => names.includes(f) && statSync(join(handDir, f)).size <= most;
      return {
        posts: names
          .sort()
          .map((f) => /^(\d{4}-\d\d-\d\d) (\d\d)(\d\d) ([\w ,-]{1,80})\.txt$/.exec(f))
          .filter((m) => m?.[1] === todayIST() && small(m[0], 9000))
          .map(([f, , hh, mm, title]) => {
            const pic = f.replace(/txt$/, 'png');
            return { at: `${hh}:${mm}`, title, text: readFileSync(join(handDir, f), 'utf8'), pic, png: small(pic, 2e6) ? readFileSync(join(handDir, pic)).toString('base64') : '' };
          }),
      };
    },
    'POST telegram-token': ({ token }, s) => {
      const t = String(token || '').trim();
      if (t && !/^\d{6,12}:[\w-]{30,50}$/.test(t)) throw new Bad('The Telegram bot token does not look correct');
      auth.putSecret(s, 'telegram', t);
      log(t ? 'Telegram token stored' : 'Telegram token removed');
      return {};
    },
    'POST telegram': async ({ slug, text, again = false }, s) => {
      const token = auth.getSecret(s, 'telegram'),
        chat = prefs().telegramChat;
      if (!token || !chat) throw new Bad('First enter the Telegram token and the name of the channel in Settings');
      const p = store.get(slug);
      if (!p || p.status !== 'published' || p.sample) throw new Bad('Only a published real post can be sent');
      if (store.getWhole(slug).odd) throw new Bad('The file of this post has names that the panel does not know. First open the post, choose the correct thing and save');
      const body = String(text || '')
        .trim()
        .slice(0, 3500);
      if (!body) throw new Bad('The message is empty');
      const sentFile = join(root, 'data', 'telegram-sent.json'),
        sent = json(sentFile, {}),
        print = createHash('sha256')
          .update(slug + '\n' + body)
          .digest('hex')
          .slice(0, 20);
      if (sent[print] && again !== true) throw new Bad(`The same message was already sent on ${dateEn(sent[print])}`, 409);
      let r;
      try {
        r = await fetchFn(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chat, text: body }),
          redirect: 'error',
          signal: AbortSignal.timeout(15000),
        });
      } catch (e) {
        throw new Bad(
          e.name === 'TimeoutError'
            ? 'Telegram did not answer in time. The message may have gone: first open the channel and look, then send again.'
            : 'Could not connect to Telegram. Check the internet.',
          502,
        );
      }
      const j = await r.json().catch(() => ({}));
      if (!j.ok) throw new Bad('Telegram refused: ' + String(j.description || r.status).slice(0, 200), 502);
      writeSafe(sentFile, JSON.stringify(Object.fromEntries([...Object.entries(sent), [print, todayIST()]].slice(-500))));
      log('Sent to Telegram', slug);
      return {};
    },
    // Builds for live, scans the pages, and sends them when `send` is true. Exit code 2 means "ask the owner first".
    'POST publish': ({ send = false, accept = '' }) =>
      (building = building
        .catch(() => {})
        .then(async () => {
          // in one line with the builds: two programs must not write the same folder
          const r = await runTool('publish', [
            ...(send === true ? ['--send'] : []),
            ...(/^[0-9a-f]{12}$/.test(accept) ? ['--accept', accept] : []),
          ]);
          log(send === true ? 'Sent online' : 'Live folder made', ['OK', 'stopped', 'asked'][r.code] ?? 'stopped');
          return {
            ok: r.code === 0,
            ask: r.code === 2,
            key: /Confirmation code: ([0-9a-f]{12})/.exec(r.out)?.[1] ?? '',
            out: r.out.replace(/\n?Confirmation code: .*/, ''),
          };
        })),
    'POST check-live': async () => {
      const r = await runTool('check-live');
      log('Live site checked', r.code === 0 ? 'OK' : 'trouble');
      return { ok: r.code === 0, out: r.out };
    },
    'POST check-links': async () => {
      const r = await runTool('check-links');
      log('Official links checked', r.code === 0 ? 'OK' : 'Note');
      return { ok: r.code === 0, out: r.out };
    },
    'POST password': async ({ old, fresh, code }, s) => ({
      session: await auth.changePassword(s, old, fresh, code).then(
        (n) => {
          log('Password changed', n.used === 'recovery' ? 'with a recovery code' : '');
          return n;
        },
        (e) => {
          if (ours(e)) failed(e, 'Password change');
          throw e;
        },
      ),
    }),
    /** `fresh` counts what the owner was not told yet, `old` what he was told at a login. */
    'GET audit': (_, s) => {
      const { ok, rows, cut, fresh, old } = looked(s, 150);
      return { ok, rows, cut, fresh: fresh.length, old };
    },
  };

  const handler = (req, res) => asides.run(new Set(), () => handle(req, res)),
    handle = async (req, res) => {
      const reply = (code, body, type = 'application/json; charset=utf-8', extra = {}) => {
        res.writeHead(code, {
          'Content-Type': type,
          'Content-Security-Policy': CSP,
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'Referrer-Policy': 'same-origin',
          'Cache-Control': 'no-store',
          'Cross-Origin-Opener-Policy': 'same-origin',
          'Cross-Origin-Resource-Policy': 'same-origin',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
          ...extra,
        });
        res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
      };
      try {
        // Only this exact address is served. Stops "DNS rebinding", where a hostile website points its own name at this computer.
        if (req.headers.host !== host) {
          strayed(
            'Request refused',
            `under a wrong name (Host): ${/^\/(?!\/)/.test(req.url) ? req.url.split('?')[0].slice(0, 60) : 'a full address was written'}`,
          );
          throw new Bad('wrong host', 421);
        }
        const path = new URL(req.url, origin).pathname;
        if (req.method === 'GET' && Object.hasOwn(STATIC, path)) {
          const [f, type] = STATIC[path];
          return reply(200, readFileSync(join(HERE, 'ui', f)), type);
        }
        if (!path.startsWith('/api/')) throw new Bad('not found', 404);
        const site = req.headers['sec-fetch-site'];
        if (site && site !== 'same-origin') {
          stopped('from another site', path);
          throw new Bad('A request from another site was refused', 403);
        }
        let body = {};
        if (req.method === 'POST') {
          if (req.headers.origin !== origin) {
            stopped('from another address', path);
            throw new Bad('A request from another site was refused', 403);
          }
          if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Bad('JSON is needed', 415);
          body = await readBody(
            req,
            path.startsWith('/api/vacancy-import') && auth.session(cookie(req, '__Host-sid')) ? MAX_TABLE : MAX_BODY,
          ); // a whole table only from somebody who is logged in
        } else if (req.method !== 'GET') throw new Bad('method not allowed', 405);

        const name = path.slice(5),
          key = `${req.method} ${name}`,
          sid = cookie(req, '__Host-sid');
        const setCookie = (id) => ({
          'Set-Cookie': `__Host-sid=${id}; Secure; HttpOnly; SameSite=Strict; Path=/${id ? '' : '; Max-Age=0'}`,
        });
        const s = auth.session(sid);
        if (key === 'GET hello') return reply(200, { ready: auth.ready, in: !!s, csrf: s?.csrf });
        const guess = (e) => {
          if (e.wrong) log('Wrong setup code', e.wrong);
          throw e;
        }; // at most ten from the window and five from the phone, so the log stays short
        if (key === 'POST setup-start') {
          const r = await auth.setupStart(body.code, body.password).catch(guess);
          return reply(200, { secret: r.secret, codes: r.codes, qr: qrSvg(otpauth(r.secret, 'Portal Admin', 'admin')) });
        }
        if (key === 'POST setup-finish') {
          let r;
          try {
            r = auth.setupFinish(body.code);
          } catch (e) {
            guess(e);
          }
          log('Login made');
          anchor(auth.session(r.id));
          return reply(200, { csrf: r.csrf, ...extra() }, undefined, setCookie(r.id));
        }
        if (key === 'POST login') {
          let r;
          try {
            r = await auth.login(body.password, body.code);
          } catch (e) {
            if (!ours(e)) throw e;
            failed(e, 'Login');
            throw new Bad(e.message, e.locked ? 429 : e.fault ? 500 : 401);
          }
          // The owner is in from here on. Whatever fails now is said beside the answer and does not take the login back.
          heldEnd();
          const calm = settle(auth.session(r.id));
          log('Login', [r.used === 'recovery' && 'with a recovery code', calm].filter(Boolean).join('; '));
          try {
            daily();
          } catch (e) {
            console.error(e);
          }
          findDaily();
          return reply(200, { csrf: r.csrf, recoveryLeft: r.recoveryLeft, ...extra() }, undefined, setCookie(r.id));
        }
        if (!s) throw new Bad('Please log in', 401);
        if (req.method === 'POST' && !auth.csrfOk(s, req.headers['x-csrf'])) {
          stopped('wrong mark (CSRF)', path);
          throw new Bad('Open the page again', 403);
        }
        if (key === 'POST logout') {
          auth.logout(sid);
          log('Logout');
          return reply(200, extra(), undefined, setCookie(''));
        }
        if (!Object.hasOwn(api, key)) throw new Bad('not found', 404);
        const out = await api[key](body, s);
        if (!out.session) anchor(s);
        if (out.session) {
          const { id, csrf } = out.session;
          return reply(200, { csrf, ...extra() }, undefined, setCookie(id));
        }
        return reply(200, { ...out, ...extra() });
      } catch (e) {
        const known = ours(e);
        let there = true;
        const no = known ? '' : randomBytes(3).toString('hex');
        if (!known) {
          console.error(no, e);
          try {
            store.log('Trouble inside', `${no} ${req.method} ${String(req.url).split('?')[0].slice(0, 60)} ${e.name}`);
          } catch {
            there = false; /* the log itself may be what broke */
          }
        }
        if (!res.headersSent)
          reply(e.code >= 400 && e.code < 600 ? e.code : known ? 400 : 500, {
            error: known
              ? e.message
              : `Trouble inside (number ${no}). The same number is written ${there ? 'also in the list in "Security and backup"' : 'in the black window'}.`,
          });
      }
    };
  // Browsers try the IPv6 address first for *.localhost, so both must be ours.
  const server = createServer(handler),
    server6 = createServer(handler);
  for (const x of [server, server6]) {
    x.requestTimeout = 30e3;
    x.headersTimeout = 10e3;
    x.maxHeadersCount = 60;
  }
  const open = (x, at) =>
    new Promise((ok, no) => {
      x.once('error', no);
      x.listen(port, at, ok);
    });
  // One automatic backup on the first login of each day.
  // The end of the log is remembered inside the encrypted login file, so cutting, replacing or deleting the log shows.
  function anchor(s) {
    if (unsettled) {
      settle(s);
      return;
    }
    const h = [store.head(), ...told].join(' ');
    try {
      if (h !== anchor.last && auth.putSecret(s, 'audit', h)) anchor.last = h;
    } catch (e) {
      aside(NO_MARK, e);
    }
  }
  function daily() {
    const d = new Date().toISOString().slice(0, 10);
    if (!store.backups().some((b) => b.startsWith('backup-' + d))) {
      try {
        const { problem } = store.backup(prefs().backupDir);
        if (problem) store.log('Trouble with the backup', problem);
      } catch (e) {
        console.error(e.message);
        try {
          store.log('Trouble with the backup', e.message);
        } catch {
          /* the same full disk stops the log too */
        }
      }
    }
  }
  return {
    server,
    auth,
    store,
    server6,
    daily,
    finds,
    findDaily,
    stopLook: () => {
      look?.closeAllConnections?.();
      look?.close();
      look = null;
    },
    start: async () => {
      await open(server6, '::1').catch((e) => {
        if (!['EADDRNOTAVAIL', 'EAFNOSUPPORT'].includes(e.code)) throw e;
      });
      await open(server, '127.0.0.1');
      return origin;
    },
  };
}

function cookie(req, name) {
  for (const c of (req.headers.cookie || '').split(';')) {
    const i = c.indexOf('=');
    if (c.slice(0, i).trim() === name) return c.slice(i + 1).trim();
  }
  return '';
}
function readBody(req, most) {
  return new Promise((ok, no) => {
    let n = 0,
      parts = []; // too much is read to its end without being kept, so that the answer still arrives; far too much ends the connection
    req.on('data', (c) => {
      n += c.length;
      if (n > 40e6) req.destroy();
      else if (n > most) {
        parts = [];
        no(new Bad('Too much data', 413));
      } else parts.push(c);
    });
    req.on('end', () => {
      try {
        const b = JSON.parse(Buffer.concat(parts).toString('utf8') || '{}');
        if (!b || typeof b !== 'object' || Array.isArray(b)) throw 0;
        ok(b);
      } catch {
        no(new Bad('The JSON is not correct'));
      }
    });
    req.on('error', no);
  });
}
/** Runs a fixed program with fixed arguments; no shell, so typed text can never become a command. */
function run(cmd, args, cwd, limit = 180e3) {
  return new Promise((ok) => {
    let out = '';
    const p = spawn(cmd, args, { cwd, shell: false, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    const add = (d) => {
      out = (out + d).slice(-20000);
    };
    p.stdout.on('data', add);
    p.stderr.on('data', add);
    const t = setTimeout(() => {
      add(`\nNot finished in ${limit === 180e3 ? 'three' : Math.round(limit / 6e4)} minutes, so it was stopped.`);
      p.kill();
    }, limit);
    p.on('error', (e) => {
      clearTimeout(t);
      console.error(e);
      ok({ code: 1, out: `The program did not run (${e.code ?? e.name}). Close the panel and open it again.` });
    });
    p.on('close', (code) => {
      clearTimeout(t);
      ok({ code: code ?? 1, out });
    });
  });
}

/** Where the browser is opened. Before the first login the set-up code goes along behind "#": that part never leaves the browser, and the page takes it out of the address at once. No "=" in it: explorer.exe opens nothing then. */
export const openAt = (url, auth) => (auth.ready ? url : `${url}/#${auth.setupCode}`);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { previewServer } = await import('../preview.mjs');
  try {
    const a = createAdmin({ auto: true });
    const url = await a.start();
    a.findDaily();
    a.daily(); // also on days without a login: posts are changed outside the panel too
    previewServer().on('error', () => console.log('The preview is already running.'));
    console.log(
      `\n  PANEL: ${url}\n  SITE (only to look at): http://127.0.0.1:4701\n\n  Keep this window open. Close it when your work is finished.\n`,
    );
    if (process.argv.includes('--open') && process.platform === 'win32')
      spawn('explorer.exe', [openAt(url, a.auth)], { detached: true, stdio: 'ignore' })
        .on('error', () => {})
        .unref();
    if (!a.auth.ready)
      console.log(
        `  SETUP CODE:  ${a.auth.setupCode.replace(/(.{4})(?=.)/g, '$1-')}\n  The browser fills it in by itself. Type it only if it is not filled in. Tell it to nobody.\n`,
      );
  } catch (e) {
    console.error(
      e.code === 'EADDRINUSE'
        ? 'The panel did not open: another program is already on 4700. If a second black window of the panel is open, use its address. If not, do not enter the password in the browser; restart the computer.'
        : ownWords(e)
          ? e.message
          : e,
    );
    process.exitCode = 1;
  }
}
