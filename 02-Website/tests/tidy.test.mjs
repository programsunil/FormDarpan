// Small house rules a machine can check without a package: nothing imported in vain, nothing left over from searching for a fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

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
