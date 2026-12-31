import {writeFileSync} from "node:fs";
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const a=process.argv.slice(2);
for(let i=0;i<a.length;i+=2){try{const r=await fetch(a[i+1],{headers:{"user-agent":UA},signal:AbortSignal.timeout(28000)});const b=Buffer.from(await r.arrayBuffer());if(r.ok)writeFileSync(a[i],b);console.log(a[i],r.status,r.headers.get("content-type"),r.headers.get("last-modified"),b.length)}catch(e){console.log(a[i],e.message,e.cause?.code,e.cause?.message)}}
