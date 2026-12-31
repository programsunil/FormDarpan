import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync('D:/Research Website/.claude/worktrees/shart/02-Website/content/vacancies.json', 'utf8'));
const l = Array.isArray(j) ? j : (j.items || j.vacancies || j.list || Object.values(j).find(Array.isArray));
console.log('rows', l.length);
for (const id of ['uptet-2026-advt-10', 'skims-senior-resident-walkin-2026', 'pgimer-prs2-community-medicine-ncd-2027', 'pgimer-prs2-immunopathology-2027', 'pspcl-ghtp-medical-officer-2026']) console.log(id, JSON.stringify(l.find((x) => x.id === id) || null, null, 1));
const n = 'पात्रता परीक्षा है, नौकरी नहीं। Notice में Fee की Last Date 23 दिसंबर है, पर आवेदन पोर्टल पर 30 दिसंबर तक Form लिखा है। पास या पढ़ रहे लोग भरें: D.El.Ed वाले दोनों Paper, B.Ed वाले सिर्फ कक्षा 6 से 8 का। हर Paper की Fee ₹1000, SC/ST ₹500, दिव्यांग ₹300।';
const e = 'This is an eligibility exam, not a job. The Notice has 23 December as the Last Date of the Fee, but the application portal says forms are open until 30 December. For people who have passed or are studying: D.El.Ed both Papers, B.Ed only the Paper for Class 6 to 8. Fee for each Paper ₹1000, SC/ST ₹500, persons with disabilities ₹300.';
console.log(n.length, e.length);
