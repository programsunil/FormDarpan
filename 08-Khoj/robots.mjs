// May a program read this address? Asks robots.txt of the site, once per site and run, with the same rule as the district finder
// (02-Website/src/lib/notices.mjs). A site without the file, or one that does not answer for it, says nothing against reading.
//   node robots.mjs <address> ...      prints yes or no for each; ends with 1 when one of them is a no
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { robots, mayRead } from '../02-Website/src/lib/notices.mjs';
import { unsafe } from '../02-Website/src/lib/taxonomy.mjs';

const known = new Map();
const rules = (origin) => {
  if (!known.has(origin)) known.set(origin, (async () => {
    try {
      const r = await fetch(origin + '/robots.txt', { headers: { 'user-agent': 'Mozilla/5.0 (compatible; notice-list-reader/1.0)' }, signal: AbortSignal.timeout(12000) });
      const text = r.ok ? await r.text() : '';
      return /<html/i.test(text.slice(0, 500)) ? { no: [], yes: [] } : robots(text);
    } catch { return { no: [], yes: [] }; }
  })());
  return known.get(origin);
};
/** @param {string} url @returns {Promise<boolean>} */
export async function allowed(url) { const u = new URL(url); if (unsafe(u.hostname)) return false; /* our own list: virus warning, or the name belongs to somebody else */ return mayRead(u.href, await rules(u.origin)); }
export const REFUSED = 'REFUSED: robots.txt of this site asks programs to stay away from this address, or the site stands on our own list of unsafe ones (UNSAFE in taxonomy.mjs). Leave it alone.';

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const u of process.argv.slice(2)) { const ok = await allowed(u); console.log(ok ? 'yes' : 'no ', u); if (!ok) process.exitCode = 1; }
}
