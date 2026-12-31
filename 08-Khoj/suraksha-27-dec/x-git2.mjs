import test from 'node:test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { publish } from '../tools/publish.mjs';
import { runGit, plantedIn, originOf } from '../tools/git.mjs';
import { sandbox, post, TODAY, tested } from './helpers.mjs';
const yes = (go) => { let r = go({}); for (let i = 0; i < 3 && r.code === 2; i++) { console.log('   asked:', r.text.split('\n')[0].slice(0, 90)); r = go({ accept: r.key }); } return r; };
test('push address rewritten', (t) => {
  const dir = sandbox(t, { posts: [post()] }).replaceAll('\\', '/'), live = dir + '/live', remote = dir + '/remote.git', evil = dir + '/evil.git';
  for (const r of [remote, evil]) { mkdirSync(r); runGit(['init', '-q', '--bare', '-b', 'main'], r); }
  runGit(['clone', '-q', remote, live], dir); for (const [k, v] of [['user.name', 'x'], ['user.email', 'x@example.invalid'], ['remote.origin.url', remote]]) runGit(['config', k, v], live);
  const go = (o) => publish({ root: dir, today: TODAY, ...o }); tested(dir); let r = yes((o) => go({ send: true, ...o })); console.log('normal send:', r.code);
  const cfg = live + '/.git/config', was = readFileSync(cfg, 'utf8');
  writeFileSync(cfg, was + `\n[core] [url "${evil}"] insteadOf = ${remote}\n`); console.log('plantedIn', JSON.stringify(plantedIn(live)), '| originOf still', originOf(live) === remote);
  writeFileSync(dir + '/content/posts/test-board-clerk.json', JSON.stringify(post({ totalPosts: 1400 }))); const before = runGit(['rev-parse', 'main'], remote).text.trim();
  r = yes((o) => go({ send: true, ...o })); console.log('send:', r.code, r.text.slice(-200));
  console.log('real remote moved:', runGit(['rev-parse', 'main'], remote).text.trim() !== before, '| other remote main:', runGit(['rev-parse', '-q', '--verify', 'main'], evil).text.trim().slice(0, 10));
  // more settings outside the list
  for (const l of ['[http] sslVerify = false', '[core] alternateRefsCommand = calc', '[remote "origin"] url = https://github.com/other/x', '[core][credential] helper = !calc', '[core] [alias] x = !calc', '[core] [protocol] allow = always']) { writeFileSync(cfg, was + '\n' + l + '\n'); console.log(l, '->', JSON.stringify(plantedIn(live))); }
});
