import { readFileSync } from 'node:fs';
const W='file:///D:/Research Website/02-Website/'; const {checkVacancy,cleanVacancy,noteFaults,lostRow}=await import(W+'src/lib/vacancies.mjs');
const listed=JSON.parse(readFileSync('D:/Research Website/02-Website/official-domains.json','utf8')).domains.map(d=>d.domain);
const rows=JSON.parse(readFileSync(process.argv[2],'utf8'));
for(const r of rows){const v=cleanVacancy({...r,checkedOn:'2026-12-29'}); console.log(r.id, 'note',(r.note||'').length,'en',(r.noteEn||'').length); const c=checkVacancy(v,{today:'2026-12-29',listed:[...listed,'punjabmedicaleducation.org','bpsgmckhanpur.ac.in']}); console.log(c.errors,c.warnings,noteFaults(v),lostRow(r));}
