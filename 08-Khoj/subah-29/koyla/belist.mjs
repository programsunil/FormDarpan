import { readFileSync } from 'node:fs';
const h=readFileSync(process.argv[2],'utf8');const s=new Set();
for(const m of h.matchAll(/<a\b[^>]*href="([^"]*(?:uploads|job)[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)){const t=m[2].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()+' -> '+m[1];if(!s.has(t)){s.add(t);if(!/menu|\/category\//.test(m[1]))console.log(t.slice(0,280));}}
