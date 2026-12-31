import { readFileSync } from 'node:fs'; import { spawn } from 'node:child_process';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const L=readFileSync('l-notice.txt','utf8').split('\n').map(s=>{const i=s.indexOf(' ');return [s.slice(0,i),s.slice(i+1)];}).filter(x=>!/careers.bhel|ojas.guj/.test(x[1]));
const by=new Map();for(const x of L){const h=new URL(x[1]).host;(by.get(h)??by.set(h,[]).get(h)).push(x);}
await Promise.all([...by.values()].map(async q=>{for(const [n,u] of q)await new Promise(r=>{const p=spawn('curl',['-sIL','--max-time','20','-A',UA,u]);let o='';p.stdout.on('data',d=>o+=d);p.on('close',()=>{console.log(((/last-modified: (.*)/gi.exec(o)||[])[1]||'-').trim(),'|',n);r();});});}));
