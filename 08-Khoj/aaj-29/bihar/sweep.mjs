// node sweep.mjs <list.txt> : each line "name url"; robots first, curl, save html, print links that look like jobs or are dated Dec 2026/Jan 2027
import { allowed } from '../../robots.mjs'; import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const lines=readFileSync(process.argv[2],'utf8').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
const curl=(u,o)=>new Promise(r=>{const p=spawn('curl',['-sSL','--compressed','-m','28','-A',UA,'-o',o,'-w','%{http_code} %{url_effective} %{size_download}',u]);let a='',e='';p.stdout.on('data',d=>a+=d);p.stderr.on('data',d=>e+=d);p.on('close',c=>r({c,a,e:e.trim().slice(0,160)}));});
const KEY=/recruit|vacanc|career|advt|advert|walk|interview|appoint|engag|guest|resident|tutor|faculty|contract|job|notice|भर्ती|नियुक्ति|नियोजन|विज्ञापन|साक्षात्कार|संविदा|रिक्ति|सूचना|project|fellow|JRF/i;
const one=async(l)=>{const [n,u]=l.split(/\s+/);let out=`\n##### ${n} ${u}\n`;try{if(!(await allowed(u))){return out+'ROBOTS NO\n';}
 const f=`p-${n}.html`;let r=await curl(u,f);if(r.c!==0||!/^2/.test(r.a))out+=`curl exit ${r.c} ${r.a} ${r.e}\n`;else out+=r.a+'\n';
 if(existsSync(f)){const h=readFileSync(f,'utf8');const t=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';out+='title: '+t.trim().slice(0,120)+' | text '+h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi,' ').replace(/\s+/g,' ').length+'\n';
 const base=(r.a.split(' ')[1])||u;const seen=new Set();let k=0;for(const m of h.matchAll(/<a\b[^>]*?href\s*=\s*["']?([^"'\s>]+)[^>]*>([\s\S]*?)<\/a>/gi)){let href;try{href=new URL(m[1].replace(/&amp;/g,'&'),base).href}catch{continue}const tx=m[2].replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();if((KEY.test(tx)||KEY.test(href))&&!seen.has(tx+href)){seen.add(tx+href);if(k++<45)out+=`  ${tx.slice(0,170)} -> ${href}\n`;}}}
}catch(e){out+='ERR '+e.message+'\n';}return out;};
let i=0;const W=async()=>{while(i<lines.length){const l=lines[i++];process.stdout.write(await one(l));}};await Promise.all(Array.from({length:10},W));
