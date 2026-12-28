# Architecture

For the next developer or AI session. Covers requirement section 06 and the storage and panel design of 08 and 09. Fields, files and routes are in [DATA_AND_API.md](DATA_AND_API.md).

State on 27 December 2026: runs on the owner's PC only. Not online, no domain. Everything below about hosting is planned, and was not tested against a real host.

Code is cited by file and function, not by line; code paths are under `02-Website/`. A test is cited by its file in `02-Website/tests/`. Checked against commit `5ff69dd` on branch `master-prompt`, and for the questions before sending against the change to `tools/publish.mjs` made after it on the same day.

Not repeated here: the list of pages and the owner's view of the fields ([04-dhaancha](../00-Yojana/04-dhaancha.md)), personal data ([data map](../05-Legal/04-data-ka-naksha.md)), panel security point by point ([ASVS list](../06-Security/05-asvs.md)), threats ([SECURITY](SECURITY.md)), tests ([TESTING](TESTING.md)), releases ([DEPLOYMENT](DEPLOYMENT.md)), backups ([BACKUP_RECOVERY](BACKUP_RECOVERY.md)).

## 1. In short

- Level 1 of section 06: a static site. A Node.js program turns JSON and Markdown files into HTML, CSS, JS and JSON files.
- No packages. `02-Website/package.json` lists none, and a production build refuses to run if any appear or if `node_modules` exists (`build()` in `build.mjs`).
- The only program with a login is the admin panel. It listens on `127.0.0.1` and `::1` only (`start` in `admin/server.mjs`).
- No public server code, database, reader accounts, payments, comments or uploads. Reasons: [plan](../00-Yojana/01-kya-bana-rahe-hain.md).

## 2. Data flow

```mermaid
flowchart LR
  subgraph PC["Owner's PC (trusted)"]
    B["Browser"] -->|"session cookie + CSRF"| P["Admin panel :4700"]
    P --> C["content/, site.config.json,<br/>official-domains.json"]
    P --> D["data/<br/>login, history, trash, backups, log"]
    C --> G["build.mjs"]
    G -->|"local look"| V["dist/ and preview :4701"]
    G -->|"one draft"| W["data/preview/ and :4702"]
    G -->|"production, in memory"| S["scan.mjs + strict.mjs"]
    S -->|"no problems; owner confirms if asked"| L["live/"]
  end
  subgraph EXT["Outside services (planned)"]
    H["Private GitHub repository"] --> F["Cloudflare Pages"]
  end
  L -->|"git push"| H
  F -->|"HTTPS, static files"| R["Reader's browser"]
  P -.->|"optional"| T["Telegram API"]
```

1. **Panel to files.** `POST save` cleans the post, checks it and writes one JSON file (`api` in `admin/server.mjs`). Writes go to a temporary file that is then renamed (`writeSafe()` in `admin/store.mjs`). Published posts must pass every check; drafts may be saved with mistakes. A changed fact on a published post needs a line for the readers.
2. **Old files to new.** Posts, the vacancy list and backups carry a shape number, `v`. `raise()` in `src/lib/shape.mjs` brings older data up when it is read and refuses data from a newer program.
3. **Files to pages.** `build()` checks everything again and prepares all files in memory, so a failed page leaves the finished site on disk untouched. `writeChanged()` writes only changed files. `POST preview` runs the same build with one draft as if it were published, into `data/preview/`.
4. **Scan.** `publish()` in `tools/publish.mjs` builds in production mode without writing, then runs `scanFiles()`. It looks for known bad things, then `strictFiles()` refuses any tag, attribute, vacancy field or file name the generator does not make.
5. **Questions to the owner.** New outside sites, newly listed official sites, changed settings, changed program files, posts edited outside the panel, a sudden drop in open vacancies and a sudden change in page count need a confirmation code tied to exactly those questions. The first publish from a computer always asks. With nothing to ask, it goes on. Preparing and sending are compared with separate memories, so a yes while preparing does not count for sending. A changed program whose tests have not passed is a question while preparing and a stop when sending (test `safety`: "a yes given while preparing does not count for sending...").
6. **Live and hosting.** The scanned files are written to `live/`. With `--send`, planted git settings stop it (`plantedIn()` in `tools/git.mjs`), a backup is made, the files are committed, git's copy is compared with them byte for byte, and only then pushed to `main`. What was sent is recorded in `data/sent.json`, one line per release in `data/releases.jsonl`. Cloudflare Pages is meant to pick the files up from GitHub: [steps](../03-Hosting/02-site-live-karne-ke-kadam.md).
7. **Reader.** Pages work as plain files. Search and filters run in the browser on two JSON files. A service worker keeps up to 60 responses for offline use, plus the `/offline/` page (`src/assets/sw.js`).

