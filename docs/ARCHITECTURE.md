# Architecture

For the next developer or AI session. Covers requirement section 06 and the storage and panel design of 08 and 09. Fields, files and routes are in [DATA_AND_API.md](DATA_AND_API.md).

State on 27 December 2026: runs on the owner's PC only. Not online, no domain. Everything below about hosting is planned, and was not tested against a real host.

Line numbers are those of commit `ed2da76` on branch `master-prompt`; search for the function name if one no longer fits. **In progress in another session**, so not described here: trash restore, Excel import/export and bulk edit in the panel (a first part was merged in `ed2da76`), encrypted backups, a data version number, a data map, speed and load measurement, a test report.

## 1. In short

- Level 1 of section 06: a static site. A Node.js program turns JSON and Markdown files into HTML, CSS, JS and JSON files.
- No packages. `02-Website/package.json` lists none, and a production build refuses to run if any appear or if `node_modules` exists (`02-Website/build.mjs:41-44`).
- The only program with a login is the admin panel. It listens on `127.0.0.1` and `::1` only (`02-Website/admin/server.mjs:244`).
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

1. **Panel to files.** `POST save` cleans the post, checks it and writes one JSON file (`02-Website/admin/server.mjs:93-106`). Writes go to a temporary file that is then renamed (`02-Website/admin/store.mjs:12`). Published posts must pass every check; drafts may be saved with mistakes.
2. **Files to pages.** `build()` checks everything again and prepares all files in memory, so a failed page leaves the finished site on disk untouched (`02-Website/build.mjs:62-69`). Only changed files are written (`02-Website/build.mjs:149-169`).
3. **Scan.** `publish()` builds in production mode without writing (`02-Website/tools/publish.mjs:35`), then runs `scanFiles()` (`02-Website/tools/publish.mjs:39`). It looks for known bad things, then refuses any tag, attribute or file name the generator does not make (`02-Website/src/lib/strict.mjs:1-3`).
4. **Questions to the owner.** New outside sites, changed settings, changed program files, posts edited outside the panel, a sudden drop in open vacancies and a sudden change in page count need a confirmation code tied to exactly those questions. The first publish from a computer always asks. With nothing to ask, it goes on (`02-Website/tools/publish.mjs:46-64`).
5. **Live and hosting.** The scanned files are written to `live/`. With `--send` they are committed, git's copy is compared with them byte for byte, and only then pushed to `main` (`02-Website/tools/publish.mjs:66-81`). Cloudflare Pages is meant to pick them up from GitHub: [steps](../03-Hosting/02-site-live-karne-ke-kadam.md).
6. **Reader.** Pages work as plain files. Search and filters run in the browser on two JSON files. A service worker keeps up to 60 responses for offline use, plus an "offline" page (`02-Website/src/assets/sw.js:3-6`).

Because pages are built in advance, dates age. The browser recounts "days left" (`02-Website/src/assets/app.js:9-36`) and leaves out vacancies that are over (`02-Website/src/assets/lookup.js:55`). A new build is still needed for new content, printed counts and the sitemap.

## 3. Trust boundaries

| Boundary | What is not trusted | What guards it |
|---|---|---|
| Any website open in the owner's browser -> panel | Requests from other origins, DNS rebinding | Exact `Host` value, `Sec-Fetch-Site`, `Origin`, JSON content type, session cookie, CSRF header (`02-Website/admin/server.mjs:200-225`) |
| Person at the PC -> panel | Anyone without the login | Password and one-time code, lockout, 15 minute idle and 8 hour total session (`02-Website/admin/auth.mjs:10`, `02-Website/admin/auth.mjs:58-82`) |
| Typed text -> HTML | All content | Escaping in templates (`02-Website/src/lib/util.mjs:13-22`) and before Markdown (`02-Website/src/lib/markdown.mjs:5-15`) |
| Typed links -> readers | Unofficial or dead addresses | `officialKind()` and `movedTo()` (`02-Website/src/lib/taxonomy.mjs:58-78`). Post links of kind `syllabus` and `other`, and links in the text, may go to unofficial sites (`02-Website/src/lib/taxonomy.mjs:44`); publish asks about each new site |
| Content files edited outside the panel | Files changed by another program | Rechecked in the build; from the second publish on, they are named (`02-Website/tools/publish.mjs:57-58`) |
| `live/` -> GitHub | Extra or changed files, git hooks | Tree comparison and hooks switched off (`02-Website/tools/git.mjs:10-28`) |
| GitHub and host -> reader | A changed copy online | `check-live` compares served bytes and headers with `live/` (`02-Website/tools/check-live.mjs:18-55`). Each run checks the home page, the privacy page, all files that are not pages, and 10 random pages |
| Page content -> reader's browser | A script that got into a page in spite of the scan | Strict CSP (`02-Website/src/lib/headers.mjs:9-14`). It does not protect against the host, which sends the CSP itself |

