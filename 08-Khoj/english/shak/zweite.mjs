// second reader: final wording, applied in memory only. Writes dusri-jaanch.json here, nothing in the project.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const W='D:/Research Website/.claude/worktrees/jod3/02-Website/',E='D:/Research Website/08-Khoj/english/';
const { cleanPost, enFaults, lost, checkPost }=await import(pathToFileURL(W+'src/lib/content.mjs'));
const H='hindi',N='english';
const c=(file,field,old,neu)=>({file,field,old,new:neu});
const P={
'bpsc-jila-kala-sanskriti-padadhikari-2026':[
 c(H,'selection[2]','EBC 34%, SC/ST, women and persons with disabilities 32%.','EBC 34%, SC/ST, women and persons with disabilities 32%. Here too women and persons with disabilities get the benefit of 32% only if they are original residents of Bihar.'),
 c(H,'faq[0].a','If all five are left blank, 1/3 mark will be cut.','If all five are left blank, 1/3 mark will be cut. This Notice does not say whether marks are cut for a wrong answer.'),
 c(N,'points[5]','and leaving all five blank cuts 1/3 mark.','and leaving all five blank cuts 1/3 mark. The notice does not say whether marks are cut for a wrong answer.'),
 c(N,'points[7]','The main exam needs the same minimum marks.','The main exam needs the same minimum marks, and there too the 32% for women and persons with disabilities is only for original residents of Bihar.')],
'bpsc-associate-professor-engineering-college-2026':[
 c(H,'body','At least 6 research papers in journals of the accepted list of SCI, UGC or AICTE.','At least 6 research papers in total, published in SCI journals or in journals on the approved list of UGC/AICTE.'),
 c(H,'body','Only experience of a post at Assistant Professor pay level 10 will be counted.','As per the note in the Notice, experience in teaching, research or industry of a post at Assistant Professor pay level 10 will be accepted. The conditions of paragraph 2.25 of the AICTE Regulations of 2019 on earlier service and experience will also apply.'),
 c(N,'points[1]','You also need at least 6 research papers in journals from an SCI, UGC or AICTE approved list.','You also need at least 6 research papers in total, in SCI journals or in journals on the UGC or AICTE approved list.'),
 c(N,'points[2]','Only experience on a post at the Assistant Professor pay level 10 is counted.','A note in the notice says that experience in teaching, research or industry on a post at the Assistant Professor pay level (Level 10) will be valid. The conditions of clause 2.25 of the AICTE Regulations, 2019 also apply to earlier service and experience.')],
'bpsc-otr-kaise-kare':[
 c(H,'tables[0].rows[5][1]','Signature in both Hindi and English (each file up to 20 KB)','Signature in both Hindi and English (each file up to 20 KB, width 150-220 and height 250-320 pixels)'),
 c(N,'points[5]','as separate files, each up to 20 KB.','as separate files, each up to 20 KB, 150 to 220 pixels wide and 250 to 320 pixels high.')],
'bssc-sub-statistical-officer-734-pad':[
 c(H,'age.note','(Page 3 also has a separate 5-year condition)','(Page 3 also has a separate condition: relaxation up to 5 years for ex-servicemen and commissioned officers who have given at least 5 years of continuous military service and have been released after completing their term, or are due to be released within 6 months. This relaxation is not given if they were released for misconduct, inefficiency, physical incapacity or disablement)'),
 c(N,'points[5]','(page 3 also has a separate condition with 5 years)','(page 3 allows up to 5 years after 5 unbroken years of service, if the term was completed; read its conditions there)'),
 c(N,'lead','52 more posts of Sub / Block Statistical Officer have been added','52 more posts of Sub Statistical Officer / Block Statistical Officer have been added')],
'bpsc-krishi-vibhag-sahayak-nideshak-2026':[
 c(H,'tables[0].rows[1][3]','Degree in agricultural statistics (from a recognised agricultural university/institute or a central university)','Degree in agricultural statistics. As per the Notice, in all three the degree must be from a recognised agricultural university/institute or a central university'),
 c(N,'points[2]','It also has a condition on where the degree is from (recognised agricultural university or institute, or central university), so read page 1 of the notice.','In the notice all three degrees must be from a recognised agricultural university/institute or a central university, so read page 1 of the notice before you apply.')],
'rrc-western-railway-apprentice-2026-27':[
 c(H,'tables[2].rows[4][0]','PASAA (Programming & System Administration Assistant)','PASSA (Programming & System Administration Assistant)'),
 c(H,'faq[3].a','For Stenographer of the Head Quarter Office and PASAA','For Stenographer of the Head Quarter Office and PASSA'),
 c(H,'body','If you leave the Training midway by breaking the Contract terms, you may have to pay an amount equal to the last Stipend for 3 months.','If you did not keep the Contract terms and the Training ended midway, you will have to pay an amount in place of the Training cost. This amount will be equal to 3 months of Stipend, based on the last Stipend you received.'),
 c(N,'points[11]','For Stenographer and PASAA (PASSA in the form) in Mumbai Division','For Stenographer and PASSA (Programming & System Administration Assistant) in Mumbai Division'),
 c(N,'points[1]','They must still meet the other conditions of that recruitment.','They must still meet the other conditions of that recruitment. If the training ends early because you broke the contract, you must pay three months of your last drawn stipend.')],
'delhi-police-constable-2025-final-result':[
 c(H,'otherDates[0].text','To SSC within one month of the Result','To SSC by 20 January 2027 (within 30 days of the Result)'),
 c(H,'body','If you want to complain about the Result, as per SSC do it within 30 days of the Result, that is by 20 January 2027.','If you want to complain about the Result, send it to SSC by 20 January 2027. The result letter says within one month, and the reply of 23 December says 30 days from the Result. A complaint that comes late will not be accepted.'),
 c(N,'points[10]','If you want to complain about the result, SSC says this must be done within 30 days of the result, that is, up to 20 January 2027.','If you want to complain about the result, send your complaint to SSC by 20 January 2027. The result letter says within one month, and the SSC clarification of 23 December says 30 days from the result. Complaints that come after the time are not accepted.')],
'rpcau-pusa-sms-bharti-2026':[
 c(H,'body','(those who cannot hear, those who hear poorly, or those with more than one disability, counting arm, one leg, Cerebral Palsy, cured leprosy, dwarfism, Acid Attack, mild Autism, learning difficulty and mental illness)','(A: those who cannot hear or hear poorly; B: Multiple Disabilities, that is more than one disability at the same time, for which the Notice names these: one arm, both arms, one leg, Cerebral Palsy, cured leprosy, dwarfism, Acid Attack, mild Autism, learning difficulty and mental illness. No separate post is written for just one of these disabilities)'),
 c(N,'points[12]','(deaf, hard of hearing, or multiple disabilities of the kinds listed in the notice)','(a: deaf or hard of hearing; b: multiple disabilities, that is more than one disability together, of the kinds listed in the notice)')],
'jharkhand-paramedical-2026-result-counselling':[
 c(H,'otherDates[2].label','Third (last) round: Registration and choice filling','Third (last) round: Registration and choice filling (the time on the last day is not written in the Notice)'),
 c(N,'points[2]','Registration and choice filling run from 18 to 21 January 2027, and choices','Registration and choice filling run from 18 to 21 January 2027 (the notice gives no closing time for the last day), and choices')],
'bssc-stenographer-2025-answer-key':[c(N,'lead','Stenographer / Steno-typist Grade-III','Stenographer / Steno Typist Grade-III')],
'iit-delhi-non-academic-bharti-2026':[
 c(H,'body','Applied Physics and Applied Chemistry will also be accepted in the Diploma.','In these three posts the Diploma counts only for Technical Assistant and Junior Technical Officer, and Applied Physics and Applied Chemistry are also accepted in it. The Notice does not name a Diploma for Technical Officer.'),
 c(N,'points[2]','For a diploma, Applied Physics and Applied Chemistry are also accepted.','Of these three posts, a diploma is accepted only for Technical Assistant and Junior Technical Officer, and there Applied Physics and Applied Chemistry are accepted too. For Technical Officer the notice names no diploma.')],
'up-police-asi-clerk-2026':[
 c(H,'otherDates[0].text','Until 20 January 2027','Until 20 January 2027. The Notice does not explain what this means. Pay the new Fee only by 17 January 2027; if you pay it later, the Form will not be accepted'),
 c(N,'points[5]','20 January 2027 is given for the adjustment of a fee already paid.','20 January 2027 is given for the adjustment of a fee already paid, but the notice does not explain what this means. If you pay after 17 January, the form is not accepted.')],
'up-police-si-2026':[
 c(H,'otherDates[0].text','Until 7 January 2027','Until 7 January 2027. The Notice does not explain what this means. Pay the new Fee only by 4 January 2027; if you pay it later, the Form will not be accepted'),
 c(N,'points[5]','the date 7 January 2027 is given for the adjustment of fees already paid.','the date 7 January 2027 is given for the adjustment of fees already paid, but the notice does not explain what this means. If you pay after 4 January, the form is not accepted.')],
'up-police-constable-2026':[
 c(H,'otherDates[0].text','Until 13 January 2027','Until 13 January 2027. The Notice does not explain what this means. Pay the new Fee only by 10 January 2027; if you pay it later, the Form will not be accepted'),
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
