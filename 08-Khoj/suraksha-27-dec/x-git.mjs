import test from 'node:test';
import { mkdirSync, writeFileSync, existsSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { publish } from '../tools/publish.mjs';
import { runGit, plantedIn, originOf } from '../tools/git.mjs';
import { sandbox, post, TODAY, tested } from './helpers.mjs';
const yes = (go) => { let r = go({}); for (let i = 0; i < 3 && r.code === 2; i++) r = go({ accept: r.key }); return r; };
test('planted include on one line', (t) => {
  const dir = sandbox(t, { posts: [post()] }), live = join(dir, 'live'), remote = join(dir, 'remote.git'), evil = join(dir, 'evil.git');
  mkdirSync(remote); runGit(['init', '-q', '--bare', '-b', 'main'], remote); mkdirSync(evil); runGit(['init', '-q', '--bare', '-b', 'main'], evil);
  runGit(['clone', '-q', remote, live], dir);
  for (const [k, v] of [['user.name', 'x'], ['user.email', 'x@example.invalid']]) runGit(['config', k, v], live);
  const go = (o) => publish({ root: dir, today: TODAY, ...o }); tested(dir);
  let r = yes((o) => go({ send: true, ...o })); console.log('normal send:', r.code, r.text.split('\n').at(-1));
  // a second sending, after the settings were touched
  const mark = join(dir, 'RAN.txt').replaceAll('\\', '/'), inc = join(live, '.git', 'x').replaceAll('\\', '/'), attr = join(live, '.git', 'y').replaceAll('\\', '/');
  writeFileSync(attr, '* filter=z\n');
  writeFileSync(inc, `[core]\n attributesFile = ${attr}\n[filter "z"]\n clean = "echo ran >> '${mark}'; cat"\n`);
  const variants = { plain: `\n[include]\n path = ${inc}\n`, oneLine: `\n[include] path = ${inc}\n`, doubled: `\n[core] [include] path = ${inc}\n` };
  const cfg = join(live, '.git', 'config'), was = readFileSync(cfg, 'utf8');
  for (const [k, v] of Object.entries(variants)) { writeFileSync(cfg, was + v); console.log(k, 'plantedIn ->', JSON.stringify(plantedIn(live))); }
  writeFileSync(join(dir, 'content/posts/test-board-clerk.json'), JSON.stringify(post({ totalPosts: 1300 })));
  r = yes((o) => go({ send: true, ...o })); console.log('send with doubled:', r.code, r.text.split('\n').at(-1)); console.log('foreign program ran:', existsSync(mark), existsSync(mark) ? readFileSync(mark, 'utf8').split('\n').length - 1 + ' times' : '');
  // the push address
  writeFileSync(cfg, was + `\n[core] [url "${evil.replaceAll('\\', '/')}"] insteadOf = ${remote.replaceAll('\\', '/')}\n` + `\n[core] [url "${evil.replaceAll('\\', '/')}"] insteadOf = ${remote}\n`);
  console.log('url rewrite: plantedIn', JSON.stringify(plantedIn(live)), 'originOf same:', originOf(live));
  writeFileSync(join(dir, 'content/posts/test-board-clerk.json'), JSON.stringify(post({ totalPosts: 1400 })));
  const before = runGit(['rev-parse', 'main'], remote).text.trim(); r = yes((o) => go({ send: true, ...o })); console.log('send:', r.code, r.text.split('\n').at(-1));
  console.log('real remote moved:', runGit(['rev-parse', 'main'], remote).text.trim() !== before, '| evil remote has:', runGit(['rev-parse', '-q', '--verify', 'main'], evil).text.trim().slice(0, 10));
});