Limits to know:

- Files under `content/` and most of `data/` are not encrypted. Anyone who can use the owner's Windows account can read or change them. Inside the login file, the one-time-code secret, the Telegram token and the log mark are encrypted (`02-Website/admin/auth.mjs:47`, `02-Website/admin/auth.mjs:97`).
- With ads on, pages that carry ads get a weaker CSP with no script list (`02-Website/src/lib/headers.mjs:15-18`). Other pages stay strict.
- There is one login and no roles.

Attack routes and incident steps are in [06-Security](../06-Security/01-shuruaati-suraksha.md) and the [security research](../01-Research/06-security-research.md).

## 4. Environments

| Environment | Where | Notes |
|---|---|---|
| Local | `dist/`, `http://127.0.0.1:4701` | Sends the planned live headers, minus HSTS and `upgrade-insecure-requests` (`02-Website/preview.mjs:13`) |
| Tests | Temporary folders | `02-Website/tests/helpers.mjs:7` |
| Staging | **Not built** | No accounts or private data to separate; the preview and scan are the check before publishing |
| Production | `live/` -> GitHub -> Cloudflare Pages | Planned, not online |

`dist/` is not a production build: it may hold sample posts, and live ads are replaced by empty boxes (`02-Website/build.mjs:34`, `02-Website/build.mjs:51`).

## 5. Module map

All paths are under `02-Website/`.

| File | Job |
|---|---|
| `build.mjs` | Content to finished files; writes only what changed |
| `preview.mjs` | Local web server for `dist/` |
| `admin/server.mjs` | Panel server: request guards, routes, starts build and tools |
| `admin/auth.mjs` | Password, one-time code, lockout, sessions, encrypted secrets |
| `admin/store.mjs` | Reads and writes posts, vacancies, history, trash, log, backups |
| `admin/totp.mjs` | One-time codes (RFC 6238) |
| `admin/qr.mjs` | Draws the setup QR code locally |
| `admin/reset-login.mjs` | Removes a lost login; works only at this PC |
| `admin/ui/` | Panel page, style and script |
| `src/lib/content.mjs` | Post fields, limits, checks, loading |
| `src/lib/vacancies.mjs` | Vacancy fields, checks, joining rows with full posts |
| `src/lib/taxonomy.mjs` | Fixed lists: types, states, qualifications, link kinds, official and moved sites |
| `src/lib/util.mjs` | Escaping, slugs, dates (India time), safe links |
| `src/lib/markdown.mjs` | Small text format to HTML |
| `src/lib/headers.mjs` | CSP and other headers, for `_headers` and `.htaccess` |
| `src/lib/seo.mjs` | Structured data |
| `src/lib/scan.mjs` | First half of the scan: known bad things, outside sites |
| `src/lib/strict.mjs` | Second half: allow-list of everything the generator may write |
| `src/lib/table.mjs` | Table text for Excel (in progress in another session) |
| `src/lib/png.mjs` | Draws icons |
| `src/og-FormDarpan.png` | Picture for shared links, used only while the English name fits (`build.mjs:139-140`) |
| `src/lib/roman.mjs`, `src/lib/black-window.mjs` | Hindi messages in Latin letters for the Windows console |
| `src/templates/layout.mjs`, `src/templates/parts.mjs` | Page frame, menu, ad slots; rows and other shared pieces |
| `src/templates/home.mjs`, `post.mjs`, `list.mjs`, `vacancies.mjs`, `pages.mjs` | Home and last-date, one post, archives, vacancy list, tools and text pages |
| `src/assets/app.js` | Every page: day counts, saved items, share, calendar file, service worker start |
| `src/assets/lookup.js` | Shared browser search, eligibility rule, row drawing |
| `src/assets/list.js`, `search.js`, `finder.js`, `saved.js` | Vacancy filters, search page, eligibility finder, saved list |
| `src/assets/age.js`, `photo.js`, `check.js` | Age calculator, photo resize, official-site checker |
| `src/assets/sw.js` | Offline copies |
| `src/assets/ads-first.js`, `ads.js` | Ad settings and slot filling; used only when ads are on |
| `src/assets/style.css` | All styles of the site |
| `tools/publish.mjs`, `tools/git.mjs` | Production build, scan, questions, push; safe git calls |
| `tools/check-live.mjs`, `tools/check-links.mjs` | Compare the online site with `live/`; open outside links |
| `tools/check-screen.mjs`, `tools/check-access.mjs` | Layout check and accessibility check in Edge; started by hand |
| `tools/restore.mjs` | Open or apply a backup |
| `tests/` | Node's built-in test runner; started by `3-sab-test-chalayen.bat` |

