// asks only for the date of each undated job file; keeps those changed on or after 26 Dec 2026, 12:00 India
import { readFileSync, writeFileSync } from 'node:fs';
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
const D='D:/Research Website/08-Khoj/aaj-28/naye-rajya/';
const L=JSON.parse(readFileSync(D+'heads-in.json','utf8'));
const by=new Map();for(const u of L){const h=new URL(u).hostname;(by.get(h)??by.set(h,[]).get(h)).push(u);}
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const T=Date.parse('2026-12-26T06:30:00Z');const out=[];let n=0,none=0;
const q=[...by.values()];
await Promise.all(Array.from({length:22},async()=>{while(q.length){const l=q.shift();let fail=0;
  const w=async()=>{while(l.length&&fail<4){const u=l.shift();n++;try{if(!await allowed(u))continue;const r=await fetch(u,{method:'HEAD',headers:{'user-agent':UA},signal:AbortSignal.timeout(15000)});const m=r.headers.get('last-modified');if(!m)none++;else if(Date.parse(m)>=T&&r.ok)out.push([m,u]);}catch{fail++;}}};
  await Promise.all([w(),w()]);
  writeFileSync(D+'heads-out.json',JSON.stringify(out,null,1));}}));
console.log('done',n,out.length,'without date',none);
