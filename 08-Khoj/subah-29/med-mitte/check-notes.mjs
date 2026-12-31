import { noteFaults, LIM } from 'file:///D:/Research%20Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs';
const N = {
 surat: ['Interview 5 जनवरी, सुबह 9:30 बजे पहुँचें, Microbiology विभाग। Nurse: 4 साल का Nursing Course, उम्र 35 तक। Technical Support: 12वीं Science, MLT/DMLT/Engineering Diploma और 5 साल अनुभव, या Graduate और 2 साल; उम्र 30 तक।',
  'Interview on 5 January, be there at 9:30 am, Microbiology department. Nurse: 4-year nursing course, age up to 35. Technical Support: 12th in Science, a diploma in MLT, DMLT or Engineering and 5 years of experience, or a graduate degree and 2 years. Age up to 30.'],
 baroda: ['MTS: 10वीं। Data Entry: Graduate। Technician: Graduate और 3 साल अनुभव, या PG। Nurse: BSc Nursing या GNM। Scientist: MBBS/BDS/BVSc या PG। उम्र 35 तक, महिलाओं को 5 साल छूट। Form 2 जनवरी दोपहर 12 बजे तक पहुँचे, हाथ या डाक से।',
  'MTS: 10th. Data entry: graduate. Technician: graduate with 3 years of experience, or PG. Nurse: BSc Nursing or GNM. Scientist: MBBS, BDS or BVSc, or PG. Age up to 35, relaxation of 5 years for women. The form must arrive by 2 January, 12 noon, by hand or by post.'],
 cardiac: ['BSc Nursing (Post Basic भी) और कम से कम 6 महीने, या GNM और कम से कम 1 साल का अनुभव, 100 से ज़्यादा Bed के Hospital में। वेतन ₹24,500। Interview 8, 22 और 29 जनवरी, सुबह 11 से दोपहर 1 बजे, असारवा में; 1 घंटा पहले पहुँचें।',
  'BSc Nursing (also Post Basic) with at least 6 months, or GNM with at least 1 year of experience, in a hospital with more than 100 beds. Pay ₹24,500. Interviews on 8, 22 and 29 January, 11 am to 1 pm, in Asarwa. Arrive 1 hour before.'],
 bhopal: ['सिर्फ दिव्यांगजन (40% से ज़्यादा, UDID), मध्यप्रदेश के मूल निवासी; हर पद तय दिव्यांगता के लिए, Notice देखें। भृत्य: 8वीं, बाकी 12वीं से। उम्र 18 से 45, SC/ST/OBC 50 तक। Fee ₹500। Form 12 जनवरी शाम 6 बजे तक पहुँचे, हाथ या डाक से।',
  'Only for persons with disabilities (more than 40%, UDID) with domicile of Madhya Pradesh. Each post is for a fixed kind of disability, see the notice. Peon: 8th, other posts: from 12th. Age 18 to 45, SC, ST and OBC up to 50. Fee ₹500. The form must arrive by 12 January, 6 pm, by hand or by post.'],
};
for (const [k, [n, e]] of Object.entries(N)) console.log(k, n.length, LIM.note, e.length, LIM.noteEn, noteFaults({ note: n, noteEn: e }));
