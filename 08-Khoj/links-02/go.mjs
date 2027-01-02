import {readFileSync,writeFileSync} from 'node:fs';import {execFile} from 'node:child_process';
const bad=JSON.parse(readFileSync('../02-Website/data/links-last.json','utf8')).bad.map(b=>b.url),by={};bad.forEach((u,i)=>(by[new URL(u).host]??=[]).push([i,u]));
const run=(i,u)=>new Promise(r=>execFile('node',['hol.mjs',u,`links-02/${i}.bin`],{timeout:50e3},(e,o)=>r(`${i} ${(o||'timeout').trim().replace(/\s+/g,' ').slice(0,130)} <= ${u.slice(0,90)}`)));
const out=[];await Promise.all(Object.values(by).map(async l=>{let dead=0;for(const [i,u] of l){if(dead>1){out.push(`${i} same host dead <= ${u.slice(0,90)}`);continue}const t=await run(i,u);if(!/ ok /.test(t))dead++;out.push(t)}}));
console.log(out.sort((a,b)=>parseInt(a)-parseInt(b)).join('\n'));
