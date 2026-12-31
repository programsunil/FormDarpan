// node tools/nget.mjs name url [name url ...] : same as get.py through node's own encryption, certificate checks stay on
import { writeFileSync } from 'node:fs';
const a = process.argv.slice(2);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const jobs=[];for(let i=0;i<a.length;i+=2)jobs.push([a[i],a[i+1]]);
await Promise.all(jobs.map(async([n,u])=>{try{const r=await fetch(u,{headers:{'user-agent':UA,'accept-language':'en-IN,en;q=0.9,hi;q=0.8'},signal:AbortSignal.timeout(28000)});const b=Buffer.from(await r.arrayBuffer());writeFileSync('raw/'+n,b);console.log(n,'|',r.status,r.headers.get('content-type'),b.length,r.url);}catch(e){console.log(n,'| FAILED',e.cause?.code||'',e.cause?.message||e.message);}}));
