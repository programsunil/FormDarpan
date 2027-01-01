// The daily way to GitHub, tried on a folder that plays GitHub.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { daily } from '../tools/github-daily.mjs';

const start = (t) => {
  const base = mkdtempSync(join(tmpdir(), 'taeglich-')), top = join(base, 'ghar'), home = join(base, 'github.git'); t.after(() => rmSync(base, { recursive: true, force: true }));
  const run = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, a.join(' ') + r.stderr); return r.stdout.trim(); }, git = (...a) => run(top, ...a);
  const put = (f, s) => { mkdirSync(dirname(join(top, f)), { recursive: true }); writeFileSync(join(top, f), s); };
  mkdirSync(top); run(base, 'init', '-q', '--bare', '-b', 'main', home); git('init', '-q', '-b', 'main'); git('config', 'user.name', 'T'); git('config', 'user.email', 't@localhost.invalid'); git('config', 'core.autocrlf', 'false');
  put('02-Website/content/vacancies.json', '{}'); put('02-Website/src/a.mjs', '1'); put('.gitignore', '02-Website/data/\n'); git('add', '-A'); git('commit', '-qm', 'eins'); git('remote', 'add', 'origin', home); git('push', '-q', 'origin', 'main');
  return { top, home, git, put, there: () => run(home, 'rev-parse', 'main'), files: () => run(home, 'ls-tree', '-r', '--name-only', 'main') };
};

test('changed content goes to GitHub by itself; a changed program stays and is named; a second time nothing happens', (t) => {
  const { top, home, git, put, there, files } = start(t); put('02-Website/content/vacancies.json', '{"a":1}'); put('02-Website/content/posts/nayi.json', '{}'); put('02-Website/src/a.mjs', '2'); put('02-Website/data/admin.json', 'x');
  const before = there(), dry = daily({ top, home, dry: true }); assert.ok(dry.ok); assert.equal(there(), before); assert.match(dry.say.join(), /2 files of content and documents will be saved/);
  const r = daily({ top, home, day: '2027-01-02' }); assert.ok(r.ok, r.say.join()); assert.equal(r.sent, 1); assert.equal(there(), git('rev-parse', 'HEAD')); assert.match(git('log', '-1', '--format=%s'), /2027-01-02/);
  assert.match(files(), /posts\/nayi\.json/); assert.doesNotMatch(files(), /admin\.json/); assert.match(r.say.join(), /src\/a\.mjs/); assert.match(git('status', '--porcelain'), /src\/a\.mjs/);
  assert.equal(daily({ top, home }).sent, 0);
});

test('it stops before a private file, something like a key, another address, another branch or a change that came from elsewhere', (t) => {
  const { top, home, git, put, there } = start(t), before = there(), no = (word, o = {}) => { const r = daily({ top, home, ...o }); assert.equal(r.ok, false, word); assert.match(r.say.join(), word); assert.equal(there(), before); };
  no(/is not the one it should be/, { home: 'https://github.com/x/y.git' }); git('switch', '-qc', 'aur'); no(/is not main/); git('switch', '-q', 'main');
  put('09-Niji/khate.md', 'x'); git('add', '-A'); no(/half prepared/); git('commit', '-qm', 'zwei'); git('rm', '-q', '09-Niji/khate.md'); git('commit', '-qm', 'weg'); no(/private file/); git('reset', '-q', '--hard', before);
  put('02-Website/content/vacancies.json', JSON.stringify({ k: 'ghp_' + 'a1B2'.repeat(9) })); no(/key/); git('reset', '-q', '--hard', before);
  put('02-Website/src/a.mjs', '3'); git('commit', '-qam', 'fremd'); git('push', '-q', 'origin', 'main'); git('reset', '-q', '--hard', before); const r = daily({ top, home }); assert.equal(r.ok, false); assert.match(r.say.join(), /not on this computer/);
});

test('a changed document goes along, a new one and the rules for Claude wait; after a commit only what is committed is sent', (t) => {
  const { top, home, git, put, there, files } = start(t); put('docs/a.md', 'eins'); put('CLAUDE.md', 'eins'); git('add', '-A'); git('commit', '-qm', 'zwei'); put('docs/a.md', 'zwei'); put('docs/naya.md', 'x'); put('CLAUDE.md', 'zwei'); put('02-Website/content/vacancies.json', '{"b":1}');
  const hook = daily({ top, home, commit: false }); assert.ok(hook.ok, hook.say.join()); assert.equal(hook.sent, 1); assert.equal(there(), git('rev-parse', 'HEAD')); assert.match(git('status', '--porcelain'), /docs\/a\.md/); assert.match(git('status', '--porcelain'), /vacancies/);
  const r = daily({ top, home }); assert.ok(r.ok, r.say.join()); assert.equal(r.sent, 1); assert.equal(there(), git('rev-parse', 'HEAD')); const left = git('status', '--porcelain'); assert.doesNotMatch(left, /docs\/a\.md|vacancies/); assert.match(left, /naya\.md/); assert.match(left, /CLAUDE\.md/); assert.doesNotMatch(files(), /naya\.md/);
});
