import { noteFaults, LIM } from 'file:///D:/Research%20Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs';
const N = {
 baroda: ['MTS: 10वीं। Data Entry: Graduate। Technician: Graduate और 3 साल अनुभव, या PG। Nurse: BSc Nursing या GNM। Scientist: MBBS/BDS/BVSc या PG। उम्र 35, महिलाओं को 5 साल छूट। Form 2 जनवरी दोपहर 12 बजे तक पहुँचे, हाथ या डाक से।',
  'MTS: 10th. Data entry: graduate. Technician: graduate with 3 years of experience, or PG. Nurse: BSc Nursing or GNM. Scientist: MBBS, BDS or BVSc, or PG. Age up to 35, relaxation of 5 years for women. The form must arrive by 2 January, 12 noon, by hand or by post.'],
 bhopal: ['सिर्फ मध्यप्रदेश के दिव्यांगजन (40% से ज़्यादा, UDID, मूल निवासी); हर पद तय दिव्यांगता के लिए। भृत्य: 8वीं, बाकी 12वीं से। उम्र 18 से 45, SC/ST/OBC 50 तक। Fee ₹500। Form 12 जनवरी शाम 6 बजे तक पहुँचे, हाथ या डाक से।',
  'Only for persons with disabilities (more than 40%, UDID) with domicile of Madhya Pradesh. Each post is for a fixed kind of disability. Peon: 8th, other posts: from 12th. Age 18 to 45, SC, ST and OBC up to 50. Fee ₹500. The form must arrive by 12 January, 6 pm, by hand or by post.'],
};
for (const [k, [n, e]] of Object.entries(N)) console.log(k, n.length, LIM.note, e.length, LIM.noteEn, noteFaults({ note: n, noteEn: e }));
