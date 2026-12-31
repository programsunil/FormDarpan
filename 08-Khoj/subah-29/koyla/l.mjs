// l.mjs file [regex] : links (text -> address) and, without a regex, the plain text
import { readFileSync } from 'node:fs';
const [f, re] = process.argv.slice(2), h = readFileSync(f, 'utf8'), R = re ? new RegExp(re, 'i') : null, seen = new Set();
for (const m of h.matchAll(/<a\b[^>]*?href\s*=\s*["']?([^"'>\s]+)["']?[^>]*>([\s\S]*?)<\/a>/gi)) { const s = m[2].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() + ' -> ' + m[1]; if (seen.has(s)) continue; seen.add(s); if (!R || R.test(s)) console.log(s.slice(0, 300)); }
