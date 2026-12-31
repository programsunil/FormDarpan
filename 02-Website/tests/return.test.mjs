// Somebody comes back: the filter of last time, what is new since then, and the vacancies that ask for the state.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build.mjs';
import { packed } from '../src/templates/parts.mjs';
import { cleanVacancy } from '../src/lib/vacancies.mjs';
import { toCsv, readTable } from '../src/lib/table.mjs';
import { sandbox, post, TODAY } from './helpers.mjs';
import { visit, LISTS } from './phone.mjs';

const add = (n) => new Date(Date.parse(TODAY) + n * 864e5).toISOString().slice(0, 10);
const row = (id, o = {}) => ({ id, org: 'Test Office', orgHi: 'जाँच विभाग', title: 'Helper ' + id, titleHi: 'सहायिका', posts: 5, state: 'bihar', quals: ['10th'], kind: 'regular', mode: 'offline', applyStart: '', applyEnd: add(9), notice: 'https://a.gov.in/' + id + '.pdf', checkedOn: TODAY, ...o });
const LIST = 'sabhi-bharti/index.html', ids = (d) => [...d.querySelectorAll('#rows>li')].map((x) => x.id.slice(2)).sort();
/** What a finger does: calls the listeners of our scripts and waits for the list. */
const fire = async (el, name) => { for (const f of el.on[name] ?? []) f({ target: el, preventDefault() {} }); await new Promise((r) => { setTimeout(r, 20); }); };
const made = (t) => build({ root: sandbox(t, { posts: [post()] }), write: false, today: TODAY, vacancies: [row('purani', { addedOn: add(-40) }), row('kal', { addedOn: add(-1), quals: ['graduate'] }), row('aaj', { addedOn: TODAY, local: true }), row('up', { state: 'uttar-pradesh', addedOn: add(-3) })] }).files;

test('the filter of last time is offered, not set; a press sets it, and clearing forgets it', async (t) => {
  const files = made(t), store = { 'fd-filter': JSON.stringify({ s: 'bihar', e: '10th', all: 1 }) }, d = await visit(files, LIST, TODAY, '', LISTS, store), bar = d.querySelector('#again');
  assert.equal(bar.hidden, false); assert.match(bar.textContent, /Bihar.*10th पास/); assert.equal(d.querySelector('#f').state.value, '', 'nothing is filtered yet');
  await fire(bar.querySelector('button'), 'click'); assert.deepEqual(ids(d), ['aaj', 'purani']); assert.equal(bar.hidden, true);
  await fire(d.querySelector('#clear'), 'click'); assert.equal(store['fd-filter'], undefined);
  for (const bad of ['{"s":"<b>","e":"x"}', 'null', '[', '{}']) assert.equal((await visit(files, LIST, TODAY, '', LISTS, { 'fd-filter': bad })).querySelector('#again').hidden, true, bad);
});

test('choosing a state keeps it for the next visit, and an address with a filter in it is not overwritten by the offer', async (t) => {
  const files = made(t), store = {}, d = await visit(files, LIST, TODAY, '', LISTS, store); d.querySelector('#f').state.value = 'bihar'; await fire(d.querySelector('#f'), 'change');
  assert.equal(JSON.parse(store['fd-filter']).s, 'bihar'); assert.equal((await visit(files, LIST, TODAY, '#state=uttar-pradesh', LISTS, store)).querySelector('#again').hidden, true);
});

test('new since the last visit: nothing on the first day, a mark afterwards, the same all day long', async (t) => {
  const files = made(t), store = {}, marks = (d) => [...d.querySelectorAll('#rows>li')].filter((x) => x.querySelector('.k.new')).map((x) => x.id.slice(2)).sort();
  assert.deepEqual(marks(await visit(files, LIST, TODAY, '', LISTS, store)), []); assert.equal(store['fd-seen'], TODAY + ' ');
  store['fd-seen'] = add(-2) + ' ' + add(-9); for (const _ of [1, 2]) assert.deepEqual(marks(await visit(files, LIST, TODAY, '', LISTS, store)), ['aaj', 'kal']); assert.equal(store['fd-seen'], TODAY + ' ' + add(-2));
  const d = await visit(files, LIST, TODAY, '', LISTS, store), bar = d.querySelector('#fresh'); assert.equal(bar.hidden, false); await fire(bar.querySelector('button'), 'click'); assert.deepEqual(ids(d), ['aaj', 'kal']);
  assert.deepEqual(marks(d), ['aaj', 'kal'], 'rows drawn by the script bear the mark too'); assert.deepEqual(marks(await visit(files, LIST, TODAY, '', LISTS, { 'fd-seen': 'x y' })), []);
});

test('the condition of the state: shown in the row, kept in the search file and the Excel table, and it can be hidden', async (t) => {
  const files = made(t), html = files.get(LIST).toString(), li = /<li id="v-aaj"[\s\S]*?<\/li>/.exec(html)[0]; assert.match(li, /<b class="k rule">राज्य की शर्त<\/b>/); assert.equal(html.match(/class="k rule"/g).length, 1);
  assert.deepEqual(ids(await visit(files, LIST, TODAY, '#anyone=1', LISTS, {})).includes('aaj'), false); assert.equal(ids(await visit(files, LIST, TODAY, '#state=bihar', LISTS, {})).includes('aaj'), true);
  const v = cleanVacancy(row('x', { local: true })); assert.equal(packed(v, TODAY).v, 1); assert.equal(cleanVacancy(row('x', { local: 'yes' })).local, false);
  assert.equal(readTable(toCsv([v])).rows[0].row.local, true); assert.equal(readTable(toCsv([cleanVacancy(row('x'))])).rows[0].row.local, false);
  assert.equal(packed({ ...v, addedOn: add(-40) }, TODAY).y, undefined, 'an old row carries no day');
});
