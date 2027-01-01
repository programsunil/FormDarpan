# Working with several agents

How a lead session splits work on this project. It turns the owner's Multi-Agent Setup Guide (audited revision 2026.12.1, 27 December 2026) into rules that fit this code. The owner's version in Hindi is [05-kai-agent-se-kaam.md](../00-Yojana/05-kai-agent-se-kaam.md). General project rules are in [CLAUDE.md](../CLAUDE.md) and are not repeated here.

## Three ways to split work

| Way | Use it when | Remember |
|---|---|---|
| Subagents (`.claude/agents/`) | The normal way: a bounded piece of work or a review | They see only their brief and the files they read. Their report is not proof |
| Agent team | Workers must talk to each other while they work | Experimental, terminal only. Switched on in `.claude/settings.json`; there every worker with a name becomes a team member, so name one only if a team is wanted |
| Worktree sessions | Two people or sessions write code for hours at the same time | Each has its own branch. Nobody sees the other's work before a merge |

Read in the official Claude Code pages on 27 December 2026:

- Teammates run inside one terminal unless `teammateMode` is changed, so the setting from the guide is not written into `.claude/settings.json`. Split windows on Windows need WSL.
- A teammate has its own context but not its own files. The table of writers below is what keeps them apart.
- `isolation: worktree` in a role file starts from the default branch of the remote. Without a remote, as here today, it starts from the lead's current commit; the setting `worktree.baseRef: "head"` forces that. No role has it: we make worktrees by hand, so the starting commit is named and does not change on the day a remote is added.
- The rules in `.claude/settings.json` that ask also ask in automatic mode. They are read only from the folder a session starts in, so start in the project root or the root of a worktree, never in `02-Website`. They catch mistakes; they are no wall. A program can still read a file whose direct reading is refused.

One lead, at most three or four workers at once. If one session can do it in a few steps, do not split it.

## Who writes what

Paths are under `02-Website/` unless they start with a folder of the project root. A worker writes only in its own row. Anything else goes to the lead as a request in the report.

| Role | Writes | Section of the [master prompt](MASTER_PROMPT.md) |
|---|---|---|
| `product-research` | `01-Research/`, `docs/PRODUCT.md` | 02, 03 |
| `ui-accessibility` | `src/templates/`, `src/assets/`, `src/lib/png.mjs`, `docs/DESIGN_SYSTEM.md` | 04, 05, 07 |
| `panel-engineer` | `admin/`, `tests/admin.test.mjs`, `tests/auth.test.mjs`, `tests/vacancies-admin.test.mjs` | 08, 09 |
| `data-engineer` | `src/lib/content.mjs`, `src/lib/vacancies.mjs`, `src/lib/table.mjs`, new checks of records in `src/lib/`, `tests/vacancies.test.mjs`, `tests/core.test.mjs`, `tests/editor.test.mjs`, `docs/DATA_AND_API.md` | 08 |
| `security-reviewer` | nothing; it reports | 11, 12 |
| `seo-content` | `src/lib/seo.mjs`, `content/pages/`, drafts in `content/posts/`, `docs/SEO.md` | 09, 15, 16 |
| `qa-tester` | the other files in `tests/`, `tools/check-*.mjs` | 19 |
| `release-engineer` | `build.mjs`, `preview.mjs`, the `.bat` files, `tools/` except `tools/check-*.mjs`, `03-Hosting/`, `06-Security/04-backup-aur-wapsi.md`, `docs/DEPLOYMENT.md` | 10, 13, 14, 20, 21 |
| `growth-money` | `07-Suggestions/`, `docs/GROWTH_AND_MONEY.md` | 16, 17, 18 |
| `independent-reviewer` | nothing; it reports | 23 |

**Only the lead writes these**, because a change there reaches every part: `src/lib/strict.mjs`, `src/lib/scan.mjs`, `src/lib/headers.mjs`, `src/lib/util.mjs`, `src/lib/taxonomy.mjs`, `site.config.json`, `official-domains.json`, `content/vacancies.json`, `CLAUDE.md`, `.claude/`, `00-Yojana/`, `docs/PROJECT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/SECURITY.md`, `CHANGELOG.md`, and every file not named here. If a worker needs a new test in a file of another role, the lead names it in the brief.

**Only the owner decides these**: publishing a post, `publish:send`, any push, domain and DNS, money, accounts, messages to anyone, deleting data.

## The brief for a worker

A brief without one of these comes back wrong:

1. Task ID and one sentence with the goal.
2. Files it may change, by path. Files it must read.
3. What must stay as it is: page addresses, field names, panel routes.
4. How it is accepted: the exact commands and what they must show.
5. What is already known or ruled out.

## The report of a worker

```
TASK      <id> done | partly | blocked
FILES     <changed paths>
COMMANDS  <command> -> <what it printed, short>
INTERFACE <changed address, field, route, setting; or none>
NOT DONE  <what was not checked, and why>
REQUESTS  <changes needed in files of others>
COMMIT    <id, or none>
```

