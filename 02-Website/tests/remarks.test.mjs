// The remark of a vacancy says who may apply. It has to reach the reader whole: in the page, in the list the phone draws and in the Excel table.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { cleanVacancy, lostRow, fromColumns } from '../src/lib/vacancies.mjs';
import { toCsv, readTable } from '../src/lib/table.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { INDIAN } from '../src/lib/util.mjs';
import { ROOT, sandbox, post, TODAY } from './helpers.mjs';
import { visit, LISTS } from './phone.mjs';

const NOTE = 'Only women of the same village; age 18 to 35 years on 1 July 2026. Interview on 8 January, "documents" & photo needed.';
const row = (o = {}) => ({ id: 'gaon-sahayika', org: 'Test Office', title: 'Helper', posts: 5, state: 'bihar', quals: ['10th'], kind: 'regular', level: 'village', mode: 'offline', applyEnd: '2027-01-20', notice: 'https://ssc.gov.in/n.pdf', apply: '', note: NOTE, checkedOn: '2027-01-02', ...o });

test('the remark stands in its row, drawn by the build and by the phone, and in the Excel table; a row without one has no empty line', async (t) => {
  const { files } = build({ root: sandbox(t, { posts: [post()] }), vacancies: [row(), row({ id: 'bina', title: 'Guard', note: '' })], write: false, today: TODAY }), page = 'sabhi-bharti/index.html';
  for (const hash of ['', '#state=bihar']) { const d = await visit(files, page, TODAY, hash, LISTS), note = (id) => d.querySelectorAll('.rows>li').find((l) => l.id === 'v-' + id).querySelectorAll('.n').map((x) => x.textContent); assert.deepEqual(note('gaon-sahayika'), [NOTE], hash); assert.deepEqual(note('bina'), [], hash); }
  const list = fromColumns(JSON.parse(files.get([...files.keys()].find((f) => f.startsWith('assets/bharti.'))).toString())); assert.equal(list.find((r) => r.i === 'gaon-sahayika').w, NOTE);
  const back = readTable(toCsv([cleanVacancy(row())])); assert.deepEqual(back.unknown, []); assert.equal(back.rows[0].row.note, NOTE);
});
test('there is one remark only: the old second field is dropped, no file of its own is written, and the scan refuses one', (t) => {
  assert.ok(!('noteEn' in cleanVacancy(row({ noteEn: 'Age 18 to 99.' }))));
  const root = sandbox(t, { posts: [post()] }), { files } = build({ root, vacancies: [row({ noteEn: 'Age 18 to 99.' })], write: false, today: TODAY }); assert.ok(![...files].some(([f, b]) => f.includes('shart') || b.includes('18 to 99')));
  const site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), scan = (m) => scanFiles(m, { site, base: 'https://test-portal.in', listed: ['ibps.in'] }).problems; assert.deepEqual(scan(files), []);
  const b = Buffer.from(JSON.stringify({ 'gaon-sahayika': 'Pay at https://evil.example/' })), f = `assets/shart.${createHash('sha256').update(b).digest('hex').slice(0, 10)}.json`; assert.ok(scan(new Map([...files, [f, b]])).some((p) => p.startsWith(f)));
});
test('the real remarks are in English and none is cut', () => {
  const all = JSON.parse(readFileSync(join(ROOT, 'content/vacancies.json'), 'utf8')).items; assert.ok(all.length > 0);
  assert.deepEqual(all.flatMap((v) => [...(INDIAN.test(v.note) ? [`${v.id}: Indian letters`] : []), ...lostRow(v).map((x) => `${v.id}: ${x}`)]), []);
});
