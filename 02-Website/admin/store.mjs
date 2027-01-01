// Files behind the admin panel: posts, the vacancy list, their older versions, trash, activity log and backups.
import {
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  mkdirSync,
  readdirSync,
  appendFileSync,
  rmSync,
  statSync,
  truncateSync,
  realpathSync,
} from 'node:fs';
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { raise, SHAPE } from '../src/lib/shape.mjs';
import { cleanPost, loadPosts, wholePost } from '../src/lib/content.mjs';
import { cleanVacancy, loadVacancies, MAX_ROWS } from '../src/lib/vacancies.mjs';
import { isSlug, isDate, todayIST, dateEn, isShut } from '../src/lib/util.mjs';
import { EMPTY, movesKnown } from '../tools/mark.mjs';

const sha = (x) => createHash('sha256').update(x).digest('hex');
const stamp = (d = new Date()) => d.toISOString().replace(/[:.]/g, '-');
/** The second folder is mostly a USB stick that lies in a drawer, as the guide asks. Only after this many days without a new copy there is something to say. */
const COPY_DAYS = 8;
/** An address in the network. It is never opened, not even to look: Windows would send the login of this computer there. */
const NET = /^\s*[\\/]{2}/;
/** Our own sentence, which may be shown: a plain Error made in a file of ours. What the computer or Node.js reports is made elsewhere (the first place in its stack), or has a system call or a code in letters, and may name folders. */
export const ownWords = (e) =>
  e?.constructor === Error &&
  typeof e.code !== 'string' &&
  !e.syscall &&
  !/\bE[A-Z]{3,}: /.test(e.message) &&
  /\/(?:(?:admin|src\/lib|tools)\/[\w-]+|build)\.mjs:\d/.test(
    String(e.stack)
      .split('\n')
      .find((l) => /^\s+at /.test(l)) ?? '',
  );
/** Why this folder cannot be the second place for backups, or ''. A copy inside the project is lost together with it, and a half address ("backup", "E:backup") means another folder each time. */
export function badPlace(dir, root) {
  if (NET.test(dir)) return 'A network folder (starting with \\\\) is not allowed; give a folder on a USB stick or on this computer'; // asked first: nothing below may touch the network
  if (process.platform === 'win32' ? !/^[a-z]:[\\/]/i.test(dir) : !isAbsolute(dir))
    return 'Write the full address of the second backup place, starting with the drive letter, such as E:\\backup';
  const up = resolve(root, '..'),
    home = existsSync(join(up, '.git')) || basename(resolve(root)) === '02-Website' ? up : resolve(root),
    real = (p) => {
      try {
        return realpathSync.native(p);
      } catch {
        return resolve(p);
      }
    };
  const inside = (a, b) => {
    const r = relative(a, b);
    return !r || !(r === '..' || r.startsWith('..' + sep) || isAbsolute(r));
  };
  return inside(home, resolve(dir)) || inside(real(home), real(dir))
    ? 'The second backup place is inside the folder of this project; if the folder is lost, the backup is lost too. Give a USB stick or a folder outside'
    : '';
}
const VERSION_RE = /^\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/,
  TRASH_RE = /^[a-z0-9][a-z0-9-]{0,90}\.\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.json$/;
export function writeSafe(file, text) {
  writeFileSync(file + '.tmp', text, { flush: true });
  renameSync(file + '.tmp', file);
}

