// Asked by git before every commit (tools/git-hooks/pre-commit): on the branch main a changed program is kept only after all tests
// have passed for this very program. The proof is the note of tools/run-tests.mjs. Other branches, texts, posts and vacancies are free.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { codeMark, identity } from './publish.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROGRAM = /^02-Website\/(?:(?:src|tools|admin|tests)\/|(?:build|preview)\.mjs$|package\.json$)/;

/** Empty when the commit may go on, otherwise the reason. `note` is data/tests.json, `mark` the fingerprint of the program now. */
export function commitProblem({ branch, files, note, mark, testsChanged }) {
  if (branch !== 'main' || !files.some((f) => PROGRAM.test(f))) return '';
  if (!note?.code) return 'इस प्रोग्राम पर सारे टेस्ट पास होने का सबूत नहीं है।';
  if (note.code !== mark) return 'टेस्ट पास होने के बाद प्रोग्राम फिर बदला है।';
  return testsChanged > Date.parse(note.at) ? 'टेस्ट पास होने के बाद किसी टेस्ट की फाइल बदली है।' : '';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const git = (...a) => spawnSync('git', a, { cwd: join(ROOT, '..'), encoding: 'utf8', windowsHide: true }).stdout.trim();
  let note = null; try { note = JSON.parse(readFileSync(join(ROOT, 'data', 'tests.json'), 'utf8')); } catch { /* never run, or a test failed: the note is taken away at the start */ }
  const testsChanged = Math.max(...readdirSync(join(ROOT, 'tests')).map((f) => statSync(join(ROOT, 'tests', f)).mtimeMs));
  const files = git('-c', 'core.quotePath=false', 'diff', '--cached', '--name-only').split('\n');
  const why = commitProblem({ branch: git('symbolic-ref', '--short', 'HEAD'), files, note, mark: codeMark(identity(ROOT).code), testsChanged });
  if (why) { console.error(`${why}\nपहले 02-Website में यह चलाएँ:  node tools/run-tests.mjs`); process.exitCode = 1; }
}
