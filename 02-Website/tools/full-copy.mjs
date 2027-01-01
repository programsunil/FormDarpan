// One locked file with everything that is needed to start again on another computer: the history of the code and guides (git),
// the newest backup of posts, vacancies and settings, the activity log, and the search tools with their proofs (08-Khoj). Not in it: the login of the panel, its phone code and tokens.
//   node tools/full-copy.mjs <folder>             asks for a password (twice) and writes formdarpan-YYYY-MM-DD.copy
//   node tools/full-copy.mjs --open <file> <to>   asks for the password and unpacks into a new folder
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  lstatSync,
  rmSync,
  renameSync,
  mkdtempSync,
  cpSync,
} from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import * as crypto from 'node:crypto';
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { gzipSync, gunzipSync } from 'node:zlib';
import { runGit } from './git.mjs';
import { createStore } from '../admin/store.mjs';
import { passwordProblem } from '../admin/auth.mjs';
import { todayIST } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  MAGIC = Buffer.from('FDCOPY1\n'),
  COST = { m: 65536, t: 3, p: 1 };
/** Argon2id came with Node.js 24.7. No second, older method: a copy must open the same way everywhere, and on a new computer the newest Node.js is there anyway. */
const needArgon = () => {
  if (typeof crypto.argon2Sync !== 'function')
    throw new Error(
      `Node.js on this computer is old (${process.version}), it can neither make nor open a copy. Install the new LTS version from nodejs.org, then run this again. Your posts and old copies are safe.`,
    );
};
const lock = (password, salt, c) =>
  crypto.argon2Sync('argon2id', {
    message: password.normalize('NFKC'),
    nonce: salt,
    parallelism: c.p,
    tagLength: 32,
    memory: c.m,
    passes: c.t,
  });
const sha = (b) => createHash('sha256').update(b).digest('hex'),
  NAME = /^(code\.bundle|(?:audit|releases)\.jsonl|backup-[\dTZ-]+\.json|PADHEN\.txt)$/;
/** The search tools and their proofs: programs and text, no saved PDFs or pictures. The same rule reads the names back, so that no name can lead out of the folder: plain folders, no dot at the start or end of a part, no device name of Windows. */
const SEARCH = '08-Khoj',
  FOUND = /^08-Khoj(?:\/(?!(?:con|prn|aux|nul|com\d|lpt\d)(?:[./]|$))[\p{L}\p{N}_-][\p{L}\p{M}\p{N} _.()+,=@&-]*(?<![ .]))+$/iu,
  KEEP = /\.(mjs|cjs|js|py|sh|ps1|bat|md|json|txt)$/i,
  BIGGEST = 50e6;
const known = (n) => NAME.test(n) || (FOUND.test(n) && KEEP.test(n));

