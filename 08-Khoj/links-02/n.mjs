import {readFileSync} from 'node:fs';
const bad=JSON.parse(readFileSync('../../02-Website/data/links-last.json','utf8')).bad.map(b=>b.url);
const t=async(n,u)=>{try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'},signal:AbortSignal.timeout(35e3)});const b=Buffer.from(await r.arrayBuffer());return `${n} ${r.status} ${b.length} ${r.headers.get('content-type')} ${b.subarray(0,5)} ${r.url.slice(0,110)}`}catch(e){return `${n} ${e.cause?.code||e.name} ${u.slice(0,90)}`}};
const hosts=[[0,1,3,8,9,11,17,20,28,29,32,6].map(i=>[i,bad[i]])].flat();
const extra=[['stpi-www','https://www.stpi.in/en/careers'],['gmckollam','https://www.gmckollam.edu.in/'],['kuvempu','https://kuvempu.ac.in/'],['gmcb-www','https://www.gmcbhopal.net/'],['viz','https://vizianagaram.ap.gov.in/']];
console.log((await Promise.all([...hosts,...extra].map(([n,u])=>t(n,u)))).join('\n'));
await new Promise(r=>setTimeout(r,2000));console.log(await t(2,bad[2]));
