// Since 2 January 2027 everything in this project is in English only: no letter of an Indian script in any file of the repository or of the website.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { runGit } from '../tools/git.mjs';
import { ROOT } from './helpers.mjs';

const INDIAN = /[\u0900-\u0dff]/, HOME = join(ROOT, '..');
const found = (name, text) => text.split('\n').flatMap((l, i) => (INDIAN.test(l) ? [`${name}:${i + 1}`] : []));
const none = (l) => assert.equal(l.length, 0, `${l.length} lines with Indian letters:\n${l.slice(0, 60).join('\n')}${l.length > 60 ? '\n...' : ''}`);

test('the search sees such a letter and names file and line', () => {
  assert.deepEqual(found('a.md', 'one\ntwo \u0915\n\u0d15'), ['a.md:2', 'a.md:3']); assert.deepEqual(found('a.md', 'plain \u20b9 100 \u2013 text'), []);
});
test('no file that git keeps holds an Indian letter', () => {
  const r = runGit(['ls-files', '-z'], HOME), files = r.text.split('\0').filter(Boolean); assert.equal(r.code, 0, r.out); assert.ok(files.length > 100, 'git named the files');
  none(files.filter((f) => existsSync(join(HOME, f))).flatMap((f) => { const b = readFileSync(join(HOME, f)); return b.includes(0) ? [] : found(f, b.toString('utf8')); })); // a zero byte: a picture or another file without text
});
test('no page, script, style or data file of the finished website holds an Indian letter', () => {
  const files = [...build({ root: ROOT, write: false }).files].filter(([f]) => /\.(html|js|css|json|xml)$/.test(f)); assert.ok(files.length > 100);
  none(files.flatMap(([f, b]) => found(f, b.toString('utf8'))));
});
