// node teilen.mjs <02-Website> <parts> <first last date>: gives the Hindi remarks without English to the writers, one object per different remark
import { readFileSync, writeFileSync } from 'node:fs';
const [W, n, from] = process.argv.slice(2), { items } = JSON.parse(readFileSync(W + '/content/vacancies.json', 'utf8')), by = new Map();
for (const v of items) { const end = v.lateEnd > v.applyEnd ? v.lateEnd : v.applyEnd; if (v.hidden || !v.note || v.noteEn || (end && end < from)) continue; (by.get(v.note) ?? by.set(v.note, []).get(v.note)).push(v); }
const l = [...by].map(([hi, vs]) => ({ id: vs[0].id, name: vs[0].title, office: vs[0].org, hi })), size = Math.ceil(l.length / n);
for (let i = 0; i < n; i++) writeFileSync(`in-${i + 1}.json`, '[\n' + l.slice(i * size, (i + 1) * size).map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(l.length, 'remarks for', [...by.values()].flat().length, 'rows,', size, 'a part');
