// homepage, known pages and up to four list links of every state-level host; keeps lines dated 26 to 28 Dec 2026 and all job links
import { readFileSync, writeFileSync } from 'node:fs';
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
const D='D:/Research Website/08-Khoj/aaj-28/naye-rajya/';
const H=Object.entries(JSON.parse(readFileSync(D+'hosts.json','utf8')));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
// Devanagari letters below are escaped: Hindi month names
const M='(?:12|dec(?:ember)?|\u0926\u093f\u0938\u0902\u092c\u0930|\u0926\u093f\u0938\u092e\u094d\u092c\u0930)';
// Devanagari letters below are escaped: Hindi month names
const DAY=/(?<!\d)\d{1,2}(?:st|nd|rd|th)?[-\/._ ,]*(?:0?[12]|jan(?:uary)?|feb(?:ruary)?|\u091c\u0928\u0935\u0930\u0940|\u092b\u0930\u0935\u0930\u0940)[-\/._ ,]*(?:20)?27(?!\d)|(?:jan(?:uary)?|feb(?:ruary)?)\.? ?\d{1,2}(?:st|nd|rd|th)?,? ?2027|2027-0[12]-\d\d/i;
// Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
const JOB=/recruit|vacan|career|walk.?in|interview|advert|employment|engagement|bharti|bharati|jobs?\b|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0930\u093f\u0915\u094d\u0924|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u0aad\u0ab0\u0aa4\u0ac0|\u0ca8\u0cc7\u0cae\u0c95\u0cbe\u0ca4\u0cbf|\u0ba8\u0bbf\u0baf\u0bae\u0ba9|\u0ba8\u0bbf\u0baf|\u0bb5\u0bc7\u0bb2\u0bc8|\u0c09\u0c26\u0c4d\u0c2f\u0c4b\u0c17|\u0c28\u0c3f\u0c2f\u0c3e\u0c2e\u0c15|\u09a8\u09bf\u09af\u09bc\u09cb\u0997|\u0b28\u0b3f\u0b2f\u0b41\u0b15\u0b4d\u0b24\u0b3f|\u0d28\u0d3f\u0d2f\u0d2e\u0d28/i;
// Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
const LIST=/recruit|vacan|career|walk.?in|bharti|\bjobs?\b|employment|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0aad\u0ab0\u0aa4\u0ac0|\u0ca8\u0cc7\u0cae\u0c95\u0cbe\u0ca4\u0cbf|\u09a8\u09bf\u09af\u09bc\u09cb\u0997/i;
const clean=s=>s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi,'').replace(/<a\b[^>]*?href\s*=\s*["']?([^"'\s>]+)[^>]*>([\s\S]*?)<\/a>/gi,(_,u,t)=>' '+t.replace(/<[^>]+>|\s+/g,' ')+' {'+u+'} ').replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
const out=[],bad=[],links={};let n=0;
const get=async u=>{ if(!await allowed(u)) throw new Error('ROBOTS'); const r=await fetch(u,{headers:{'user-agent':UA,'accept-language':'en-IN,en;q=0.9,hi;q=0.8'},signal:AbortSignal.timeout(28000)}); const b=await r.text(); return [r.status,b.slice(0,4e6),r.url]; };
const site=async([h,[st,pages]])=>{
  const seen=new Set(),todo=['https://'+h+'/',...pages.slice(0,6)];let extra=0;
  while(todo.length){ const u=todo.shift(); if(seen.has(u))continue; seen.add(u);
    try{ const[s,b,f]=await get(u); if(s>=400){bad.push([u,s]);continue;} seen.add(f);
      const L=clean(b),hit=new Set();
      L.forEach((l,i)=>{ if(DAY.test(l)) for(let k=Math.max(0,i-2);k<=Math.min(L.length-1,i+2);k++)hit.add(k); });
      if(hit.size) out.push({h,st,u,lines:[...hit].sort((a,b)=>a-b).slice(0,80).map(i=>L[i].slice(0,400))});
      const jl=[];
      for(const m of b.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){ const t=m[2].replace(/<[^>]+>|\s+/g,' ').replace(/ +/g,' ').trim(); let a; try{a=new URL(m[1].replace(/&amp;/g,'&'),f).href;}catch{continue;}
        if(/\.(pdf|docx?|jpe?g|png)($|\?)/i.test(a)){ if(JOB.test(t+' '+a)&&jl.length<40)jl.push([t.slice(0,160),a]); }
        else if(extra<4&&new URL(a).hostname===h&&!seen.has(a)&&!todo.includes(a)&&LIST.test(t+' '+a)&&!/login|result|admit|syllab|tender|#|logout|mailto|javascript/i.test(a+t)){todo.push(a);extra++;} }
      if(jl.length)links[f]=jl;
    }catch(e){ bad.push([u,e.cause?.code||e.message]); if(u==='https://'+h+'/'&&/CERT|ALTNAME|ENOTFOUND|SIGNED|VERIFY/.test(String(e.cause?.code)))break; } }
  if(++n%50===0){console.log(n,out.length,bad.length);writeFileSync(D+'wide27-out.json',JSON.stringify({out,bad,links}));}
};
const q=[...H];await Promise.all(Array.from({length:14},async()=>{while(q.length)await site(q.shift());}));
writeFileSync(D+'wide27-out.json',JSON.stringify({out,bad,links}));console.log('done',n,out.length,bad.length);
