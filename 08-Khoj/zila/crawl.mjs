// retired on 28 December 2026: 02-Website/tools/find-notices.mjs reads the district sites, asks robots.txt and says its name.
if (!process.env.OLD_CRAWLER) { console.log('This crawler is retired. Use: node tools/find-notices.mjs (in 02-Website)'); process.exit(1); }
// node crawl.mjs <from> <to>  : reads the recruitment page of each district site; keeps notices that end today or later
import { readFileSync, writeFileSync } from 'node:fs'; import { get, pool } from './net.mjs';
const kind = process.argv[4] || 'zila', D0 = JSON.parse(readFileSync('districts2.json')), D = kind === 'court' ? D0.filter((d) => d.courts?.length).map((d) => ({ ...d, cand: d.courts.map((u) => new URL(u).hostname) })) : D0, [a, b] = process.argv.slice(2, 4).map(Number), T = '2026-12-26';
const txt = (h) => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#039;|&quot;/g, '"').replace(/\s+/g, ' ').trim();
const iso = (s) => { const m = /(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
export function rows(html, base) {
  // Escaped Hindi: "last" (antim), "closing" (samapti)
  const out = []; for (const t of html.matchAll(/<table[\s\S]*?<\/table>/g)) { const head = [...t[0].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((x) => txt(x[1])); const e = head.findIndex((x) => /end date|closing|last date|\u0905\u0902\u0924\u093f\u092e|\u0938\u092e\u093e\u092a\u094d\u0924\u093f/i.test(x)); if (e < 0) continue;
    for (const r of t[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) { const c = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1]); if (c.length < e + 1) continue; out.push({ title: txt(c[0]).slice(0, 300), desc: txt(c[1] || '').slice(0, 600), start: iso(txt(c[e - 1] || '')), end: iso(txt(c[e])), files: [...new Set([...r[1].matchAll(/href="([^"]+)"/g)].map((x) => { try { return new URL(x[1].replace(/&amp;/g, '&'), base).href; } catch { return ''; } }).filter((u) => /^https?:/.test(u)))].slice(0, 12) }); } }
  return out; }
const PATHS = kind === 'court' ? ['/notice-category/recruitments/'] : ['/notice_category/recruitment/', '/en/notice_category/recruitment/', '/notice_category/recruitments/'];
const res = await pool(D.slice(a, b), 12, async (d) => {
  const o = { st: d.st, name: d.name, host: '', page: '', state: 'no site', rows: [], all: 0 };
  const read = async (r) => { o.page = r.url; o.state = 'ok'; const all = rows(r.text, r.url); for (let n = 2; n <= 5 && new RegExp(`page/${n}/`).test(r.text); n++) { const q = await get(r.url.replace(/\/$/, '') + `/page/${n}/`, 10000); if (!q.ok) break; all.push(...rows(q.text, q.url)); } o.all += all.length; o.rows.push(...all.filter((x) => !x.end || x.end >= T)); return all.length; };
  for (const h of d.cand) {
    let r = await get(`https://${h}${PATHS[0]}`, 10000); if (r.status === 0) { if (o.state === 'no site' || r.err !== 'ENOTFOUND') o.state = r.err; if (r.err !== 'ENOTFOUND') o.host = h; continue; }
    o.host = h; let any = false; if (r.ok && rows(r.text, r.url).length) return await read(r), o; if (r.ok && /s3waas|notice.category/i.test(r.text)) { o.page = r.url; o.state = 'ok'; any = true; }
    // Escaped Hindi: recruitment, vacancy
    const home = await get(`https://${h}/`, 10000); const links = [...new Set([...PATHS.slice(1).map((p) => `https://${h}${p}`), ...[...home.text.matchAll(/href="([^"#]+)"[^>]*>([\s\S]{0,160}?)<\/a>/g)].filter((m) => /recruit|vacanc|career|bharti|\u092d\u0930\u094d\u0924\u0940|\u0930\u093f\u0915\u094d\u0924\u093f/i.test(m[1] + txt(m[2]))).map((m) => { try { return new URL(m[1], home.url).href; } catch { return ''; } }).filter((u) => u && !/feed|facebook|twitter|\.pdf$/i.test(u) && new URL(u).hostname.replace(/^www\./, '') === h.replace(/^www\./, ''))])].slice(0, 5);
    o.links = links.slice(0, 5); for (const u of links) { r = await get(u, 10000); if (r.ok) { const n = rows(r.text, r.url).length; if (n) { await read(r); return o; } if (/notice.category/i.test(u)) { o.page ||= r.url; any = true; } } }
    o.state = any ? 'ok' : home.ok ? 'other layout' : `http ${home.status}`; if (home.ok) return o; }
  return o; });
writeFileSync(`${kind}_${a}.json`, JSON.stringify(res)); const c = {}; res.forEach((x) => { c[x.state] = (c[x.state] || 0) + 1; }); console.log(kind, a, JSON.stringify(c), 'open in', res.filter((x) => x.rows.length).length, 'notices', res.reduce((n, x) => n + x.rows.length, 0));
