// fetches several addresses with hol.mjs: node viele.mjs name=address ...   (one process per host, hosts side by side)
import { execFile } from 'node:child_process';
const HOL='D:/Research Website/08-Khoj/hol.mjs', D='D:/Research Website/08-Khoj/subah-29/med-nw/';
const g={}; for(const a of process.argv.slice(2)){const i=a.indexOf('='); const n=a.slice(0,i),u=a.slice(i+1); let h; try{h=new URL(u).host}catch{h=u} (g[h]??=[]).push([n,u]);}
const one=(n,u)=>new Promise(r=>execFile(process.execPath,[HOL,u,D+n],{timeout:55000,encoding:'utf8'},(e,o)=>{console.log('['+n+'] '+(o||e?.message||'').trim().replace(/\n/g,' ').replace(/ -> .*/,''));r()}));
await Promise.all(Object.values(g).map(async l=>{for(const [n,u] of l) await one(n,u)}));
