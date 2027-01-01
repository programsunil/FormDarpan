import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('every .bat file holds plain letters only, so that the black window can show all of them', () => {
  const all = readdirSync(ROOT).filter((x) => x.endsWith('.bat'));
  assert.equal(all.length, 12);
  for (const f of all) assert.match(readFileSync(join(ROOT, f), 'latin1'), /^[\t\r\n\x20-\x7e]*$/, f);
});

test('no program that prints into the black window holds a letter outside A to Z, which an old window could not show', () => {
  const all = ['admin', 'tools'].flatMap((d) => readdirSync(join(ROOT, d)).filter((x) => x.endsWith('.mjs')).map((x) => `${d}/${x}`)).concat('build.mjs', 'preview.mjs');
  assert.ok(all.length > 20);
  for (const f of all) assert.doesNotMatch(readFileSync(join(ROOT, f), 'utf8'), /[^\P{L}a-z]|\p{M}/iu, f);
});
