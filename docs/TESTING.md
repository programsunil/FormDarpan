# Testing

Run in `02-Website`. Needs Node.js 24.7 or newer; the screen tools also need Edge or Chrome. No packages.

| What | How | Time here |
|---|---|---|
| Everything, noted for the release question | `3-sab-test-chalayen.bat` or `node tools/run-tests.mjs` | 1 to 3 minutes; a test that hangs is stopped after four, its file a minute later, and named; a file in which no test ran counts as failed |
| Everything, without the note | `node --test --test-concurrency=3 tests/` | about 75 seconds on a quiet computer |
| One file | `node --test tests/<name>.test.mjs` | seconds; `load` and `publish` up to a minute |
| Every link and button at 360, 768 and 1280 px | `node tools/check-screen.mjs <built folder> [page/ ...]` | half a minute for ten pages |
| 320 to 1920 px, letters twice as big, keyboard, contrast, dark | `node tools/check-access.mjs <built folder> [--shots <folder>]` | a minute |
| Screens, reading aids, speed on a slow phone, crowd; writes a report | `9-poori-jaanch.bat` | a few minutes |
| The photo tool: size, KB, white behind transparency, refusals | `node tools/check-photo.mjs [built folder]` | some seconds, also part of `photo` in the tests |
| Links to government sites | `7-link-janchen.bat` | 2 minutes, needs the internet |
| The site as people see it | `4-live-site-janchen.bat` | after launch |

Do not run two full test runs at once: they compete for ports and time.

`node tools/check-panel.mjs` does the same for the owner's panel: it starts a panel on a throwaway copy with a login of its own and measures 12 pages in 4 views (a minute). The first set-up and the Excel page are not in it.

`check-access` first asks whether the page really opened: a wrong address or folder is reported as "पेज नहीं खुला" and ends with 1.

## What the files cover

| File | Covers |
|---|---|
| `core`, `build`, `pages`, `window` | helpers, build, every page kind, hostile text, internal links |
| `seo` | links to every page of the site map, titles, descriptions, weight, dates, old addresses |
| `realsite` | real-site check, exam calendar, search suggestions, offline page, channels |
| `access` | reading aids, closed forms, keyboard, large letters |
| `photo` | the photo tool in Edge without a window, through `tools/check-photo.mjs`; fails with a reason if there is no Edge or Chrome |
| `exams` | file of the exam calendar, wrong days and addresses, old backups |
| `latefee` | last date with late fee: post, lists, search, a page opened days later, Excel; the day for looking at a post again |
| `calendar` | the calendar file that `app.js` makes: day, line ends, special signs, length of lines |
| `vacancies`, `vacancies-admin` | list of vacancies on the site and in the panel, trash, Excel, bulk edit |
| `auth`, `admin`, `editor` | login, panel routes, editor without loss |
| `strict`, `harden`, `safety`, `audit` | scan before publishing, headers, planted code and git settings, secrets, reserved addresses |
| `publish`, `links` | sending, live check, restore, weekly link check |
| `notices` | reading foreign lists, first and later rounds, refusals and faults, one round at a time, the panel part and its screen; with a stand-in for the internet |
| `load`, `speed` | 5000 posts; 1,500 requests at once to a server on this computer |
| `agent-setup` | rules for AI helpers |

## How the programs are laid out

`02-Website/.prettierrc.json` holds the form of our programs: lines of 140 signs, single quotes. On 27 December 2026 `build.mjs`, `preview.mjs`, `src/lib`, `src/templates`, `admin` and `tools` were laid out with Prettier 3.6.2, which lay on the owner's computer inside another program; it is no package of this project and nothing needs it. The finished site was the same byte for byte. `src/assets` is left as it is, because readers load it, and the tests as well. What is still longer than 200 signs is one text or one template. `tests/tidy.test.mjs` finds idle imports and leftovers.

## The guard before a commit

