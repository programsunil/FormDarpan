// node get.mjs name=url name=url ... : robots check, curl, at most 3 per host at once; saves t/<name>.html|pdf and prints status
import { execFile } from 'node:child_process';
import { statSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const dir='D:/Research Website/08-Khoj/aaj-28/rajya-uttar/t/';
const jobs=process.argv.slice(2).map(a=>{const i=a.indexOf('=');return [a.slice(0,i),a.slice(i+1)];});
const per=new Map();
const run=([n,u])=>new Promise(async res=>{
  let ok; try{ok=await allowed(u);}catch(e){console.log(n,'BADURL',u);return res();}
  if(!ok){console.log(n,'ROBOTS-NO',u);return res();}
  const f=dir+n;
  const viaNode=async()=>{try{const r=await fetch(u,{headers:{'user-agent':UA},signal:AbortSignal.timeout(28000)});const b=Buffer.from(await r.arrayBuffer());writeFileSync(f+'.raw',b);return r.status+' node '+b.length+' '+r.url;}catch(e){return 'node-fail '+(e.cause?.code||e.message);}};
  execFile('curl',['-sSL','--compressed','-m','28','-A',UA,'-H','Accept-Language: en-IN,en;q=0.9,hi;q=0.8','-c',f+'.ck','-b',f+'.ck','-o',f+'.raw','-w','%{http_code} %{content_type} %{size_download} %{url_effective}',u],async(e,so,se)=>{ if(/UNSUPPORTED_FUNCTION/.test(se||'')){so=await viaNode();se='';}
    let kind='html';try{const b=readFileSync(f+'.raw');if(b.slice(0,5).toString()==='%PDF-')kind='pdf';renameSync(f+'.raw',f+'.'+kind);}catch{}
    console.log(n,so.trim(),(se||'').trim().slice(0,150));res();});
});
const q=new Map();for(const j of jobs){let h='?';try{h=new URL(j[1]).host;}catch{}(q.get(h)??q.set(h,[]).get(h)).push(j);}
await Promise.all([...q.values()].map(async l=>{const w=async()=>{while(l.length)await run(l.shift());};await Promise.all([w(),w(),w()]);}));
