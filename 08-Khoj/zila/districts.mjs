import { writeFileSync } from 'node:fs'; import { get, pool } from './net.mjs';
const ST = 'AN AP AR AS BR CH CG ND DL GA GJ HR HP JK JH KA KL LA LD MP MH MN ML MZ NL OD PY PB RJ SK TN TS TR UP UK WB'.split(' '), out = [], G = 'https://igod.gov.in';
const parse = (h) => [...h.matchAll(/class="expand_icon click-to-expand"[^>]*rel="(\d+)"|<div class="search-title">\s*([^<]+?)\s*<\/div>|href="https:\/\/igod\.gov\.in\/district\/(\d+)\/sub_districts"/g)];
await pool(ST, 6, async (s) => { const first = await get(`${G}/sg/${s}/E042/organizations`); const count = Number(/(\d+)\s+Results?/.exec(first.text)?.[1] || 0); let h = first.text; for (let a = 25; a < count; a += 5) h += (await get(`${G}/sg/${s}/E042/organizations_more/${a}/${Math.min(5, count - a)}`)).text;
  const rows = [...h.matchAll(/<div class="search-title">\s*([^<]+?)\s*<\/div>([\s\S]*?)(?=<div class="search-title">|$)/g)].map((m) => ({ st: s, name: m[1], id: /district\/(\d+)\//.exec(m[2])?.[1] || /organization\/(\d+)\//.exec(m[2])?.[1] || '', court: /\/J003\/list_all/.test(m[2]), local: /\/L008\/list_all/.test(m[2]) }));
  out.push(...rows); console.log(s, count, rows.length); });
writeFileSync('districts.json', JSON.stringify(out)); console.log('districts', out.length, 'court', out.filter((x) => x.court).length, 'local', out.filter((x) => x.local).length);
