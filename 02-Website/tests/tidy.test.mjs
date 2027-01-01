// Small house rules a machine can check without a package: nothing imported in vain, nothing left over from searching for a fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, sandbox } from './helpers.mjs';

const inside = (dir, ending) => readdirSync(join(ROOT, dir)).filter((f) => ending.test(f)).map((f) => `${dir}/${f}`);
const programs = ['build.mjs', 'preview.mjs', ...['src/lib', 'src/templates', 'admin', 'tools', 'tests'].flatMap((d) => inside(d, /\.mjs$/))];
const screens = ['src/assets', 'admin/ui'].flatMap((d) => inside(d, /\.js$/));
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

/** Names an import brings in that the rest of the file never mentions. */
function idle(text) {
  const names = [];
  const rest = text.replace(/^import\s+([^'"]+?)\s+from\s+['"][^'"]+['"];?/gm, (_, what) => {
    for (const part of what.replace(/[{}]/g, ',').split(',')) { const n = part.trim().split(/\s+as\s+/).pop().trim(); if (n) names.push(n); }
    return '';
  });
  return names.filter((n) => !new RegExp(`(?<![\\w$])${n.replaceAll('$', '\\$')}(?![\\w$])`).test(rest));
}

test('house rules: the check itself finds an idle import', () => {
  assert.deepEqual(idle("import a, { b, c as d } from 'x';\nimport * as e from 'y';\na(d);\n"), ['b', 'e']);
  assert.deepEqual(idle("import {\n  b,\n  c,\n} from 'x';\nb(); // c\n"), []);
});
test('house rules: no program imports a name it does not use, and no debugger or stray print is left', () => {
  assert.ok(programs.length > 60 && screens.length > 10, 'the folders were read');
  assert.deepEqual(programs.flatMap((f) => idle(read(f)).map((n) => `${f}: ${n}`)), []);
  assert.deepEqual([...programs, ...screens].filter((f) => /^\s*debugger\b/m.test(read(f))), []);
  assert.deepEqual(screens.filter((f) => /\bconsole\.(log|debug|table)\(/.test(read(f))), [], 'nothing is printed in the browser of a reader');
});
test('the program that runs all tests names a file that fails or hangs, ends, and writes no note', (t) => {
  const dir = sandbox(t); cpSync(join(ROOT, 'tools'), join(dir, 'tools'), { recursive: true }); mkdirSync(join(dir, 'tests')); const put = (n, x) => writeFileSync(join(dir, 'tests', n + '.test.mjs'), "import test from 'node:test';\n" + x);
  put('khali', ''); put('der-se', "test('one', () => {}); await new Promise((r) => setTimeout(r, 400)); test('two', () => { throw new Error('late'); });"); put('baad-me', "test('one', () => { setTimeout(() => { throw new Error('after'); }, 300); });"); writeFileSync(join(dir, 'tests', 'sooni.test.mjs'), '');
  put('theek', "test('ok', () => {});"); put('galat', "test('no', () => { throw new Error('x'); });"); put('khula', "test('open', async () => { setInterval(() => {}, 1000); await new Promise(() => {}); });"); put('chakkar', "test('loop', () => { for (;;); });");
  const env = { ...process.env, RUN_TESTS_LIMIT: '3000' }, run = (e) => spawnSync(process.execPath, [join(dir, 'tools', 'run-tests.mjs')], { encoding: 'utf8', timeout: 60e3, windowsHide: true, env: e }), none = () => assert.ok(!existsSync(join(dir, 'data', 'tests.json')), 'no note'); delete env.NODE_TEST_CONTEXT;
  const r = run(env); assert.equal(r.status, 1, r.stdout + r.stderr); assert.match(r.stdout, /OK: theek/); for (const n of ['galat', 'khula', 'chakkar', 'khali', 'sooni', 'der-se', 'baad-me']) assert.match(r.stdout, new RegExp('TROUBLE: ' + n), n); assert.match(r.stdout, /Trouble in 7 files/); for (const n of ['khali', 'sooni']) assert.match(r.stdout, new RegExp(n + '\\.test\\.mjs: not a single test ran')); none();
  const idle = run({ ...env, NODE_TEST_CONTEXT: 'child-v8' }); assert.equal(idle.status, 1, 'inside another run Node starts no test at all: that is no pass'); assert.match(idle.stdout, /theek\.test\.mjs: not a single test ran/); none();
});
