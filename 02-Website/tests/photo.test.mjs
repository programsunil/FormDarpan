import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { checkPhoto, CASES } from '../tools/check-photo.mjs';
import { sandbox, TODAY } from './helpers.mjs';

// Needs Edge or Chrome: without one this fails and says so, because a photo tool nobody measured is not a passed one.
test('photo tool: the file is under the asked KB and has the asked size; what cannot be done is refused in words', { timeout: 180000 }, async (t) => {
  const dir = sandbox(t); build({ root: dir, today: TODAY });
  const out = await checkPhoto({ dir: join(dir, 'dist') }); assert.equal(out.length, CASES.length); assert.deepEqual(out.filter((x) => x.bad.length), []);
});
test('photo tool: a computer without a browser gets an answer, not a pass', async () => {
  await assert.rejects(checkPhoto({ browser: '' }), { code: 'NO_BROWSER' });
});
