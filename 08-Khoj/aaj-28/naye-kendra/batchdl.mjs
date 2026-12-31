import { allowed } from '../../robots.mjs'; import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const u=JSON.parse(readFileSync('batch/urls.json')), m={}; const by={}; u.forEach((x,i)=>{(by[new URL(x).host]??=[]).push([i,x])});
await Promise.all(Object.values(by).map(async(l)=>{for(const [i,x] of l){ if(!(await allowed(x))){m[i]=[x,'ROBOTS'];continue;} m[i]=[x,await new Promise(r=>{let o='';const p=spawn('curl',['-sSL','-m','28','-A',UA,'-o',`batch/${i}.pdf`,'-w','%{http_code} %{size_download}',x]);p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>r(o.slice(0,120)));})];}}));
writeFileSync('batch/map.json',JSON.stringify(m)); console.log(Object.values(m).filter(x=>!/^200/.test(x[1])));
