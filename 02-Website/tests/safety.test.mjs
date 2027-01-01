import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { checkPost, cleanPost } from '../src/lib/content.mjs';
import { publicUrl } from '../src/lib/util.mjs';
import { publish, codeMark, identity } from '../tools/publish.mjs';
import { runGit, plantedIn as planted } from '../tools/git.mjs';
import { commitProblem, guarded } from '../tools/commit-check.mjs';
import { testMark } from '../tools/mark.mjs';
import { strictFiles } from '../src/lib/strict.mjs';
import { checkLive } from '../tools/check-live.mjs';
import { headersFor } from '../src/lib/headers.mjs';
import { createStore } from '../admin/store.mjs';
import { ROOT, TODAY, firstYes, post, sandbox, sendYes, tested } from './helpers.mjs';

const HOME = join(ROOT, '..'), tracked = runGit(['ls-files', '-z', '02-Website'], HOME).text.split('\0').filter(Boolean).map((f) => f.slice('02-Website/'.length));
test('every program file can be read by Node', () => {
  const list = tracked.filter((f) => /\.(mjs|js)$/.test(f) && existsSync(join(ROOT, f))); assert.ok(list.length > 40);
  // One process reads them all: starting Node once per file would take half a minute.
  const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', `const vm=require('vm'),fs=require('fs');for(const f of JSON.parse(fs.readFileSync(0,'utf8'))){const s=fs.readFileSync(f,'utf8').replace(/^#!.*/,'');try{f.endsWith('.mjs')?new vm.SourceTextModule(s):new vm.Script(s)}catch(e){console.log(f+': '+e.message)}}`], { cwd: ROOT, input: JSON.stringify(list), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.equal(r.stdout, '');
});
test('no key, password file or dangerous call among the files that are kept in history', () => {
  const names = runGit(['log', '--all', '--pretty=format:', '--name-only', '--diff-filter=A'], HOME).text.split('\n'); assert.ok(tracked.length > 40 && names.length > 40, 'git named no files, so nothing was looked at');
  assert.deepEqual(names.filter((f) => /(^|\/)(data|live)\/|admin\.json$|\.(key|pem|p12|pfx)$|(^|\/)\.env(?!\.example)/.test(f)), []);
  const KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{36}\b|\bAIza[\w-]{35}\b|\bgithub_pat_\w{50,}|\bsk-[A-Za-z0-9_-]{32,}\b|\bxox[bp]-[\w-]{20,}|(?<!\d)\d{8,10}:[A-Za-z0-9_-]{35}(?![A-Za-z0-9_-])|\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.|\$argon2id?\$|otpauth:\/\/totp\/\S+secret=[A-Z2-7]{16}/;
  const A = 'A1b2C3d4E5'.repeat(6), made = ['-----BEGIN ' + 'PRIVATE KEY-----', 'AKIA' + 'ABCDEFGH12345678', 'ghp_' + A.slice(0, 36), 'AIza' + A.slice(0, 35), 'github_pat_' + A, 'sk-' + A.slice(0, 40), 'xoxb-' + A.slice(0, 24), 'https://api.telegram.org/bot' + '123456789:' + A.slice(0, 35) + '/getMe', '123456789:' + A.slice(0, 34) + '-', 'eyJ' + A.slice(0, 20) + '.eyJ' + A.slice(0, 20) + '.x', '$argon2' + 'id$', 'otpauth://totp/x' + '?secret=ABCDEFGHABCDEFGH'];
  for (const x of made) assert.ok(KEY.test(x), 'the search knows this kind: ' + x.slice(0, 14)); // put together here, so that the search does not find itself
  const CALL = /\binnerHTML\b|\bouterHTML\s*=|insertAdjacentHTML|document\.write|\beval\s*\(|new Function\s*\(/, bad = [];
  for (const f of tracked) { if (/\.(png|csv)$/.test(f) || !existsSync(join(ROOT, f))) continue; const s = readFileSync(join(ROOT, f), 'utf8'); if (KEY.test(s)) bad.push('key: ' + f); if (/^(src\/assets|admin\/ui)\//.test(f) && CALL.test(s)) bad.push('dangerous code: ' + f); }
  assert.deepEqual(bad, []);
  // The contents of all old versions too: what was once committed stays readable for everybody who gets the history.
  const old = runGit(['log', '-p', '--all', '--no-color', '--no-textconv', '--format=commit %h'], HOME, { encoding: 'latin1', maxBuffer: 4e8 });
  assert.equal(old.code, 0, old.out.slice(-300)); assert.ok(old.text.length > 1e6, 'the history was read');
  let at = ''; const found = []; for (const line of old.text.split('\n')) { if (line.startsWith('commit ')) at = line; else if (KEY.test(line)) found.push(`${at}: ${line.slice(0, 60)}`); }
  assert.deepEqual(found, []);
});
test('the first part of every page address of our own is reserved, so that no post can stop the build', (t) => {
  const { files } = build({ root: sandbox(t, { posts: [post()] }), write: false, production: true, today: TODAY }), own = new Set([...files.keys()].filter((f) => f.endsWith('/index.html')).map((f) => f.split('/')[0])); own.delete('test-board-clerk');
  assert.ok(own.has('asli-site')); for (const slug of own) assert.ok(checkPost(cleanPost(post({ slug })), { today: TODAY }).errors.some((e) => e.includes('belongs to a page of the website itself')), slug);
});
test('addresses of a home network or bare numbers are no links', () => {
  for (const u of ['http://192.168.1.1/x', 'https://10.0.0.5/', 'http://2130706433/', 'http://[::1]/', 'http://router.local/', 'https://a.internal/', 'http://x.localhost/']) assert.equal(publicUrl(u), null, u);
  assert.ok(checkPost(cleanPost(post({ body: '[x](http://192.168.1.1/reboot)' })), { today: TODAY }).errors.length); assert.ok(checkPost(cleanPost(post({ links: [{ kind: 'other', url: 'http://10.0.0.1/' }] })), { today: TODAY }).errors.length);
  for (const u of ['https://ssc.gov.in/', 'https://1947.uidai.gov.in/', 'https://local.example.in/']) assert.ok(publicUrl(u), u);
});
test('an empty owner, city or e-mail stops the live build; a post without a date still gets one in the feed', (t) => {
  for (const k of ['ownerName', 'city', 'grievanceEmail']) assert.throws(() => build({ root: sandbox(t, { posts: [post()], config: { [k]: ' ' } }), write: false, production: true, today: TODAY }), new RegExp(k));
  const { files } = build({ root: sandbox(t, { posts: [post({ createdOn: '', updatedOn: '' })] }), write: false, today: TODAY }); assert.ok(!/Invalid Date/.test(files.get('feed.xml'))); assert.match(files.get('test-board-clerk/index.html').toString(), /"datePublished":"2027-01-02/);
});
test('a post says what was not confirmed; the notice "not a government website" stands on it', (t) => {
  const page = (o) => build({ root: sandbox(t, { posts: [post(o)] }), write: false, today: TODAY }).files.get('test-board-clerk/index.html').toString();
  assert.match(page({}), /We could not confirm: Fee\./); assert.ok(!page({ fees: [{ label: 'All', amount: '₹100' }] }).includes('We could not confirm')); assert.ok(!page({ type: 'result' }).includes('We could not confirm')); assert.match(page({}), /<p><b>This is not a government website\.<\/b> Test ?Site is a private information service\. It has no connection with any government, commission or board\.[^<]*<\/p>\n<p>Dates can change, so compare with the official notice before you apply\. Fill in the form and pay the fee only on the official website\.<\/p>/);
});
test('a sending that fails is no "hacked site"; a real change still is; every release is written down; planted git settings stop it', async (t) => {
  const dir = sandbox(t, { posts: [post()] }), live = join(dir, 'live'), remote = join(dir, 'remote.git'), sh = (cwd, ...a) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@test-portal.in', ...a], { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, a.join(' ') + r.stderr); return r.stdout; }, go = (o) => publish({ root: dir, today: TODAY, ...o });
  sh(dir, 'init', '-q', '--bare', '-b', 'main', remote); sh(dir, 'clone', '-q', '--no-checkout', remote, live); sh(live, 'config', 'user.name', 't'); sh(live, 'config', 'user.email', 't@test-portal.in'); firstYes(go); assert.equal(sendYes(go, dir).code, 0);
  const rel = () => readFileSync(join(dir, 'data', 'releases.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); assert.equal(rel().length, 1); assert.equal(rel()[0].node, process.version); assert.equal(rel()[0].commit, sh(live, 'rev-parse', 'HEAD').trim());
  const online = new Map(JSON.parse(readFileSync(live + '.build-files.json', 'utf8')).map((f) => [f, readFileSync(join(live, f))])), site = JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8'));
  const host = async (u) => { const x = new URL(u); if (x.protocol === 'http:') return new Response(null, { status: 301, headers: { Location: 'https://test-portal.in/' } }); const f = x.pathname.replace(/\/$/, '/index.html').slice(1), b = f.startsWith('_') ? undefined : online.get(f); return new Response(b ?? online.get('404.html'), { status: b ? 200 : 404, headers: headersFor(site, x.pathname) }); };
  assert.deepEqual((await checkLive({ root: dir, fetchFn: host, sample: 3 })).bad, []);
  createStore(dir).save(post({ totalPosts: 1300 }), 'test-board-clerk'); sh(live, 'remote', 'set-url', 'origin', join(dir, 'weg.git')); const other = go({ send: true }); assert.equal(other.code, 2); assert.match(other.text, /The address to send to has changed/); assert.equal(go({ send: true, accept: other.key }).code, 1); sh(live, 'remote', 'set-url', 'origin', remote);
  assert.deepEqual((await checkLive({ root: dir, fetchFn: host, sample: 3, pick: () => 0 })).bad, [], 'the prepared folder is newer than what is online'); assert.equal(rel().length, 1);
  online.set('test-board-clerk/index.html', Buffer.from('casino')); assert.match((await checkLive({ root: dir, fetchFn: host, sample: 99 })).bad.join(), /test-board-clerk/);
  const conf = join(live, '.git', 'config'), clean = readFileSync(conf);
  writeFileSync(conf, clean + '\n[core]\n\tsshCommand = calc\n'); const started = []; const look = await checkLive({ root: dir, fetchFn: host, sample: 1, git: (a) => { started.push(a[0]); return { code: 0, out: '' }; } }); assert.match(look.bad.join(), /git settings/); assert.deepEqual(started, [], 'git is not even started'); writeFileSync(conf, clean);
  for (const [k, v] of [['filter.x.clean', 'calc'], ['core.sshCommand', 'calc'], ['url.https://evil.example/.insteadOf', 'https://github.com/']]) { sh(live, 'config', k, v); const r = go({ send: true }); assert.equal(r.code, 1, k); assert.match(r.text, /git settings/); writeFileSync(conf, clean); }
});
test('a changed program is asked about until its tests have run', (t) => {
  const dir = sandbox(t, { posts: [post()] }), go = (o) => publish({ root: dir, today: TODAY, ...o }), passed = () => writeFileSync(join(dir, 'data', 'tests.json'), JSON.stringify({ code: codeMark(identity(dir).code) }));
  assert.match(go({}).text, /Not all tests have run/); mkdirSync(join(dir, 'data'), { recursive: true }); passed(); assert.ok(!/Not all tests have run/.test(go({}).text)); firstYes(go);
  appendFileSync(join(dir, 'src', 'assets', 'age.js'), '\n// x\n'); assert.match(go({}).text, /Not all tests have run/); passed(); const r = go({}); assert.equal(r.code, 2); assert.ok(!/Not all tests have run/.test(r.text));
});
test('a second git settings file or another push address stops the sending', async (t) => {
  const { plantedIn } = await import('../tools/git.mjs'), d = sandbox(t); mkdirSync(join(d, '.git')); const conf = (x) => writeFileSync(join(d, '.git', 'config'), x);
  conf('[core]\n\tautocrlf = true\n[remote "origin"]\n\turl = https://github.com/a/b.git\n[branch "main"]\n\tremote = origin\n'); assert.deepEqual(plantedIn(d), []);
  for (const x of ['[extensions]\n\tworktreeConfig = true\n', '[remote "origin"]\n\tpushurl = https://evil.example/x.git\n', '[include]\n\tpath = x\n']) { conf(x); assert.ok(plantedIn(d).length, x); }
  conf(''); writeFileSync(join(d, '.git', 'config.worktree'), ''); assert.ok(plantedIn(d).length);
  const e = sandbox(t); mkdirSync(join(e, '.git')); writeFileSync(join(e, '.git', 'commondir'), '../weg'); assert.deepEqual(plantedIn(e), ['.git/commondir']);
  const g = sandbox(t); writeFileSync(join(g, '.git'), 'gitdir: ../weg'); assert.ok(plantedIn(g).includes('.git'));
});
test('restoring sees an open panel; a trashed group keeps the rows that could not go back', async (t) => {
  const { panelOpen } = await import('../tools/restore.mjs'), { createServer } = await import('node:net'), s = createServer().listen(0, '127.0.0.1'); await new Promise((r) => { s.once('listening', r); });
  const { port } = s.address(); assert.equal(await panelOpen(port), true); await new Promise((r) => { s.close(r); }); assert.equal(await panelOpen(port), false);
  const dir = sandbox(t), store = createStore(dir), row = (id, title) => ({ id, org: 'Test', title, state: 'bihar', quals: ['12th'], kind: 'regular', notice: 'https://ssc.gov.in/n', checkedOn: '2027-01-01' }), bin = join(dir, 'data', 'trash', '_vacancies');
  mkdirSync(bin, { recursive: true }); writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: [row('a', 'Old clerk'), row('b', 'Second clerk')] }));
  const f = 'x.2027-01-04T10-00-00-000Z.json'; writeFileSync(join(bin, f), JSON.stringify({ items: [row('a', 'Old clerk'), row('b', 'Second clerk')] })); writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: [row('a', 'New clerk')] }));
  const r = store.untrash('vacancies', f); assert.deepEqual([r.n, r.left], [1, 1]); assert.deepEqual(JSON.parse(readFileSync(join(bin, f), 'utf8')).items.map((x) => x.title), ['Old clerk']);
});
test('a yes given while preparing does not count for sending; an untested program is never sent', (t) => {
  const dir = sandbox(t, { posts: [post()] }), live = join(dir, 'live'), remote = join(dir, 'remote.git'), sh = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, a.join(' ') + r.stderr); }, go = (o) => publish({ root: dir, today: TODAY, ...o });
  sh(dir, 'init', '-q', '--bare', '-b', 'main', remote); sh(dir, 'clone', '-q', '--no-checkout', remote, live); sh(live, 'config', 'user.name', 't'); sh(live, 'config', 'user.email', 't@test-portal.in'); firstYes(go); assert.equal(sendYes(go, dir).code, 0); assert.equal(go({ send: true }).code, 0, 'nothing changed, nothing asked'); const mem = JSON.parse(readFileSync(join(dir, 'data', 'published.json'), 'utf8')); assert.deepEqual(Object.keys(mem.sent), ['test-board-clerk'], 'the panel reads this map'); assert.match(mem.release.origin, /remote\.git$/);
  const cfg = join(dir, 'site.config.json'); writeFileSync(cfg, JSON.stringify({ ...JSON.parse(readFileSync(cfg, 'utf8')), googleVerification: 'THIEF-code' })); let r = go({}); assert.equal(r.code, 2); assert.equal(go({ accept: r.key }).code, 0); r = go({ send: true }); assert.equal(r.code, 2); assert.match(r.text, /THIEF-code/); assert.equal(go({ send: true, accept: r.key }).code, 0); assert.equal(go({ send: true }).code, 0);
  appendFileSync(join(dir, 'src', 'assets', 'age.js'), '\n// x\n'); r = go({}); go({ accept: r.key }); r = go({ send: true }); assert.equal(r.code, 1); assert.match(r.text, /Not all tests have run/); tested(dir); assert.equal(go({ send: true }).code, 2);
});
test('git speaks only https and to our own folders; a row the owner compared passes the scan', (t) => {
  const d = sandbox(t); assert.equal(runGit(['init', '-q'], d).code, 0); const mark = join(d, 'ran'); writeFileSync(join(d, '.git', 'config'), `[protocol "ext"]\n\tallow = always\n[remote "origin"]\n\turl = ext::sh -c "touch ran"\n`);
  assert.ok(planted(d).length); assert.notEqual(runGit(['fetch', '-q', 'origin'], d).code, 0); assert.ok(!existsSync(mark), 'no other program was started');
  const row = { id: 'a-1', org: 'Test', title: 'Clerk', posts: 1, state: 'bihar', quals: ['12th'], kind: 'regular', level: 'state', mode: 'online', applyEnd: '2027-02-01', notice: 'https://ssc.gov.in/n', checkedOn: '2027-01-02', checkedBy: 'owner' };
  const dir = sandbox(t, { posts: [post()] }), { files } = build({ root: dir, vacancies: [row], write: false, production: true, today: TODAY }), data = [...files.keys()].find((f) => f.startsWith('assets/bharti.')); assert.match(files.get(data).toString(), /"h":\[(?:"",)*1/);
  assert.deepEqual(strictFiles(files, { site: JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8')), base: 'https://test-portal.in', listed: ['ibps.in'] }), []);
});
test('commit guard: on main a changed program needs all tests passed for this very program and these very tests; texts and other branches are free', () => {
  const base = { note: { at: '2027-01-05T10:00:00.000Z', code: 'abc', tests: 'def', pass: 300 }, code: 'abc', tests: 'def', left: [] };
  assert.equal(commitProblem(base), ''); assert.match(commitProblem({ ...base, code: 'xyz' }), /changed again/); assert.match(commitProblem({ ...base, note: null }), /There is no proof/); assert.match(commitProblem({ ...base, tests: 'xyz' }), /The file of a test was changed/); assert.match(commitProblem({ ...base, note: { code: 'abc' } }), /The file of a test was changed/, 'a note from before the tests were counted');
  assert.match(commitProblem({ ...base, left: ['02-Website/src/lib/neu.mjs'] }), /neu\.mjs.*git add/);
  for (const f of ['02-Website/build.mjs', '02-Website/admin/store.mjs', '02-Website/tests/seo.test.mjs', '02-Website/tools/publish.mjs', '02-Website/package.json', '02-Website/src/lib/taxonomy.mjs', '02-Website/2-site-dekhen.bat']) { assert.ok(guarded('main', ['docs/SEO.md', f]), f); assert.ok(!guarded('panel2', [f])); }
  assert.ok(!guarded('main', ['docs/SEO.md', '02-Website/content/vacancies.json', '02-Website/content/posts/a.json', '02-Website/srcx/a.mjs', '04-Updates/x.bat']));
});
test('commit guard in a real repository: a half commit, a moved program, a merge and a deleted test are stopped; a broken file stops no text', (t) => {
  const home = join(sandbox(t), 'home'), web = join(home, '02-Website'), put = (f, x) => { mkdirSync(join(home, f, '..'), { recursive: true }); writeFileSync(join(home, f), x); }, git = (...a) => { const r = spawnSync('git', a, { cwd: home, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  for (const f of ['tools/commit-check.mjs', 'tools/mark.mjs', 'tools/git-hooks/pre-commit', 'tools/git-hooks/pre-merge-commit']) put('02-Website/' + f, readFileSync(join(ROOT, f)));
  put('02-Website/site.config.json', '{}'); put('02-Website/build.mjs', '1'); put('02-Website/src/a.mjs', '1'); put('02-Website/src/b.mjs', '1'); put('02-Website/tests/a.test.mjs', '1'); put('.gitignore', '02-Website/data/\n'); put('guide.md', '1');
  const passed = () => put('02-Website/data/tests.json', JSON.stringify({ at: '', code: codeMark(identity(web).code), tests: testMark(web) }));
  git('init', '-q', '-b', 'main'); for (const [k, v] of [['user.name', 'x'], ['user.email', 'x@x.invalid'], ['core.autocrlf', 'false']]) git('config', k, v); git('add', '-A'); assert.equal(git('commit', '-q', '-m', 'eins').code, 0); git('config', 'core.hooksPath', '02-Website/tools/git-hooks');
  put('02-Website/src/a.mjs', '2'); put('02-Website/src/b.mjs', '2'); git('add', '02-Website/src/a.mjs'); let r = git('commit', '-m', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /There is no proof/);
  passed(); r = git('commit', '-m', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /src\/b\.mjs/, 'only half of what was tested'); put('02-Website/src/neu.mjs', '1'); passed(); r = git('commit', '-am', 'x'); assert.match(r.out, /src\/neu\.mjs/); git('add', '-A'); r = git('commit', '-m', 'zwei'); assert.equal(r.code, 0, r.out);
  git('mv', '02-Website/src/neu.mjs', 'neu.mjs'); assert.notEqual(git('commit', '-m', 'x').code, 0, 'a program moved out of our folders'); git('reset', '-q', '--hard'); passed();
  git('rm', '-q', '02-Website/tests/a.test.mjs'); r = git('commit', '-m', 'x'); assert.match(r.out, /The file of a test was changed/); git('reset', '-q', '--hard');
  put('02-Website/src/a.mjs', 'half {'); put('guide.md', '2'); git('add', 'guide.md'); assert.equal(git('commit', '-q', '-m', 'text').code, 0, 'a text is free, whatever lies half done beside it'); git('checkout', '-q', '--', '.');
  git('checkout', '-q', '-b', 'w9'); put('02-Website/src/a.mjs', '9'); assert.equal(git('commit', '-qam', 'w9').code, 0, 'another branch is free'); git('checkout', '-q', 'main'); put('guide.md', '3'); git('commit', '-qam', 'more'); r = git('merge', '--no-ff', '--no-edit', 'w9'); assert.notEqual(r.code, 0); assert.match(r.out, /changed again/); passed(); r = git('commit', '--no-edit'); assert.equal(r.code, 0, r.out); assert.equal(git('show', 'HEAD:02-Website/src/a.mjs').out, '9');
  // A file that git is told to ignore and a .bat were tested too, so they may not stay behind unnoticed.
  put('.gitignore', '02-Website/data/\ngeheim/\n*.log\n'); put('02-Website/src/geheim/list.mjs', '1'); put('02-Website/src/x.log', '1'); put('02-Website/1-start.bat', '1'); put('02-Website/src/a.mjs', '10'); passed(); git('add', '02-Website/src/a.mjs'); r = git('commit', '-m', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /1-start\.bat/); assert.match(r.out, /geheim\/list\.mjs/); assert.doesNotMatch(r.out, /x\.log/);
  git('add', '-f', '02-Website/src/geheim/list.mjs', '02-Website/1-start.bat', '.gitignore'); r = git('commit', '-m', 'drei'); assert.equal(r.code, 0, r.out);
  // A commit typed in the middle of a rebase: main is being rebuilt although no branch is checked out. (`rebase --continue` asks no hook at all.)
  git('checkout', '-q', '-b', 'w10', 'HEAD~1'); put('02-Website/src/a.mjs', '11'); git('commit', '-qam', 'w10'); git('checkout', '-q', 'main'); assert.notEqual(git('rebase', 'w10').code, 0); put('02-Website/src/a.mjs', 'von hand'); git('add', '-A'); r = git('commit', '-m', 'hand'); assert.notEqual(r.code, 0); assert.match(r.out, /changed again/); passed(); r = git('commit', '-m', 'hand'); assert.equal(r.code, 0, r.out); r = git('-c', 'core.editor=true', 'rebase', '--continue'); assert.equal(r.code, 0, r.out); assert.equal(git('show', 'main:02-Website/src/a.mjs').out, 'von hand');
});
