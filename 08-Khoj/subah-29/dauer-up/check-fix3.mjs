import {noteFaults,LIM} from 'file:///D:/Research%20Website/02-Website/src/lib/vacancies.mjs';
const F={
'bij-fac':["Interview every Tuesday and Friday at 10 am. There is no Last Date, the Notice is from October. MD, MS or DNB (in Physiology and Pharmacology also MSc PhD) and experience. The Fee is a draft of ₹500. Ask the college before you go whether a post is still open."],
'upums':["Interview every Wednesday and Friday at 3 pm until the posts are filled. Give the papers two days before. Medical Officer: degree and registration. Yoga teacher: bachelor's degree in yoga. Honorarium ₹1000 per OPD. Fee ₹500. Ask before you go whether a post is still open."]};
for(const [id,[e]] of Object.entries(F)) console.log(id,e.length,'/',LIM.note,noteFaults({note:e}));
