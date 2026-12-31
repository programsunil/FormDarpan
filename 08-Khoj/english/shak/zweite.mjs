// second reader: final wording, applied in memory only. Writes dusri-jaanch.json here, nothing in the project.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const W='D:/Research Website/.claude/worktrees/jod3/02-Website/',E='D:/Research Website/08-Khoj/english/';
const { cleanPost, enFaults, lost, checkPost }=await import(pathToFileURL(W+'src/lib/content.mjs'));
const H='hindi',N='english';
const c=(file,field,old,neu)=>({file,field,old,new:neu});
const P={
'bpsc-jila-kala-sanskriti-padadhikari-2026':[
 c(H,'selection[2]','EBC 34%, SC/ST, महिला और दिव्यांग 32%।','EBC 34%, SC/ST, महिला और दिव्यांग 32%। यहाँ भी महिला और दिव्यांग को 32% का फायदा सिर्फ बिहार के मूल निवासी होने पर मिलेगा।'),
 c(H,'faq[0].a','पाँचों खाली छोड़ने पर 1/3 अंक कटेगा।','पाँचों खाली छोड़ने पर 1/3 अंक कटेगा। गलत जवाब पर अंक कटेगा या नहीं, यह इस Notice में नहीं लिखा है।'),
 c(N,'points[5]','and leaving all five blank cuts 1/3 mark.','and leaving all five blank cuts 1/3 mark. The notice does not say whether marks are cut for a wrong answer.'),
 c(N,'points[7]','The main exam needs the same minimum marks.','The main exam needs the same minimum marks, and there too the 32% for women and persons with disabilities is only for original residents of Bihar.')],
'bpsc-associate-professor-engineering-college-2026':[
 c(H,'body','SCI, UGC या AICTE की मानी हुई सूची के जर्नल में कम से कम 6 शोध-पत्र।','कुल कम से कम 6 शोध-पत्र, जो SCI जर्नल में या UGC/AICTE की मंज़ूर सूची वाले जर्नल में छपे हों।'),
 c(H,'body','अनुभव सहायक प्राध्यापक के वेतन स्तर 10 वाले पद का ही माना जाएगा।','Notice के नोट के अनुसार पढ़ाने, शोध या उद्योग में सहायक प्राध्यापक के वेतन स्तर 10 वाले पद का अनुभव मान्य होगा। पहले की नौकरी और अनुभव पर AICTE के 2019 के नियम (Regulations) की कंडिका 2.25 की शर्तें भी लागू होंगी।'),
 c(N,'points[1]','You also need at least 6 research papers in journals from an SCI, UGC or AICTE approved list.','You also need at least 6 research papers in total, in SCI journals or in journals on the UGC or AICTE approved list.'),
 c(N,'points[2]','Only experience on a post at the Assistant Professor pay level 10 is counted.','A note in the notice says that experience in teaching, research or industry on a post at the Assistant Professor pay level (Level 10) will be valid. The conditions of clause 2.25 of the AICTE Regulations, 2019 also apply to earlier service and experience.')],
'bpsc-otr-kaise-kare':[
 c(H,'tables[0].rows[5][1]','हिंदी और अंग्रेज़ी दोनों Signature (हर फाइल 20 KB तक)','हिंदी और अंग्रेज़ी दोनों Signature (हर फाइल 20 KB तक, चौड़ाई 150-220 और ऊँचाई 250-320 पिक्सल)'),
 c(N,'points[5]','as separate files, each up to 20 KB.','as separate files, each up to 20 KB, 150 to 220 pixels wide and 250 to 320 pixels high.')],
'bssc-sub-statistical-officer-734-pad':[
 c(H,'age.note','(Page 3 पर 5 साल वाली अलग शर्त भी है)','(Page 3 पर एक अलग शर्त भी है: 5 साल तक की छूट उन भूतपूर्व सैनिकों और कमीशंड अफसरों को, जिन्होंने लगातार कम से कम 5 साल सैनिक सेवा की हो और सेवा की अवधि पूरी करके छूटे हों या 6 महीने के अंदर छूटने वाले हों। कदाचार, अयोग्यता, शारीरिक अक्षमता या अपंगता के कारण छूटे हों तो यह छूट नहीं है)'),
 c(N,'points[5]','(page 3 also has a separate condition with 5 years)','(page 3 allows up to 5 years after 5 unbroken years of service, if the term was completed; read its conditions there)'),
 c(N,'lead','52 more posts of Sub / Block Statistical Officer have been added','52 more posts of Sub Statistical Officer / Block Statistical Officer have been added')],
'bpsc-krishi-vibhag-sahayak-nideshak-2026':[
 c(H,'tables[0].rows[1][3]','कृषि सांख्यिकी की डिग्री (मान्यता प्राप्त कृषि विश्वविद्यालय/संस्थान या केंद्रीय विश्वविद्यालय से)','कृषि सांख्यिकी की डिग्री। Notice के अनुसार तीनों में डिग्री मान्यता प्राप्त कृषि विश्वविद्यालय/संस्थान या केंद्रीय विश्वविद्यालय की होनी चाहिए'),
 c(N,'points[2]','It also has a condition on where the degree is from (recognised agricultural university or institute, or central university), so read page 1 of the notice.','In the notice all three degrees must be from a recognised agricultural university/institute or a central university, so read page 1 of the notice before you apply.')],
'rrc-western-railway-apprentice-2026-27':[
 c(H,'tables[2].rows[4][0]','PASAA (Programming & System Administration Assistant)','PASSA (Programming & System Administration Assistant)'),
 c(H,'faq[3].a','Head Quarter Office के Stenographer और PASAA के लिए','Head Quarter Office के Stenographer और PASSA के लिए'),
 c(H,'body','Contract की शर्तें तोड़कर Training बीच में छोड़ी तो 3 महीने के आखिरी Stipend जितनी रकम देनी पड़ सकती है।','आपने Contract की शर्तें नहीं मानीं और Training बीच में खत्म हो गई, तो Training के खर्च के बदले रकम देनी होगी। यह रकम आखिरी बार मिले Stipend के हिसाब से 3 महीने के Stipend के बराबर होगी।'),
 c(N,'points[11]','For Stenographer and PASAA (PASSA in the form) in Mumbai Division','For Stenographer and PASSA (Programming & System Administration Assistant) in Mumbai Division'),
 c(N,'points[1]','They must still meet the other conditions of that recruitment.','They must still meet the other conditions of that recruitment. If the training ends early because you broke the contract, you must pay three months of your last drawn stipend.')],
'delhi-police-constable-2025-final-result':[
 c(H,'otherDates[0].text','Result के एक महीने के अंदर SSC को','20 जनवरी 2027 तक SSC को (Result के 30 दिन के अंदर)'),
 c(H,'body','Result पर शिकायत करनी हो तो SSC के अनुसार Result के 30 दिन के अंदर, यानी 20 जनवरी 2027 तक।','Result पर शिकायत करनी हो तो 20 जनवरी 2027 तक SSC को भेज दें। परिणाम पत्र में एक महीने के अंदर लिखा है और 23 दिसंबर के जवाब में Result से 30 दिन। समय के बाद आई शिकायत नहीं मानी जाएगी।'),
 c(N,'points[10]','If you want to complain about the result, SSC says this must be done within 30 days of the result, that is, up to 20 January 2027.','If you want to complain about the result, send your complaint to SSC by 20 January 2027. The result letter says within one month, and the SSC clarification of 23 December says 30 days from the result. Complaints that come after the time are not accepted.')],
'rpcau-pusa-sms-bharti-2026':[
 c(H,'body','(न सुनने वाले, कम सुनने वाले, या एक से ज़्यादा दिव्यांगता वाले, जिनमें हाथ, एक पैर, Cerebral Palsy, ठीक हो चुका कुष्ठ, बौनापन, Acid Attack, हल्का Autism, सीखने की दिक्कत और मानसिक रोग गिने गए हैं)','(क: न सुनने वाले या कम सुनने वाले; ख: Multiple Disabilities, यानी एक साथ एक से ज़्यादा दिव्यांगता वाले, जिनके लिए Notice में ये नाम हैं: एक हाथ, दोनों हाथ, एक पैर, Cerebral Palsy, ठीक हो चुका कुष्ठ, बौनापन, Acid Attack, हल्का Autism, सीखने की दिक्कत और मानसिक रोग। इनमें से सिर्फ एक दिव्यांगता हो तो उसके लिए अलग पद नहीं लिखा है)'),
 c(N,'points[12]','(deaf, hard of hearing, or multiple disabilities of the kinds listed in the notice)','(a: deaf or hard of hearing; b: multiple disabilities, that is more than one disability together, of the kinds listed in the notice)')],
'jharkhand-paramedical-2026-result-counselling':[
 c(H,'otherDates[2].label','तीसरा (आखिरी) राउंड: Registration और पसंद भरना','तीसरा (आखिरी) राउंड: Registration और पसंद भरना (आखिरी दिन का समय Notice में नहीं लिखा)'),
 c(N,'points[2]','Registration and choice filling run from 18 to 21 January 2027, and choices','Registration and choice filling run from 18 to 21 January 2027 (the notice gives no closing time for the last day), and choices')],
'bssc-stenographer-2025-answer-key':[c(N,'lead','Stenographer / Steno-typist Grade-III','Stenographer / Steno Typist Grade-III')],
'iit-delhi-non-academic-bharti-2026':[
 c(H,'body','Diploma में Applied Physics और Applied Chemistry भी चलेंगे।','इन तीन पदों में Diploma सिर्फ Technical Assistant और Junior Technical Officer के लिए चलेगा, और उसमें Applied Physics और Applied Chemistry भी मान्य हैं। Technical Officer के लिए Notice में Diploma का नाम नहीं है।'),
 c(N,'points[2]','For a diploma, Applied Physics and Applied Chemistry are also accepted.','Of these three posts, a diploma is accepted only for Technical Assistant and Junior Technical Officer, and there Applied Physics and Applied Chemistry are accepted too. For Technical Officer the notice names no diploma.')],
'up-police-asi-clerk-2026':[
 c(H,'otherDates[0].text','20 जनवरी 2027 तक','20 जनवरी 2027 तक। इसका मतलब Notice में नहीं समझाया है। नई Fee 17 जनवरी 2027 तक ही जमा करें, उसके बाद जमा की तो Form नहीं माना जाएगा'),
 c(N,'points[5]','20 January 2027 is given for the adjustment of a fee already paid.','20 January 2027 is given for the adjustment of a fee already paid, but the notice does not explain what this means. If you pay after 17 January, the form is not accepted.')],
'up-police-si-2026':[
 c(H,'otherDates[0].text','7 जनवरी 2027 तक','7 जनवरी 2027 तक। इसका मतलब Notice में नहीं समझाया है। नई Fee 4 जनवरी 2027 तक ही जमा करें, उसके बाद जमा की तो Form नहीं माना जाएगा'),
 c(N,'points[5]','the date 7 January 2027 is given for the adjustment of fees already paid.','the date 7 January 2027 is given for the adjustment of fees already paid, but the notice does not explain what this means. If you pay after 4 January, the form is not accepted.')],
'up-police-constable-2026':[
 c(H,'otherDates[0].text','13 जनवरी 2027 तक','13 जनवरी 2027 तक। इसका मतलब Notice में नहीं समझाया है। नई Fee 10 जनवरी 2027 तक ही जमा करें, उसके बाद जमा की तो Form नहीं माना जाएगा'),
 c(N,'points[4]','The fee is never returned. Check the whole form before paying,','The fee is never returned. If you pay after 10 January 2027, the form is not accepted; the notice also gives 13 January 2027 for the adjustment of a fee already paid, but does not explain it. Check the whole form before paying,')],
};
const at=(o,f)=>f.replace(/\[(\d+)\]/g,'.$1').split('.').reduce((a,k)=>a?.[k],o);
const put=(o,f,v)=>{const k=f.replace(/\[(\d+)\]/g,'.$1').split('.');const l=k.pop();k.reduce((a,x)=>a[x],o)[l]=v;};
const cnt=(t,s)=>t.split(s).length-1; const esc=(s)=>JSON.stringify(s).slice(1,-1);
let bad=0;
for(const [s,ch] of Object.entries(P)){
 const hr=fs.readFileSync(W+'content/posts/'+s+'.json','utf8'),er=fs.readFileSync(E+s+'.json','utf8');
 const h=JSON.parse(hr),e=JSON.parse(er); const o=structuredClone(h); const say=[];
 for(const x of ch){const raw=x.file===H?hr:er,obj=x.file===H?h:e,v=at(obj,x.field);const n=cnt(raw,esc(x.old));
  if(n!==1||typeof v!=='string'||cnt(v,x.old)!==1){say.push(`OLD ${n}x ${x.file} ${x.field}`);continue;}
  put(obj,x.field,v.replace(x.old,()=>x.new));
  if(/[—–\\]/.test(x.new))say.push('dash '+x.field);
  const len=at(obj,x.field).length; if(x.file===N)say.push(`(${x.field} ${len})`);else if(x.field==='age.note')say.push(`(age.note ${len})`);}
 h.en=e; const p=cleanPost(h); const base=new Set([...enFaults(cleanPost(o)),...lost(o)]);
 for(const f of [...enFaults(p),...lost(h)])if(!base.has(f))say.push('NEW FAULT '+f);
 const c0=checkPost(cleanPost(o),{today:'2026-12-29'}),c1=checkPost(p,{today:'2026-12-29'});
 for(const k of ['errors','warnings'])for(const f of c1[k])if(!c0[k].includes(f))say.push('NEW '+k+' '+f);
 if(say.some(x=>/OLD|FAULT|NEW|dash/.test(x)))bad++;
 console.log(s,'|',say.join(' ; '));
}
console.log('bad:',bad); fs.writeFileSync('dusri-jaanch.json',JSON.stringify(P,null,1));
