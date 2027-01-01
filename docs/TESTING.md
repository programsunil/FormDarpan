# Testing

Run In `02-Website`. Needs Node.js 24.7 Or Newer; The Screen Tools Also Need Edge Or Chrome. No Packages.

| What | How | Time Here |
|---|---|---|
| Everything, Noted For The Release Question | `3-sab-test-chalayen.bat` Or `node tools/run-tests.mjs` | 1 To 3 Minutes; A Test That Hangs Is Stopped After Four, Its File A Minute Later, And Named; A File In Which No Test Ran Counts As Failed |
| Everything, Without The Note | `node --test --test-concurrency=3 tests/` | About 75 Seconds On A Quiet Computer |
| One File | `node --test tests/<name>.test.mjs` | Seconds; `load` And `publish` Up To A Minute |
| Every Link And Button At 360, 768 And 1280 Px | `node tools/check-screen.mjs <built folder> [page/ ...]` | Half A Minute For Ten Pages |
| 320 To 1920 Px, Letters Twice As Big, Keyboard, Contrast, Dark | `node tools/check-access.mjs <built folder> [--shots <folder>]` | A Minute |
| Screens, Reading Aids, Speed On A Slow Phone, Crowd; Writes A Report | `9-poori-jaanch.bat` | A Few Minutes |
| The Photo Tool: Size, KB, White Behind Transparency, Refusals | `node tools/check-photo.mjs [built folder]` | Some Seconds, Also Part Of `photo` In The Tests |
| Links To Government Sites | `7-link-janchen.bat` | 2 Minutes, Needs The Internet |
| The Site As People See It | `4-live-site-janchen.bat` | After Launch |

Do Not Run Two Full Test Runs At Once: They Compete For Ports And Time.

`node tools/check-panel.mjs` Does The Same For The Owner's Panel: It Starts A Panel On A Throwaway Copy With A Login Of Its Own And Measures 12 Pages In 4 Views (A Minute). The First Set-Up And The Excel Page Are Not In It.

`check-access` First Asks Whether The Page Really Opened: A Wrong Address Or Folder Is Reported As "The Page Did Not Open" And Ends With 1.

## What The Files Cover

| File | Covers |
|---|---|
| `core`, `build`, `pages`, `window` | Helpers, Build, Every Page Kind, Hostile Text, Internal Links |
| `seo` | Links To Every Page Of The Site Map, Titles, Descriptions, Weight, Dates, Old Addresses |
| `realsite` | Real-Site Check, Exam Calendar, Search Suggestions, Offline Page, Channels |
| `access` | Reading Aids, Closed Forms, Keyboard, Large Letters |
| `photo` | The Photo Tool In Edge Without A Window, Through `tools/check-photo.mjs`; Fails With A Reason If There Is No Edge Or Chrome |
| `exams` | File Of The Exam Calendar, Wrong Days And Addresses, Old Backups |
| `latefee` | Last Date With Late Fee: Post, Lists, Search, A Page Opened Days Later, Excel; The Day For Looking At A Post Again |
| `calendar` | The Calendar File That `app.js` Makes: Day, Line Ends, Special Signs, Length Of Lines |
| `vacancies`, `vacancies-admin` | List Of Vacancies On The Site And In The Panel, Trash, Excel, Bulk Edit |
| `auth`, `admin`, `editor` | Login, Panel Routes, Editor Without Loss |
| `strict`, `harden`, `safety`, `audit` | Scan Before Publishing, Headers, Planted Code And Git Settings, Secrets, Reserved Addresses |
| `publish`, `links` | Sending, Live Check, Restore, Weekly Link Check |
| `notices` | Reading Foreign Lists, First And Later Rounds, Refusals And Faults, One Round At A Time, The Panel Part And Its Screen; With A Stand-In For The Internet |
| `load`, `speed` | 5000 Posts; 1,500 Requests At Once To A Server On This Computer |
| `agent-setup` | Rules For AI Helpers |

## How The Programs Are Laid Out

`02-Website/.prettierrc.json` Holds The Form Of Our Programs: Lines Of 140 Signs, Single Quotes. On 27 December 2026 `build.mjs`, `preview.mjs`, `src/lib`, `src/templates`, `admin` And `tools` Were Laid Out With Prettier 3.6.2, Which Lay On The Owner's Computer Inside Another Program; It Is No Package Of This Project And Nothing Needs It. The Finished Site Was The Same Byte For Byte. `src/assets` Is Left As It Is, Because Readers Load It, And The Tests As Well. What Is Still Longer Than 200 Signs Is One Text Or One Template. `tests/tidy.test.mjs` Finds Idle Imports And Leftovers.

## The Guard Before A Commit

