// node get.mjs <list.txt | address ...>  asks robots.txt, fetches with curl (30 s), writes <name>.html/.pdf and <name>.txt (text + links)
import { allowed } from 'file:///D:/Research%20Website/08-Khoj/robots.mjs';
import { execFile } from 'node:child_process'; import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
const DIR='D:/Research Website/08-Khoj/aaj-29/paanch/raw/'; mkdirSync(DIR,{recursive:true});
let a=process.argv.slice(2); if(a.length===1&&existsSync(a[0])) a=readFileSync(a[0],'utf8').split(/\s+/).filter(Boolean);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const nm=(u)=>u.replace(/^https?:\/\//,'').replace(/[^a-z0-9.-]+/gi,'_').slice(0,140);
const dec=(s)=>s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#8217;|&#039;|&rsquo;/g,"'").replace(/&#8211;|&ndash;/g,'-').replace(/&quot;/g,'"');
const curl=(u,f)=>new Promise((r)=>execFile('curl',['-sSL','-m','30','--max-filesize','30000000','-A',UA,'-w','%{http_code} %{content_type} %{url_effective}','-o',f,u],{windowsHide:true},(e,o,er)=>r((o||'')+(e?' ERR '+String(er).trim().slice(0,140):''))));
const one=async(u)=>{ let ok; try{ok=await allowed(u)}catch(e){ok=true} if(!ok) return console.log('ROBOTS-NO',u); const f=DIR+nm(u)+'.bin'; const r=await curl(u,f); if(!existsSync(f)) return console.log('FAIL',u,r);
 const b=readFileSync(f); if(b.slice(0,5).toString()==='%PDF-'){ const p=DIR+nm(u).replace(/\.pdf$/i,'')+'.pdf'; renameSync(f,p); return console.log('PDF',b.length,u,'->',p.slice(DIR.length)); }
 const h=b.toString('utf8'); const base=(/ (https?:\S+)/.exec(r)||[])[1]||u; const links=[...h.matchAll(/<a\b[^>]*href\s*=\s*["']?([^"'\s>]+)["']?[^>]*>([\s\S]*?)<\/a>/gi)].map(m=>{let x=m[1];try{x=new URL(dec(m[1]),base).href}catch{} return dec(m[2].replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim().slice(0,220)+' -> '+x});
 const t=dec(h.replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<\/(p|div|li|tr|h\d)>|<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,' ')).replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n');
 const o=DIR+nm(u)+'.txt'; writeFileSync(o,base+'\n'+t+'\n--- links\n'+[...new Set(links)].join('\n')); console.log(r.slice(0,3),b.length,t.length,links.length,u, /ERR/.test(r)?r.slice(-120):''); };
const hosts=new Map(); for(const u of a){let h;try{h=new URL(u).host}catch{continue} (hosts.get(h)||hosts.set(h,[]).get(h)).push(u);} 
const q=[...hosts.values()].flatMap(l=>{const k=[[],[]];l.forEach((x,i)=>k[i%2].push(x));return k.filter(x=>x.length)}); await Promise.all(Array.from({length:14},async()=>{while(q.length){for(const u of q.shift()) await one(u);}}));
