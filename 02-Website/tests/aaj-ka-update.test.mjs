// The daily round: what stops it and what does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { linkStep, round, steps } from '../tools/aaj-ka-update.mjs';

const step = (name, ok, must, seen) => [name, () => { seen.push(name); return { ok, text: 'x' }; }, must];

test('a faulty site never reaches GitHub; a district site that does not answer does not stop the day', () => {
  let seen = []; const bad = round([step('a', true, false, seen), step('jaanch', false, true, seen), step('GitHub', true, true, seen)]);
  assert.equal(bad.ok, false); assert.deepEqual(seen, ['a', 'jaanch']); assert.match(bad.say.at(-1), /Nothing was sent/);
  seen = []; const soft = round([step('notice', false, false, seen), step('GitHub', true, true, seen)]); assert.deepEqual(seen, ['notice', 'GitHub']); assert.equal(soft.ok, false, 'but the day is not called fine');
  assert.equal(round([['toota', () => { throw new Error('phat gaya'); }, true]]).ok, false);
});

test('building and checking stand before GitHub and Telegram, and both can stop the round', () => {
  for (const quick of [true, false]) { const s = steps({ quick }), names = s.map(([n]) => n); assert.deepEqual(names.slice(-4), ['Building the site', 'Check of the real list', 'GitHub', 'Telegram']); assert.ok(s.slice(-4, -1).every((x) => x[2] === true)); assert.equal(s.at(-1)[2], undefined, 'trouble with Telegram is told, the round is done by then'); assert.equal(names.includes('New notices'), !quick); }
});

test('broken links are told and do not stop the day; a check that did not run is a fault', () => {
  const said = { last: 'x' }, now = new Date().toISOString();
  assert.deepEqual(linkStep(said, () => ({ on: now, total: 900, bad: [1, 2] })), { ok: true, text: '900 links opened, 2 must be corrected. See "Today" in the panel.' });
  assert.equal(linkStep(said, () => ({ on: '2026-12-01T00:00:00.000Z', total: 900, bad: [] })).ok, false, 'the result of an earlier day is not today');
  const s = steps(); assert.equal(s.find(([n]) => n === 'Official links')[2], undefined); assert.ok(!steps({ quick: true }).some(([n]) => n === 'Official links'));
});
