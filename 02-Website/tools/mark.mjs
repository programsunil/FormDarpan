// Fingerprints of the program, its tests, the settings and the content. Only reads files and loads nothing of the program itself, so that
// the commit guard still works while a file of the program is half written.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
export const walk = (d, rel = '') =>
  existsSync(d)
    ? readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        rel === '' && e.name === '.git' ? [] : e.isDirectory() ? walk(join(d, e.name), rel + e.name + '/') : [rel + e.name],
      )
    : [];
export const MOVES = 'content/pages/redirects.json';

/** Fingerprints of our programs, the policy pages, each setting and each published post. */
export function identity(root) {
  const code = {},
    settings = {},
    posts = {},
    print = (f) => sha256(readFileSync(join(root, f)));
  for (const d of ['src', 'tools', 'admin', 'content/pages'])
    for (const f of walk(join(root, d))) if (`${d}/${f}` !== MOVES) code[`${d}/${f}`] = print(`${d}/${f}`);
  for (const f of readdirSync(root).filter((x) => /^(build\.mjs|preview\.mjs|package\.json)$|\.bat$/i.test(x))) code[f] = print(f);
  // Without it the sites that want to be asked would go online unnoticed.
  if (existsSync(join(root, 'ask-first.json'))) code['content/ask-first.json'] = print('ask-first.json');
  for (const [k, v] of Object.entries(JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')))) {
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) settings[`${k}.${k2}`] = v2;
    else settings[k] = v;
  }
  for (const f of walk(join(root, 'content/posts'))) {
    const b = readFileSync(join(root, 'content/posts', f));
    if (JSON.parse(b).status === 'published') posts[f.replace(/\.json$/, '')] = sha256(b);
  }
  // The list of vacancies, the calendar and the old addresses the panel sends elsewhere count as one more piece of content each.
  for (const [k, f] of [
    ['_vacancies', 'content/vacancies.json'],
    ['_exams', 'content/exams.json'],
    ['_redirects', MOVES],
  ])
    // An empty list of old addresses is no list: the panel leaves {} behind when the last one has gone.
    if (existsSync(join(root, f)) && !(f === MOVES && /^\s*\{\s*\}\s*$/.test(readFileSync(join(root, f), 'utf8')))) posts[k] = print(f);
  return { code, settings, posts };
}
/** One fingerprint for all programs together; run-tests.mjs writes it down when every test has passed. */
export const codeMark = (code) =>
  sha256(
    JSON.stringify(
      Object.entries(code)
        .filter(([k]) => !k.startsWith('content/'))
        .sort(),
    ),
  );
/** The same for the tests: names and contents, so that a test that was deleted, renamed or changed during the run is noticed. */
export const testMark = (root) =>
  sha256(
    JSON.stringify(
      walk(join(root, 'tests'))
        .sort()
        .map((f) => [f, sha256(readFileSync(join(root, 'tests', f)))]),
    ),
  );
