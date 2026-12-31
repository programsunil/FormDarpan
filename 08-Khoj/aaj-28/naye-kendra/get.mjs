// node get.mjs name=url ...  : robots check, curl, text with links -> raw/name.html + raw/name.txt
import { allowed } from '../../robots.mjs'; import { spawn } from 'node:child_process'; import { existsSync, statSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const run=(c,a)=>new Promise(r=>{let o='';const p=spawn(c,a);p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>r(o.trim()));p.on('error',e=>r('ERR '+e.message));});
const items=process.argv.slice(2).map(s=>{const i=s.indexOf('=');return [s.slice(0,i),s.slice(i+1)];});
const one=async([n,u])=>{ if(!(await allowed(u))) return console.log(n,'ROBOTS-NO',u); const f=`raw/${n}.html`;
 const o=await run('curl',['-sSL','--compressed','-m','28','-A',UA,'-H','Accept-Language: en-IN,en;q=0.9','-o',f,'-w','%{http_code} %{size_download} %{content_type} %{url_effective}',u]); console.log(n,o.replace(/\s+/g,' ').slice(0,260)); };
const q=[...items]; await Promise.all(Array.from({length:12},async()=>{while(q.length) await one(q.shift());}));
