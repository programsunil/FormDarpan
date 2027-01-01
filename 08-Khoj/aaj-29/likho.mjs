// node band-likho.mjs rows.json domains.json hold.json [write] : adds rows that two readers agreed on to content/vacancies.json. Existing rows stay as they are.
import { readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const W = 'D:/Research Website/.claude/worktrees/jod3/02-Website/', imp = (p) => import(pathToFileURL(W + p)), J = (f) => JSON.parse(readFileSync(f, 'utf8')), [rf, df, hf, w] = process.argv.slice(2);
const { cleanVacancy, checkVacancy, sortRows, LEVELS } = await imp('src/lib/vacancies.mjs'), { hostOf, safeUrl, slugify } = await imp('src/lib/util.mjs'), { officialKind } = await imp('src/lib/taxonomy.mjs');
const today = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), file = W + 'content/vacancies.json', domFile = W + 'official-domains.json', old = J(file), dom = J(domFile), hold = J(hf), extra = J(df).filter((x) => !dom.domains.some((d) => d.domain === x.domain));
const src = readFileSync('../bharti/final.mjs', 'utf8'), SPELL = eval(/const SPELL = (\[\[[\s\S]*?\]\])\.map/.exec(src)[1]).map(([x, y]) => [x.normalize('NFC'), y.normalize('NFC')]);
// Escaped Hindi spellings: one spelling for district, form, off, staff, professor, fee, technician, interview, certificate, graduate, only, English, necessary, more
const spell = (t) => SPELL.reduce((x, [p, q]) => x.replaceAll(p, q), String(t || '').normalize('NFC')).replace(/(?<![\u0900-\u097f])\u091c\u0930\u0942\u0930(?=[\u0900-\u097f]|\s|[,;\u0964]|$)/g, '\u091c\u093c\u0930\u0942\u0930'.normalize('NFC')).replace(/(?<![\u0900-\u097f])\u091c\u094d\u092f\u093e\u0926\u093e/g, '\u091c\u093c\u094d\u092f\u093e\u0926\u093e'.normalize('NFC'));
const listed = [...dom.domains, ...extra].map((d) => d.domain), ids = new Set(old.items.map((r) => r.id)), add = [], bad = [];
for (const r of J(rf)) {
  if (hold[r.id]) { console.log('HOLD', r.id, '|', hold[r.id]); continue; }
  const v = cleanVacancy({ ...r, orgHi: spell(r.orgHi), titleHi: spell(r.titleHi), note: spell(r.note), place: spell(r.place), id: slugify(r.id), checkedOn: today });
  for (const k of ['notice', 'apply']) if (v[k]) v[k] = safeUrl(v[k].replace(/ /g, '%20').replace(/'/g, '%27')) || v[k];
  if (v.apply && !officialKind(hostOf(v.apply), listed)) { bad.push(`${v.id}: apply on ${hostOf(v.apply)}`); continue; }
  // Escaped Hindi: municipal body names (nagar nigam, palika, parishad, panchayat), development authority, smart city
  if (v.level === 'state' && /\u0928\u0917\u0930 \u0928\u093f\u0917\u092e|\u0928\u0917\u0930 \u092a\u093e\u0932\u093f\u0915\u093e|\u0928\u0917\u0930 \u092a\u0930\u093f\u0937\u0926|\u0928\u0917\u0930 \u092a\u0902\u091a\u093e\u092f\u0924|\u092e\u0939\u093e\u0928\u0917\u0930\u092a\u093e\u0932\u093f\u0915\u093e/.test(v.orgHi)) v.level = 'city';
  const e = checkVacancy(v, { today, listed }).errors; if (ids.has(v.id)) e.push('id exists'); if (e.length) { bad.push(`${v.id}: ${e.join('; ')}`); continue; }
  ids.add(v.id); add.push({ ...v, addedOn: today });
}
console.log('to add', add.length, '| not possible', bad.length); for (const b of bad) console.log('  ', b);
const used = new Set(add.flatMap((v) => [v.notice, v.apply]).filter(Boolean).map((u) => hostOf(u))), idle = extra.filter((x) => ![...used].some((h) => h === x.domain || h.endsWith('.' + x.domain))); if (idle.length) console.log('domains without a row', idle.map((x) => x.domain).join(' '));
console.log(Object.entries(add.reduce((m, v) => { const k = LEVELS[v.level]; m[k] = (m[k] || 0) + 1; return m; }, {})).map((x) => x.join(' ')).join(', '), '| posts', add.reduce((n, v) => n + (v.posts || 0), 0));
if (w === 'write' && !bad.length) { const { createStore, writeSafe } = await imp('admin/store.mjs'); console.log('backup', createStore(W).backup().name);
  dom.domains.push(...extra.filter((x) => !idle.includes(x)).map((x) => ({ domain: x.domain, note: x.note, addedOn: today }))); dom.domains.sort((a, b) => a.domain.localeCompare(b.domain)); writeSafe(domFile, JSON.stringify(dom, null, 2) + '\n');
  const fix = hold.__fix || {}; for (const r of old.items) if (fix[r.id]) Object.assign(r, fix[r.id], { checkedOn: today });
  writeSafe(file, JSON.stringify({ ...old, updatedOn: today, items: sortRows([...old.items, ...add]) }, null, 1) + '\n'); console.log('written', old.items.length + add.length, 'rows,', dom.domains.length, 'domains'); }