/** One line of the log. `link` is what the next line names it by: its fingerprint, and for a line that cannot be read one of the line as it lies there. So half a line after a power cut is one break, not two. */
const logLine = (raw) => {
  let e = null,
    h;
  try {
    ({ h, ...e } = JSON.parse(raw));
  } catch {
    /* half a line */
  }
  return { e, link: typeof h === 'string' ? h : sha(raw), whole: !!e && sha(JSON.stringify(e)) === h };
};
/** Only a file that is not there counts as empty; any other trouble is trouble. */
const sizeOf = (f) => {
  try {
    return statSync(f).size;
  } catch (e) {
    if (e.code === 'ENOENT') return 0;
    throw e;
  }
};
export function createStore(root) {
  const posts = join(root, 'content', 'posts'),
    data = join(root, 'data'),
    hist = join(data, 'history'),
    marks = join(data, 'posts-seen.json'),
    trash = join(data, 'trash'),
    backups = join(data, 'backups'),
    auditFile = join(data, 'audit.jsonl'),
    vacFile = join(root, 'content', 'vacancies.json'),
    copyFile = join(data, 'backup-last.json'),
    moveFile = join(root, 'content', 'pages', 'redirects.json'),
    ledFile = join(data, 'moves-led.json');
  for (const d of [posts, hist, trash, backups]) mkdirSync(d, { recursive: true });
  const fileOf = (slug) => {
    if (!isSlug(slug)) throw new Error('wrong slug');
    return join(posts, slug + '.json');
  };
  const keep = (slug) => {
    const f = fileOf(slug);
    if (!existsSync(f)) return;
    const d = join(hist, slug);
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, stamp() + '.json'), readFileSync(f));
  };
  // publish.mjs names every post whose file is not what the panel wrote.
  const mark = (name, text) => {
    let seen = {};
    try {
      seen = JSON.parse(readFileSync(marks, 'utf8'));
    } catch {
      /* first one */
    }
    seen[name] = sha(text);
    if (name === '_redirects') seen._redirectsNo = (seen._redirectsNo || 0) + 1; // the same list written once more is younger than a yes given in between
    writeSafe(marks, JSON.stringify(seen));
  };
  // What went wrong with the last backup: here (`own`) and in the second folder (`second`). A backup made without the second folder says nothing about it.
  let copyKept = null;
  const copyRead = () => {
    if (copyKept) return copyKept;
    try {
      const c = JSON.parse(readFileSync(copyFile, 'utf8'));
      return c && typeof c === 'object' ? c : {};
    } catch {
      return {};
    }
  };
  const copyNote = (part) => {
    const c = { ...copyRead(), ...part };
    try {
      writeSafe(copyFile, JSON.stringify(c));
      copyKept = null;
    } catch {
      copyKept = c;
    }
  };
  /** The day of the newest copy that lies in the second folder: a finished full copy or a backup. '' when there is none or the folder is away. */
  const newestIn = (dir) => {
    if (badPlace(dir, root)) return '';
    const today = todayIST();
    let best = '';
    try {
      for (const x of readdirSync(dir)) {
        const m = /^formdarpan-(\d{4}-\d\d-\d\d)\.copy$/.exec(x) ?? /^backup-(\d{4}-\d\d-\d\d)T[\d-]+Z\.json$/.exec(x);
        if (m && isDate(m[1]) && m[1] <= today && m[1] > best && statSync(join(dir, x)).size > 0) best = m[1];
      }
    } catch {
      /* not there now */
    }
    return best;
  };
  /** What is known about the second folder in the settings. The stick is not always there, so the day of its newest copy is written down when it is seen. */
  const secondNow = (dir) => {
    const c = copyRead(),
      today = todayIST(),
      day = (v) => (isDate(v) && v <= today ? v : ''),
      was = c.dir === dir ? c : {},
      seen = newestIn(dir),
      reached = [day(was.reached), seen].sort().at(-1),
      failed = typeof was.second === 'string' ? was.second : '',
      failedOn = day(was.failedOn) || (failed ? today : ''); // a day that is still to come was written while the clock was wrong
    const now = {
      dir,
      since: day(was.since) || today,
      reached,
      second: failed && seen && failedOn && seen > failedOn ? '' : failed,
      failedOn,
    };
    if (Object.keys(now).some((k) => now[k] !== c[k])) copyNote(now);
    return now;
  };
  const whyNot = (e) =>
    (({
      ENOSPC: 'No space left on the disk',
      EACCES: 'No permission to write',
      EPERM: 'No permission to write',
      EROFS: 'Writing is locked there',
      EBUSY: 'The file is open in another program',
      ENOENT: 'The file or folder was not found',
    })[e.code] ?? (ownWords(e) ? e.message : `The computer refused (${e.code ?? e.name})`)) +
    (e.syscall && e.path ? `: ${basename(e.path)}` : ''); // never the whole path
  let lastHash = 'start',
    count = 0;

  const store = {
    /** One damaged file must not hide all the others: it is left out here and named by broken(). */
    list: () => loadPosts(posts, []),
    broken() {
      const b = [];
      loadPosts(posts, b);
      return b;
    },
    get(slug) {
      const f = fileOf(slug);
      return existsSync(f) ? cleanPost(JSON.parse(readFileSync(f, 'utf8'))) : null;
    },
    /** For the editor: nothing cut off, so that a rule that is too long is shortened by a person and not by us. */
    getWhole(slug) {
      const f = fileOf(slug);
      return existsSync(f) ? wholePost(JSON.parse(readFileSync(f, 'utf8'))) : null;
    },
    /** Fingerprint of the file as it lies there, so that one window does not undo what another one saved. */
    rev(slug) {
      const f = fileOf(slug);
      return existsSync(f) ? sha(readFileSync(f)).slice(0, 16) : '';
    },
    /** `was` is the slug the editor opened ('' for a new post); it stops one post from silently replacing another. */
    save(p, was) {
      const f = fileOf(p.slug);
      if (p.slug !== was && existsSync(f)) throw new Error('A post with this address (slug) is already here');
      if (was && was !== p.slug) {
        keep(was);
        keepMove(was);
      } else keep(p.slug);
      const text = JSON.stringify(p, null, 2) + '\n';
      writeSafe(f, text);
      mark(p.slug, text);
    },
    trash(slug) {
      const f = fileOf(slug);
      if (!existsSync(f)) throw new Error('The post was not found');
      return keepMove(slug);
    },
    /** What was removed, the newest first. Nothing in the trash is ever deleted by the program. */
    trashed(n = 60) {
      const read = (d, f) => {
          try {
            return JSON.parse(readFileSync(join(d, f), 'utf8'));
          } catch {
            return null;
          }
        },
        at = (f) => f.slice(-29, -5).replace(/T(\d\d)-(\d\d)-(\d\d)-/, 'T$1:$2:$3.'),
        files = (d) =>
          existsSync(d)
            ? readdirSync(d)
                .filter((f) => TRASH_RE.test(f))
                .sort((a, b) => b.slice(-29).localeCompare(a.slice(-29)))
                .slice(0, n)
            : [];
      return {
        posts: files(trash).map((file) => {
          const p = read(trash, file);
          return {
            file,
            at: at(file),
            title: p ? p.shortTitle || p.title : 'the file could not be read',
            slug: p?.slug ?? '',
            there: !p || existsSync(join(posts, p.slug + '.json')),
          };
        }),
        vacancies: files(join(trash, '_vacancies')).map((file) => {
          const l = read(join(trash, '_vacancies'), file)?.items ?? [];
          return { file, at: at(file), n: l.length, titles: l.slice(0, 5).map((x) => x?.title || x?.id || '?') };
        }),
      };
    },
    /** Puts one removed thing back. A post comes back as it was; after more than a day it comes back as a draft, because its dates may be old. */
    untrash(kind, file) {
      if (!TRASH_RE.test(file)) throw new Error('wrong name');
      const f = join(kind === 'vacancies' ? join(trash, '_vacancies') : trash, file);
      if (!existsSync(f)) throw moved('This is no longer in the trash. Open the page again');
      const was = readFileSync(f, 'utf8'),
        j = JSON.parse(was);
      if (kind === 'vacancies') {
        const list = vacRead(),
          ids = new Set(list.items.map((x) => x.id)),
          back = j.items.filter((x) => !ids.has(x.id));
        if (!back.length) throw moved(j.items.length === 1 ? 'This job is already in the list' : 'All these jobs are already in the list');
        if (list.items.length + back.length > MAX_ROWS) throw new Error(`The list cannot hold more than ${MAX_ROWS} jobs`);
        vacWrite({ ...list, items: [...list.items, ...back], updatedOn: todayIST() });
        const stay = j.items.filter((x) => ids.has(x.id));
        if (stay.length) writeSafe(f, JSON.stringify({ ...j, items: stay }));
        else rmSync(f);
        return { n: back.length, left: stay.length };
      }
      const p = cleanPost(j),
        to = fileOf(p.slug);
      if (existsSync(to)) throw moved(`A post with the same address (${p.slug}) is already here. Look at that one first`);
      const old = Date.now() - Date.parse(file.slice(-29, -5).replace(/T(\d\d)-(\d\d)-(\d\d)-/, 'T$1:$2:$3.')) > 864e5,
        draft = p.status === 'published' && old;
      // The file comes back as it was, not in the short form of cleanPost(): nothing that is too long may get lost on the way.
      const text = draft
        ? JSON.stringify({ ...j, status: 'draft', publishedOn: p.publishedOn || p.createdOn || todayIST() }, null, 2) + '\n' // it was online: its address may lead on and is not renamed
        : was;
      writeSafe(to, text);
      mark(p.slug, text);
      rmSync(f);
      return { slug: p.slug, draft };
    },
    /** Where old addresses lead, "old-slug" to "/new-page/". The build reads the same file and stops at a wrong line. */
    moves() {
      if (!existsSync(moveFile)) {
        // Going on with an empty list would write over the loss, and publishing could no longer see it.
        if ((movesKnown(root).latest ?? EMPTY) !== EMPTY)
          throw new Error(
            'The file with the old addresses (redirects.json) is missing, but it was there before. Bring the old version back with "5-backup-wapas-layen.bat"',
          );
        return new Map();
      }
      const text = readFileSync(moveFile, 'utf8');
      let j = null;
      try {
        j = JSON.parse(text);
      } catch {
        /* said below */
      }
      if (!j || typeof j !== 'object' || Array.isArray(j))
        throw new Error(
          'The file with the old addresses (redirects.json) is damaged, so the site cannot be built. Bring the old version back with "5-backup-wapas-layen.bat"',
        );
      return new Map(Object.entries(j));
    },
    /** The list from before goes into the history first. One that somebody else changed does not become ours by being written once more: publishing asks about it. */
    saveMoves(m) {
      const { cur, latest } = movesKnown(root),
        ours = (cur ?? EMPTY) === (latest ?? EMPTY);
      if (existsSync(moveFile)) {
        const d = join(hist, '_redirects');
        mkdirSync(d, { recursive: true });
        writeFileSync(join(d, stamp() + '.json'), readFileSync(moveFile), { flush: true });
      }
      mkdirSync(join(moveFile, '..'), { recursive: true });
      const text = JSON.stringify(Object.fromEntries(m), null, 2) + '\n';
      writeSafe(moveFile, text);
      if (ours) mark('_redirects', text);
    },
    /** Which old addresses led to a page when it went: page -> addresses, in the order in which the pages went. A damaged file counts as nothing remembered. */
    led() {
      let j = null;
      try {
        j = JSON.parse(readFileSync(ledFile, 'utf8'));
      } catch {
        /* nothing remembered */
      }
      if (!j || typeof j !== 'object') return new Map();
      return new Map(
        Object.entries(j)
          .filter(([, l]) => Array.isArray(l))
          .map(([s, l]) => [s, l.filter((k) => typeof k === 'string')]),
      );
    },
    /** Written only when something changed; pages with nothing left go. */
    saveLed(m) {
      const text = (x) => JSON.stringify(Object.fromEntries([...x].filter(([, l]) => l.length)));
      if (text(m) !== text(this.led())) writeSafe(ledFile, text(m));
    },
    versions(slug) {
      fileOf(slug);
      const d = join(hist, slug);
      return existsSync(d)
        ? readdirSync(d)
            .filter((x) => VERSION_RE.test(x))
            .sort()
            .reverse()
            .slice(0, 50)
        : [];
    },
    version(slug, name) {
      if (!VERSION_RE.test(name)) throw new Error('wrong name');
      fileOf(slug);
      return wholePost(JSON.parse(readFileSync(join(hist, slug, name), 'utf8'))); // uncut: saving names what is too long
    },
    /** Every row with `rev`, the fingerprint of what the browser is shown; `over` is the same for all rows whose last date has passed, '' when there are none. */
    vacancies(today) {
      const j = vacRead(),
        rows = vacRows(j);
      return { updatedOn: isDate(j.updatedOn) ? j.updatedOn : '', over: vacOver(rows, today).rev, rows };
    },
    vacancy(id, rev) {
      const j = vacRead();
      return vacRows(j)[vacAt(j, id, rev)].row;
    },
    /** `id` and `rev` name the row as it was opened; without them `row` is a new one. */
    saveVacancy(row, id = '', rev = '') {
      const j = vacRead();
      if (id || rev) {
        const i = vacAt(j, id, rev);
        vacAside(join(hist, '_vacancies'), row.id, [j.items[i]]);
        j.items[i] = row;
      } else if (j.items.length >= MAX_ROWS) throw new Error(`The list already has ${MAX_ROWS} jobs. First remove old ones`);
      else j.items.push((row = { ...row, addedOn: todayIST() }));
      vacWrite({ ...j, updatedOn: todayIST() });
      return { row, rev: revOf(row) };
    },
    dropVacancy(id, rev) {
      const j = vacRead(),
        i = vacAt(j, id, rev);
      return vacDrop({ ...j, updatedOn: todayIST() }, id, [i]);
    },
    /** Many rows in one step: all of it is written, or nothing. `replace` names every row as it was shown. */
    manyVacancies({ replace = [], add = [], drop = [] }) {
      const j = vacRead(),
        at = new Map(vacRows(j).map((x, i) => [x.row.id + ' ' + x.rev, i])),
        where = (x) => {
          const i = at.get(x.id + ' ' + x.rev);
          if (i === undefined) throw moved('The list has changed in the meantime, so nothing was changed. Look again and then do it');
          return i;
        };
      add = add.map((x) => ({ ...x, addedOn: todayIST() }));
      const r = replace.map((x) => [where(x), x.row]),
        d = new Set(drop.map(where));
      if (j.items.length + add.length - d.size > MAX_ROWS) throw new Error(`The list cannot hold more than ${MAX_ROWS} jobs`);
      let was = '',
        file = '';
      if (r.length)
        was = vacAside(
          join(hist, '_vacancies'),
          'many',
          r.map(([i]) => j.items[i]),
          r.map(([, row]) => revOf(row)),
        );
      if (d.size)
        file = vacAside(
          join(trash, '_vacancies'),
          'many',
          [...d].map((i) => j.items[i]),
        );
      for (const [i, row] of r) j.items[i] = row;
      vacWrite({ ...j, items: [...j.items.filter((_, i) => !d.has(i)), ...add], updatedOn: todayIST() });
      return { file, was };
    },
    /** Takes one step for many rows back. A row that was changed again since stays as it is. */
    undoMany(file) {
      if (!TRASH_RE.test(file)) throw new Error('wrong name');
      const f = join(hist, '_vacancies', file);
      if (!existsSync(f)) throw moved('This change is no longer found');
      const { items, after } = JSON.parse(readFileSync(f, 'utf8'));
      if (!Array.isArray(after)) throw new Error('This is not a change of many at once');
      const j = vacRead(),
        rows = vacRows(j);
      let n = 0;
      items.forEach((old, i) => {
        const at = rows.findIndex((x) => x.rev === after[i]);
        if (at >= 0) {
          j.items[at] = old;
          n++;
        }
      });
      if (!n) throw moved('These jobs have changed again in the meantime, so nothing was put back');
      vacWrite({ ...j, updatedOn: todayIST() });
      return { n, left: items.length - n };
    },
    /** One fingerprint for the whole list: a preview is only carried out on the list it was made from. */
    vacMark(rows) {
      return sha(rows.map((x) => x.row.id + x.rev).join()).slice(0, 16);
    },
    /** Removes exactly the rows the owner was shown. Readers did not see them any more, so the date of the list stays. */
    dropOver(today, rev) {
      const j = vacRead(),
        o = vacOver(vacRows(j), today);
      if (!o.rev || o.rev !== rev) throw moved('The list has changed in the meantime, so nothing was removed. Look again and then remove');
      vacDrop(j, 'over', o.at);
      return o.at.length;
    },
    /** Every line carries the fingerprint of the line before it, so a removed or edited line shows up. */
    log(action, detail = '') {
      const e = { at: new Date().toISOString(), action, detail: String(detail).slice(0, 200), p: lastHash },
        h = sha(JSON.stringify(e)),
        size = sizeOf(auditFile);
      try {
        appendFileSync(auditFile, JSON.stringify({ ...e, h }) + '\n');
      } catch (err) {
        try {
          if (sizeOf(auditFile) > size) truncateSync(auditFile, size);
        } catch {
          /* cannot be mended now; the log then says itself that it is damaged */
        }
        throw err;
      } // half a line on a full disk would make the next one look forged
      lastHash = h;
      count++;
    }, // counted only when it is really there
    head: () => `${count}:${lastHash}`,
    /** Reads the whole log. `cut`: the end no longer fits the mark. `breaks`: every place inside where a line does not follow the one before it, named by these two lines, so that any change beside it makes another name. */
    audit(n = 100, mark = '') {
      if (mark === '0:start') mark = ''; // the first set-up could not write a line: nothing was there that could have been cut
      const text = existsSync(auditFile) ? readFileSync(auditFile, 'utf8') : '',
        lines = text.split('\n').filter((x) => x.trim()),
        out = [],
        breaks = [],
        [at, want] = mark.split(':');
      let prev = 'start',
        before = '';
      const cut = !!mark && (!lines[at - 1] || logLine(lines[at - 1]).link !== want);
      lines.forEach((raw, i) => {
        const { e, link, whole } = logLine(raw);
        if (!whole || e.p !== prev) breaks.push({ name: sha(before + '\n' + raw).slice(0, 24), line: i + 1 });
        if (e) out.push({ at: e.at, action: e.action, detail: e.detail });
        prev = link;
        before = raw;
      });
      return {
        ok: !cut && !breaks.length,
        cut,
        breaks,
        rows: out.slice(-n).reverse(),
        end: { count: lines.length, link: prev, half: !!text && !text.endsWith('\n') },
      };
    },
    /** The next line follows the end that audit() has just seen. */
    follow({ end }) {
      if (end.half) appendFileSync(auditFile, '\n');
      count = end.count;
      lastHash = end.link;
    },
    /** `second` is said to the owner after pressing the button. `problem` is '' when nothing went wrong; a second folder that is not there (`away`) is no fault. */
    backup(extra = '') {
      try {
        return makeBackup(extra);
      } catch (e) {
        const why = whyNot(e);
        copyNote({ own: 'The backup was not made: ' + why });
        throw new Error('The backup was not made: ' + why, { cause: e });
      }
    },
    /** What the owner has to know about the last backup. The second folder counts only while it is the one in the settings. `late` is no fault: no new copy was seen there for some days. */
    backupTrouble(extra = '') {
      const { own } = copyRead(),
        out = { own: typeof own === 'string' ? own : '', second: '', late: '' };
      if (!extra) return out;
      const { second, reached, since } = secondNow(extra),
        days = (Date.parse(todayIST()) - Date.parse(reached || since)) / 864e5;
      if (second) return { ...out, second };
      return days > COPY_DAYS
        ? {
            ...out,
            late: reached
              ? `The last copy in the second place was seen on ${dateEn(reached)}, so it is ${days} days old.`
              : `Not one copy was seen in the second place in ${days} days.`,
          }
        : out;
    },
    backups: () =>
      readdirSync(backups)
        .filter((x) => /^backup-[\dTZ-]+\.json$/.test(x))
        .sort()
        .reverse(),
  };
  /** The log lies beside every backup under the same time, so that a log cut later can be held against it. It holds what was done with which post, site or file, never a password, code or token (test `admin`). A restore leaves the log of today alone: to put an older one in its place would itself be a cut. */
  const logOf = (name) => name.replace(/^backup-(.*)\.json$/, 'audit-$1.jsonl');
  function makeBackup(extra) {
    const files = {},
      skipped = [];
    const walk = (d, rel) => {
      for (const x of readdirSync(d, { withFileTypes: true })) {
        if (x.isDirectory()) walk(join(d, x.name), rel + x.name + '/');
        else if (NAME.test(rel + x.name)) files[rel + x.name] = readFileSync(join(d, x.name), 'utf8');
        else skipped.push(rel + x.name);
      }
    };
    walk(join(root, 'content'), 'content/');
    for (const f of LISTS) if (existsSync(join(root, f))) files[f] = readFileSync(join(root, f), 'utf8');
    const body = JSON.stringify({ v: SHAPE, made: new Date().toISOString(), sha256: sha(JSON.stringify(files)), files });
    const name = `backup-${stamp()}.json`;
    writeSafe(join(backups, name), body);
    let second = '';
    try {
      checkFiles(files);
    } catch (e) {
      second = `Please note, this backup cannot be restored: ${e.message}`;
    }
    if (skipped.length && !second) second = `Unknown files were not put in the backup: ${skipped.slice(0, 4).join(', ')}`;
    let log = null;
    try {
      log = readFileSync(auditFile);
      writeSafe(join(backups, logOf(name)), log);
    } catch (e) {
      if (e.code !== 'ENOENT')
        second = [
          second,
          'The backup is made, but the record "Who did what and when" could not be kept with it: ' +
            whyNot({ code: e.code, name: e.name, message: '' }),
        ]
          .filter(Boolean)
          .join('. ');
    }
    const say = second;
    second = '';
    let miss = '',
      away = false;
    const wrong = extra && badPlace(extra, root);
    if (wrong) second = miss = 'Not saved in the second place: ' + wrong;
    else if (extra) {
      if (!existsSync(extra)) {
        away = true;
        second = 'The second place was not found now, so the copy was made only on this computer. If you want it on the USB stick too, plug it in and press again';
      } else
        try {
          writeSafe(join(extra, name), body);
          if (log) writeSafe(join(extra, logOf(name)), log);
          second = 'Also saved in the second place';
        } catch (e) {
          second = miss = 'Not saved in the second place: ' + whyNot(e);
        }
    }
    second = [say, second].filter(Boolean).join('. ');
    const mine = readdirSync(backups)
      .filter((x) => /^backup-[\dTZ-]+\.json$/.test(x))
      .sort();
    const day = new Map();
    for (const x of mine) if (!day.has(x.slice(7, 17))) day.set(x.slice(7, 17), x);
    const keepIt = new Set([...mine.slice(-20), ...[...day.values()].slice(-60)]);
    for (const x of mine)
      if (!keepIt.has(x)) {
        rmSync(join(backups, x));
        rmSync(join(backups, logOf(x)), { force: true });
      }
    copyNote({ at: new Date().toISOString(), own: say });
    if (extra) {
      secondNow(extra);
      if (!away) copyNote({ second: miss, failedOn: miss ? todayIST() : '' });
    } // a folder that is away says nothing about an earlier failure
    return { name, files: Object.keys(files).length, second, away, problem: [say, miss].filter(Boolean).join('. ') };
  }
  function keepMove(slug) {
    const file = `${slug}.${stamp()}.json`;
    renameSync(fileOf(slug), join(trash, file));
    return file;
  }

  // The vacancy list is one file, also written by others. A change replaces its own row and leaves every other one exactly as it lies there; a damaged file is never written over.
  const moved = (m) => Object.assign(new Error(m), { code: 409 }),
    revOf = (row) => sha(JSON.stringify(row)).slice(0, 16);
  function vacRead() {
    loadVacancies(vacFile);
    return raise('list', existsSync(vacFile) ? JSON.parse(readFileSync(vacFile, 'utf8')) : { updatedOn: '', items: [] });
  }
  function vacRows(j) {
    return j.items.map((x) => {
      const row = cleanVacancy(x);
      return { row, rev: revOf(row) };
    });
  }
  function vacAt(j, id, rev) {
    const rows = vacRows(j),
      i = rows.findIndex((x) => x.row.id === id && x.rev === rev);
    if (i < 0)
      throw moved(
        rows.some((x) => x.row.id === id)
          ? 'This job was changed from somewhere else in the meantime, so nothing was done. Open "Job list" again, look at the new version, then change it'
          : 'This job is no longer in the list. Open "Job list" again',
      );
    return i;
  }
  function vacOver(rows, today) {
    const at = rows.flatMap(({ row }, i) => (isShut(row, today) ? [i] : []));
    return { at, rev: at.length ? sha(at.map((i) => rows[i].row.id + rows[i].rev).join()).slice(0, 16) : '' };
  }
  function vacAside(dir, id, items, after) {
    mkdirSync(dir, { recursive: true });
    const file = `${isSlug(id) ? id : 'row'}.${stamp()}.json`;
    writeFileSync(join(dir, file), JSON.stringify({ items, after }, null, 2) + '\n', { flush: true });
    return file;
  }
  function vacDrop(j, id, at) {
    const file = vacAside(
        join(trash, '_vacancies'),
        id,
        at.map((i) => j.items[i]),
      ),
      gone = new Set(at);
    vacWrite({ ...j, items: j.items.filter((_, i) => !gone.has(i)) });
    return file;
  }
  function vacWrite(j) {
    const text = JSON.stringify(j, null, 2) + '\n';
    writeSafe(vacFile, text);
    mark('_vacancies', text);
  }
  store.follow(store.audit(0));
  return store;
}

