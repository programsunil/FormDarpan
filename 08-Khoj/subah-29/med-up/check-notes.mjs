import { pathToFileURL } from 'node:url';
const { noteFaults, cleanVacancy } = await import(pathToFileURL('D:/Research Website/.claude/worktrees/shart/02-Website/src/lib/vacancies.mjs'));
const N = {
 sult: ['आखिरी तारीख 22 दिसंबर से बढ़कर 1 जनवरी हुई; Form तब तक कॉलेज पहुँचे, सिर्फ स्पीड पोस्ट या रजिस्टर्ड डाक से। MD, MS या DNB चाहिए; उम्र 1 जुलाई को 26 से 65 साल। Fee 500 रुपये का ड्राफ्ट।',
  'The last date was extended from 22 December to 1 January. The Form must reach the college by then, only by Speed Post or registered post. MD, MS or DNB is needed. Age 26 to 65 years on 1 July. The Fee is a draft of ₹500.'],
 spec: ['त्वचा रोग OBC, फिजिशियन सामान्य, मनोरोग SC का पद। उम्र 40 साल तक (SC 5, OBC 3 साल छूट)। Form 15 जनवरी शाम 5 बजे तक ईमेल से, कागज़ी कॉपी 20 जनवरी तक डाक से पहुँचे; दोनों ज़रूरी। Fee सामान्य 5000, SC/OBC/EWS 3500 रुपये।',
  'The skin post is for OBC, the physician post general, the psychiatry post for SC. Age up to 40 years (relaxation SC 5, OBC 3 years). Form by e-mail by 5 pm on 15 January, paper copy must arrive by post by 20 January. Both are required. Fee general ₹5000, SC/OBC/EWS ₹3500.'],
 mln: ['सूची (ख) के 4 पद: Form 15 जनवरी शाम 5 बजे तक कॉलेज में जमा, Interview 16 जनवरी दोपहर 1 बजे। सूची (क) के 25 और पदों पर छुट्टी छोड़कर हर शनिवार Interview। उम्र सहायक आचार्य 60, सह आचार्य 64 साल तक।',
  'List (kha), 4 posts: submit the Form at the college by 5 pm on 15 January, Interview on 16 January at 1 pm. For 25 more posts of list (ka) there is an Interview every Saturday except holidays. Age up to 60 years for assistant professor, 64 for associate professor.'],
 abv: ['पद संविदा या डेपुटेशन से; पीजी मेडिकल डिग्री और पढ़ाने का अनुभव चाहिए। छोटे विज्ञापन में शर्त: उम्मीदवार अभी सरकारी या स्वायत्त संस्थान या राज्य विश्वविद्यालय में काम करता हो। Form सिर्फ ईमेल से; Interview 4 जनवरी।',
  'Posts by contract or deputation. A PG medical degree and teaching experience are needed. Condition in the short advertisement: the candidate should be working in a government or autonomous institution or a state university now. Form only by e-mail. Interview on 4 January.'],
};
for (const [k, [note, noteEn]] of Object.entries(N)) console.log(k, note.length, noteEn.length, noteFaults(cleanVacancy({ note, noteEn })));
