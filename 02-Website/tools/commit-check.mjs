// Asked by git before every commit and before an automatic merge is written down (tools/git-hooks): on the branch main a changed program is
// kept only after all tests have passed for this very program. The proof is the note of tools/run-tests.mjs. Other branches, texts, posts
// and vacancies are free. Git asks nobody at a fast-forward, a cherry-pick or a revert: run the tests after them.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { codeMark, identity, testMark } from './mark.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PATHS = ['src', 'tools', 'admin', 'tests', 'build.mjs', 'preview.mjs', 'package.json'].map((x) => `02-Website/${x}`);

/** Does this commit need the proof at all? */
export const guarded = (branch, files) => branch === 'main' && files.some((f) => PATHS.some((p) => f === p || f.startsWith(p + '/')));
/** Empty when the commit may go on, otherwise the reason. `note` is data/tests.json, `code` and `tests` the fingerprints now, `left` the watched files of the folder that are not in the commit. */
export function commitProblem({ note, code, tests, left = [] }) {
  if (!note?.code) return 'इस प्रोग्राम पर सारे टेस्ट पास होने का सबूत नहीं है।';
  if (note.code !== code) return 'टेस्ट पास होने के बाद प्रोग्राम फिर बदला है।';
  if (note.tests !== tests) return 'टेस्ट पास होने के बाद किसी टेस्ट की फाइल बदली है।';
  return left.length
    ? `टेस्ट इन फाइलों के साथ पास हुए थे, पर ये इस commit में नहीं हैं: ${left.slice(0, 5).join(', ')}${left.length > 5 ? ` और ${left.length - 5} और` : ''}। इन्हें भी जोड़ें (git add)।`
    : '';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const git = (...a) =>
    spawnSync('git', ['-c', 'core.quotePath=false', ...a], { cwd: join(ROOT, '..'), encoding: 'utf8', windowsHide: true, maxBuffer: 64e6 })
      .stdout.split('\n')
      .filter(Boolean);
  if (guarded(git('symbolic-ref', '--short', 'HEAD')[0], git('diff', '--cached', '--name-only', '--no-renames'))) {
    let note = null;
    try {
      note = JSON.parse(readFileSync(join(ROOT, 'data', 'tests.json'), 'utf8'));
    } catch {
      /* never run, or a test failed: the note is taken away at the start */
    }
    const left = [
      ...git('diff', '--name-only', '--no-renames', '--', ...PATHS),
      ...git('ls-files', '--others', '--exclude-standard', '--', ...PATHS),
    ];
    const why = commitProblem({ note, code: codeMark(identity(ROOT).code), tests: testMark(ROOT), left });
    if (why) {
      console.error(`${why}\nपहले 02-Website में यह चलाएँ:  node tools/run-tests.mjs\nफिर:  git commit`);
      process.exitCode = 1;
    }
  }
}
