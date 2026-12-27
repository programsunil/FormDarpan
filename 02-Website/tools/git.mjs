// Git, used only inside live/. Hooks, monitors and line-ending changes are switched off, so git sends exactly the
// files we scanned and starts no other program.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { plain } from '../src/lib/util.mjs';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // Windows must not pick up a git.exe lying in the current folder

const SAFE = ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false'];
/** Git refuses a folder that belongs to another Windows account ("dubious ownership"). The owner may work in a second account, as 06-Security/01 advises, so exactly the folder we were asked about is named as trusted. */
const trusted = (cwd) => {
  try {
    return ['-c', 'safe.directory=' + realpathSync.native(resolve(cwd)).replace(/\\/g, '/')];
  } catch {
    return [];
  }
};
export function runGit(args, cwd, { encoding = 'utf8', maxBuffer = 64e6 } = {}) {
  const r = spawnSync('git', [...SAFE, ...(cwd ? trusted(cwd) : []), ...args], {
    cwd,
    encoding,
    windowsHide: true,
    timeout: 170e3,
    maxBuffer,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GIT_NO_REPLACE_OBJECTS: '1',
      GIT_ALLOW_PROTOCOL: 'https:file', // never ssh or ext::, which start other programs
      ...(cwd && { GIT_CEILING_DIRECTORIES: dirname(resolve(cwd)) }), // never the history of our own code one folder up
      NoDefaultCurrentDirectoryInExePath: '1',
    },
  });
  return { code: r.status ?? 1, out: `${r.stdout || ''}${r.stderr || ''}${r.error ? r.error.message : ''}`, text: r.stdout || '' };
}
export const blob = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// All that "git clone", the two "git config user..." lines of our guide and our own sending write into live/.git/config. Anything else is reported:
// a list of known bad settings had holes, for example two section names on one line. A push rule does no harm: we always name the branch ourselves.
const OURS = {
  core: /^(repositoryformatversion|filemode|bare|logallrefupdates|symlinks|ignorecase|autocrlf|safecrlf|precomposeunicode)$/,
  remote: /^(url|fetch|push)$/,
  push: /^(autosetupremote|default)$/,
  commit: /^gpgsign$/,
  branch: /^(remote|merge)$/,
  user: /^(name|email)$/,
};
const FIXED = { gpgsign: ['false'], remote: ['origin'], fetch: ['+refs/heads/*:refs/remotes/origin/*'] };
/** Lines in live/.git that our own setup never writes: they could make git start another program or talk to another address. */
export function plantedIn(cwd) {
  const read = (f) => {
      try {
        return readFileSync(join(cwd, '.git', f), 'utf8');
      } catch {
        return '';
      }
    },
    out = [];
  let part = '',
    urls = 0;
  for (const l of read('config').split(/\r?\n/)) {
    if (/^\s*([#;].*)?$/.test(l)) continue;
    const head = /^\s*\[(core|user|push|commit|remote "origin"|branch "[\w./-]+")\]\s*$/.exec(l),
      pair = /^\s*([a-z]+)\s*=(.*)$/i.exec(l);
    if (head) {
      part = head[1].split(' ')[0];
      continue;
    }
    const key = pair?.[1].toLowerCase() ?? '';
    if (key === 'url') urls++;
    if (
      !part ||
      !OURS[part].test(key) ||
      /\\$/.test(l) ||
      urls > 1 ||
      (FIXED[key] && !FIXED[key].includes(pair[2].trim()) && !(key === 'remote' && part !== 'branch'))
    )
      out.push('.git/config: ' + l.trim().slice(0, 80)); // a line ending in \ goes on in the next one
  }
  // .git has to be a real folder of its own: as a file, a link or with a commondir it takes its settings from somewhere we do not look.
  if (existsSync(join(cwd, '.git')) && !lstatSync(join(cwd, '.git')).isDirectory()) out.push('.git');
  for (const f of ['config.worktree', 'commondir']) if (existsSync(join(cwd, '.git', f))) out.push('.git/' + f);
  // Old ways to name another address, still honoured by git when the settings hold none.
  for (const d of ['remotes', 'branches']) {
    const at = join(cwd, '.git', d);
    if (existsSync(at)) for (const f of readdirSync(at)) out.push(`.git/${d}/${f}`);
  }
  if (
    read('info/attributes')
      .split(/\r?\n/)
      .some((l) => l.trim() && !l.trim().startsWith('#'))
  )
    out.push('.git/info/attributes');
  return out.map(plain);
}

/** The address live/ is sent to; publish.mjs asks when it is another one than last time. */
export const originOf = (cwd) => {
  try {
    return /^[ \t]*url[ \t]*=[ \t]*(\S.*?)[ \t]*\r?$/im.exec(readFileSync(join(cwd, '.git', 'config'), 'utf8'))?.[1] ?? '';
  } catch {
    return '';
  }
};

/** Compares what git really holds at `ref` with our files (Map of path -> Buffer, or -> git's fingerprint of it), byte for byte. Returns null if git cannot tell. */
export function compareTree(git, cwd, ref, files) {
  const r = git(['ls-tree', '-r', '-z', ref], cwd);
  if (r.code) return null;
  const extra = [],
    changed = [],
    there = new Set();
  for (const line of (r.text ?? r.out).split('\0').filter(Boolean)) {
    const m = /^(\d+) (\w+) ([0-9a-f]+)\t([\s\S]+)$/.exec(line),
      name = m?.[4] ?? line;
    there.add(name);
    if (!m || !files.has(name)) extra.push(name);
    else if (
      m[1] !== '100644' ||
      m[2] !== 'blob' ||
      m[3] !== (typeof files.get(name) === 'string' ? files.get(name) : blob(files.get(name)))
    )
      changed.push(name);
  }
  return { extra: extra.map(plain), changed: changed.map(plain), missing: [...files.keys()].filter((f) => !there.has(f)) };
}
export const treeOk = (t) => !!t && !t.extra.length && !t.changed.length && !t.missing.length;
