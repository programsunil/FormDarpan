// node pruef.mjs out/<slug>.json : the same checks as the site, plus our own rules for drafts
import {readFileSync} from 'node:fs';import {cleanPost,checkPost,lost} from '../../02-Website/src/lib/content.mjs';
const listed=JSON.parse(readFileSync(new URL('../../02-Website/official-domains.json',import.meta.url),'utf8')).domains.map(d=>d.domain);
const today=new Date(Date.now()+19800e3).toISOString().slice(0,10);
for(const f of process.argv.slice(2)){const raw=JSON.parse(readFileSync(f,'utf8')),p=cleanPost(raw),r=checkPost(p,{today,listed}),own=[];
 for(const k of ['title','summary','org','advtNo','howTo','documents','selection','fees','faq','sources','links','body'])if(!raw[k]||!raw[k].length)own.push('empty: '+k);
 const text=JSON.stringify(raw);if(/[\u0900-\u0DFF]/.test(text))own.push('letters that are not English');if(raw.status!=='draft')own.push('status must be draft');if(raw.checkedBy)own.push('checkedBy must be empty');
 for(const k in p)if(typeof raw[k]==='string'&&typeof p[k]==='string'&&raw[k].trim()!==p[k])own.push('cut or changed by the site: '+k);
 if(raw.title?.length>75)own.push('title longer than 75');
 console.log(f,'errors',JSON.stringify(r.errors),'warnings',JSON.stringify(r.warnings),'own',JSON.stringify(own));}
