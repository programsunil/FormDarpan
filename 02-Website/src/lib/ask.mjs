// Some official sites write that they want to be asked before anybody links to them. Until their permission is here,
// their vacancies stay on this computer and do not go online (site.config.json: "askFirst": "show" switches this off).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hostOf } from './util.mjs';

export function askFirst(root) {
  const f = join(root, 'ask-first.json'),
    wait = new Set(
      (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).hosts : []).filter((h) => h.kind === 'ask' && !h.allowedOn).map((h) => h.host),
    );
  return (...urls) => urls.map((u) => hostOf(u).replace(/^www\./, '')).find((h) => wait.has(h)) ?? '';
}
