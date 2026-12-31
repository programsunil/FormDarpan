import { readFileSync, writeFileSync } from 'node:fs'; import { get, pool } from './net.mjs';
const bad = []; for (const f of ['zila_0.json', 'zila_400.json']) for (const d of JSON.parse(readFileSync(f))) if (d.state !== 'ok') bad.push(d);
const c = {}; bad.forEach((d) => { (c[d.st] ??= []).push(`${d.name}(${d.state === 'other layout' ? d.host : d.state})`); }); for (const s in c) console.log(s, c[s].length, c[s].slice(0, 7).join(', ')); writeFileSync('bad.json', JSON.stringify(bad));
