// The remark of a vacancy says who may apply. In English it may say nothing else, never something old, and it does not make the lists heavier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { cleanVacancy, checkVacancy, noteFaults, lostRow, loadVacancies } from '../src/lib/vacancies.mjs';
import { toCsv, readTable } from '../src/lib/table.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { createStore } from '../admin/store.mjs';
import { ROOT, sandbox, post, TODAY } from './helpers.mjs';

const HI = 'सिर्फ उसी गाँव की महिलाएँ; उम्र 1 जुलाई 2026 को 18 से 35 साल। Interview 8 जनवरी को।', EN = 'Only women of the same village; age 18 to 35 years on 1 July 2026. Interview on 8 January.';
const row = (o = {}) => ({ id: 'gaon-sahayika', org: 'Test Office', orgHi: 'जाँच विभाग', title: 'Helper', titleHi: 'सहायिका', posts: 5, state: 'bihar', quals: ['10th'], kind: 'regular', level: 'village', mode: 'offline', applyEnd: '2027-01-20', notice: 'https://ssc.gov.in/n.pdf', apply: '', note: HI, noteEn: EN, checkedOn: '2027-01-02', ...o });

test('an English remark says nothing the Hindi one does not say', () => {
  assert.deepEqual(noteFaults(cleanVacancy(row())), []); assert.deepEqual(noteFaults(cleanVacancy(row({ noteEn: '' }))), []);
  for (const [en, want] of [['Only women; age 18 to 37 years.', /37/], ['Interview on 9 January.', /9/], ['Interview on 8 February.', /8 February/], ['सिर्फ महिलाएँ', /हिंदी के अक्षर/], ['Age <35', /</]]) assert.match(noteFaults(cleanVacancy(row({ noteEn: en }))).join(), want, en);
  assert.match(noteFaults(cleanVacancy(row({ note: '' }))).join(), /हिंदी वाली खाली/); assert.match(checkVacancy(cleanVacancy(row({ noteEn: 'Age 18 to 99.' })), { today: TODAY }).warnings.join(), /99/); assert.match(lostRow(row({ noteEn: 'x'.repeat(331) })).join(), /noteEn: 331/);
});
test('the remarks go out in one file of their own; a wrong one stays at home and its row stays in the list; the scan refuses crafted ones', (t) => {
  const root = sandbox(t, { posts: [post()] }), { files, warnings } = build({ root, vacancies: [row(), row({ id: 'galat', title: 'Peon', noteEn: 'Age 18 to 99.' }), row({ id: 'bina', title: 'Guard', noteEn: '' })], write: false, today: TODAY }), f = [...files.keys()].find((x) => x.startsWith('assets/shart.')), list = files.get('sabhi-bharti/index.html').toString();
  assert.deepEqual(JSON.parse(files.get(f).toString()), { 'gaon-sahayika': EN }); assert.match(warnings.join('\n'), /galat: English टिप्पणी में 99/); for (const id of ['gaon-sahayika', 'galat', 'bina']) assert.ok(list.includes(`id="v-${id}"`), id); assert.ok(list.includes(`id="said" role="status" data-en="/${f}"`)); assert.ok(!list.includes('Only women of the same village')); assert.ok(!files.get('about/index.html').toString().includes('data-en'), 'a page without rows does not ask for it');
  const site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), scan = (m) => scanFiles(m, { site, base: 'https://test-portal.in', listed: ['ibps.in'] }).problems; assert.deepEqual(scan(files), []);
  for (const x of [{ 'gaon-sahayika': 'Pay at https://evil.example/' }, { 'gaon-sahayika': '<b>x</b>' }, { 'gaon-sahayika': 'x'.repeat(331) }, { 'A B': 'x' }, { a: 5 }, ['x'], null]) { const b = Buffer.from(JSON.stringify(x)), m = new Map(files); m.delete(f); m.set(`assets/shart.${createHash('sha256').update(b).digest('hex').slice(0, 10)}.json`, b); assert.ok(scan(m).some((p) => /टिप्पणी|टिप्पणियों/.test(p)), JSON.stringify(x)); }
  assert.ok(![...build({ root, vacancies: [row({ noteEn: '' })], write: false, today: TODAY }).files.keys()].some((x) => x.includes('shart')), 'no remark in English, no file');
});
test('when the Hindi remark changes and the English one does not, the English one goes; Excel carries both', (t) => {
  const root = sandbox(t), file = join(root, 'content/vacancies.json'); writeFileSync(file, JSON.stringify({ updatedOn: '2027-01-01', items: [row(), row({ id: 'do', title: 'Peon' })] })); const store = createStore(root), at = (id) => store.vacancies(TODAY).rows.find((x) => x.row.id === id);
  const save = (id, o) => { const x = at(id); store.saveVacancy({ ...x.row, ...o }, id, x.rev); return at(id).row; };
  assert.equal(save('gaon-sahayika', { posts: 7 }).noteEn, EN, 'another field: it stays'); assert.equal(save('gaon-sahayika', { note: HI + ' नया।' }).noteEn, ''); assert.equal(save('gaon-sahayika', { note: HI, noteEn: EN }).noteEn, EN, 'both changed: it stays');
  const x = at('do'); store.manyVacancies({ replace: [{ id: 'do', rev: x.rev, row: { ...x.row, note: 'सिर्फ पुरुष।' } }] }); assert.equal(at('do').row.noteEn, '', 'many at once too');
  const back = readTable(toCsv([cleanVacancy(row())])); assert.deepEqual(back.unknown, []); assert.equal(back.rows[0].row.noteEn, EN);
});
test('the real remarks in English agree with the Hindi ones', () => {
  const all = loadVacancies(join(ROOT, 'content/vacancies.json')), odd = all.flatMap((v) => noteFaults(v).map((x) => `${v.id}: ${x}`)); assert.deepEqual(odd, []);
});