Because pages are built in advance, dates age. The browser recounts "days left" (`count()` in `src/assets/app.js`) and leaves out vacancies that are over (`vacancies()` in `src/assets/lookup.js`). A new build is still needed for new content, printed counts and the sitemap.

## 3. Trust boundaries

| Boundary | What is not trusted | What guards it |
|---|---|---|
| Any website open in the owner's browser -> panel | Requests from other origins, DNS rebinding | Exact `Host` value, `Sec-Fetch-Site`, `Origin`, JSON content type, session cookie, CSRF header (`handler` in `admin/server.mjs`). Refused requests are logged, at most 20 an hour |
| Person at the PC -> panel | Anyone without the login | Password (Argon2id) and one-time code, lockout, 15 minute idle and 8 hour total session, one open login at a time (`login`, `session` in `admin/auth.mjs`) |
| Typed text -> HTML | All content | Escaping in templates (`html`, `esc()` in `src/lib/util.mjs`) and before Markdown (`src/lib/markdown.mjs`) |
| Typed links -> readers | Unofficial or dead addresses | `officialKind()` and `movedTo()` in `src/lib/taxonomy.mjs`; `publicUrl()` in `src/lib/util.mjs` refuses bare numbers and home-network names. Post links of kind `syllabus` and `other`, and links in the text, may go to unofficial sites (`MUST_BE_OFFICIAL`); publish asks about each new site |
| Content files edited outside the panel | Files changed by another program | Rechecked in the build; from the second publish on, they are named (`publish()`) |
| Table pasted from Excel -> vacancy list | Wrong, turned-round or double values, formulas | `readTable()` in `src/lib/table.mjs`, then the same check as a typed row. The server reads the text again on import; the browser's verdict does not count |
| `live/` -> GitHub | Extra or changed files, git hooks, planted git settings | `compareTree()`, `plantedIn()` and hooks switched off in `runGit()` (`tools/git.mjs`) |
| GitHub and host -> reader | A changed copy online | `checkLive()` in `tools/check-live.mjs` compares served bytes and headers with the record of the last sending, `data/sent.json`; without one, with `live/`. Each run checks the home page, the privacy page, all files that are not pages, and 10 random pages |
| Page content -> reader's browser | A script that got into a page in spite of the scan | Strict CSP (`strictCsp()` in `src/lib/headers.mjs`). It does not protect against the host, which sends the CSP itself |

Limits to know:

- Files under `content/` and most of `data/` are not encrypted. Anyone who can use the owner's Windows account can read or change them. Inside the login file, the one-time-code secret, the Telegram token and the log mark with the breaks already told are encrypted (`seal` in `admin/auth.mjs`). The full copy for a USB stick is encrypted as a whole (`tools/full-copy.mjs`); the daily backups and the log beside them are not, also not in the second folder, and the settings page says so.
- With ads on, pages that carry ads get a weaker CSP with no script list (`ADS_CSP` in `src/lib/headers.mjs`). Other pages stay strict.
- There is one login and no roles.
- The fingerprint behind the "tests have passed" check covers `src/`, `tools/`, `admin/` and the start files, not `tests/` (`identity()`, `codeMark()` in `tools/publish.mjs`). A weakened test is not noticed there.
- The previews on ports 4701 and 4702 need no login. Any program on this PC can read them, the draft being looked at included.

