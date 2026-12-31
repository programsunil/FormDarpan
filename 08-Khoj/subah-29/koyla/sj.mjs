import { readFileSync } from 'node:fs';
const h=readFileSync(process.argv[2],'utf8'),s=new Set();
for(const m of h.matchAll(/href='([^']+)'[^>]*>(?:<img[^>]*>)?([^<]*)/g)){const t=m[2].trim()+' -> '+m[1].split('/').pop();if(!s.has(t)){s.add(t);if(/(10|11|12)2026/.test(t))console.log(t.slice(0,260));}}
