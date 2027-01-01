// Runs every test file, three at a time so that the computer stays usable, and writes down that this very program has passed.
// publish.mjs asks for that note before it sends a changed program.
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeMark, identity, testMark } from './mark.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  note = join(ROOT, 'data', 'tests.json');
const SLOW = ['load', 'publish', 'strict', 'harden', 'pages', 'admin']; // the long ones first, so that they do not wait at the end
/** A test that waits for ever is stopped after four minutes and named; the longest one needs about one. An open server or an endless loop keeps
    the program alive even then, so the whole file is ended a minute later. Never --test-force-exit: Node then leaves before a late failure is
    seen, and the file would count as passed. RUN_TESTS_LIMIT (milliseconds) is for our own test of this. */
const LIMIT = Number(process.env.RUN_TESTS_LIMIT) || 240e3;
const rank = (f) => {
  const i = SLOW.indexOf(f.split('.')[0]);
  return i < 0 ? 99 : i;
};
const files = readdirSync(join(ROOT, 'tests'))
    .filter((f) => f.endsWith('.test.mjs'))
    .sort((a, b) => rank(a) - rank(b)),
  now = () => ({ code: codeMark(identity(ROOT).code), tests: testMark(ROOT) }),
  before = now(),
  bad = [];
let pass = 0;
const one = (f) =>
  new Promise((done) => {
    let out = '';
    const p = spawn(process.execPath, ['--test', `--test-timeout=${LIMIT}`, join('tests', f)], { cwd: ROOT, windowsHide: true });
    const end = setTimeout(() => {
      out += `\n${f}: not finished in ${Math.round((LIMIT * 1.25) / 1000)} seconds, so it was stopped. A test in it is stuck.\n`;
      // its children too: the tests themselves run in one of them
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }).on('error', () => p.kill());
      else p.kill('SIGKILL');
    }, LIMIT * 1.25);
    for (const s of [p.stdout, p.stderr])
      s.on('data', (d) => {
        out += d;
      });
    p.on('close', (code) => {
      clearTimeout(end);
      const n = Number(/^\D*pass (\d+)/m.exec(out)?.[1] || 0),
        // A file without any test is reported by Node as one passed test that bears the name of the file: that proves nothing either.
        none = !n || out.split(/\r?\n/).some((l) => l.startsWith(`✔ ${join('tests', f)} (`)),
        ok = code === 0 && !none;
      pass += n;
      if (code === 0 && none) out += `\n${f}: not a single test ran.\n`;
      console.log(`${ok ? 'OK' : 'TROUBLE'}: ${f.replace('.test.mjs', '')}`);
      if (!ok) bad.push([f, out]); // the code is null when the file was ended
      done();
    });
  });
rmSync(note, { force: true });
const todo = [...files];
await Promise.all(
  [1, 2, 3].map(async () => {
    while (todo.length) await one(todo.shift());
  }),
);
for (const [f, out] of bad) console.log(`\n${f}\n${out.slice(-3000)}`);
if (bad.length) {
  console.log(`\nTrouble in ${bad.length} files. Do not send the site.`);
  process.exitCode = 1;
} else if (JSON.stringify(now()) !== JSON.stringify(before)) {
  console.log('\nThe program or a test was changed while the tests were running. Run them again.');
  process.exitCode = 1;
} else {
  mkdirSync(dirname(note), { recursive: true });
  writeFileSync(note, JSON.stringify({ at: new Date().toISOString(), pass, ...before }));
  console.log(`\nEverything is fine: ${pass} tests passed.`);
}
