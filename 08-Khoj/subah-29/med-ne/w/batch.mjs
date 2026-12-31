// node batch.mjs <list file: name url per line> : runs hol.mjs for each, 10 at a time, writes w/html/<name>
import { execFile } from 'node:child_process'; import { readFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
const F='D:/Research Website/08-Khoj/subah-29/med-ne/w', L=readFileSync(process.argv[2],'utf8').split(/\r?\n/).map(x=>x.trim()).filter(Boolean); mkdirSync(F+'/html',{recursive:true});
const seen=new Map(); const run=(n,u)=>new Promise(r=>execFile('node',['D:/Research Website/08-Khoj/hol.mjs',u,`${F}/html/${n}`],{timeout:170000},(e,so)=>{const m=n+' | '+(so||String(e)).trim().replace(/\s*\n\s*/g,' ').slice(0,300);console.log(m);appendFileSync(F+'/log.txt',m+'\n');r();}));
let i=0; await Promise.all(Array.from({length:10},async()=>{while(i<L.length){const l=L[i++],k=l.indexOf(' ');await run(l.slice(0,k),l.slice(k+1).trim());}}));
