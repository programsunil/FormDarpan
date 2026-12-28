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
/** A test that waits for ever is stopped after four minutes and named; the longest one needs about one. */
const LIMIT = '--test-timeout=240000';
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
    const p = spawn(process.execPath, ['--test', LIMIT, join('tests', f)], { cwd: ROOT, windowsHide: true });
    for (const s of [p.stdout, p.stderr])
      s.on('data', (d) => {
        out += d;
      });
    p.on('close', (code) => {
      pass += Number(/^\D*pass (\d+)/m.exec(out)?.[1] || 0);
      console.log(`${code ? 'गड़बड़' : 'ठीक'}: ${f.replace('.test.mjs', '')}`);
      if (code) bad.push([f, out]);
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
  console.log(`\n${bad.length} फाइलों में गड़बड़ है। साइट न भेजें।`);
  process.exitCode = 1;
} else if (JSON.stringify(now()) !== JSON.stringify(before)) {
  console.log('\nटेस्ट के बीच में प्रोग्राम या कोई टेस्ट बदल गया। दोबारा चलाएँ।');
  process.exitCode = 1;
} else {
  mkdirSync(dirname(note), { recursive: true });
  writeFileSync(note, JSON.stringify({ at: new Date().toISOString(), pass, ...before }));
  console.log(`\nसब ठीक है: ${pass} टेस्ट पास।`);
}
