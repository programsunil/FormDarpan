import {noteFaults,LIM} from 'file:///D:/Research%20Website/02-Website/src/lib/vacancies.mjs';
const F={
'etah-jr':["पहला Interview 22 दिसंबर दोपहर 2 बजे था; पद खाली होने पर हर मंगलवार और गुरुवार। नॉन पीजी (MBBS) पद, संविदा पर। पदों की संख्या और Form में माँगे ड्राफ्ट की रकम नहीं लिखी है। जाने से पहले कॉलेज से पूछ लें कि पद खाली है।",
"The first Interview was on 22 December at 2 pm. If posts are vacant, every Tuesday and Thursday. Non-PG (MBBS) posts on contract. The number of posts and the amount of the draft that the Form asks for are not given. Ask the college before you go whether a post is still open."],
'firo':["Interview हर मंगलवार, शुक्रवार सुबह 10 से दोपहर 1 बजे; Last Date नहीं, Notice अक्टूबर का है। योग्यता NMC के शिक्षक नियम से, MSc PhD भी; उम्र 70 साल तक। ऑनलाइन Form भी माँगा है। जाने से पहले कॉलेज से पूछ लें कि पद खाली है।",
"Interview every Tuesday and Friday, 10 am to 1 pm. There is no Last Date, the Notice is from October. Qualification as per the NMC rules for teachers, also MSc PhD. Age up to 70 years. An online Form is also asked for. Ask the college before you go whether a post is still open."],
'upums':["Interview हर बुधवार और शुक्रवार दोपहर 3 बजे, पद भरने तक; कागज़ दो दिन पहले दें। Medical Officer: डिग्री और पंजीकरण; योग शिक्षक: योग में स्नातक। Fee 500 रुपये। जाने से पहले कॉलेज से पूछ लें कि पद खाली है।",
"Interview every Wednesday and Friday at 3 pm until the posts are filled. Give the papers two days before. Medical Officer: degree and registration. Yoga teacher: bachelor's degree in yoga. Fee ₹500. Ask the college before you go whether a post is still open."]};
for(const [id,[h,e]] of Object.entries(F)) console.log(id,h.length,'/',LIM.note,e.length,'/',LIM.noteEn,noteFaults({note:h,noteEn:e}));