Attack routes: [SECURITY](SECURITY.md). Incident steps: [incident guide](../06-Security/03-hack-ho-jaye-to.md).

## 4. Environments

| Environment | Where | Notes |
|---|---|---|
| Local | `dist/`, `http://127.0.0.1:4701` | Sends the planned live headers, minus HSTS and `upgrade-insecure-requests` (`previewServer()` in `preview.mjs`) |
| Draft look | `data/preview/`, `http://127.0.0.1:4702` | Started by the first `POST preview`; ends with the panel. Not opened while another program holds the port (`lookOpen()` in `admin/server.mjs`) |
| Tests | Temporary folders | `sandbox()` in `tests/helpers.mjs` |
| Staging | **Not built** | No accounts or private data to separate; the preview and scan are the check before publishing |
| Production | `live/` -> GitHub -> Cloudflare Pages | Planned, not online |

`dist/` is not a production build: it may hold sample posts, and live ads are replaced by empty boxes (`build()`).

## 5. Module map

| File | Job |
|---|---|
| `build.mjs` | Content to finished files; writes only what changed |
| `preview.mjs` | Local web server for `dist/` |
| `admin/server.mjs` | Panel server: request guards, routes, starts build and tools |
| `admin/auth.mjs` | Password, one-time code, lockout, sessions, encrypted secrets |
| `admin/store.mjs` | Reads and writes posts, vacancies, history, trash (and back), log, backups; undo of a step for many rows |
| `admin/totp.mjs` | One-time codes (RFC 6238) |
| `admin/qr.mjs` | Draws the setup QR code locally |
| `admin/reset-login.mjs` | Sets a lost login aside; works only at this PC, with the panel closed |
| `admin/ui/` | Panel page, style and script |
| `src/lib/shape.mjs` | Shape number of the data (`SHAPE`, now 2) and the steps that bring older files up |
| `src/lib/content.mjs` | Post fields, limits, checks, loading |
| `src/lib/vacancies.mjs` | Vacancy fields, checks, joining rows with full posts |
| `src/lib/taxonomy.mjs` | Fixed lists: types, states, qualifications, link kinds, official and moved sites |
| `src/lib/util.mjs` | Escaping, slugs, dates (India time), safe links |
| `src/lib/markdown.mjs` | Small text format to HTML |
| `src/lib/headers.mjs` | CSP and other headers, for `_headers` and `.htaccess`; `_redirects`; pages without ads (`NO_AD_PATHS`) |
| `src/lib/seo.mjs` | Structured data |
| `src/lib/scan.mjs` | First half of the scan: known bad things, outside sites |
| `src/lib/strict.mjs` | Second half: allow-list of everything the generator may write |
| `src/lib/table.mjs` | Vacancy list as a table for Excel and back: columns, dates, formulas, unknown words |
| `src/lib/png.mjs` | Draws icons |
| `src/og-FormDarpan.png` | Picture for shared links, used only while the English name fits (`build()`) |
| `src/lib/roman.mjs`, `src/lib/black-window.mjs` | Hindi messages in Latin letters for the Windows console |
| `src/templates/layout.mjs`, `src/templates/parts.mjs` | Page frame, menu, ad slots; rows and other shared pieces |
| `src/templates/home.mjs`, `post.mjs`, `list.mjs`, `vacancies.mjs`, `pages.mjs` | Home and last-date, one post, archives, vacancy list, tools and text pages |
| `src/assets/app.js` | Every page: day counts, saved items, share, calendar file, service worker start |
| `src/lib/english.mjs` | Compares an English text with its Hindi one: days, months, numbers. Used by posts and vacancies |
| `src/assets/lookup.js` | Shared browser search, eligibility rule, row drawing |
| `src/assets/list.js`, `search.js`, `finder.js`, `saved.js` | Vacancy filters, search page, eligibility finder, saved list |
| `src/assets/age.js`, `photo.js`, `check.js` | Age calculator, photo resize, official-site checker |
| `src/assets/sw.js` | Offline copies |
| `src/assets/ads-first.js`, `ads.js` | Ad settings and slot filling; used only when ads are on |
| `src/assets/style.css` | All styles of the site |
| `tools/publish.mjs`, `tools/git.mjs` | Production build, scan, questions, push; safe git calls |
| `tools/check-live.mjs`, `tools/check-links.mjs` | Compare the online site with `live/`; open outside links |
| `tools/find-notices.mjs`, `src/lib/notices.mjs`, `admin/notices.mjs` | New notices of the district sites: the round, reading a page (pure text in, data out), the part of the panel. Nothing of it reaches the build |
| `tools/run-tests.mjs` | All test files, three at a time; writes `data/tests.json` only when every test passed and the program did not change meanwhile |
| `tools/check-screen.mjs` | Every link and button on phone and computer, in Edge or Chrome without a window; started by hand |
| `tools/check-access.mjs` | Small and wide screens, double-size letters, keyboard, names, headings, contrast by day and night; started by hand |
| `tools/check-panel.mjs` | The same for the panel, with the measuring of `check-access.mjs`: starts one on a throwaway copy with a login of its own, goes in by keyboard, opens every tab, the editors and the question before a post goes, and takes folders, port and browser away again. About a minute; started by hand. A short form of it runs in the test `access` |
| `tools/restore.mjs` | Open or apply a backup; refuses to apply while the panel is open |
| `tools/full-copy.mjs` | One encrypted file with code history, newest backup, log and the search tools of `08-Khoj/`, without the login; opens it again |
| `tests/` | Node's built-in test runner. `3-sab-test-chalayen.bat` starts `tools/run-tests.mjs`; `npm test` runs the same files but does not write `data/tests.json` |