/** Checks a backup file and returns its contents. */
export function readBackup(text) {
  const b = JSON.parse(text);
  if (b && typeof b === 'object') raise('backup', b);
  if (!b?.files || typeof b.made !== 'string' || sha(JSON.stringify(b.files)) !== b.sha256)
    throw new Error('The backup file is damaged (fingerprint not found)');
  return b;
}
/** What lies beside content/ and belongs into every backup: settings, checked sites, sites that want to be asked before a link. */
export const LISTS = ['site.config.json', 'official-domains.json', 'ask-first.json'];
/** The only files a backup may hold: taken from here when it is made, asked again when it comes back. */
const NAME =
  /^(content\/(posts|pages)\/[a-z0-9-]+\.(json|md)|content\/(vacancies|exams)\.json|site\.config\.json|official-domains\.json|ask-first\.json)$/;
function checkFiles(files) {
  const box = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  for (const [name, body] of Object.entries(files)) {
    if (!NAME.test(name)) throw new Error('Wrong file name in the backup: ' + name);
    if (typeof body !== 'string') throw new Error('Wrong file in the backup: ' + name);
    if (!name.endsWith('.json')) continue;
    let j;
    try {
      j = JSON.parse(body);
    } catch {
      throw new Error('Damaged file in the backup: ' + name);
    }
    if (name.startsWith('content/posts/') && (!isSlug(j?.slug) || `content/posts/${j.slug}.json` !== name))
      throw new Error('Wrong post in the backup: ' + name);
    if (
      (/^content\/(vacancies|exams)\.json$/.test(name) && !Array.isArray(j?.items)) ||
      (name === 'official-domains.json' && !(Array.isArray(j?.domains) && j.domains.every((d) => typeof d?.domain === 'string'))) ||
      (name === 'ask-first.json' && !(Array.isArray(j?.hosts) && j.hosts.every((d) => typeof d?.host === 'string'))) ||
      (name === 'site.config.json' && !(box(j?.ads) && box(j.ads.slots) && box(j.social)))
    )
      throw new Error('Incomplete file in the backup: ' + name);
  }
}
/** Puts a backup into `target`. Refuses names that point outside it. */
export function restoreBackup(text, target) {
  const b = readBackup(text),
    base = resolve(target);
  let n = 0;
  checkFiles(b.files);
  for (const [name, body] of Object.entries(b.files)) {
    const f = resolve(base, name);
    if (!f.startsWith(base + sep)) throw new Error('wrong address');
    mkdirSync(join(f, '..'), { recursive: true });
    writeSafe(f, body);
    n++;
  }
  return { made: b.made, files: n };
}
