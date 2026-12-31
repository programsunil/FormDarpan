import { writeFileSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const a=process.argv.slice(2);
for (let i=0;i<a.length;i+=2){ if(i) await new Promise(r=>setTimeout(r,2500));
 try{ const r=await fetch(a[i+1],{headers:{'user-agent':UA},signal:AbortSignal.timeout(28000)}); const b=Buffer.from(await r.arrayBuffer()); writeFileSync(a[i],b); console.log(a[i],r.status,b.length,r.headers.get('content-type'),r.headers.get('last-modified')); }catch(e){ console.log(a[i],'FAIL',e.message,e.cause?.code||''); break; } }
