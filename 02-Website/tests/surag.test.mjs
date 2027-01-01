// The comparison of the lead lists with our own rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { later, leads, missing } from '../../08-Khoj/surag.mjs';

const line = (...p) => p.join('\t'), rows = [
  { id: 'gujarat-hc-steno-2026', org: 'High Court of Gujarat', posts: 99, applyEnd: '2027-01-20', advt: 'RC/1304/2026 (ES2)' },
  { id: 'ecil-apprentice-2026', org: 'ECIL', posts: 108, applyEnd: '2027-01-17', advt: '15/2026' },
];

test('a lead is shown only when neither its notice number nor office with date or posts is ours', () => {
  const list = leads(['a heading', line('01/01/2027', 'Gujarat HC', 'Stenographer – 99 Posts', 'Graduate', 'RC-1304/2026 (ES2)', '20-01-2027', 'x'), line('31/12/2026', 'ECIL', 'Fitter – 108 Posts', 'ITI', '–', '18-01-2027'),
    line('31/12/2026', 'NPCC', 'Engineer – 20 Posts', 'B.Tech', '15/2026', '17-01-2027'), line('31/12/2026', 'NPCC', 'Engineer – 20 Posts', 'B.Tech', '15/2026', '17-01-2027'),
    line('30/12/2026', 'ONGC', 'Chemist – 300 Posts', 'PG', '–', 'n/a'), line('31/12/2026', 'Old', 'Clerk – 9 Posts', '12TH', '–', '31-12-2026'), line('01/11/2026', 'Long ago', 'Clerk – 7 Posts', '12TH', '–', '31-01-2027')].join('\n'));
  assert.equal(list.length, 7); assert.deepEqual(list[0], { on: '2027-01-01', org: 'Gujarat HC', post: 'Stenographer – 99 Posts', posts: 99, advt: 'RC-1304/2026 (ES2)', end: '2027-01-20' });
  // "15/2026" is used by two offices: the number alone does not make NPCC ours
  assert.deepEqual(missing(list, rows, { today: '2027-01-01' }).map((l) => l.org), ['ONGC', 'NPCC']);
});

test('a later last date under our own notice number is named, a number that many offices use is not', () => {
  const ours = [...rows, { id: 'jk-anganwadi-2026', org: 'ICDS Khanyar', applyEnd: '2026-12-30', advt: '12 of 2026' }, { id: 'cipet-old-2026', org: 'CIPET', applyEnd: '2026-12-01', advt: 'CIPET/03/2026' }];
  const list = leads([line('01/01/2027', 'Gujarat HC', 'Stenographer – 99 Posts', 'Graduate', 'RC/1304/2026 (ES2)', '31-01-2027'), line('01/01/2027', 'JKSSB', 'Driver – 178 Posts', '10TH', '12 of 2026', '17-02-2027'), line('01/01/2027', 'CIPET', 'Assistant – 4 Posts', 'PG', 'CIPET/03/2026', '09-01-2027')].join('\n'));
  assert.deepEqual(later(list, ours, { today: '2027-01-01' }), [{ id: 'gujarat-hc-steno-2026', was: '2027-01-20', end: '2027-01-31', advt: 'RC/1304/2026 (ES2)' }]);
});