Rules that exist twice and must change together:

- `canApply()` in `src/lib/taxonomy.mjs` and `src/assets/lookup.js`.
- The vacancy row: `row()` in `src/templates/parts.mjs` and `src/assets/lookup.js`.
- The keys of the vacancy file: `packed()` in `src/templates/parts.mjs` and `ROW` in `src/lib/strict.mjs`.
- State and qualification names in `src/lib/taxonomy.mjs` and `src/assets/lookup.js`.
- The stage of a post (open, last days, closed): `stage()` in `src/lib/content.mjs` and `count()` in `src/assets/app.js`.
- Government endings and the rule for old RRB addresses in `src/lib/taxonomy.mjs` and `src/assets/check.js`. The listed and moved sites themselves are written into the page from one list.
- The first part of every page address of our own: `RESERVED` in `src/lib/content.mjs` (test `safety`).
- A new tag, attribute or output file must be added to `src/lib/strict.mjs`, or publishing stops.

## 6. Failure modes

| Failure | What happens | What to do |
|---|---|---|
| Damaged post file | Build stops and names it; the panel still opens and lists it (`loadPosts()`) | Fix the file or restore a backup |
| Mistake in a published post | Whole build stops (`build()`) | Correct the post |
| Mistake in one vacancy row | Row is left out and named; the build goes on (`openVacancies()`) | Correct the row |
| Damaged `vacancies.json` | Build stops; the panel never writes over it (`vacRead()` in `admin/store.mjs`) | Restore a backup |
| Damaged `notices.json` | The panel says so; the next round puts it aside as `.kharab` and begins anew, showing notices put up in the last 30 days at most (`findNotices()`) | Nothing |
| District sites change their layout | The site is named as "opened, but its list was not understood", never as "nothing new" (`readSite()`) | Correct `src/lib/notices.mjs` |
| Data from a newer program | Refused with both numbers named (`raise()`) | Install the newer program |
| Mistake in `redirects.json`, or a text page missing from `NO_AD_PATHS` | Build stops and names it (`build()`). The panel itself writes only entries the build takes (`wayFor`, `reroute` in `admin/server.mjs`) | Correct the entry, or add the page |
| Vacancy changed elsewhere while open | 409, nothing is written (`vacAt()` in `admin/store.mjs`) | Reopen the list |
| Same post open in two tabs | The second save gets 409 and nothing is written (`POST save`, `rev`) | Copy the text, reopen the post |
| Post or vacancies removed by mistake | They lie in the trash | Put them back in the panel (`untrash()`); after a day a published post returns as a draft |
| Damaged login file | Panel refuses to start (`createAuth()`) | `6-password-bhool-gaye.bat` |
| Login file cannot be written, for example a full disk | The record from before goes on counting and the message says so (`put` in `admin/auth.mjs`) | Make room, do it again |
| Backup fails, or the second folder cannot be written | The page "आज" says so until a new copy arrives (`backupTrouble()` in `admin/store.mjs`) | Do what stands there, press the button |
| Node.js too old | `1-admin-kholen.bat`, the login and the full copy say so in words | Install the LTS version |
| Port 4700 in use | Panel does not start and warns against typing the password (end of `admin/server.mjs`) | Use the open panel, or restart the PC |
| Build or tool runs over 3 minutes | It is stopped and reported as failed (`run()` in `admin/server.mjs`) | Run it from the command line to see where it hangs |
| Scan finds a problem | Nothing is written to `live/` or sent (`publish()`) | Read the message; see [incident guide](../06-Security/03-hack-ho-jaye-to.md) |
| Site grows past 20000 files | Publish warns above 18000 and stops above 20000, the free limit of the planned host (`publish()`, `strictFiles()`) | Remove old posts or change the plan |
| Push rejected | Stops and warns of a possible account break-in (`publish()`). The live check still compares with the last real sending | Same guide |
| Bad version already online | Nothing automatic. The host is expected to keep older deployments | [Rollback steps](../03-Hosting/02-site-live-karne-ke-kadam.md) (not tested, site is not online) |
| PC lost | Site stays online but cannot be updated | Open the full copy on another PC: [backup and restore](../06-Security/04-backup-aur-wapsi.md) |
| Nobody publishes for days | Browser hides closed vacancies, new ones do not appear | Build and publish by hand; no automatic build exists |

