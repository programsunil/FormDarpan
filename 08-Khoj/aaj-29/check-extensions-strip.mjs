import fs from 'fs';
const t=fs.readFileSync(process.argv[2],'utf8').replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<a [^>]*href="([^"]*)"[^>]*>/g,' [$1] ').replace(/<(br|\/p|\/tr|\/div|\/li|\/h\d)[^>]*>/g,'\n').replace(/<\/t[dh]>/g,' | ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n');
console.log(t);