`git config core.hooksPath 02-Website/tools/git-hooks`, once per computer (done on the owner's computer on 27 December 2026; a restored copy needs it again). From then on git asks `tools/commit-check.mjs` before every commit: on `main` a change under `src`, `admin`, `tools`, `tests` or in `build.mjs` or a `.bat` file is kept only when `node tools/run-tests.mjs` has passed for this very program. Also stopped: a commit that leaves out a part of what was tested (also a file that `.gitignore` hides), a test deleted or changed since, a commit typed by hand in the middle of a rebase of `main`, and an automatic merge (run the tests, then `git commit`). Texts, posts, vacancies and other branches are free. Not covered, because git asks nobody: a fast-forward, a cherry-pick, a revert, a rebase (also not at `--continue` after a conflict), `git am`. Publishing still refuses a program without the proof, so readers are never reached. Reason: on 27 December 2026 a commit went through although one test had failed.

## Last results

| Date | Version | What | Result |
|---|---|---|---|
| 2026-12-27 | f73bb57 (merge before it) | all tests | 166 passed, 0 failed |
| 2026-12-27 | f73bb57 | `check-access`, 10 pages in 7 views | no problem |
| 2026-12-27 | f73bb57 | `check-screen`, 123 pages in 3 sizes, run by a second session | no problem |
| 2026-12-27 | dd129b5 | all tests | 170 passed, 0 failed |
| 2026-12-27 | 9641282, one open change in `admin/ui/admin.js` | all tests, 125 seconds | 206 passed, 0 failed, 0 skipped |
| 2026-12-27 | bba29dd | all tests, three files at a time; then 129 pages with `check-screen` in three sizes on d0f2f36 (no page changed after it) | 227 passed, 0 failed, 0 skipped; 37,749 links and buttons, no fault |
| 2026-12-27 | branch naye-notice, after the port range of `notices` was moved | all tests, twice; before that one run of f7799a0 had failed in one file, and `notices` was seen to take the ports of `admin`; then real readings of 782 district sites with a trial memory | 296 passed, 0 failed; 713 sites read, 0 false new ones on the second day |
| 2026-12-27 | the same | `check-photo`, 8 cases | no problem |
| 2026-12-27 | the same | `check-access`, home and one post in 7 views | no problem |
| 2026-12-28 | main at 006cb8a and 9054946 | all tests, three files at a time | 357 passed, 0 failed |
| 2026-12-28 | the same | the scan before publishing, in memory: 135 pages, 162 files | no problem |
| 2026-12-28 | the same | `check-access`, four of the new posts in 9 views each; content of 21 earlier commits through backup, restore, build and publish by an independent reader | no problem; five of the oldest stopped, repaired the same night |
| 2026-12-28 | the versions with 39, 40, 46, 47 and 49 posts | all tests; `check-panel`, 48 views | all passed; no problem |

## Measured speed

Lab run on 2026-12-27: Edge without a window, 375 x 812, processor slowed four times, 1.6 Mbit/s, 150 ms delay, local server. A hint, not what readers will see.

| What | Before | Now | Target |
|---|---|---|---|
| Largest picture or text shown (LCP), home, list, post, tools | - | mostly 0.7 to 1.6 s; two of ten loads 3.0 and 3.6 s while the computer was busy | 2.5 s |
| The same with `tools/speed.mjs`, 28 December 00:20, old and new version side by side on a computer that was slower that night | 2.2, 1.7, 2.3 s (home, list, post) | 2.1, 1.6, 2.5 s | 2.5 s |
| Filter button on the list | 144 ms on a quiet computer; 496 ms that night | 488 to 504 ms the same night | 200 ms |
| `tools/speed.mjs`, 1 January 2027: home, list, post, state, before and after `Nirmala UI` went before `Segoe UI` in `--num` | 2.7, 2.9, 2.8, 2.8 s; filter button 616 ms | 1.4, 1.7, 1.7, 1.6 s (middle of three); filter button 152 ms. This font belongs to Windows: a real Android phone has neither, so it gains nothing from it and was not slowed by it either | 2.5 s; 200 ms |
| Page shift (CLS), home, list, state, post, tools | - | 0 | 0.1 |
| Page shift, search with results | 0.57 | 0 | 0.1 |
| Page shift, list with a filter in the address | 0.05 to 0.12 | 0.07 | 0.1 |
| Page of Maharashtra, compressed | 38.8 KB | 17.3 KB | 40 KB, a test |
| Data file for search and filters, compressed | - | 357 KB with 2,180 vacancies | under 450 KB (`tests/realsite.test.mjs`), publishing warns above it |

## Not verified

| What | Why | Who |
|---|---|---|
| Firefox, Safari, a real cheap phone | only Edge is driven by the tools | owner, 10 minutes with an iPhone and Firefox |
| The calendar file in a calendar program; the photo tool on a phone | the tests read the file and drive Edge on this computer | owner |
| The panel with a real USB stick, or on a Node.js older than 24.7 | tried with folders and an imitated old version | owner, at the first copy |
| Listening with NVDA or TalkBack | needs a person | owner or a tester |
| Anything on the real host: TLS, headers, 404, speed, going back | site is not online | after the rehearsal in [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md) |
| Many readers at once | the test with 1,500 requests at once runs on this computer only and says nothing about the host, which may not be load-tested without its permission | - |
| Outside scanner of the running site (ZAP) | nothing is online yet. Gitleaks and Semgrep ran on 27 December 2026: 11 hints, none real ([SECURITY](SECURITY.md)) | the trial address |

Open defects are in the lists of [SECURITY](SECURITY.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md) and [DEPLOYMENT](DEPLOYMENT.md), and as rows of the [ledger](REQUIREMENTS_TRACEABILITY.md).
