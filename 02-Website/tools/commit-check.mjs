// Asked by git before every commit and before an automatic merge is written down (tools/git-hooks): on the branch main a changed program is
// kept only after all tests have passed for this very program. The proof is the note of tools/run-tests.mjs. Other branches, texts, posts
// and vacancies are free. Git asks nobody at a fast-forward, a cherry-pick, a revert, a rebase (also not at `--continue`) or `git am`:
// run the tests after them.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { codeMark, identity, testMark } from './mark.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PATHS = ['src', 'tools', 'admin', 'tests', 'build.mjs', 'preview.mjs', 'package.json'].map((x) => `02-Website/${x}`),
  BAT = /^02-Website\/[^/]+\.bat$/i;

/** Does this commit need the proof at all? */
export const guarded = (branch, files) => branch === 'main' && files.some((f) => BAT.test(f) || PATHS.some((p) => f === p || f.startsWith(p + '/')));
/** Empty when the commit may go on, otherwise the reason. `note` is data/tests.json, `code` and `tests` the fingerprints now, `left` the watched files of the folder that are not in the commit. */
export function commitProblem({ note, code, tests, left = [] }) {
  if (!note?.code) return 'There is no proof that all tests have passed for this program.';
  if (note.code !== code) return 'The program was changed again after the tests had passed.';
  if (note.tests !== tests) return 'The file of a test was changed after the tests had passed.';
  return left.length
    ? `The tests passed together with these files, but they are not in this commit: ${left.slice(0, 5).join(', ')}${left.length > 5 ? ` and ${left.length - 5} more` : ''}. Add them too (git add).`
    : '';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const git = (...a) =>
    spawnSync('git', ['-c', 'core.quotePath=false', ...a], { cwd: join(ROOT, '..'), encoding: 'utf8', windowsHide: true, maxBuffer: 64e6 })
      .stdout.split('\n')
      .filter(Boolean);
  /** While a rebase goes on no branch is checked out; git keeps the name of the one that is being rebuilt. */
  const branch = () => {
    const on = git('symbolic-ref', '--quiet', '--short', 'HEAD')[0];
    if (on) return on;
    for (const d of ['rebase-merge', 'rebase-apply'])
      try {
        return readFileSync(resolve(ROOT, '..', git('rev-parse', '--git-path', `${d}/head-name`)[0]), 'utf8')
          .trim()
          .replace('refs/heads/', '');
      } catch {
        /* not this kind */
      }
    return '';
  };
  const watched = [...PATHS, '02-Website/*.bat'];
  if (guarded(branch(), git('diff', '--cached', '--name-only', '--no-renames'))) {
    let note = null;
    try {
      note = JSON.parse(readFileSync(join(ROOT, 'data', 'tests.json'), 'utf8'));
    } catch {
      /* never run, or a test failed: the note is taken away at the start */
    }
    const left = [
      ...git('diff', '--name-only', '--no-renames', '--', ...watched),
      ...git('ls-files', '--others', '--exclude-standard', '--', ...watched),
      // a program file hidden by .gitignore was tested too and would be missing on another computer
      ...git('ls-files', '--others', '--ignored', '--exclude-standard', '--', ...PATHS).filter((f) => !/\.log$|\/(Thumbs\.db|desktop\.ini)$/i.test(f)),
    ];
    const why = commitProblem({ note, code: codeMark(identity(ROOT).code), tests: testMark(ROOT), left });
    if (why) {
      console.error(`${why}\nFirst run this in 02-Website:  node tools/run-tests.mjs\nThen:  git commit`);
      process.exitCode = 1;
    }
  }
}
