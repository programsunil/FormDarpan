import {readFileSync} from 'node:fs';
const bad=JSON.parse(readFileSync('../../02-Website/data/links-last.json','utf8')).bad.filter(b=>!/certificate/.test(b.m));
console.log((await Promise.all(bad.map(async b=>{try{const r=await fetch(b.url,{headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36'},signal:AbortSignal.timeout(40e3)});const n=(await r.arrayBuffer()).byteLength;return `${r.status} ${n} ${b.at.slice(0,80)}`}catch(e){return `-- ${e.cause?.code||e.name} ${b.at.slice(0,80)}`}}))).join('\n'));
