import { noteFaults, cleanVacancy, checkVacancy } from 'file:///D:/Research Website/02-Website/src/lib/vacancies.mjs';
const t = [
 { id: 'optcl', note: 'The form dates, the way to apply, the qualification and the age are not out yet. The full notice will come soon on the OPTCL site. Knowledge of the Odia language is required.' },
 { id: 'trbt', note: 'The form dates are not out yet. Eligibility and fee will be printed in the prospectus, which will come on the TRBT site. The exam is tentative on 28 February 2027, with centres only in Agartala.' },
 { id: 'aniidco', applyEnd: '2027-01-12', note: 'Both the interview and the work are in New Delhi. A Master\'s degree and 2 years of experience are preferred, age up to 40 years. Report at 10 am, the interview is at 11 am. Bring the original documents.' },
 { id: 'antri', applyEnd: '2026-12-31', note: 'Only people of a notified tribal community of the Andaman and Nicobar Islands, traditional knowledge or an understanding of the culture is required. Age 18 to 60 years. The form goes by hand or by e-mail, by 31 December. The notice also says 15 January 2027 in one place. Work for 12 months, up to 10 people will be selected.' },
];
for (const v of t) { const c = cleanVacancy(v); console.log(v.id, v.note.length, c.note === v.note, noteFaults(v)); }
