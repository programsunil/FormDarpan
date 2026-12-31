import test from 'node:test';
import { mkdirSync, writeFileSync, readdirSync, existsSync, symlinkSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fullCopy } from '../tools/full-copy.mjs';
import { sandbox, post } from './helpers.mjs';
const cost = { m: 256, t: 1, p: 1 }, password = 'neela-hathi-udta-patang';
test('junction on the stick', (t) => {
  const root = sandbox(t, { posts: [post()] }), usb = mkdtempSync(join(tmpdir(), 'usb-')), victim = mkdtempSync(join(tmpdir(), 'victim-')); t.after(() => { for (const x of [usb, victim]) rmSync(x, { recursive: true, force: true }); });
  // the victim stands for any folder of the PC that holds admin/, src/ or tools/, such as another project
  for (const d of ['admin', 'src', 'tools', 'photos']) { mkdirSync(join(victim, d)); writeFileSync(join(victim, d, 'my-own-work.txt'), 'only copy'); }
  symlinkSync(victim, join(usb, 'kholne-wala'), 'junction');
  const r = fullCopy({ root, to: usb, password, cost }); console.log('finished:', r.file.split(/[\\/]/).at(-1));
  for (const d of ['admin', 'src', 'tools', 'photos']) console.log(d, 'own file still there:', existsSync(join(victim, d, 'my-own-work.txt')), '| now holds', readdirSync(join(victim, d)).slice(0, 3).join(','));
});
test('files with later dates push the new copy out', (t) => {
  const root = sandbox(t, { posts: [post()] }), usb = mkdtempSync(join(tmpdir(), 'usb-')); t.after(() => rmSync(usb, { recursive: true, force: true }));
  for (let i = 1; i <= 8; i++) writeFileSync(join(usb, `formdarpan-2031-01-0${i}.copy`), 'old');
  const r = fullCopy({ root, to: usb, password, cost, day: '2026-12-27' }); console.log('says it made', r.file.split(/[\\/]/).at(-1), '| on the stick:', existsSync(r.file), '| gone:', r.gone);
});
