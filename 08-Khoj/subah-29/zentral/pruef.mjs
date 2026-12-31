import { readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const W='D:/Research Website/02-Website', J=(f)=>JSON.parse(readFileSync(f,'utf8'));
const { cleanVacancy, checkVacancy, noteFaults, lostRow } = await import(pathToFileURL(W+'/src/lib/vacancies.mjs'));
const listed=J(W+'/official-domains.json').domains.map((d)=>d.domain), ids=new Set(J(W+'/content/vacancies.json').items.map((v)=>v.id));
for (const r of J('rows-zentral.json')) { const {savedAs,...v}=r; const c=cleanVacancy({...v,checkedOn:'2026-12-29',addedOn:'2026-12-29'}); const e=[...checkVacancy(c,{today:'2026-12-29',listed}).errors,...noteFaults(c),...lostRow(v)]; console.log(r.id, ids.has(r.id)?'EXISTS':'', r.note.length, r.noteEn.length, r.title.length, e.join('; ')||'ok'); }
