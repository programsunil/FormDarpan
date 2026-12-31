import {readFileSync} from 'node:fs';
const l=JSON.parse(readFileSync('list-short.json','utf8'));
console.log(l.length);
const q=process.argv.slice(2);
for(const w of q){const r=new RegExp(w,'i');console.log('## '+w);for(const x of l) if(r.test(x.join(' | '))) console.log('  ',x.join(' | '))}