/** AES-256-GCM: a changed or cut file does not open at all. */
export function seal(files, password, cost = COST) {
  const salt = randomBytes(16),
    iv = randomBytes(12),
    head = Buffer.from(
      JSON.stringify({ made: new Date().toISOString(), cost, salt: salt.toString('base64'), iv: iv.toString('base64') }) + '\n',
    );
  const list = Buffer.from(JSON.stringify([...files].map(([name, b]) => ({ name, size: b.length, sha: sha(b) }))) + '\n'),
    c = createCipheriv('aes-256-gcm', lock(password, salt, cost), iv);
  c.setAAD(head);
  const body = Buffer.concat([c.update(gzipSync(Buffer.concat([list, ...files.values()]))), c.final()]);
  return Buffer.concat([MAGIC, head, c.getAuthTag(), body]);
}
export function unseal(b, password) {
  if (!b.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('This is not a file with a full copy of FormDarpan');
  const end = b.indexOf(10, MAGIC.length) + 1,
    head = b.subarray(MAGIC.length, end),
    h = JSON.parse(head);
  const { m, t, p } = h.cost ?? {};
  if (!(m <= 1 << 20 && t <= 20 && p <= 8)) throw new Error('The top part of the file is not correct');
  const d = createDecipheriv('aes-256-gcm', lock(password, Buffer.from(h.salt, 'base64'), h.cost), Buffer.from(h.iv, 'base64'), {
    authTagLength: 16,
  });
  d.setAAD(head);
  d.setAuthTag(b.subarray(end, end + 16));
  let x;
  try {
    x = gunzipSync(Buffer.concat([d.update(b.subarray(end + 16)), d.final()]), { maxOutputLength: 2e9 });
  } catch {
    throw new Error('The password is wrong, or the file is damaged');
  }
  const cut = x.indexOf(10) + 1,
    files = new Map();
  let at = cut;
  for (const f of JSON.parse(x.subarray(0, cut))) {
    const part = x.subarray(at, (at += f.size));
    if (!known(String(f.name)) || sha(part) !== f.sha) throw new Error('Something is wrong inside the file: ' + String(f.name).slice(0, 60));
    files.set(f.name, part);
  }
  return { made: h.made, files };
}

/** Folder beside the copies with the program that can open them. */
const OPENER = 'kholne-wala',
  PARTS = ['admin', 'src', 'tools'],
  NOTED = 'opener.json';
/**
 * Fingerprint of that program, for the paper that holds the password: it lies unlocked on the stick, and somebody who had the stick could
 * swap it to learn the password. SHA-256 over "<sha256 of the file>  <its path>" per line, sorted; 06-Security/04 has the same in PowerShell.
 */
export function openerMark(tool) {
  const lines = [];
  const walk = (rel) => {
    for (const e of readdirSync(join(tool, rel), { withFileTypes: true })) {
      const n = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(n);
      else lines.push(`${e.isFile() ? sha(readFileSync(join(tool, n))) : 'link'.padEnd(64)}  ${n}`);
    }
  };
  for (const d of PARTS) if (lstatSync(join(tool, d), { throwIfNoEntry: false })?.isDirectory()) walk(d);
  return lines.length
    ? sha(Buffer.from(lines.sort((a, b) => (a.slice(66) < b.slice(66) ? -1 : 1)).join('\n')))
        .slice(0, 20)
        .replace(/.{4}(?=.)/g, '$&-')
    : '';
}
/** Marks of all openers we have put on a stick, the newest last: two sticks may be used in turn, and the second one still holds the program of an earlier copy. */
const ourMarks = (root) => {
  try {
    const j = JSON.parse(readFileSync(join(root, 'data', NOTED), 'utf8'));
    return (Array.isArray(j) ? j : [j]).filter((x) => typeof x?.mark === 'string');
  } catch {
    return [];
  }
};
/** Was the program on the stick changed since we put it there? Our own note of it lies on the computer, not on the stick. */
function openerChanged(root, tool) {
  const now = openerMark(tool),
    known = ourMarks(root);
  const more = existsSync(tool) ? readdirSync(tool).filter((x) => !PARTS.includes(x)) : [];
  return [
    ...(known.length && now && !known.some((x) => x.mark === now)
      ? [
          'The opening program on the USB stick was not like any we ever put there. Somebody may have changed it. A new one is there now. If you opened a copy with the program on the USB stick in the meantime, change the password of this copy.',
        ]
      : []),
    ...(more.length
      ? [`The folder ${OPENER} has something that we did not put there: ${more.slice(0, 3).join(', ')}. Do not open it, look at it and remove it.`]
      : []),
  ];
}
const README = `This is the full copy of FormDarpan.

code.bundle        the whole code, posts, guides and their old versions (git)
backup-....json    the newest backup: posts, job list, policy pages, settings
audit.jsonl        who did what and when
releases.jsonl     which version went online when
08-Khoj            tools for finding jobs and the proofs (not the saved PDFs and pictures)

How to bring it back on a new computer:
1. Install Node.js LTS from nodejs.org and Git for Windows from git-scm.com.
2. Open PowerShell right here and run:   git clone code.bundle "D:\\Research Website"
3. Put backup-....json into "D:\\Research Website\\02-Website\\data\\backups" (make the folder if it is not there).
4. Put the things from the folder 08-Khoj into "D:\\Research Website\\08-Khoj".
5. Run 5-backup-wapas-layen.bat in 02-Website and restore that backup.
6. Run 1-admin-kholen.bat and make a new login. The old login is not in this copy, on purpose.
`;
/** Reads the search folder. Links and junctions are not followed, not even one in the place of the folder itself. A file that cannot go along, or the folder itself when it cannot be read, is named and never stops the copy. */
function searchFiles(home, say) {
  const files = new Map(),
    left = [];
  let links = 0;
  const walk = (rel) => {
    for (const e of readdirSync(join(home, rel), { withFileTypes: true })) {
      const n = rel + '/' + e.name;
      if (e.isSymbolicLink()) links++;
      else if (e.isDirectory()) {
        if (/^(node_modules|\.git)$/.test(e.name)) continue;
        try {
          walk(n);
        } catch {
          left.push(n);
        }
      } else if (e.isFile() && KEEP.test(n)) {
        try {
          if (!FOUND.test(n) || statSync(join(home, n)).size > BIGGEST) left.push(n);
          else files.set(n, readFileSync(join(home, n)));
        } catch {
          left.push(n);
        }
      }
    }
  };
  try {
    const top = lstatSync(join(home, SEARCH), { throwIfNoEntry: false });
    if (top?.isSymbolicLink()) links++;
    else if (top?.isDirectory()) walk(SEARCH);
  } catch (e) {
    say.push(`The folder ${SEARCH} cannot be opened (${e.code || e.message}), so nothing from it is in this copy. Everything else is in the copy.`);
  }
  if (links) say.push(`${SEARCH} has a way (link) to another folder in ${links} places; the things there are not in the copy.`);
  if (left.length)
    say.push(`${left.length} files of ${SEARCH} did not come into the copy (strange name, too large or cannot be opened), such as ${left[0].slice(0, 80)}`);
  return files;
}
export function collect(root = ROOT, git = runGit) {
  const files = new Map([['PADHEN.txt', Buffer.from(README)]]),
    say = [],
    home = resolve(root, '..'),
    name = createStore(root).backup().name;
  files.set(name, readFileSync(join(root, 'data', 'backups', name)));
  const log = join(root, 'data', 'audit.jsonl');
  if (existsSync(log)) files.set('audit.jsonl', readFileSync(log));
  const sendings = join(root, 'data', 'releases.jsonl');
  if (existsSync(sendings)) files.set('releases.jsonl', readFileSync(sendings));
  if (existsSync(join(home, '.git'))) {
    const s = git(['status', '--porcelain'], home).text.split('\n').filter(Boolean).length;
    if (s) say.push(`The new changes of ${s} files are not in the history yet; the backup has the new version of posts and jobs, not of the code.`);
    const tmp = mkdtempSync(join(tmpdir(), 'copy-')),
      f = join(tmp, 'code.bundle');
    try {
      const r = git(['bundle', 'create', f, '--all'], home);
      if (r.code) throw new Error('The copy of the code was not made: ' + r.out.slice(-300));
      files.set('code.bundle', readFileSync(f));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  } else say.push('The history of the code (git) was not found, so the copy has no code.');
  for (const [n, b] of searchFiles(home, say)) files.set(n, b);
  return { files, say };
}
export function fullCopy({ root = ROOT, to, password, git = runGit, cost = COST, day = todayIST() }) {
  needArgon();
  if (/^\s*[\\/]{2}/.test(to)) throw new Error('A network folder is not allowed');
  if (!existsSync(to) || !statSync(to).isDirectory()) throw new Error('This folder was not found: ' + to);
  const bad = passwordProblem(password);
  if (bad) throw new Error(bad);
  const f = join(to, `formdarpan-${day}.copy`),
    tool = join(to, OPENER);
  // A link in the place of our folder would lead the clearing below into somebody's other files.
  for (const x of [f, f + '.tmp', tool, ...PARTS.map((d) => join(tool, d))])
    if (lstatSync(x, { throwIfNoEntry: false })?.isSymbolicLink())
      throw new Error(
        `At this place there is not our file but a way (link) to another folder: ${x}\nRemove it, then run this again. Nothing was erased.`,
      );
  const { files, say } = collect(root, git),
    b = seal(files, password, cost);
  rmSync(f + '.tmp', { force: true });
  writeFileSync(f + '.tmp', b, { flush: true });
  // Read back from the stick before it gets its name: a copy that cannot be opened must never lie there looking finished.
  try {
    if (unseal(readFileSync(f + '.tmp'), password).files.size !== files.size)
      throw new Error('The finished copy was not complete when it was read again');
  } catch (e) {
    rmSync(f + '.tmp', { force: true });
    throw e;
  }
  renameSync(f + '.tmp', f);
  // The program that opens the lock goes along: on a new computer nothing else would be there to do it. Only code, nothing secret.
  say.push(...openerChanged(root, tool));
  for (const d of PARTS) {
    rmSync(join(tool, d), { recursive: true, force: true });
    cpSync(join(ROOT, d), join(tool, d), { recursive: true, filter: (x) => statSync(x).isDirectory() || /\.(mjs|js|css|html)$/.test(x) });
  }
  const mark = openerMark(tool);
  try {
    writeFileSync(
      join(root, 'data', NOTED),
      JSON.stringify([...ourMarks(root).filter((x) => x.mark !== mark), { mark, on: day }].slice(-60)),
    );
  } catch {
    /* then the next copy cannot compare, nothing else */
  }
  const old = readdirSync(to)
    .filter((x) => /^formdarpan-\d{4}-\d\d-\d\d\.copy$/.test(x))
    .filter((x) => x.slice(11, 21) < day && lstatSync(join(to, x)).isFile())
    .sort()
    .slice(0, -7); // the copy just made always stays; files with a later date in their name are left alone and do not count
  for (const x of old) rmSync(join(to, x));
  // The first page of the panel asks for a new copy after some days. The day is noted now, while the stick is still in; a note that fails does not spoil the copy.
  try {
    const { backupDir } = JSON.parse(readFileSync(join(root, 'data', 'prefs.json'), 'utf8'));
    if (backupDir) createStore(root).backupTrouble(backupDir);
  } catch {
    /* no second place set, or nothing can be written: the panel looks by itself when it is open */
  }
  return { file: f, size: b.length, names: [...files.keys()], say, gone: old.length, opener: tool, mark };
}
export function openCopy({ file, to, password }) {
  needArgon();
  const { made, files } = unseal(readFileSync(file), password),
    dir = resolve(to);
  if (existsSync(dir) && readdirSync(dir).length) throw new Error('This folder is not empty: ' + dir);
  mkdirSync(dir, { recursive: true });
  for (const [n, b] of files) {
    mkdirSync(dirname(join(dir, n)), { recursive: true });
    writeFileSync(join(dir, n), b);
  }
  return { made, dir, names: [...files.keys()] };
}
/** The password is typed unseen. */
function ask(q) {
  return new Promise((ok) => {
    process.stdout.write(q);
    const r = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    r._writeToOutput = () => {};
    r.question('', (a) => {
      r.close();
      process.stdout.write('\n');
      ok(a);
    });
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    clean = (s) =>
      String(s ?? '')
        .replace(/["\r\n]/g, '')
        .trim();
  try {
    needArgon(); // before the password is asked
    if (a[0] === '--open') {
      const r = openCopy({ file: clean(a[1]), to: clean(a[2]), password: await ask('Password of the copy (it is not shown while you type): ') });
      console.log(`It is open (from ${r.made.slice(0, 10)}). It is here: ${r.dir}\nFirst read PADHEN.txt.`);
    } else {
      const prefs = join(ROOT, 'data', 'prefs.json'),
        to = clean(a[0]) || (existsSync(prefs) ? JSON.parse(readFileSync(prefs, 'utf8')).backupDir : '');
      if (!to) throw new Error('No folder of the USB stick was given, such as E:\\backup');
      console.log(
        'Make a password for this copy: four or five words that do not belong together. Write it on paper and keep it at home.\nIf you forget the password, nobody can open this copy, not even I.',
      );
      const p = await ask('Password (it is not shown while you type): ');
      if (p !== (await ask('The same password again: '))) throw new Error('The two passwords are different');
      const r = fullCopy({ to, password: p });
      r.say.forEach((x) => console.log('Note: ' + x));
      console.log(
        `The copy is made, and it was read again to check it: ${basename(r.file)}, ${(r.size / 1048576).toFixed(1)} MB\nPlace: ${r.file}\nThe program that opens it was put beside it: ${r.opener}\nIts fingerprint: ${r.mark}  (write it on the paper with the password)${r.gone ? `\nThe oldest ${r.gone} copies were removed; the last 8 stay.` : ''}`,
      );
    }
  } catch (e) {
    console.error('Not done: ' + e.message);
    process.exitCode = 1;
  }
}