The lead reads the diff and runs the affected tests again before writing PASS anywhere.

## Checking on this computer

The guide lists the usual npm commands. Here they are:

| Guide | Here, in `02-Website` |
|---|---|
| `npm ci` | Nothing to install. There are no packages, so there is no lockfile and `npm audit` has nothing to read |
| `npm run dev` | `node build.mjs`, then `node preview.mjs`, port 4701. It shows `dist/` |
| `npm run build` | `node build.mjs --out <scratch folder>` |
| `npm run lint`, `npm run typecheck` | Not set up. Do not report them as passed |
| `npm test` | The same. Single files: `node --test tests/<name>.test.mjs` |

A page that answers proves only that it answers. Status and headers are one part of the live check (`node tools/check-live.mjs`); opening the pages is the other.

## Batches

| Batch | Content | Goes on when |
|---|---|---|
| A Discovery | read plan, status, open requirements; research side by side | the piece is written in the plan |
| B Foundation | fields, page addresses, panel routes, tokens are fixed first | the lead has written them down |
| C Building | independent parts side by side, one writer per file | each worker's own tests pass |
| D Joining | the lead joins in order of dependence | the full test run passes on the joined state |
| E Hardening | security, accessibility, search, speed and tests, all reading the same commit | no open finding that blocks a launch |
| F Release | one release owner; the owner says yes | live check passed |
| G Running | posts, links, backups, numbers | - |

State on 27 December 2026: A to D have been done for the site itself. A new feature goes through all of them again, small.

## Starting points

The owner types these in the chat. The files are in `.claude/skills/`.

| Command | Does |
|---|---|
| `/kaam-shuru` | reads the state, proposes the next batch, starts it |
| `/batch-jaanch` | checks a finished batch, joins it, updates the status |
| `/aaj-ka-update` | the whole daily round: new vacancies against their notices, build, check, GitHub |
| `/site-sudhar` | looks at other sites, improves our pages, proves it |
| `/phir-shuru` | picks up after a break from the last proven point |
| `/antim-jaanch` | independent final audit against sections 00 to 24 |
| `/live-taiyari` | prepares a release up to the last step and stops |
| `/live-bhejo` | sends an approved release; only the owner can start it |

## Worktrees

```
git worktree list
git worktree add -b <branch> .claude/worktrees/<name> <commit>
```

- `02-Website/data/`, `live/` and the raw data of `08-Khoj/` are not in git and do not exist in a new worktree (the programs of `08-Khoj/` are in git since 1 January 2027; a new one needs `git add -f`). Do not copy `data/` there: it holds the login and the keys. Tests make their own throwaway copies.
- The panel uses port 4700 and the preview 4701. Two worktrees cannot run them at the same time; build with `node build.mjs --out <scratch folder>` instead. `check-screen.mjs` runs once at a time on this PC, and whole test runs do not go side by side.
- A new worktree starts without uncommitted work. Commit the foundation first, or the workers build on an old state.
- Remove a worktree only after `git branch --contains <its last commit>` names the branch it was joined to, and `git status` in it is empty. Look with `git status --short --ignored` too: ignored files, such as research in `08-Khoj/`, are deleted without a question, so copy out what is needed. Then `git worktree remove <path>`, without `--force`.

### Joining a branch

Only the lead does this. Take the real names from `git worktree list` and `git branch --list`; never guess them.

```
git status
git log --oneline <target>..<worker>
git diff <target>...<worker>
git merge --no-ff --no-commit <worker>
node tools/run-tests.mjs          (in 02-Website)
git commit
```

On `main` git itself stops an automatic merge until the tests have passed for the joined program (`tools/git-hooks/pre-merge-commit`). It asks nobody at a fast-forward, a cherry-pick, a revert, a rebase or `git am`: run the tests after them.

1. `git status` must be empty in the checkout of the target branch. If it is not, the changes may belong to a running session: ask, do not tidy up.
2. Read the whole diff before merging. Look for files outside the worker's row and for anything private.
3. A conflict is solved by reading both sides. If it gets unclear, `git merge --abort` brings back the state before the merge.
4. Run the full tests on the joined state. Two branches that pass alone can fail together.

No `reset --hard`, no `--force`, no `git add .` as a routine.

## When something is stuck

| What you see | What to do |
|---|---|
| A worker stopped halfway | Read its actual changes, not its last message. Keep what is proven and give a new worker the rest with a complete brief |
| A task still says "in progress" but looks done | Check the files and tests, then correct the status |
| No agent team, or it is not available | Use subagents. The rules on this page are the same. Never report workers that did not run |
| The usage limit is near | Commit what passes, write the next step in `docs/PROJECT_STATUS.md`, stop. Later: `/phir-shuru` |
| No access to an account | Prepare the exact steps for the owner and mark the task BLOCKED. Never write an address that nobody opened |
