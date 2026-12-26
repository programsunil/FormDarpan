import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { roman } from '../src/lib/roman.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HINDI = /[\u0900-\u097f]/;

test('Hindi is written in Latin letters the way people type it; the rest stays untouched', () => {
  for (const [a, b] of [['पहले पैनल बंद करें।', 'pahle panel band karen.'], ['आगे बढ़ने के लिए RESET लिखें: ', 'aage barhne ke liye RESET likhen: '], ['अपने समय पर', 'apne samay par'], ['नहीं खुला: 4700', 'nahin khula: 4700'], ['पोस्ट सुरक्षित रहेंगी', 'post surakshit rahengi'], ['http://panel-ab12.localhost:4700 C:\\x\\dist', 'http://panel-ab12.localhost:4700 C:\\x\\dist'], ['₹१००', '₹100'], ['', ''], ['्', '']]) assert.equal(roman(a), b, a);
  assert.equal(HINDI.test(roman(Array.from({ length: 128 }, (_, i) => String.fromCharCode(0x900 + i)).join(' ') + ' ड़ढ़ज़ क्ष ज्ञ')), false);
});
test('every .bat file that prints Hindi loads the converter, and no Hindi letter is left in the window', () => {
  for (const f of readdirSync(ROOT).filter((x) => x.endsWith('.bat'))) for (const line of readFileSync(join(ROOT, f), 'utf8').split('\n')) {
    assert.equal(HINDI.test(line), false, f); if (/(^|\s)node \S/.test(line) && !/--test|where node/.test(line)) assert.match(line, /node --import \.\/src\/lib\/black-window\.mjs /, f);
  }
  const run = (env) => execFileSync(process.execPath, ['--import', './src/lib/black-window.mjs', '-e', "console.log('पैनल: http://x'); console.error('गलत')"], { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8', stdio: 'pipe' });
  assert.equal(run({ BLACK_WINDOW: '1' }), 'panel: http://x\n'); assert.equal(run({ BLACK_WINDOW: '' }), 'पैनल: http://x\n');
});
