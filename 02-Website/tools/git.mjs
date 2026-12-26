// Git, used only inside live/. Hooks, monitors and line-ending changes are switched off, so git sends exactly the
// files we scanned and starts no other program.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { plain } from '../src/lib/util.mjs';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // Windows must not pick up a git.exe lying in the current folder

const SAFE = ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false'];
export function runGit(args, cwd) {
  const r = spawnSync('git', [...SAFE, ...args], { cwd, encoding: 'utf8', windowsHide: true, timeout: 170e3, maxBuffer: 64e6, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1', GIT_ALLOW_PROTOCOL: 'https:file', // never ssh or ext::, which start other programs
      ...(cwd && { GIT_CEILING_DIRECTORIES: dirname(resolve(cwd)) }), // never the history of our own code one folder up
     NoDefaultCurrentDirectoryInExePath: '1' } });
  return { code: r.status ?? 1, out: `${r.stdout || ''}${r.stderr || ''}${r.error ? r.error.message : ''}`, text: r.stdout || '' };
}
export const blob = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

/** Lines in live/.git that would make git start another program or talk to another address. Our own setup never has them. */
export function plantedIn(cwd) {
  const read = (f) => { try { return readFileSync(join(cwd, '.git', f), 'utf8'); } catch { return ''; } }, out = [];
  for (const l of read('config').split(/\r?\n/)) if (/^\s*\[\s*(filter|include|includeif|diff|url|gpg|credential|extensions|protocol|alias)\b/i.test(l) || /^\s*(\[.*\]\s*)?(attributesfile|sshcommand|askpass|pager|editor|receivepack|uploadpack|worktree|pushurl|proxy)\s*=/i.test(l)) out.push('.git/config: ' + l.trim().slice(0, 80));
  // .git has to be a real folder of its own: as a file, a link or with a commondir it takes its settings from somewhere we do not look.
  if (existsSync(join(cwd, '.git')) && !lstatSync(join(cwd, '.git')).isDirectory()) out.push('.git');
  for (const f of ['config.worktree', 'commondir']) if (existsSync(join(cwd, '.git', f))) out.push('.git/' + f);
  if (read('info/attributes').split(/\r?\n/).some((l) => l.trim() && !l.trim().startsWith('#'))) out.push('.git/info/attributes');
  return out.map(plain);
}

/** The address live/ is sent to; publish.mjs asks when it is another one than last time. */
export const originOf = (cwd) => { try { return /^\s*url\s*=\s*(.+?)\s*$/m.exec(readFileSync(join(cwd, '.git', 'config'), 'utf8'))?.[1] ?? ''; } catch { return ''; } };

/** Compares what git really holds at `ref` with our files (Map of path -> Buffer, or -> git's fingerprint of it), byte for byte. Returns null if git cannot tell. */
export function compareTree(git, cwd, ref, files) {
  const r = git(['ls-tree', '-r', '-z', ref], cwd); if (r.code) return null;
  const extra = [], changed = [], there = new Set();
  for (const line of (r.text ?? r.out).split('\0').filter(Boolean)) {
    const m = /^(\d+) (\w+) ([0-9a-f]+)\t([\s\S]+)$/.exec(line), name = m?.[4] ?? line; there.add(name);
    if (!m || !files.has(name)) extra.push(name); else if (m[1] !== '100644' || m[2] !== 'blob' || m[3] !== (typeof files.get(name) === 'string' ? files.get(name) : blob(files.get(name)))) changed.push(name);
  }
  return { extra: extra.map(plain), changed: changed.map(plain), missing: [...files.keys()].filter((f) => !there.has(f)) };
}
export const treeOk = (t) => !!t && !t.extra.length && !t.changed.length && !t.missing.length;
