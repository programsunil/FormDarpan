import fs from 'node:fs';
const P='D:/Research Website/.claude/worktrees/jod3/02-Website/content/posts/',E='D:/Research Website/08-Khoj/english/';
for(const s of process.argv.slice(2)){const p=JSON.parse(fs.readFileSync(P+s+'.json','utf8'));const {en,...h}=p;console.log('##########',s);
const walk=(o,k)=>{if(typeof o==='number'&&k)console.log(k+': '+o);else if(typeof o==='string'){if(o.length)console.log(k+': '+o)}else if(o&&typeof o==='object')for(const i in o)walk(o[i],k?k+'.'+i:i)};walk(h,'');
console.log('--- ENGLISH FILE');const e=JSON.parse(fs.readFileSync(E+s+'.json','utf8'));walk(e,'');
console.log('--- post.en equals file?',JSON.stringify(en)===JSON.stringify(e));}
