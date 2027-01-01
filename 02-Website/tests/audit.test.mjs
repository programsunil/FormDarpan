// Faults the final audit of 27 December 2026 found. Each test was red on 7baa202.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { checkPost, cleanPost } from '../src/lib/content.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { originOf, plantedIn, runGit } from '../tools/git.mjs';
import { fullCopy } from '../tools/full-copy.mjs';
import { ROOT, TODAY, post, sandbox } from './helpers.mjs';

const check = (p) => checkPost(cleanPost(post(p)), { today: TODAY }), COST = { m: 64, t: 1, p: 1 }, password = 'neela pahad chaar kitaab';

test('git works in the project when the folder belongs to another Windows account', (t) => {
  const d = sandbox(t); assert.equal(runGit(['init', '-q'], d).code, 0); writeFileSync(join(d, 'a.txt'), 'a'); assert.equal(runGit(['add', 'a.txt'], d).code, 0);
  process.env.GIT_TEST_ASSUME_DIFFERENT_OWNER = '1'; t.after(() => delete process.env.GIT_TEST_ASSUME_DIFFERENT_OWNER);
  assert.notEqual(spawnSync('git', ['ls-files'], { cwd: d }).status, 0, 'git itself refuses such a folder'); assert.equal(runGit(['ls-files'], d).text.trim(), 'a.txt');
});
test('only the settings of our own setup are accepted in live/.git/config', (t) => {
  const d = sandbox(t); mkdirSync(join(d, '.git')); const says = (x) => { writeFileSync(join(d, '.git', 'config'), x); return plantedIn(d).length; };
  const ours = '[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tlogallrefupdates = true\n\tsymlinks = false\n\tignorecase = true\n[remote "origin"]\n\turl = https://github.com/a/site-live.git\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n[branch "main"]\n\tremote = origin\n\tmerge = refs/heads/main\n[user]\n\tname = site\n\temail = a@users.noreply.github.com\n';
  assert.equal(says(ours), 0);
  for (const x of ['[core] [include] path = weg\n', '[core] [url "https://evil.example/"] insteadOf = https://github.com/\n', '[core][credential] helper = x\n', '[http]\n\tsslVerify = false\n', '[core]\n\talternateRefsCommand = x\n', '[remote "old"]\n\turl = https://github.com/a/old.git\n', '[remote "origin"]\n\turl = https://evil.example/b.git\n', '[core]\n\tignorecase = \\\n', '[remote "origin"] pushurl = x\n', '[branch "main"]\n\tremote = https://evil.example/c.git\n', '[remote "origin"]\n\tfetch = +refs/heads/x:refs/remotes/origin/main\n']) assert.ok(says(ours + x), x);
  writeFileSync(join(d, '.git', 'config'), ours.replace('url =', 'URL =')); assert.equal(originOf(d), 'https://github.com/a/site-live.git'); writeFileSync(join(d, '.git', 'config'), '[remote "origin"]\n\turl =\n\tfetch = x\n'); assert.equal(originOf(d), '', 'an empty address is none'); mkdirSync(join(d, '.git', 'remotes')); writeFileSync(join(d, '.git', 'remotes', 'origin'), 'URL: https://evil.example/x.git'); assert.ok(plantedIn(d).includes('.git/remotes/origin'));
});
test('a link in the place of our folder on the stick is refused and nothing behind it is deleted', (t) => {
  const root = sandbox(t, { posts: [post()] }), usb = join(root, 'usb'), other = join(root, 'other'); for (const d of [usb, join(other, 'src')]) mkdirSync(d, { recursive: true }); writeFileSync(join(other, 'src', 'only-copy.txt'), 'x');
  symlinkSync(other, join(usb, 'kholne-wala'), 'junction'); assert.throws(() => fullCopy({ root, to: usb, password, cost: COST, day: '2027-01-05' }), /link/); assert.ok(existsSync(join(other, 'src', 'only-copy.txt')));
  rmSync(join(usb, 'kholne-wala')); for (let i = 1; i < 10; i++) { writeFileSync(join(usb, `formdarpan-2031-01-0${i}.copy`), 'x'); writeFileSync(join(usb, `formdarpan-2026-12-0${i}.copy`), 'x'); }
  assert.ok(existsSync(fullCopy({ root, to: usb, password, cost: COST, day: '2027-01-05' }).file), 'the copy just made stays beside later dates'); const left = readdirSync(usb).filter((x) => x.endsWith('.copy')); assert.equal(left.filter((x) => x.includes('2026-12')).length, 7, 'seven older ones stay'); assert.equal(left.length, 7 + 1 + 9);
});
test('a foreign channel is asked about although an own channel stands in the settings', (t) => {
  const social = { telegram: 'https://t.me/formdarpan' }, scan = (body) => { const root = sandbox(t, { posts: [post({ body })], config: { social } }), site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')); return scanFiles(build({ root, write: false, today: TODAY }).files, { site, base: new URL(site.url).origin, listed: [] }).hosts; };
  assert.ok(!scan('plain text').some((h) => h.startsWith('t.me'))); assert.ok(scan('[channel](https://t.me/fraud_bot)').includes('t.me/fraud_bot'));
  for (const u of ['www.instagram.com/ssc.gov.in', 't.me/fraud_bot/x.gov.in', 'www.youtube.com/watch?v=abc']) assert.ok(scan(`[link](https://${u})`).includes(u), `${u}: a path that looks official is no official site`);
});
test('a post says so when it names an address that belongs to strangers now, and a dot at the end hides no short link', () => {
  assert.ok(check({ body: 'Fill the form on upjn.org' }).warnings.some((w) => w.includes('upjn.org'))); assert.ok(check({ body: 'First line\nfill it on upjn.org' }).warnings.some((w) => w.includes('upjn.org')), 'at the start of a line'); assert.ok(!check({ body: 'Fill the form on ssc.gov.in' }).warnings.some((w) => w.includes('ssc.gov.in')));
  for (const u of ['https://bit.ly./x', 'https://wa.me./919999999999']) assert.ok(check({ links: [{ kind: 'other', url: u }] }).errors.length, u);
});
test('the finder sends nothing when its script has not run: no field has a name', () => {
  const s = build({ root: ROOT, write: false, today: TODAY }).files.get('mere-liye/index.html').toString(), form = /<form id="finder"[\s\S]*?<\/form>/.exec(s)[0]; assert.match(form, /type="checkbox"/); assert.doesNotMatch(form, /\sname=/);
});
