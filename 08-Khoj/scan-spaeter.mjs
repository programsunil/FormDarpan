// production build of the real content as of a later day, in memory, and the scan before publishing
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const R = 'D:/Research Website/02-Website/', W = pathToFileURL(R).href; // always the site that is about to be committed
const { build } = await import(W + 'build.mjs'), { scanFiles } = await import(W + 'src/lib/scan.mjs');
const site = JSON.parse(readFileSync(R + 'site.config.json', 'utf8')), listed = JSON.parse(readFileSync(R + 'official-domains.json', 'utf8')).domains.map((d) => d.domain);
for (const today of process.argv.slice(2)) { const { files, open } = build({ root: R, production: true, write: false, today }); const s = scanFiles(files, { site, base: site.url, listed }); console.log('rows', JSON.parse(readFileSync(R + 'content/vacancies.json', 'utf8')).items.length, today, 'files', files.size, 'open', open, 'problems', s.problems.length, s.problems.slice(0, 3)); }
