import {noteFaults,LIM} from 'file:///D:/Research%20Website/02-Website/src/lib/vacancies.mjs';
const F={
'etah-jr':["The first Interview was on 22 December at 2 pm. If posts are vacant, every Tuesday and Thursday. Non-PG (MBBS) posts on contract. The number of posts and the amount of the draft that the Form asks for are not given. Ask the college before you go whether a post is still open."],
'firo':["Interview every Tuesday and Friday, 10 am to 1 pm. There is no Last Date, the Notice is from October. Qualification as per the NMC rules for teachers, also MSc PhD. Age up to 70 years. An online Form is also asked for. Ask the college before you go whether a post is still open."],
'upums':["Interview every Wednesday and Friday at 3 pm until the posts are filled. Give the papers two days before. Medical Officer: degree and registration. Yoga teacher: bachelor's degree in yoga. Fee ₹500. Ask the college before you go whether a post is still open."]};
for(const [id,[e]] of Object.entries(F)) console.log(id,e.length,'/',LIM.note,noteFaults({note:e}));
