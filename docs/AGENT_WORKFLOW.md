# Working With Several Agents

How A Lead Session Splits Work On This Project. It Turns The Owner's Multi-Agent Setup Guide (Audited Revision 2026.12.1, 27 December 2026) Into Rules That Fit This Code. The Owner's Version Is [05-kai-agent-se-kaam.md](../00-Yojana/05-kai-agent-se-kaam.md). General Project Rules Are In [CLAUDE.md](../CLAUDE.md) And Are Not Repeated Here.

## Three Ways To Split Work

| Way | Use It When | Remember |
|---|---|---|
| Subagents (`.claude/agents/`) | The Normal Way: A Bounded Piece Of Work Or A Review | They See Only Their Brief And The Files They Read. Their Report Is Not Proof |
| Agent Team | Workers Must Talk To Each Other While They Work | Experimental, Terminal Only. Switched On In `.claude/settings.json`; There Every Worker With A Name Becomes A Team Member, So Name One Only If A Team Is Wanted |
| Worktree Sessions | Two People Or Sessions Write Code For Hours At The Same Time | Each Has Its Own Branch. Nobody Sees The Other's Work Before A Merge |

Read In The Official Claude Code Pages On 27 December 2026:

- Teammates Run Inside One Terminal Unless `teammateMode` Is Changed, So The Setting From The Guide Is Not Written Into `.claude/settings.json`. Split Windows On Windows Need WSL.
- A Teammate Has Its Own Context But Not Its Own Files. The Table Of Writers Below Is What Keeps Them Apart.
- `isolation: worktree` In A Role File Starts From The Default Branch Of The Remote. Without A Remote, As Here Today, It Starts From The Lead's Current Commit; The Setting `worktree.baseRef: "head"` Forces That. No Role Has It: We Make Worktrees By Hand, So The Starting Commit Is Named And Does Not Change On The Day A Remote Is Added.
- The Rules In `.claude/settings.json` That Ask Also Ask In Automatic Mode. They Are Read Only From The Folder A Session Starts In, So Start In The Project Root Or The Root Of A Worktree, Never In `02-Website`. They Catch Mistakes; They Are No Wall. A Program Can Still Read A File Whose Direct Reading Is Refused.

One Lead, At Most Three Or Four Workers At Once. If One Session Can Do It In A Few Steps, Do Not Split It.

## Who Writes What

Paths Are Under `02-Website/` Unless They Start With A Folder Of The Project Root. A Worker Writes Only In Its Own Row. Anything Else Goes To The Lead As A Request In The Report.

| Role | Writes | Section Of The [Master Prompt](MASTER_PROMPT.md) |
|---|---|---|
| `product-research` | `01-Research/`, `docs/PRODUCT.md` | 02, 03 |
| `ui-accessibility` | `src/templates/`, `src/assets/`, `src/lib/png.mjs`, `docs/DESIGN_SYSTEM.md` | 04, 05, 07 |
| `panel-engineer` | `admin/`, `tests/admin.test.mjs`, `tests/auth.test.mjs`, `tests/vacancies-admin.test.mjs` | 08, 09 |
| `data-engineer` | `src/lib/content.mjs`, `src/lib/vacancies.mjs`, `src/lib/table.mjs`, New Checks Of Records In `src/lib/`, `tests/vacancies.test.mjs`, `tests/core.test.mjs`, `tests/editor.test.mjs`, `docs/DATA_AND_API.md` | 08 |
| `security-reviewer` | Nothing; It Reports | 11, 12 |
| `seo-content` | `src/lib/seo.mjs`, `content/pages/`, Drafts In `content/posts/`, `docs/SEO.md` | 09, 15, 16 |
| `qa-tester` | The Other Files In `tests/`, `tools/check-*.mjs` | 19 |
| `release-engineer` | `build.mjs`, `preview.mjs`, The `.bat` Files, `tools/` Except `tools/check-*.mjs`, `03-Hosting/`, `06-Security/04-backup-aur-wapsi.md`, `docs/DEPLOYMENT.md` | 10, 13, 14, 20, 21 |
| `growth-money` | `07-Suggestions/`, `docs/GROWTH_AND_MONEY.md` | 16, 17, 18 |
| `independent-reviewer` | Nothing; It Reports | 23 |