Rules that exist twice and must change together:

- `canApply()` in `02-Website/src/lib/taxonomy.mjs:37` and `02-Website/src/assets/lookup.js:15`.
- The vacancy row in `02-Website/src/templates/parts.mjs:48` and `02-Website/src/assets/lookup.js:60`.
- State and qualification names in `02-Website/src/lib/taxonomy.mjs:14-34` and `02-Website/src/assets/lookup.js:10-14`.
- The stage of a post (open, last days, closed) in `02-Website/src/lib/content.mjs:175` and `02-Website/src/assets/app.js:11-17`.
- Official and moved sites in `02-Website/src/lib/taxonomy.mjs:58` and `02-Website/src/assets/check.js:1`.
- A new tag, attribute or output file must be added to `02-Website/src/lib/strict.mjs`, or publishing stops.

## 6. Failure modes

| Failure | What happens | What to do |
|---|---|---|
| Damaged post file | Build stops and names it; the panel still opens and lists it (`02-Website/src/lib/content.mjs:161-172`) | Fix the file or restore a backup |
| Mistake in a published post | Whole build stops (`02-Website/build.mjs:53`) | Correct the post |
| Mistake in one vacancy row | Row is left out and named; the build goes on (`02-Website/src/lib/vacancies.mjs:71-80`) | Correct the row |
| Damaged `vacancies.json` | Build stops; the panel never writes over it (`02-Website/admin/store.mjs:106`) | Restore a backup |
| Vacancy changed elsewhere while open | 409, nothing is written (`02-Website/admin/store.mjs:108`) | Reopen the list |
| Same post open in two tabs | The last save wins without a warning; the earlier file is kept in history (`02-Website/admin/store.mjs:30-35`) | Open the older version in the panel |
| Damaged login file | Panel refuses to start (`02-Website/admin/auth.mjs:27`) | `6-password-bhool-gaye.bat` |
| Port 4700 in use | Panel does not start and warns against typing the password (`02-Website/admin/server.mjs:275`) | Use the open panel, or restart the PC |
| Build or tool runs over 3 minutes | It is stopped and reported as failed (`02-Website/admin/server.mjs:257-264`) | Run it from the command line to see where it hangs |
| Scan finds a problem | Nothing is written to `live/` or sent (`02-Website/tools/publish.mjs:43`) | Read the message; see [incident guide](../06-Security/03-hack-ho-jaye-to.md) |
| Site grows past 20000 files | Publish warns above 18000 and stops above 20000, the free limit of the planned host (`02-Website/tools/publish.mjs:44`, `02-Website/src/lib/strict.mjs:98`) | Remove old posts or change the plan |
| Push rejected | Stops and warns of a possible account break-in (`02-Website/tools/publish.mjs:79`) | Same guide |
| Bad version already online | Nothing automatic. The host is expected to keep older deployments | [Rollback steps](../03-Hosting/02-site-live-karne-ke-kadam.md) (not tested, site is not online) |
| PC lost | Site stays online but cannot be updated | [Backup and restore](../06-Security/04-backup-aur-wapsi.md) |
| Nobody publishes for days | Browser hides closed vacancies, new ones do not appear | Build and publish by hand; no automatic build exists |

## 7. Vendors and exit path

