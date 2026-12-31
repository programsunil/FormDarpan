// node jaanch.mjs <slug…|--sab> : checks the English part <slug>.json {title, org, lead, points} of this folder against the Hindi post of the jod3 worktree
import { existsSync, readdirSync, readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const W = 'D:/Research Website/.claude/worktrees/jod3/02-Website/', HERE = dirname(fileURLToPath(import.meta.url)), { cleanPost, enFaults, enText, lost } = await import(pathToFileURL(W + 'src/lib/content.mjs'));
const all = readdirSync(W + 'content/posts').filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)), want = process.argv[2] === '--sab' ? all : process.argv.slice(2); let bad = 0, none = 0;
for (const s of want) {
  const f = join(HERE, s + '.json'); if (!all.includes(s)) { console.log('NO SUCH POST', s); bad++; continue; } if (!existsSync(f)) { none++; if (process.argv[2] !== '--sab') console.log('no file yet', s); continue; }
  let en; try { en = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.log('BROKEN JSON', s, e.message); bad++; continue; }
  const raw = { ...JSON.parse(readFileSync(W + 'content/posts/' + s + '.json', 'utf8')), en }, p = cleanPost(raw), out = [...enFaults(p), ...lost(raw).filter((x) => /English/.test(x))], t = enText(p.en), extra = Object.keys(en).filter((k) => !['title', 'org', 'lead', 'points'].includes(k));
  if (extra.length) out.push('unknown fields: ' + extra); if (!p.en.title || !p.en.org) out.push('title or org is missing'); if (p.en.lead.length < 80) out.push('lead is very short'); if (/[—–]/.test(t)) out.push('long dash: use a comma, a colon or a new sentence'); if (/\b(verified|guaranteed|official website of|we recommend|hurry|golden opportunity)\b/i.test(t)) out.push('advertising or official-sounding word');
  if (out.length) { bad++; console.log('FAULT', s); for (const x of out) console.log('   ', x); } else console.log('ok', s, p.en.points.length, 'points,', t.length, 'letters');
}
console.log(bad, 'with faults,', none, 'not written'); process.exitCode = bad ? 1 : 0;
