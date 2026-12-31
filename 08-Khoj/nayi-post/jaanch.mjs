// node jaanch.mjs <post.json> ... : checks full posts with the rules of the site before they go into the panel's folder. Changes nothing.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const W = process.env.SITE || 'D:/Research Website/02-Website/', imp = (p) => import(pathToFileURL(W + p));
const { cleanPost, checkPost, lost } = await imp('src/lib/content.mjs'), { todayIST } = await imp('src/lib/util.mjs');
const listed = JSON.parse(readFileSync(W + 'official-domains.json', 'utf8')).domains.map((d) => d.domain);
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(readFileSync(f, 'utf8')), p = cleanPost(raw), { errors, warnings } = checkPost(p, { today: todayIST(), listed }), gone = lost(raw);
  const words = JSON.stringify([p.summary, p.body, p.howTo, p.selection, p.documents, p.faq, p.age.note, p.feeNote, p.tables]).split(/\s+/).length;
  console.log(f.split(/[\\/]/).pop(), '|', errors.length ? 'ERRORS: ' + errors.join(' ; ') : 'no errors', '|', warnings.length ? 'warnings: ' + warnings.join(' ; ') : 'no warnings', '|', gone?.length ? 'too long or unknown: ' + JSON.stringify(gone).slice(0, 400) : 'nothing cut', '|', words, 'words');
  if (errors.length || gone?.length) process.exitCode = 1;
}
