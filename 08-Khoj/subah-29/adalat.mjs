// node adalat.mjs <out.json> [host ...] : the recruitment list of every district court (one page per court, six courts at a time, robots.txt asked first);
// writes every entry whose end date is today or later. Hosts come from ../zila/court_*.json.
import { readFileSync, writeFileSync } from 'node:fs'; import { allowed } from '../robots.mjs';
const [out, ...only] = process.argv.slice(2), T = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), UA = 'Mozilla/5.0 (compatible; notice-list-reader/1.0)';
const all = ['court_0', 'court_350'].flatMap((f) => JSON.parse(readFileSync(`../zila/${f}.json`, 'utf8'))), by = new Map(all.map((c) => [c.host, c]));
const L = [...by.values()].filter((c) => c.host && (!only.length || only.includes(c.host))), res = [], bad = []; let n = 0;
const clean = (h) => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#0?38;|&amp;/g, '&').replace(/&#(\d+);/g, (m, c) => String.fromCodePoint(+c)).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const iso = (d) => { const m = /(\d{2})[\/-](\d{2})[\/-](\d{4})/.exec(d); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const one = async (c) => {
  const u = `https://${c.host}/notice-category/recruitments/`;
  try {
    if (!(await allowed(u))) return bad.push([c.host, 'robots']);
    let r; for (let k = 0; k < 2; k++) { try { r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(25000) }); break; } catch (e) { if (k) throw e; await new Promise((x) => setTimeout(x, 3000)); } }
    if (!r.ok) return bad.push([c.host, r.status]);
    const h = await r.text(), rows = [...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]).filter((t) => /<td/.test(t));
    for (const t of rows) { const td = [...t.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]), txt = td.map(clean), dates = txt.map(iso).filter(Boolean), end = dates[1] || '', start = dates[0] || '';
      if ((end && end >= T) || (!end && start >= '2026-12-01')) res.push({ host: c.host, st: c.st, name: c.name, title: txt[0].slice(0, 260), more: (txt[1] || '').slice(0, 200), start, end, urls: [...t.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]).filter((x) => /^http/.test(x)) }); }
  } catch (e) { bad.push([c.host, String(e.cause?.code || e.name)]); } finally { if (++n % 50 === 0) console.log(n, 'of', L.length, 'found', res.length); }
};
const q = [...L]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) await one(q.shift()); }));
writeFileSync(out, JSON.stringify({ on: T, courts: L.length, bad, items: res }, null, 1)); console.log('courts', L.length, 'not read', bad.length, 'open entries', res.length);
