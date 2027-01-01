import { pathToFileURL } from 'node:url';
const { noteFaults, cleanVacancy } = await import(pathToFileURL('D:/Research Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs'));
const note = 'MBBS, completed internship and council registration are required. Age up to 45. On 30 December: Form and draft (₹1000, SC/ST ₹500) by 11 am, Interview 3 pm to 5 pm. In November doctors under bond were called for all 41 vacant seats. Ask before you go.';
console.log(note.length, noteFaults(cleanVacancy({ note })));
