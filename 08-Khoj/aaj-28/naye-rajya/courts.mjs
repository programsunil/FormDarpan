// reads the recruitment list of every district court site once; writes entries that started on or after 26 Dec 2026
import { readFileSync, writeFileSync } from 'node:fs';
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
const D='D:/Research Website/08-Khoj/aaj-28/naye-rajya/';
const L=JSON.parse(readFileSync(D+'courts-in.json','utf8'));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const out=[],bad=[];let n=0;
const one=async x=>{ try{
  if(!await allowed(x.page)){bad.push([x.host,'robots']);return;}
  const r=await fetch(x.page,{headers:{'user-agent':UA},signal:AbortSignal.timeout(28000)});
  if(!r.ok){bad.push([x.host,r.status]);return;}
  const t=await r.text();
  for(const m of t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)){const c=[...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(a=>a[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());const u=[...m[1].matchAll(/href="([^"]+)"/g)].map(a=>a[1]);
    const ds=c.join(' ').match(/\d{2}[\/\-.]\d{2}[\/\-.]\d{4}/g)||[];
    const k=ds.map(d=>{const[a,b,y]=d.split(/[\/\-.]/);return y+b+a;});
    if(k.some(d=>d>='20261226'))out.push({st:x.st,host:x.host,cells:c,urls:u});}
 }catch(e){bad.push([x.host,e.cause?.code||e.message]);} finally{ if(++n%100===0)console.log(n,out.length,bad.length);} };
const q=[...L];await Promise.all(Array.from({length:8},async()=>{while(q.length)await one(q.shift());}));
writeFileSync(D+'courts-out.json',JSON.stringify({out,bad},null,1));console.log('done',n,out.length,bad.length);