## 7. Vendors and exit path

| Vendor | Used for | If it goes away |
|---|---|---|
| Node.js (24.7 or newer, `engines` in `package.json`) | Build, panel, tests | Nothing at run time: the published site needs no Node.js |
| Git | Sending `live/` | Upload the files by hand |
| GitHub (planned) | Private copy of finished pages only | Any git host, or direct upload |
| Cloudflare Pages (planned) | Serving files | Any static host. `_headers` serves Cloudflare and Netlify, `.htaccess` serves Apache and LiteSpeed (`cloudflareHeaders()`, `htaccess()`) |
| Domain registrar (none yet) | Address | Transfer rules in the [account list](../00-Yojana/03-khaton-ki-suchi.md) |
| Telegram (optional) | Posting to a channel | Leave the token empty |
| Google AdSense (off) | Income | Set ads to off |
| Cloudflare analytics (off) | Visit counts | Leave the token empty |

Content is plain JSON and Markdown, so it can be moved to another generator. Moving host: [steps](../00-Yojana/03-khaton-ki-suchi.md). Use the files in `live/` without `.git`, never `dist/` (section 4).

## 8. Decisions

The reasons come from the linked pages. "Would change it" is a suggestion for the next developer unless a source is named.

| # | Decision | Reason | Would change it |
|---|---|---|---|
| 1 | Static pages, no database server | Nothing to attack, no rent ([plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | Data that must be written by readers |
| 2 | Own generator, no packages | Plain code is enough, and a package's weakness cannot arrive here ([plan](../00-Yojana/01-kya-bana-rahe-hain.md), [comparison](../01-Research/07-technology-aur-hosting.md)). Known cost: no community behind it | A need that would take much more own code than a reviewed package |
| 3 | No Next.js, Tailwind, WordPress | Same two sources | As above, or a team that needs a hosted editor |
| 4 | Panel only on the owner's PC | It has no internet address, so nobody outside can open it ([README](../02-Website/README.md)) | A second editor in another place. That needs roles, hosting and a new security review |
| 5 | No reader accounts | Reading needs none, and data that is not held cannot be stolen ([plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | A paid mock test, if readers ask for it (listed there as future) |
| 6 | No payments, chatbot or comments | Nothing to sell; daily moderation and false information ([plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | Something to sell, through a trusted gateway |
| 7 | Cloudflare Pages through a private GitHub repository | No Cloudflare key on the PC, and history of each change ([research](../01-Research/07-technology-aur-hosting.md)) | Pages being closed or limited; the same page says `live/` can move to Workers |
| 8 | Only `live/` is sent, never code or `data/` | Login, backups and drafts stay on the PC ([README](../02-Website/README.md)) | Nothing foreseen |
| 9 | One file for all vacancies, one file per post | Rows are short and have no page of their own (`src/lib/vacancies.mjs`) | The limit of 3000 rows (`MAX_ROWS`); there were 1618 on 27 December 2026 |
| 10 | Allow-list scan before publishing | It refuses everything the generator would not write (`src/lib/strict.mjs`) | Nothing foreseen; extend the list with each template change |

New decisions: change [the plan](../00-Yojana/01-kya-bana-rahe-hain.md) first (its own rule), then the code, then this table.

## 9. Section 06 items that are not built

| Item | State |
|---|---|
| CI | Not built. No workflow files. Tests are started by hand; a changed program is not sent until they have passed on it |
| TypeScript, linter, formatter | Not built. They are packages or need them; some functions carry JSDoc comments |
| Lockfile | Not needed: no packages |
| `.env.example` | Not needed: the site code uses no secret environment variables. Settings are in `site.config.json`, secrets in the encrypted part of `data/admin.json` |
| Queues, cache server, autoscaling, failover | Not built: there is no server to scale |
| API versioning | Not built: panel page and server ship together |

Reproducible setup: install Node.js, open `02-Website`, run the files listed in its [README](../02-Website/README.md). On 27 December 2026 a development build of `5ff69dd` into a scratch folder completed on Node.js 26.15.1: 124 pages, 27 published posts, 1619 open vacancies, 150 files. The strict half of the scan found nothing in it. The test suite was not run for this document.

## 10. Known defects

None open on 27 December 2026. Defects of the release step are in [DEPLOYMENT, section 9](DEPLOYMENT.md), security findings in [SECURITY, section 4](SECURITY.md).

Fixed since the first version of this page:

| Defect | Now | Proof |
|---|---|---|
| A row compared by the owner (`h` in the data file) stopped publishing | `ROW` in `src/lib/strict.mjs` knows it | `safety`: "... a row the owner compared passes the scan" |
| Four page addresses were not reserved | All are in `RESERVED` | Test `safety`: "the first part of every page address of our own is reserved..." |
| A live build passed with empty owner details | `build()` stops and names the field | Test `safety`: "an empty owner, city or e-mail stops the live build..." |
| A post without `createdOn` gave a broken date | `build()` uses `updatedOn` or `checkedOn` | Same test |
| A post saved in two windows lost the first save | 409 when `rev` no longer matches | Test `admin`: "a published post: ... two windows do not undo each other..." |
| Endings such as `co.in` could be listed as official | `sharedHost` in `src/lib/content.mjs` refuses them, in the panel and in the build | Test `admin`: "a checked site can be taken out again ... endings anybody can buy never go in" |
| No way to remove an official site in the panel | `POST domain-remove` in `admin/server.mjs`, with a button in the settings; refused while a published post or an open vacancy needs the site | Same test |
| The panel saved an empty site name, owner name or city | `POST settings` refuses to empty what was filled | Test `admin`: "name, owner and city cannot be emptied once they are filled" |
| Settings were half saved when the backup folder was refused | The folder is checked before anything is written | Read in `POST settings`; test `harden` proves the refusal, not that the site settings stay as they were |
| A question to the owner named an old number of official sites | `publish()` counts the list | Read in the code; no test of its own |