| Vendor | Used for | If it goes away |
|---|---|---|
| Node.js (22 or newer, `02-Website/package.json:7`) | Build, panel, tests | Nothing at run time: the published site needs no Node.js |
| Git | Sending `live/` | Upload the files by hand |
| GitHub (planned) | Private copy of finished pages only | Any git host, or direct upload |
| Cloudflare Pages (planned) | Serving files | Any static host. `_headers` serves Cloudflare and Netlify, `.htaccess` serves Apache and LiteSpeed (`02-Website/src/lib/headers.mjs:46-74`) |
| Domain registrar (none yet) | Address | Transfer rules in the [account list](../00-Yojana/03-khaton-ki-suchi.md) |
| Telegram (optional) | Posting to a channel | Leave the token empty |
| Google AdSense (off) | Income | Set ads to off |
| Cloudflare analytics (off) | Visit counts | Leave the token empty |

Content is plain JSON and Markdown, so it can be moved to another generator. Moving host: [steps](../00-Yojana/03-khaton-ki-suchi.md). Use the files in `live/` (without `.git`), not `dist/` as that page says; the reason is in section 4 above.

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
| 9 | One file for all vacancies, one file per post | Rows are short and have no page of their own (`02-Website/src/lib/vacancies.mjs:1-2`) | The limit of 3000 rows (`02-Website/src/lib/vacancies.mjs:12`); there were 1618 on 27 December 2026 |
| 10 | Allow-list scan before publishing | It refuses everything the generator would not write (`02-Website/src/lib/strict.mjs:1-3`) | Nothing foreseen; extend the list with each template change |

New decisions: change [the plan](../00-Yojana/01-kya-bana-rahe-hain.md) first (its own rule), then the code, then this table.

## 9. Section 06 items that are not built

| Item | State |
|---|---|
| CI | Not built. No workflow files. Tests are started by hand |
| TypeScript, linter, formatter | Not built. They are packages or need them; some functions carry JSDoc comments |
| Lockfile | Not needed: no packages |
| `.env.example` | Not needed: the site code uses no secret environment variables. Settings are in `site.config.json`, secrets in the encrypted part of `data/admin.json` |
| Queues, cache server, autoscaling, failover | Not built: there is no server to scale |
| API versioning | Not built: panel page and server ship together |

Reproducible setup: install Node.js, open `02-Website`, run the files listed in its [README](../02-Website/README.md). On 27 December 2026 an in-memory development build of `ed2da76` completed on Node.js 26.15.1: 124 pages, 27 published posts, 1619 open vacancies. The full test suite was not run for this document.

## 10. Known defects

Found while writing this, not fixed here. Numbers 1 to 4 and 6 were confirmed by running the functions named, not the panel server; the others by reading.

1. **Four page addresses are not reserved.** `02-Website/src/lib/content.mjs:88` misses `exam-calendar`, `asli-site`, `accessibility` and `offline`. A post with one of these slugs passes every check, then stops the whole build at `02-Website/build.mjs:67`.
2. **Blank owner details pass.** `02-Website/admin/server.mjs:155` accepts an empty site name, owner name or city, and `02-Website/build.mjs:28` only looks for `CHANGE-ME`. A production build with all three empty succeeded and the scan found no problem.
3. **Posts without `createdOn` pass.** `02-Website/src/lib/content.mjs:156` checks the date only if it is filled. A hand-made file then gives `Invalid Date` in the feed (`02-Website/build.mjs:126`) and a broken date in structured data (`02-Website/src/lib/seo.mjs:14`). Posts saved in the panel always have the date (`02-Website/admin/server.mjs:103`).
4. **Too-wide official domains.** `02-Website/admin/server.mjs:147` accepts endings such as `co.in`. Every site under it then counts as official (`02-Website/src/lib/taxonomy.mjs:61`). The panel also has no route to remove a domain.
5. **Settings half saved.** `02-Website/admin/server.mjs:168` writes the site settings before line 170 checks the backup folder. With a network folder the owner sees an error, but the site settings are already changed and the log has no entry.
6. **Post saves have no conflict check**, unlike vacancies (section 6).
7. **Old number in a safety question.** `02-Website/tools/publish.mjs:54` says 17 official sites came with the program; `02-Website/official-domains.json` has 382.