`git config core.hooksPath 02-Website/tools/git-hooks`, Once Per Computer (Done On The Owner's Computer On 27 December 2026; A Restored Copy Needs It Again). From Then On Git Asks `tools/commit-check.mjs` Before Every Commit: On `main` A Change Under `src`, `admin`, `tools`, `tests` Or In `build.mjs` Or A `.bat` File Is Kept Only When `node tools/run-tests.mjs` Has Passed For This Very Program. Also Stopped: A Commit That Leaves Out A Part Of What Was Tested (Also A File That `.gitignore` Hides), A Test Deleted Or Changed Since, A Commit Typed By Hand In The Middle Of A Rebase Of `main`, And An Automatic Merge (Run The Tests, Then `git commit`). Texts, Posts, Vacancies And Other Branches Are Free. Not Covered, Because Git Asks Nobody: A Fast-Forward, A Cherry-Pick, A Revert, A Rebase (Also Not At `--continue` After A Conflict), `git am`. Publishing Still Refuses A Program Without The Proof, So Readers Are Never Reached. Reason: On 27 December 2026 A Commit Went Through Although One Test Had Failed.

## Last Results

| Date | Version | What | Result |
|---|---|---|---|
| 2026-12-27 | f73bb57 (Merge Before It) | All Tests | 166 Passed, 0 Failed |
| 2026-12-27 | f73bb57 | `check-access`, 10 Pages In 7 Views | No Problem |
| 2026-12-27 | f73bb57 | `check-screen`, 123 Pages In 3 Sizes, Run By A Second Session | No Problem |
| 2026-12-27 | dd129b5 | All Tests | 170 Passed, 0 Failed |
| 2026-12-27 | 9641282, One Open Change In `admin/ui/admin.js` | All Tests, 125 Seconds | 206 Passed, 0 Failed, 0 Skipped |
| 2026-12-27 | bba29dd | All Tests, Three Files At A Time; Then 129 Pages With `check-screen` In Three Sizes On d0f2f36 (No Page Changed After It) | 227 Passed, 0 Failed, 0 Skipped; 37,749 Links And Buttons, No Fault |
| 2026-12-27 | Branch Naye-Notice, After The Port Range Of `notices` Was Moved | All Tests, Twice; Before That One Run Of f7799a0 Had Failed In One File, And `notices` Was Seen To Take The Ports Of `admin`; Then Real Readings Of 782 District Sites With A Trial Memory | 296 Passed, 0 Failed; 713 Sites Read, 0 False New Ones On The Second Day |
| 2026-12-27 | The Same | `check-photo`, 8 Cases | No Problem |
| 2026-12-27 | The Same | `check-access`, Home And One Post In 7 Views | No Problem |
| 2026-12-28 | Main At 006cb8a And 9054946 | All Tests, Three Files At A Time | 357 Passed, 0 Failed |
| 2026-12-28 | The Same | The Scan Before Publishing, In Memory: 135 Pages, 162 Files | No Problem |
| 2026-12-28 | The Same | `check-access`, Four Of The New Posts In 9 Views Each; Content Of 21 Earlier Commits Through Backup, Restore, Build And Publish By An Independent Reader | No Problem; Five Of The Oldest Stopped, Repaired The Same Night |
| 2026-12-28 | The Versions With 39, 40, 46, 47 And 49 Posts | All Tests; `check-panel`, 48 Views | All Passed; No Problem |

## Measured Speed

Lab Run On 2026-12-27: Edge Without A Window, 375 X 812, Processor Slowed Four Times, 1.6 Mbit/s, 150 Ms Delay, Local Server. A Hint, Not What Readers Will See.

| What | Before | Now | Target |
|---|---|---|---|
| Largest Picture Or Text Shown (LCP), Home, List, Post, Tools | - | Mostly 0.7 To 1.6 S; Two Of Ten Loads 3.0 And 3.6 S While The Computer Was Busy | 2.5 S |
| The Same With `tools/speed.mjs`, 28 December 00:20, Old And New Version Side By Side On A Computer That Was Slower That Night | 2.2, 1.7, 2.3 S (Home, List, Post) | 2.1, 1.6, 2.5 S | 2.5 S |
| Filter Button On The List | 144 Ms On A Quiet Computer; 496 Ms That Night | 488 To 504 Ms The Same Night | 200 Ms |
| `tools/speed.mjs`, 1 January 2027: Home, List, Post, State, Before And After `Nirmala UI` Went Before `Segoe UI` In `--num` | 2.7, 2.9, 2.8, 2.8 S; Filter Button 616 Ms | 1.4, 1.7, 1.7, 1.6 S (Middle Of Three); Filter Button 152 Ms. This Font Belongs To Windows: A Real Android Phone Has Neither, So It Gains Nothing From It And Was Not Slowed By It Either | 2.5 S; 200 Ms |
| Page Shift (CLS), Home, List, State, Post, Tools | - | 0 | 0.1 |
| Page Shift, Search With Results | 0.57 | 0 | 0.1 |
| Page Shift, List With A Filter In The Address | 0.05 To 0.12 | 0.07 | 0.1 |
| Page Of Maharashtra, Compressed | 38.8 KB | 17.3 KB | 40 KB, A Test |
| Data File For Search And Filters, Compressed | - | 357 KB With 2,180 Vacancies | Under 450 KB (`tests/realsite.test.mjs`), Publishing Warns Above It |

## Not Verified

| What | Why | Who |
|---|---|---|
| Firefox, Safari, A Real Cheap Phone | Only Edge Is Driven By The Tools | Owner, 10 Minutes With An iPhone And Firefox |
| The Calendar File In A Calendar Program; The Photo Tool On A Phone | The Tests Read The File And Drive Edge On This Computer | Owner |
| The Panel With A Real USB Stick, Or On A Node.js Older Than 24.7 | Tried With Folders And An Imitated Old Version | Owner, At The First Copy |
| Listening With NVDA Or TalkBack | Needs A Person | Owner Or A Tester |
| Anything On The Real Host: TLS, Headers, 404, Speed, Going Back | Site Is Not Online | After The Rehearsal In [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md) |
| Many Readers At Once | The Test With 1,500 Requests At Once Runs On This Computer Only And Says Nothing About The Host, Which May Not Be Load-Tested Without Its Permission | - |
| Outside Scanner Of The Running Site (ZAP) | Nothing Is Online Yet. Gitleaks And Semgrep Ran On 27 December 2026: 11 Hints, None Real ([SECURITY](SECURITY.md)) | The Trial Address |

Open Defects Are In The Lists Of [SECURITY](SECURITY.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md) And [DEPLOYMENT](DEPLOYMENT.md), And As Rows Of The [Ledger](REQUIREMENTS_TRACEABILITY.md).