**Only The Lead Writes These**, Because A Change There Reaches Every Part: `src/lib/strict.mjs`, `src/lib/scan.mjs`, `src/lib/headers.mjs`, `src/lib/util.mjs`, `src/lib/taxonomy.mjs`, `site.config.json`, `official-domains.json`, `content/vacancies.json`, `CLAUDE.md`, `.claude/`, `00-Yojana/`, `docs/PROJECT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/SECURITY.md`, `CHANGELOG.md`, And Every File Not Named Here. If A Worker Needs A New Test In A File Of Another Role, The Lead Names It In The Brief.

**Only The Owner Decides These**: Publishing A Post, `publish:send`, Any Push, Domain And DNS, Money, Accounts, Messages To Anyone, Deleting Data.

## The Brief For A Worker

A Brief Without One Of These Comes Back Wrong:

1. Task ID And One Sentence With The Goal.
2. Files It May Change, By Path. Files It Must Read.
3. What Must Stay As It Is: Page Addresses, Field Names, Panel Routes.
4. How It Is Accepted: The Exact Commands And What They Must Show.
5. What Is Already Known Or Ruled Out.

## The Report Of A Worker

```
TASK      <id> done | partly | blocked
FILES     <changed paths>
COMMANDS  <command> -> <what it printed, short>
INTERFACE <changed address, field, route, setting; or none>
NOT DONE  <what was not checked, and why>
REQUESTS  <changes needed in files of others>
COMMIT    <id, or none>
```

The Lead Reads The Diff And Runs The Affected Tests Again Before Writing PASS Anywhere.

## Checking On This Computer

The Guide Lists The Usual Npm Commands. Here They Are:

| Guide | Here, In `02-Website` |
|---|---|
| `npm ci` | Nothing To Install. There Are No Packages, So There Is No Lockfile And `npm audit` Has Nothing To Read |
| `npm run dev` | `node build.mjs`, Then `node preview.mjs`, Port 4701. It Shows `dist/` |
| `npm run build` | `node build.mjs --out <scratch folder>` |
| `npm run lint`, `npm run typecheck` | Not Set Up. Do Not Report Them As Passed |
| `npm test` | The Same. Single Files: `node --test tests/<name>.test.mjs` |

A Page That Answers Proves Only That It Answers. Status And Headers Are One Part Of The Live Check (`node tools/check-live.mjs`); Opening The Pages Is The Other.

## Batches

| Batch | Content | Goes On When |
|---|---|---|
| A Discovery | Read Plan, Status, Open Requirements; Research Side By Side | The Piece Is Written In The Plan |
| B Foundation | Fields, Page Addresses, Panel Routes, Tokens Are Fixed First | The Lead Has Written Them Down |
| C Building | Independent Parts Side By Side, One Writer Per File | Each Worker's Own Tests Pass |
| D Joining | The Lead Joins In Order Of Dependence | The Full Test Run Passes On The Joined State |
| E Hardening | Security, Accessibility, Search, Speed And Tests, All Reading The Same Commit | No Open Finding That Blocks A Launch |
| F Release | One Release Owner; The Owner Says Yes | Live Check Passed |
| G Running | Posts, Links, Backups, Numbers | - |

State On 27 December 2026: A To D Have Been Done For The Site Itself. A New Feature Goes Through All Of Them Again, Small.

## Starting Points

The Owner Types These In The Chat. The Files Are In `.claude/skills/`.

