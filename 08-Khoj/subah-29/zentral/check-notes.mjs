import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { cleanVacancy, noteFaults, checkVacancy, LIM } = await import(pathToFileURL('D:/Research Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs'));
const listed=JSON.parse(readFileSync('D:/Research Website/.claude/worktrees/shart/02-Website/official-domains.json','utf8')).domains.map((d)=>d.domain);
const fix={
'krcl-senior-section-officer-karwar-2026':{note:'Only for retired employees of railways or a railway PSU. 10 years there as SSO/Section Officer and retired from the same grade, more than 25 years of experience in railway accounts, B.Com. Age up to 62. Apply by e-mail, by 11 January, 5:30 pm.'},
'krcl-chief-operations-manager-2026':{note:'Only retired officers (IRTS or others) of the railway Operating department, in Level 13 or 14, with 15 years of experience in Group A. Age up to 63. For 1 year at first. Apply by e-mail, by 12 January, 5:30 pm.'},
'esic-mulund-dermatologist-walkin-2027':{org:'Maharashtra ESI Society Hospital, Mulund',},
'ddk-chandigarh-casual-assignees-2026':{note:'For residents of Chandigarh. 10 kinds of work such as Editor, Camera, News Reader. 12th or graduate degree. Most also require a Diploma/Certificate, some also experience. Age 21-50. Up to 7 duties a month. Form by e-mail. The Last Date is counted.'}};
for (const r of JSON.parse(readFileSync('rows-zentral.json','utf8'))) { const {savedAs,...v}={...r,...(fix[r.id]||{})}; const c=cleanVacancy({...v,checkedOn:'2026-12-29',addedOn:'2026-12-29'}); console.log(r.id, fix[r.id]?'FIX':'', v.note.length+'/'+LIM.note, v.noteEn.length+'/'+LIM.noteEn, c.note===v.note, c.noteEn===v.noteEn, [...noteFaults(c),...checkVacancy(c,{today:'2026-12-29',listed}).errors].join('; ')||'ok'); }
