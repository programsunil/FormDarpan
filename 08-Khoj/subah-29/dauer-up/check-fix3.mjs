import {noteFaults,LIM} from 'file:///D:/Research%20Website/02-Website/src/lib/vacancies.mjs';
const F={
'bij-fac':["Interview हर मंगलवार और शुक्रवार सुबह 10 बजे; Last Date नहीं, Notice अक्टूबर का है। MD, MS या DNB (Physiology, Pharmacology में MSc PhD भी) और अनुभव। Fee 500 रुपये का ड्राफ्ट। जाने से पहले कॉलेज से पूछ लें कि पद खाली है।",
"Interview every Tuesday and Friday at 10 am. There is no Last Date, the Notice is from October. MD, MS or DNB (in Physiology and Pharmacology also MSc PhD) and experience. The Fee is a draft of ₹500. Ask the college before you go whether a post is still open."],
'upums':["Interview हर बुधवार, शुक्रवार दोपहर 3 बजे, पद भरने तक; कागज़ दो दिन पहले दें। Medical Officer: डिग्री और पंजीकरण; योग शिक्षक: योग में स्नातक। मानदेय 1000 रुपये प्रति OPD। Fee 500 रुपये। जाने से पहले पूछ लें कि पद खाली है।",
"Interview every Wednesday and Friday at 3 pm until the posts are filled. Give the papers two days before. Medical Officer: degree and registration. Yoga teacher: bachelor's degree in yoga. Honorarium ₹1000 per OPD. Fee ₹500. Ask before you go whether a post is still open."]};
for(const [id,[h,e]] of Object.entries(F)) console.log(id,h.length,'/',LIM.note,e.length,'/',LIM.noteEn,noteFaults({note:h,noteEn:e}));
