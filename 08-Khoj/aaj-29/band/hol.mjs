// node hol.mjs <liste.txt>  Zeilen: name<TAB>adresse ; robots first, then curl, never -k; two tries at most
import { allowed } from '../../robots.mjs'; import { spawnSync, spawn } from 'node:child_process'; import { readFileSync, appendFileSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const rows=readFileSync(process.argv[2],'utf8').split(/\r?\n/).filter(Boolean).map(l=>l.split('\t'));
const run=(args)=>new Promise(r=>{let o='';const p=spawn('curl',args);p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',c=>r([c,o.trim()]));});
const byHost=new Map();for(const r of rows){const h=new URL(r[1]).host;(byHost.get(h)??byHost.set(h,[]).get(h)).push(r);}
await Promise.all([...byHost.values()].map(async list=>{for(const [n,u] of list){
 let l; if(!(await allowed(u))) l=`${n}\tROBOTS-NO\t${u}`; else { const f=`seiten/${n}`; const [c,o]=await run(['-sSL','--compressed','--max-time','28','-A',UA,'-H','Accept-Language: en-IN,en;q=0.9,hi;q=0.8','-o',f,'-w','%{http_code} %{size_download} %{content_type} %{url_effective}',u]); l=`${n}\texit ${c}\t${o}`; }
 console.log(l); appendFileSync('hol.log',new Date().toISOString()+'\t'+l+'\n'); }}));