| Command | Does |
|---|---|
| `/kaam-shuru` | Reads The State, Proposes The Next Batch, Starts It |
| `/batch-jaanch` | Checks A Finished Batch, Joins It, Updates The Status |
| `/aaj-ka-update` | The Whole Daily Round: New Vacancies Against Their Notices, Build, Check, GitHub |
| `/site-sudhar` | Looks At Other Sites, Improves Our Pages, Proves It |
| `/community-post` | Puts One Post About The Jobs Of The Day On Every Channel, Only When The Owner Asks |
| `/phir-shuru` | Picks Up After A Break From The Last Proven Point |
| `/antim-jaanch` | Independent Final Audit Against Sections 00 To 24 |
| `/live-taiyari` | Prepares A Release Up To The Last Step And Stops |
| `/live-bhejo` | Sends An Approved Release; Only The Owner Can Start It |

## Worktrees

```
git worktree list
git worktree add -b <branch> .claude/worktrees/<name> <commit>
```

- `02-Website/data/`, `live/` And The Raw Data Of `08-Khoj/` Are Not In Git And Do Not Exist In A New Worktree (The Programs Of `08-Khoj/` Are In Git Since 1 January 2027; A New One Needs `git add -f`). Do Not Copy `data/` There: It Holds The Login And The Keys. Tests Make Their Own Throwaway Copies.
- The Panel Uses Port 4700 And The Preview 4701. Two Worktrees Cannot Run Them At The Same Time; Build With `node build.mjs --out <scratch folder>` Instead. `check-screen.mjs` Runs Once At A Time On This PC, And Whole Test Runs Do Not Go Side By Side.
- A New Worktree Starts Without Uncommitted Work. Commit The Foundation First, Or The Workers Build On An Old State.
- Remove A Worktree Only After `git branch --contains <its last commit>` Names The Branch It Was Joined To, And `git status` In It Is Empty. Look With `git status --short --ignored` Too: Ignored Files, Such As Research In `08-Khoj/`, Are Deleted Without A Question, So Copy Out What Is Needed. Then `git worktree remove <path>`, Without `--force`.

### Joining A Branch

Only The Lead Does This. Take The Real Names From `git worktree list` And `git branch --list`; Never Guess Them.

```
git status
git log --oneline <target>..<worker>
git diff <target>...<worker>
git merge --no-ff --no-commit <worker>
node tools/run-tests.mjs          (in 02-Website)
git commit
```

On `main` Git Itself Stops An Automatic Merge Until The Tests Have Passed For The Joined Program (`tools/git-hooks/pre-merge-commit`). It Asks Nobody At A Fast-Forward, A Cherry-Pick, A Revert, A Rebase Or `git am`: Run The Tests After Them.

1. `git status` Must Be Empty In The Checkout Of The Target Branch. If It Is Not, The Changes May Belong To A Running Session: Ask, Do Not Tidy Up.
2. Read The Whole Diff Before Merging. Look For Files Outside The Worker's Row And For Anything Private.
3. A Conflict Is Solved By Reading Both Sides. If It Gets Unclear, `git merge --abort` Brings Back The State Before The Merge.
4. Run The Full Tests On The Joined State. Two Branches That Pass Alone Can Fail Together.

No `reset --hard`, No `--force`, No `git add .` As A Routine.

## When Something Is Stuck

| What You See | What To Do |
|---|---|
| A Worker Stopped Halfway | Read Its Actual Changes, Not Its Last Message. Keep What Is Proven And Give A New Worker The Rest With A Complete Brief |
| A Task Still Says "In Progress" But Looks Done | Check The Files And Tests, Then Correct The Status |
| No Agent Team, Or It Is Not Available | Use Subagents. The Rules On This Page Are The Same. Never Report Workers That Did Not Run |
| The Usage Limit Is Near | Commit What Passes, Write The Next Step In `docs/PROJECT_STATUS.md`, Stop. Later: `/phir-shuru` |
| No Access To An Account | Prepare The Exact Steps For The Owner And Mark The Task BLOCKED. Never Write An Address That Nobody Opened |
