import { noteFaults, cleanVacancy, checkVacancy } from 'file:///D:/Research Website/02-Website/src/lib/vacancies.mjs';
const t = [
 { id: 'optcl', note: 'Form की तारीख और तरीका, Qualification और Age अभी नहीं आई। पूरा Notice जल्द OPTCL की साइट पर आएगा। ओड़िया भाषा का ज्ञान ज़रूरी।',
   noteEn: 'The form dates, the way to apply, the qualification and the age are not out yet. The full notice will come soon on the OPTCL site. Knowledge of the Odia language is required.' },
 { id: 'trbt', note: 'Form की तारीख अभी नहीं आई। Eligibility और Fee Prospectus में छपेगी, जो TRBT की साइट पर आएगा। Exam संभावित 28 फरवरी 2027, Centre सिर्फ अगरतला में।',
   noteEn: 'The form dates are not out yet. Eligibility and fee will be printed in the prospectus, which will come on the TRBT site. The exam is tentative on 28 February 2027, with centres only in Agartala.' },
 { id: 'aniidco', applyEnd: '2027-01-12', note: 'Interview और काम दोनों नई दिल्ली में। Master\'s Degree और 2 साल का अनुभव बेहतर, उम्र 40 साल तक। सुबह 10 बजे पहुँचें, Interview 11 बजे। असली कागज़ साथ लाएँ।',
   noteEn: 'Both the interview and the work are in New Delhi. A Master\'s degree and 2 years of experience are preferred, age up to 40 years. Report at 10 am, the interview is at 11 am. Bring the original documents.' },
 { id: 'antri', applyEnd: '2026-12-31', note: 'सिर्फ अंडमान-निकोबार के अधिसूचित जनजातीय समुदाय के लोग, पारंपरिक ज्ञान या संस्कृति की समझ ज़रूरी। उम्र 18 से 60 साल। Form हाथ से या Email से, 31 दिसंबर तक; Notice में एक जगह 15 जनवरी 2027 भी लिखा है। काम 12 महीने का, 10 लोग तक चुने जाएँगे।',
   noteEn: 'Only people of a notified tribal community of the Andaman and Nicobar Islands, traditional knowledge or an understanding of the culture is required. Age 18 to 60 years. The form goes by hand or by e-mail, by 31 December. The notice also says 15 January 2027 in one place. Work for 12 months, up to 10 people will be selected.' },
];
for (const v of t) { const c = cleanVacancy(v); console.log(v.id, v.note.length, v.noteEn.length, c.note === v.note, c.noteEn === v.noteEn, noteFaults(v)); }
