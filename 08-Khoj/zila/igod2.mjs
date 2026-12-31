// Follows the category pages of the government's directory and notes every outside address it lists, with the page it stands on.
import { writeFileSync } from 'node:fs'; import { get, pool } from './net.mjs';
const G = 'https://igod.gov.in', seen = new Set(), found = {}, t0 = Date.now(); let todo = JSON.parse((await import('node:fs')).readFileSync('igod-todo.json')); Object.assign(found, JSON.parse((await import('node:fs')).readFileSync('igod-hosts-1.json')));
const LIM = 150e3; let n = 0;
while (todo.length && Date.now() - t0 < LIM) {
  const next = new Set(); await pool(todo, 10, async (u) => { if (seen.has(u) || Date.now() - t0 > LIM) return; seen.add(u); n++; const r = await get(u, 12000); if (!r.ok) return;
    for (const m of r.text.matchAll(/href="(https?:\/\/[^"#\s]+)"([^>]*)>/g)) { let x; try { x = new URL(m[1]); } catch { continue; } if (x.hostname === 'igod.gov.in') { if (/^\/(ug|sg|sector|organization|categor|judiciary|legislature|union|state|local)/.test(x.pathname) && !/sub_districts|blocks|\/J003|\/E042|district/.test(x.pathname)) next.add(G + x.pathname); } else if (/search-title/.test(m[2])) found[x.hostname.replace(/^www\./, '')] ??= u; }
    const c = Number(/(\d+)\s+Results?/.exec(r.text)?.[1] || 0), k = /igod\.gov\.in(\/(?:sg|ug|sector)[^"' ]*?)\/organizations/.exec(u)?.[1]; if (k && c > 25 && !/_more/.test(u)) for (let a = 25; a < c; a += 5) next.add(`${G}${k}/organizations_more/${a}/${Math.min(5, c - a)}`);
  }); todo = [...next].filter((u) => !seen.has(u)); console.log('round', seen.size, 'next', todo.length, 'hosts', Object.keys(found).length);
}
writeFileSync('igod-hosts.json', JSON.stringify(found, null, 1)); writeFileSync('igod-todo.json', JSON.stringify(todo)); console.log('left', todo.length, todo.slice(0, 5));
