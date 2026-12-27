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
/** A list without a line: the panel leaves {} behind when the last old address has gone. */
export const EMPTY = 'empty';
const listMark = (text) => (/^\s*\{\s*\}\s*$/.test(text) ? EMPTY : sha256(text));
/**
 * What is known of the list of old addresses, for the panel and for publishing alike.
 * `cur`: the file as it lies there, null when it is gone. `own`: as the panel wrote it last, `no`: how often it has written it.
 * `latest`: the younger of `own` and the list the last preparing went on with, which may hold a change from outside the owner said yes to.
 */
export function movesKnown(root) {
  const read = (f) => {
      try {
        return JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
      } catch {
        return null; // nothing remembered yet
      }
    },
    f = join(root, MOVES),
    ours = read('posts-seen.json'),
    own = known(ours?._redirects),
    no = ours?._redirectsNo ?? 0,
    last = read('published.json');
  return {
    cur: existsSync(f) ? listMark(readFileSync(f, 'utf8')) : null,
    own,
    no,
    latest: last?.moves && last.moves.own === own && (last.moves.no ?? 0) === no ? last.moves.cur : (own ?? known(last?.posts?._redirects)),
  };
}
/** A fingerprint out of our notes, with the one of an empty list written as EMPTY. */
export const known = (x) => (x === sha256('{}\n') ? EMPTY : (x ?? null));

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
    if (existsSync(join(root, f)) && !(f === MOVES && listMark(readFileSync(join(root, f), 'utf8')) === EMPTY)) posts[k] = print(f);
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
