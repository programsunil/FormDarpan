// like get.mjs, but continues a partial file (curl -C -), up to 3 rounds of 28 s, 6 jobs side by side, 2 per host
import { execFile } from 'node:child_process';
import { statSync, readFileSync, renameSync, existsSync, copyFileSync } from 'node:fs';
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const dir='D:/Research Website/08-Khoj/aaj-28/rajya-uttar/t/';
const jobs=process.argv.slice(2).map(a=>{const i=a.indexOf('=');return [a.slice(0,i),a.slice(i+1)];});
const one=(f,u)=>new Promise(r=>execFile('curl',['-sSL','-m','28','-C','-','-A',UA,'-o',f,'-w','%{http_code} %{size_download}',u],(e,so,se)=>r([e?e.code:0,(so||'').trim(),(se||'').trim().slice(0,120)])));
const run=async([n,u])=>{
  let ok;try{ok=await allowed(u);}catch{console.log(n,'BADURL');return;} if(!ok){console.log(n,'ROBOTS-NO',u);return;}
  const f=dir+n+'.part'; if(existsSync(dir+n+'.pdf')&&!existsSync(f)&&process.env.KEEP) renameSync(dir+n+'.pdf',f);
  let r,k=0; do{ r=await one(f,u); k++; }while(r[0]===28 && k<(+process.env.R||2));
  let kind='html';try{if(readFileSync(f).subarray(0,5).toString()==='%PDF-')kind='pdf';}catch{}
  if(r[0]===0||r[1].startsWith('416')){renameSync(f,dir+n+'.'+kind);} 
  console.log(n,r.join(' '),kind,existsSync(f)?'PART '+statSync(f).size:'');
};
const q=new Map();for(const j of jobs){let h='?';try{h=new URL(j[1]).host;}catch{}(q.get(h)??q.set(h,[]).get(h)).push(j);}
await Promise.all([...q.values()].map(async l=>{const w=async()=>{while(l.length)await run(l.shift());};await Promise.all([w(),w()]);}));
