# FormDarpan: rules for every session

Static site in English that lists open government vacancies. Plain Node.js (24.7 or newer), **zero packages**. Admin panel runs only on the owner's PC. Not online yet.

## Read first, in this order

1. [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md): where things stand, what waits for the owner
2. [00-Yojana/01-kya-bana-rahe-hain.md](00-Yojana/01-kya-bana-rahe-hain.md): what is built, what is deliberately not
3. [docs/REQUIREMENTS_TRACEABILITY.md](docs/REQUIREMENTS_TRACEABILITY.md): every demand of the [master prompt](docs/MASTER_PROMPT.md) with evidence
4. For the part you touch: [ARCHITECTURE](docs/ARCHITECTURE.md), [DATA_AND_API](docs/DATA_AND_API.md), [SECURITY](docs/SECURITY.md), [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md), [SEO](docs/SEO.md), [DEPLOYMENT](docs/DEPLOYMENT.md), [GROWTH_AND_MONEY](docs/GROWTH_AND_MONEY.md), [TESTING](docs/TESTING.md), [WORDS](docs/WORDS.md), [BACKUP_RECOVERY](docs/BACKUP_RECOVERY.md)

## Who you are here

The session the owner talks to is the lead: it splits, joins and checks the work ([AGENT_WORKFLOW](docs/AGENT_WORKFLOW.md)). If you were started by another agent with a brief, do only that brief: no helpers or team of your own, no release, no decision that belongs to the owner.

## Commands (run in `02-Website`)

| What | Command |
|---|---|
| Build to a folder of your own | `node build.mjs --out <scratch folder>` |
| One test file | `node --test tests/<name>.test.mjs` |
| All tests | `npm test` (`load` and `publish` are the slow ones; files can run side by side, at most three). Before a release `node tools/run-tests.mjs`: the same tests, and publishing asks for its pass |
| Every link and button on phone and computer | `node tools/check-screen.mjs <folder> [page/ ...]` |
| Small screens, big letters, keyboard, contrast | `node tools/check-access.mjs <folder> [--shots <folder>]` |
| The panel itself, on a throwaway copy: phone, big letters, keyboard, contrast | `node tools/check-panel.mjs` |
| Outside links: posts first, two minutes; with `--sab` every link of list and calendar too (about ten minutes, in the background) | `node tools/check-links.mjs [--sab]` |

## Never

- Add an npm package, a CDN file, a tracker or a login for readers.
- Run `publish:send`, push, buy, or send a message without the owner's clear yes. Standing yes since 1 January 2027, for the source repository only: `tools/github-daily.mjs` (last step of `tools/aaj-ka-update.mjs`, which Windows starts every evening) sends committed work, changed content and changed documents to `programsunil/FormDarpan`; the git hook `post-commit` calls it with `--bhejo` after every commit on `main`, because the owner wants every step of the project there at once. It never sends the website. Standing yes since 2 January 2027 also for one message a day to the owner's own Telegram channel: `tools/telegram-daily.mjs --send`, last step of the evening round, with the key only the owner enters (`12-telegram-key.bat`). Never read or print that key (`data/telegram.key`).
- Publish a fact that was not matched with the official notice. News sites only tell that something came out.
- Commit or print anything from `02-Website/data` (login, keys, backups).
- Weaken a test, a scan rule or a header to get past it. A new tag, attribute or file type in a template must be allowed on purpose in `src/lib/strict.mjs`.
- Switch off, loosen or work around the permission rules in `.claude/settings.json`, or reword a command so that it no longer asks.
- Put a backslash escape in CSS: the scan refuses it and publishing stops. Write the character itself.
- Send what a reader chooses to a server: it stays behind `#` or in the browser.
- Do work per page that goes through all posts (menu, footer): `tests/load.test.mjs` builds 5000 posts and shows it.

## Always

- Every text of the project is in English only since 2 January 2027, by order of the owner. Only the chat with the owner stays in Hindi. This covers pages, posts, the panel, documents, comments and messages. Write plain, simple English for readers who are not strong in English. Every word that people see begins with a capital letter: the style sheets do it on the site and in the panel, in documents and commit titles you do it ([WORDS](docs/WORDS.md)).
- `main` takes a changed program only after `node tools/run-tests.mjs` has passed for it (a git hook asks; [TESTING](docs/TESTING.md)).
- Work with several agents follows [docs/AGENT_WORKFLOW.md](docs/AGENT_WORKFLOW.md): one lead, at most three or four workers, and who writes which file. Roles are in `.claude/agents/`, starting commands in `.claude/skills/`. Start sessions in the project root, never in `02-Website`.
- One writer per file. Check `git status`, `git worktree list` and other running sessions first; for parallel work use a worktree under `.claude/worktrees/`.
- A changed behaviour changes its document, the privacy policy and the policy date with it.
- A new text page or tool page goes into `NO_AD_PATHS` in `src/lib/headers.mjs`.
- PASS only with evidence (a command that ran, a file and line). Say what was not verified.
- Small local commits. Talk to the owner in simple Hindi.
