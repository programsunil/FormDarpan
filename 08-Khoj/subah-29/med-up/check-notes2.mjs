import { pathToFileURL } from 'node:url';
const { noteFaults, cleanVacancy } = await import(pathToFileURL('D:/Research Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs'));
const note = 'MBBS, पूरी इंटर्नशिप और काउंसिल का पंजीकरण ज़रूरी; उम्र 45 तक। 30 दिसंबर: Form और ड्राफ्ट (1000, SC/ST 500 रुपये) सुबह 11 बजे तक, Interview दोपहर 3 से 5 बजे। नवंबर में सभी 41 खाली सीटों पर बॉन्ड वाले बुलाए गए, पहले पूछ लें।';
const noteEn = 'MBBS, completed internship and council registration are required. Age up to 45. On 30 December: Form and draft (₹1000, SC/ST ₹500) by 11 am, Interview 3 pm to 5 pm. In November doctors under bond were called for all 41 vacant seats. Ask before you go.';
console.log(note.length, noteEn.length, noteFaults(cleanVacancy({ note, noteEn })));
