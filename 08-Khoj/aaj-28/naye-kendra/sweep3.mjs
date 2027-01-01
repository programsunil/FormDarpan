import { allowed } from '../../robots.mjs'; import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const hosts=JSON.parse(readFileSync(process.argv[2]||'hosts.json','utf8')), OUT=process.argv[3]||'sweep-out.json';
const curl=(u)=>new Promise(r=>{const b=[];let e='';const p=spawn('curl',['-sSL','--compressed','-m','28','--max-filesize','6000000','-A',UA,'-H','Accept-Language: en-IN,en;q=0.9','-w','\n@@%{http_code} %{url_effective}',u]);p.stdout.on('data',d=>b.push(d));p.stderr.on('data',d=>e+=d);p.on('close',(c)=>{const t=Buffer.concat(b).toString('utf8');const i=t.lastIndexOf('\n@@');const [code,...eu]=t.slice(i+3).split(' ');r({rc:c,err:e.trim().slice(0,160),code:+code,at:eu.join(' ')||u,body:t.slice(0,i)});});});
const get=async(u)=>{ let r=await curl(u); if(r.rc===35){ try{ const f=await fetch(u,{headers:{'user-agent':UA},signal:AbortSignal.timeout(28000)}); r={rc:0,err:'',code:f.status,at:f.url,body:await f.text()}; }catch(e){ r.err+=' | node: '+(e.cause?.code||e.message);} } return r; };
const M={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
export const dates=(s)=>{const o=[];const add=(y,m,d)=>{y=+y;if(y<100)y+=2000;if(m>=1&&m<=12&&d>=1&&d<=31)o.push(`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`);};
 for(const m of s.matchAll(/\b(\d{1,2})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(20\d\d|\d\d)\b/g))add(m[3],+m[2],+m[1]);
 for(const m of s.matchAll(/\b(20\d\d)[-\/.](\d{1,2})[-\/.](\d{1,2})/g))add(m[1],+m[2],+m[3]);
 for(const m of s.matchAll(/\b(\d{1,2})\s*(?:st|nd|rd|th)?[\s\-\/.,]*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\/.,']*(20\d\d|\d\d)\b/gi))add(m[3],M[m[2].toLowerCase()],+m[1]);
 for(const m of s.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-.]*(\d{1,2})(?:st|nd|rd|th)?[\s,]+(20\d\d)\b/gi))add(m[3],M[m[1].toLowerCase()],+m[2]); return o;};
const hrefDate=(h)=>/(?<!\d)(2[678])[-_.]?12[-_.]?(20)?26(?!\d)|2026[-_\/]?12[-_\/]?(2[678])/.test(h);
const dec=(t)=>t.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#(\d+);/g,(_,n)=>{try{return String.fromCodePoint(+n)}catch{return ' '}}).replace(/&[a-z]+;/g,' ');
const parse=(html,at)=>{ let t=html.replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' '); const links=[];
 t=t.replace(/<a\b([^>]*)>/gi,(m,at0)=>{const k=/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(at0); if(!k) return ' '; let u='';try{u=new URL(dec((k[1]??k[2]??k[3]).trim()),at).href}catch{} links.push(u);return ` \u0001${links.length-1}\u0002 `;});
 t=t.replace(/<\/td>|<\/th>/gi,' | ').replace(/<(td|th)[^>]*>/gi,' ');
 // rows stay whole: turn block ends inside a row into blanks
 t=t.replace(/<tr\b[\s\S]*?<\/tr>/gi,(m)=>'\n'+m.replace(/\n/g,' ').replace(/<[^>]+>/g,' ')+'\n').replace(/<li\b(?:(?!<li\b)[\s\S])*?<\/li>/gi,(m)=>'\n'+m.replace(/\n/g,' ').replace(/<[^>]+>/g,' ')+'\n');
 t=dec(t.replace(/<(br|\/p|\/div|\/h\d|\/li|\/tr|\/ul|\/table)[^>]*>/gi,'\n').replace(/<[^>]+>/g,' ')).replace(/[ \t\r\u00a0]+/g,' ');
 const items=t.split('\n').map(x=>x.trim()).filter(x=>x.replace(/[|\s]/g,'').length>3).map(x=>({ls:[...x.matchAll(/\u0001(\d+)\u0002/g)].map(m=>links[+m[1]]).filter(Boolean),x:x.replace(/\u0001\d+\u0002/g,'').replace(/\s+/g,' ').trim()}));
 return items; };
// Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
const W3=/recruit|career|vacan|\bjobs?\b|\u092d\u0930\u094d\u0924\u0940|\u0930\u093f\u0915\u094d\u0924\u093f|current.?opening|employment|walk.?in/i, W1=/opportunit|advert|engagement|notice.?board|notifications?|what.?s.?new|announce|openings?/i, NO=/tender|result|admission|archive|login|facebook|twitter|linkedin|youtube|instagram|mailto:|javascript:|tel:|placement|student/i;
const reg=(h)=>h.replace(/^www\./,'').split('.').slice(-3).join('.');
const res=[]; const one=async(h)=>{ const o={h,pages:[],items:[]}; const seen=new Set();
 const page=async(u)=>{ const k=u.replace(/#.*$/,'').replace(/\/$/,''); if(seen.has(k))return null; seen.add(k); if(!(await allowed(u))){o.pages.push([u,'ROBOTS-NO']);return null;} const r=await get(u); o.pages.push([u,r.code||('rc'+r.rc),r.body.length,r.rc?r.err:'']); if(r.code!==200||!r.body) return null; if(/^%PDF/.test(r.body))return null; if(/sucuri|checking your browser|cf-challenge|just a moment\.\.\./i.test(r.body.slice(0,6000))){o.pages.push([u,'BOTCHECK']);return null;}
  const items=parse(r.body,r.at); for(const it of items)for(const l of it.ls)if(/2026[\/_-]?12|12[\/_-]?2026|1798[2-4]\d{5}|\.pdf|download|view/i.test(l)&&!/tender|quotation/i.test(l+it.x.slice(0,200)))(o.links??=[]).push([u,it.x.slice(0,260),l]); const add=(prev,it)=>{const ds=[...dates(it.x)].filter(d=>d>='2026-12-26'&&d<'2027-07-01'); const hd=it.ls.some(hrefDate); if(ds.length||hd)o.items.push({p:u,x:(prev&&it.x.length<60?prev.x.slice(-200)+' ~ ':'')+it.x.slice(0,500),ls:[...(prev&&!it.ls.length?prev.ls:[]),...it.ls].slice(0,5),ds});}; items.forEach((it,i)=>add(items[i-1],it)); return items; };
 try{ let it=await page('https://'+h+'/'); if(!it&&!o.pages.some(p=>String(p[3]||'').match(/cert|SEC_E/i))&&!/^www\./.test(h)&&h.split('.').length<=4) it=await page('https://www.'+h+'/');
  if(it){ const c=new Map(); for(const x of it) for(const u of x.ls){ if(!/^https?:/.test(u)||/\.(pdf|docx?|jpe?g|png|zip|xlsx?)(\?|$)/i.test(u)) continue; let H;try{H=new URL(u).host}catch{continue} if(/facebook|google|ncs\.gov/.test(H)) continue; const same=reg(H)===reg(h)||/recruit|career|job/.test(H); if(!same) continue; const s=(x.x.length<80?x.x:'')+' '+u; if(NO.test(s)&&!W3.test(u)) continue; const sc=(W3.test(s)?3:0)+(W1.test(s)?1:0); if(sc&&(!c.has(u)||c.get(u)<sc)) c.set(u,sc); }
   const L=[...c].sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0].replace(/^http:/,'https:')); for(let i=0;i<L.length;i+=2) await Promise.all(L.slice(i,i+2).map(page)); } }catch(e){o.err=e.message}
 res.push(o); };
const q=[...hosts]; let n=0; await Promise.all(Array.from({length:26},async()=>{while(q.length){const h=q.shift();await one(h);if(++n%25===0){writeFileSync(OUT,JSON.stringify(res));console.log(n,new Date().toISOString().slice(11,19));}}}));
writeFileSync(OUT,JSON.stringify(res)); console.log('done',n);
