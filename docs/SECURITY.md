# Security

For the next developer or AI session. Checked on 27 December 2026 against commit `5ff69dd` of branch `master-prompt`, plus one change to `tools/publish.mjs` that was not yet committed (separate memories for prepared and sent). What batch `khep-2` touched (login, password, log, backup notice, list of official sites, source rule, full copy) was read again on commit `9641282`. Covers sections 11, 12 and 13 of the [requirement source](MASTER_PROMPT.md).

**No independent professional security audit has been done.** This is a self-review of the source by an AI session, not a penetration test, a certification or a claim of ASVS conformance. Likelihood and impact are judgements, not measurements. The site is not online, so nothing about the live host (TLS, headers as served, DNS, WAF) is verified.

**How to read the references.** Code is cited as file and function, because line numbers go stale. Paths that start with `src/`, `admin/`, `tools/` or `tests/`, and `build.mjs`, `preview.mjs`, `site.config.json` and `package.json`, are in `02-Website/`. A test is cited as test file and the start of its name: `auth`: "sessions end" is in `tests/auth.test.mjs`. A cited test exists; section 7 says which ones were run here.

Not repeated here:

| Subject | Where |
|---|---|
| Roles, pages, post and vacancy fields | [00-Yojana/04-dhaancha.md](../00-Yojana/04-dhaancha.md) |
| Whose data is where, for how long, how it is erased | [05-Legal/04-data-ka-naksha.md](../05-Legal/04-data-ka-naksha.md) |
| Panel against OWASP ASVS 5.0.0, point by point | [06-Security/05-asvs.md](../06-Security/05-asvs.md) |
| Panel routes and files | [DATA_AND_API](DATA_AND_API.md) |

## 1. What is being protected

### Assets

| Asset | Where | Why it matters |
|---|---|---|
| Correct notices, dates and official links | `02-Website/content/`, `02-Website/official-domains.json` | A false apply link can send a reader to a fraud site |
| Owner's accounts: e-mail, domain, Cloudflare, GitHub, Google | Outside the code; [account list](../00-Yojana/03-khaton-ki-suchi.md) | Any one of them can replace or take down the site |
| Panel login, one-time-code secret, Telegram token | `02-Website/data/admin.json` (secrets sealed by `seal` in `admin/auth.mjs`) | Control of content and channel |
| Generator and tools | `src/`, `tools/`, `admin/`, `build.mjs` | A change here changes every page |
| Backups, trash, old versions, activity log | `02-Website/data/`, kept out of git by `.gitignore` | Recovery and evidence |
| Full copy | USB stick, encrypted | Recovery when the PC is lost |

### Actors

| Actor | Can do today |
|---|---|
| Reader | Read static pages only |
| Owner | The only panel user |
| Internet attacker | Attack the accounts, the host, or the owner by phishing; the panel is not reachable from outside |
| Hostile website open in the owner's browser | Send requests to loopback addresses |
| Malware or another Windows account on the owner's PC | Read or change files directly, below the panel's checks |
| Holder of an expired official domain | Receive readers from an old link |
| Finder or thief of the USB stick | Read the daily backups on it, try passwords on the full copy, swap the opener program (V-14) |
| Ad or analytics supplier, once switched on | Run its script on some pages |

### Attack surface

| Entry point | Exposure |
|---|---|
| Static site | Not online. No server code, database, login, upload or comment |
| Admin panel, port 4700 | Loopback only, under its own secret host name: `createAdmin` in `admin/server.mjs` |
| Local preview, port 4701 | Loopback only, read only, checks Host: `previewServer` in `preview.mjs` |
| Preview of one draft, port 4702 | Same server, opened by the panel route `POST preview`. **Needs no login**: once opened, any program on the PC can read that draft until the panel is closed. Nothing secret is in it. If another program already sits on the port, the panel gives no address and says so: the answer to a fresh question must come from its own server (`lookOpen` in `admin/server.mjs`). Proof: `admin`: "a draft is not opened when another program" |
| Table from Excel | Pasted text, after login only: `compare` in `admin/server.mjs`, `readTable` in `src/lib/table.mjs` |
| Command tools and `.bat` files | Whoever can use the PC |
| Outgoing: weekly link check | Opens addresses found in content: `checkLinks` in `tools/check-links.mjs` |
| Outgoing: daily round over the district sites | Hosts from `district-sites.json` only, government endings only: `findNotices` in `tools/find-notices.mjs`. Says a true program name and nothing about the owner or this project |
| Outgoing: Telegram | One fixed host: route `POST telegram` in `admin/server.mjs` |
| Outgoing: comparing the live site | Our own address with its `www` name, over http and https, or a trial address on `pages.dev` or `hostingersite.com`: `checkLive` in `tools/check-live.mjs` |
| Outgoing: git push and fetch in `live/` | `publish` in `tools/publish.mjs`, `checkLive` |

### Trust boundaries

```
Reader's browser  <--1--  Host (planned: Cloudflare)  <--2--  GitHub  <--3--  Owner's PC
                                                                              panel and tools
Owner's browser   --4-->  panel (loopback, HTTP)      --5-->  files in 02-Website
Panel and tools   --6-->  official sites, Telegram
```

1. Host to reader: TLS and headers. Not live.
2. GitHub to host: whoever controls GitHub controls the site.
3. PC to GitHub: the scan and the byte comparison sit here.
4. Browser to panel: Host, Origin, session and CSRF checks sit here.
5. Panel to disk: the panel checks what passes through it, but any program with file access can go round it. `publish` compares fingerprints to notice this.
6. Replies from outside are untrusted; control characters are removed before display (`plain` in `src/lib/util.mjs`).

## 2. Threats

| Threat | Likelihood | Impact | Control | Test | Residual risk |
|---|---|---|---|---|---|
| **A01 Broken access control**: panel functions without login, path traversal | Low | High | `handler` in `admin/server.mjs` asks for a session before any route and serves only named routes; `isSlug` in `src/lib/util.mjs`; `VERSION_RE` and `TRASH_RE` in `admin/store.mjs` | `admin`: "odd addresses, methods"; `vacancies-admin`: "nothing works without a login" | One user, so no object-level rules. File access goes round the panel |
| **A01 CSRF and DNS rebinding** from a hostile page | Medium | High | `handler`: exact Host, Sec-Fetch-Site, Origin, JSON only, CSRF token, `SameSite=Strict` cookie | `admin`: "requests from other websites"; `harden`: "the panel answers only under its own secret name" | Low |
| **A01 SSRF** through the link check | Low | Low | `viaFetch` and `runCurl` in `tools/check-links.mjs` follow redirects only to the same or an official host; `publicUrl` in `src/lib/util.mjs` refuses bare IP addresses and home-network names | `links`: "a link that ends on somebody else's site"; `safety`: "addresses of a home network" | A public name that resolves to a private address is not detected (V-06) |
| **Hostile or broken-into district site** read by the finder | Medium | Low | `page` in `tools/find-notices.mjs`: https only, at most 5 forwardings, each stop official and not on the list of taken-over names, 3 MB per page and 200 s per site; `src/lib/notices.mjs` cuts and cleans text, the panel shows it as text, links pass `safeLinks()` when stored notices are shown; nothing becomes a vacancy without the form | `notices`: "foreign text and addresses", "a page made to keep us busy", "only links of official sites" | A forged notice on a real government site looks real; the owner reads it before use |
| **A02 Misconfiguration**: missing headers, unfinished settings online | Medium | Medium | Headers come from one file, `src/lib/headers.mjs`; `build` refuses placeholders and empty owner details, and the panel does not let a filled name, owner or city be emptied (`POST settings`); `strictFiles` in `src/lib/strict.mjs` refuses changed side files | `core`: "security headers are strict"; `build`: "live build refuses"; `safety`: "an empty owner, city or e-mail"; `strict`: "hidden redirects"; `admin`: "name, owner and city cannot be emptied" | Host settings are not verified |
| **A03 Supply chain**: poisoned package | Low | High | No packages; `build` for live stops if any appear | `publish`: "publishing asks when many pages vanish; outside packages are refused" | Node.js, Git, Windows and the browser are trusted and updated by hand |
| **A03 Supply chain**: our own program changed | Medium | High | `identity` in `tools/publish.mjs` takes fingerprints of programs, `.bat` files and policy pages; `publish` asks about a change, does not count a yes given while only preparing, and refuses to send a program whose tests have not passed | `publish`: "publishing asks when a setting"; `safety`: "a changed program is asked about", "a yes given while preparing does not count" | The checker and its records, the note that the tests passed included, lie on the same PC as the files it checks |
| **A04 Cryptographic failures**: stolen `admin.json` | Medium | High | Argon2id, 64 MiB, 3 passes (`ARGON` in `admin/auth.mjs`); AES-256-GCM with a fresh IV (`seal`). A login made earlier keeps scrypt until the password is changed | `auth`: "a new login uses Argon2id", "file on disk holds no readable secret" | Guessing a weak password offline also opens the one-time-code secret, which is sealed with the password key |
| **A05 Injection**: XSS from content | Medium | High | `html` and `esc` in `src/lib/util.mjs` escape by default; `md` in `src/lib/markdown.mjs` escapes first; `strictCsp`; allow-list `TAGS` in `src/lib/strict.mjs` | `pages`: "hostile text in every field"; `core`: "text from a post can never become HTML"; `publish`: "the scan finds every kind of planted code" | Weaker CSP on ad pages if ads go live (V-04) |
| **A05 Injection**: commands | Low | High | `run` in `admin/server.mjs`: fixed program, `shell: false`; only a 12-digit hex code is passed on | `admin`: "going live asks the owner" | Low. No database, so no SQL injection |
| **A05 Injection**: formulas in the Excel file | Low | Medium | `cell` in `src/lib/table.mjs` puts an apostrophe before a cell that starts like a formula | `vacancies-admin`: "table for Excel: every field comes back unchanged" | Low |
| **A06 Insecure design**: fake or look-alike official link | Medium | High | `MUST_BE_OFFICIAL` and `officialKind` in `src/lib/taxonomy.mjs`, used by `checkPost` and `checkVacancy`; a post needs at least one source on an official or listed site (`checkPost`); endings that anybody can buy under (`co.in`) and hosts where anybody can put up a page, form or file (Google Docs, Telegram, `github.io`, Amazon storage and the like, with every name below them) are refused by the panel and again by the build, should one stand in the file (`sharedHost` in `src/lib/content.mjs`); `publish` asks about new outside sites | `core`: "official address check cannot be fooled", "a private site alone is no source"; `admin`: "a checked site can be taken out again", "hosts on which anybody can publish", "the build stops when such a host"; `publish`: "publishing: clean site goes" | The list of such hosts is our own and cannot be complete. The build asks it only while checking a published post. A human can approve a wrong site, and an approved host is remembered. A wrong entry can be taken out in the panel (`POST domain-remove`), once no published post or open vacancy needs it |
| **A06 Insecure design**: a wrong bulk change or import | Medium | Medium | Compare first, right count needed, all or nothing, backup before it, undo: `together` and `compare` in `admin/server.mjs`, `manyVacancies` and `undoMany` in `admin/store.mjs`. The server names the site of the notice and of the form for every new line, and marks one that is neither official nor on the checked list (`sites`) | `vacancies-admin`: "many rows at once", "Excel to the list", "screen: every new line of a table" | A wrong value the owner confirms is saved |
| **A06 Expired or moved official domain** | Medium | High | `checkLinks`, started by hand once a week; `MOVED` in `src/lib/taxonomy.mjs` | `links`: "a link that ends on somebody else's site", "old addresses are refused" | Harm between two checks |
| **A07 Authentication failures**: guessing, credential stuffing | Low | High | Password and one-time code, lock from the fifth failure, a code works once: `prove` in `admin/auth.mjs`, the same check for the login and for changing the password; `verify` in `admin/totp.mjs` | `auth`: "login needs both password and code", "repeated guesses lock the login", "a new password needs the one-time code too" | Someone at the PC can reset the login (V-07) |
| **A07 Session hijacking** | Low | High | 15 minutes idle, 8 hours total (`session`); a new login ends the older one (`login`); only the hash of the id is kept (`start`); `__Host-`, Secure, HttpOnly cookie | `auth`: "sessions end by themselves", "login needs both password and code" | Malware in the browser |
| **A08 Integrity failures**: extra or changed file in what is sent | Low | High | `scanFiles` before writing; `compareTree` before and after the push; hooks off (`SAFE` in `tools/git.mjs`); `plantedIn` stops on foreign git settings, also before the live check starts git | `publish`: "real git: hooks and hidden files", "what git sends is what was checked"; `safety`: "a sending that fails", "a second git settings file" | `plantedIn` accepts only the settings our own setup writes |
| **A08 Crafted backup** | Low | High | `readBackup` and `checkFiles` in `admin/store.mjs`: fingerprint, name list, shape, data version | `harden`: "restore refuses an empty, half or damaged backup", "a network folder in the settings file" | The fingerprint of a daily backup finds damage, not forgery: it has no key. The full copy is authenticated by its password (`unseal` in `tools/full-copy.mjs`) |
| **A09 Logging and alerting failures** | Medium | Medium | Chained log (`log` in `admin/store.mjs`); its end is kept in the encrypted login file (`anchor` in `admin/server.mjs`); refused requests are logged, at most 20 an hour (`stopped`; wrong names apart, `strayed`), and so are tries that failed because the login file could not be written (`halted`); tries during a lock give one line at the first and one with their number afterwards (`failed`, `heldEnd`); wrong codes of the first set-up are logged too (`guess`), those from the window at most 11 lines per start | `harden`: "a cut, replaced or deleted activity log"; `admin`: "refused requests are written down", "tries during a lock" | No automatic alert; a wrong Host is not logged (V-08) |
| **A10 Exceptional conditions**: half-finished build, damaged file | Medium | Medium | `build` makes all pages in memory first; `writeSafe` replaces panel files by rename; if the login file cannot be written, the record from before goes on counting and the owner is told (`put` in `admin/auth.mjs`); a failed backup stays on the first page (`backupTrouble` in `admin/store.mjs`); what the computer itself reports shows only a number (`ours`, `handler`); if only the log line or its mark cannot be written, the finished work is answered as done, with a separate notice (`asides`) | `build`: "the build stops instead of publishing"; `vacancies-admin`: "a damaged or full file"; `admin`: "the same message goes to Telegram once", "a backup that did not reach the second folder", "work that is done is never answered as", "login and a new password succeed with a log that is locked", "what the computer itself reports"; `auth`: "when the login file cannot be written" | A post that breaks a rule stops the whole build; the old site stays |
| **Clickjacking** | Low | Medium | `frame-ancestors 'none'` in `strictCsp`, `ADS_CSP` and the panel's `CSP` | `core`: "security headers are strict"; `admin`: "odd addresses, methods" | Low |
| **Account takeover or phishing of the owner** | Medium | High | Written steps: [first security steps](../06-Security/01-shuruaati-suraksha.md) | None possible in code | Whether these are done is not verified |
| **Hacked host serving other pages** | Low | High | `checkLive` asks for each page in four ways and compares GitHub with what was sent; started by hand | `publish`: "live check: same site passes", "live check: a page shown only to Google" | Ten random pages per run, besides home, privacy and all files that are not pages; a page added only at the host under a new address is not found |
| **DDoS, scraping, bots** | Medium | Medium | Static files only. Protection is left to the planned host | None | Not verified. `robots.txt` is only a request |
| **Malicious upload** | None | - | No upload exists. The photo tool works inside the browser (`src/assets/photo.js`) | None | - |
| **Malware on the owner's PC** | Medium | High | Separate user, updates and folder lock are owner steps in [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | None possible in code | Updates and folder lock done on 27 December 2026 (V-09); the separate user is not set up. Still the largest remaining risk |

### OWASP API Security

The only API is the panel's local one.

| Risk | State |
|---|---|
| Object, function and property authorization | One owner has every right. Unknown fields are dropped by `cleanPost` and `cleanVacancy` |
| Resource consumption | Body limit 600 KB; 4 MB for a table, only after login (`MAX_BODY`, `MAX_TABLE`); 1,000 rows in one step (`MANY`); request time limits in `createAdmin`; child programs stop after 3 minutes (`run`). No general rate limit after login |
| Inventory | All routes are in the object `api` in `admin/server.mjs`, except `hello`, `setup-start`, `setup-finish`, `login` and `logout`, which are in `handler` |
| Third-party API | Telegram only: fixed host, no redirects, 15-second limit |

## 3. ASVS 5.0

The list is [06-Security/05-asvs.md](../06-Security/05-asvs.md): version 5.0.0, Level 1, for the panel, chapters V1, V2, V3, V6, V7 and V8. Its result is **43 points: 35 yes, 4 partly, 0 no, 4 not applicable**; the table was recounted for this file and matches. Partly met are 6.2.4, 6.2.5, 6.2.8 (the last two on purpose) and 3.4.1. **No level is claimed**, because 15 Level 1 points in other chapters have not been compared.

V6 after batch `khep-2`: 6.2.3 asks for the old and the new password, and here also for the one-time code. 6.2.4 stays partly met: weak passwords are refused by rules and by our own word lists, not by comparing with the 3,000 most common ones (V-13). 16.3.1 (Level 2, outside the count) is met now: failed logins, tries during a lock and wrong set-up codes are logged.

What is known about the chapters that list leaves out. This is an overview, not a point-by-point comparison:

| Chapter | State | Gap |
|---|---|---|
| V4 API and Web Service | Panel only. Host, method and content type checked in `handler`. No GraphQL or WebSocket | None known |
| V5 File Handling | No upload. Fixed file names, restore checks in `checkFiles`; table import takes text only | None known |
| V9, V10 Tokens, OAuth | Not used | - |
| V11 Cryptography | Standard Node functions, secure random, constant-time compare: `admin/auth.mjs`, `tools/full-copy.mjs`. A Node.js without Argon2id (before 24.7) is told so before a try is counted or a password asked (`oldNode`, `needArgon`); there is no weaker second method for the full copy. Proof: `auth`: "a Node.js without Argon2id", `publish`: "the full copy on a Node.js older than 24.7"; both only imitate the old version | No crypto inventory apart from section 2 |
| V12 Secure Communication | `build` requires https for the live address; HSTS rises in steps (`HSTS` in `src/lib/headers.mjs`) | TLS not verified. The panel is plain HTTP on loopback |
| V13 Configuration | `build` for live refuses unfinished settings; secrets kept out of git, checked by `safety`: "no key, password file" | Host settings not verified |
| V14 Data Protection | [Data map](../05-Legal/04-data-ka-naksha.md) exists; panel replies are not stored (`no-store`); private tools are not kept offline (`NEVER` in `src/assets/sw.js`) | V-10 |
| V15 Secure Coding and Architecture | No packages; builds and releases run one at a time (`building` in `admin/server.mjs`) | No CI. Node.js is not pinned: `>=24.7` in `package.json`; each release records the version it ran on |
| V17 WebRTC | Not used | - |

Beyond Level 1: changing the password asks for the old password and the one-time code or a recovery code (`changePassword`), counts wrong tries with those of the login, and ends all sessions. Outside scripts for ads and analytics carry no integrity hash (`src/templates/layout.mjs`); both are off.

## 4. Vulnerability register

Only items found in the code or already written in our guides. No CVE is recorded: Gitleaks and Semgrep ran on 27 December 2026 ("Outside scanners") and named none, and there are no packages that could carry one. "Reproduced" means shown with a small script in a temporary folder on 27 December 2026.

**Fix by** names a milestone, not a date: the milestones are proposals, and the owner has not set dates.

| ID | Item | Severity | Evidence | Mitigation until fixed | Fix | Fix by | Status |
|---|---|---|---|---|---|---|---|
| V-01 | Four of our own page addresses were not reserved; a post with such a slug stopped every build | Low | Reproduced before the fix | - | `RESERVED` in `src/lib/content.mjs`. Proof: `safety`: "the first part of every page address of our own is reserved" | Done | **Fixed** |
| V-02 | Git settings planted in `live/` through `config.worktree`, `pushurl` or a `.git` that points elsewhere were not noticed | Low (needs write access to the folder, which already allows changing our tools) | Reproduced before the fix | - | `plantedIn` in `tools/git.mjs`, used by `publish` and `checkLive`. Proof: `safety`: "a second git settings file or another push address" and "a sending that fails" | Done | **Fixed**; the list of bad settings became a list of allowed ones, see V-12 |
| V-03 | Restoring a backup while the panel was open broke the log chain and gave a false tampering alarm | Low | Reproduced before the fix | - | `tools/restore.mjs` stops if `panelOpen` finds the panel. Proof: `safety`: "restoring sees an open panel" covers `panelOpen`; that the command obeys it was only read | Done | **Fixed** |
| V-04 | If ads go live, post pages get a CSP without a script list, so CSP no longer limits scripts there | Medium when ads are on; none today | `ADS_CSP` in `src/lib/headers.mjs`; `ads.mode` is `off` in `site.config.json` | Pages without ads stay strict: `headersFor` | None with ready-made pages; reasons in [research 06](../01-Research/06-security-research.md) | Decide before ads are switched on | Accepted in the design |
| V-05 | The program fingerprint left out `preview.mjs`, `package.json` and the `.bat` files | Low | Found by reading | - | `identity` in `tools/publish.mjs`. `publish`: "publishing asks when a setting" proves the question for a file in `src/`; for these files it was only read | Done | **Fixed** |
| V-06 | The link check opened private network addresses found in content | Low (the owner writes the content) | Found by reading | Read links before publishing | `publicUrl` in `src/lib/util.mjs`. Proof: `safety`: "addresses of a home network". Public names that resolve to a private address are still opened | Done | **Fixed**; the rest accepted |
| V-07 | Anyone using the owner's Windows session can reset the panel login without the old password | Medium | `admin/reset-login.mjs` | Screen lock; a reset is logged and does not open the sealed secrets | None without losing recovery | - | Accepted by design |
| V-08 | Log gaps: requests with a wrong Host are not logged; the number of tries during a lock is lost if the panel window is closed before the lock ends; work done while the log file cannot be written leaves no line, only a notice on the screen; no alert is sent; the log is not in the daily backup | Low | `handler` in `admin/server.mjs`, `backup` in `admin/store.mjs` | A changed log is reported at login; the full copy holds the log | Refused cross-site and wrong-CSRF requests, tries during a lock and wrong set-up codes are logged. Since 27 December 2026 also: a request under a wrong Host, without the foreign name and with 20 lines an hour of its own; tries during a lock at the 1st, 10th, 100th and so on, so that a closed window loses little; a copy of the log beside every daily backup, also in the second folder. Proof: `admin`: "a request under a wrong name", "tries during a lock and wrong codes", "refused requests are written down". Left: work done while the log file cannot be written has only a notice on the screen; no alert is sent; lines after the last logged-in request can be cut off while the panel is closed | Done | **Fixed** but for the named rest, accepted |
| V-09 | Owner's PC: missing Windows updates, and every Windows account can change the project folder | High | Found on 26 December 2026: [06-Security/01](../06-Security/01-shuruaati-suraksha.md), parts 1 and 3. Rechecked on 27 December 2026: build 19045.7943 with KB5143583, and only the owner's account, SYSTEM and Administrators have rights | Steps in that guide | Owner | Done | **Closed** on 27 December 2026; updates are looked at monthly |
| V-10 | Daily backups are plain JSON, also in the second folder on the USB stick | Low (content and settings, not the login) | `backup` in `admin/store.mjs` | Keep the stick locked away | The weekly full copy is encrypted: Argon2id and AES-256-GCM in `tools/full-copy.mjs`. Proof: `publish`: "the locked full copy". The plain daily copy is accepted: it holds content that is or will be public, settings and the activity log, never the login, a key or a token (`admin`: the copies are searched for them). The panel no longer proposes Google Drive for it, only a stick that is locked away | Done | Accepted on 27 December 2026 |
| V-11 | Links in posts to plain `http://` official pages are allowed with a warning, so the target page can be altered on the way | Low | `checkPost`. No link, source or vacancy row in `content/` uses `http://` today | Prefer https; vacancy rows require it (`checkVacancy`) | Owner's decision per link | - | Accepted |
| V-12 | A `[protocol]` section or an `ext::` address in `live/.git/config` could make git start another program, and a changed address was not noticed | Low (same access as V-02) | Reproduced before the fix | - | `GIT_ALLOW_PROTOCOL` in `runGit` allows only https and local folders; `plantedIn` refuses the section; `publish` asks when `originOf` differs from the last sending. Proof: `safety`: "git speaks only https ...", "a sending that fails ...". Two section names on one line and a second `url` got past it until the final audit; now only the settings of our own setup are accepted (`audit`: "only the settings of our own setup") | Done | Fixed |
| V-13 | A new password is not compared with the 3,000 most common passwords (ASVS 6.2.4). Rules and our own lists stand in: 70 common words, about 950 names, places, gods, slogans and exam words in two scripts, rows of keys, also two rows taken in turn (1a2s3d), counting in Latin and Hindi digits, repeated pieces and blocks of one sign, and about 390 well-known phrases, also with digits put between the words, in two scripts ("correcthorsebatterystaple", "maytheforcebewithyou", "सारे जहाँ से अच्छा"; `PHRASES`). The new password may not be the old one. No outside list of leaked passwords is used | Low (12 characters, one-time code and lock also apply) | `COMMON`, `PHRASES`, `NAMES`, `NAMES_HI`, `WALKS` and `passwordProblem` in `admin/auth.mjs`; probe on 27 December 2026. `auth`: "weak passwords are refused by kind", "names, gods, slogans", "a well-known phrase is no password", "the old password is no new one" | Four or five unrelated words of your own | Add an outside list; it is a file from the internet, so the owner decides | When the owner wants it | Partly fixed |
| V-14 | The program that opens the full copy lies unprotected beside it on the USB stick. Someone who had the stick could swap it and learn the password when it is next used | Low | Found by reading: `fullCopy` in `tools/full-copy.mjs` writes `kholne-wala` | Keep the stick locked away. After it was out of your hands, open the copy with the program on the PC, or from another trusted copy | Since 27 December 2026 every copy prints a fingerprint of the opener for the paper with the password; a line of PowerShell in 06-Security/04 gives the same on a new computer, before the password is typed. The next copy compares the opener on the stick with our own note (`openerMark`, `openerChanged`), says so when it was changed, and names strangers in its folder. Proof: `publish`: "the program that opens the copy has a fingerprint". All openers we ever put on a stick are known, so two sticks in turn give no false alarm. On a new computer the line is needed from the printed guide: the owner prints it once and compares the 20 signs in person | Done | **Fixed**; on a new computer only with the printed page |
| V-15 | A break in the activity log that is already there (cut while the panel was open, or half a line after a power cut) is warned about again at every login, so a second cut would look like the first | Low | Reproduced on a copy: 1, 2 and 3 warnings in three logins | - | A break is named by the two lines it lies between; names already told lie encrypted in the login file. A new break is told as new, on the screen too, a known one only noted. Tested as new: a line taken out right before or after the old break, far away from it, a rewritten beginning, a copy of the old break. Proof: `admin`, tests about the breaks of the log | Done | **Fixed** |

Rule from the requirement source: an open critical or high item that can be exploited blocks launch. V-09 blocked the launch until 27 December 2026; it is closed. Record a new item with evidence, severity, mitigation, milestone and status; do not delete closed ones.

### Outside scanners

Run on 27 December 2026 on this computer, after the owner's yes to the downloads. Both programs lie outside the project; nothing was sent to a service (Semgrep with `--metrics=off`; only its rules were fetched).

| Scanner | On what | Result |
|---|---|---|
| Gitleaks 8.30.1 (checksum compared) | All 129 commits of all branches, 8.2 MB | 5 hints, all false: twice the words "Auth.js/managed auth, S3-compatible" in the master prompt, a made-up test value (`0123456789ab`), twice a public notice address of a Kerala court whose `token` is only the file name in base64 |
| Semgrep 1.190.0, rules `javascript`, `nodejs`, `xss`, `security-audit`, `owasp-top-ten`, `secrets` | `src`, `admin`, `tools`, `build.mjs`, `preview.mjs` at `fe305e3`, 65 files | 6 hints, all false: five times "starts another program" (`spawn` in `admin/server.mjs` and four checking tools: `shell: false`, a list of arguments, programs named in the code), once "value next to a script tag" (`layout.mjs`: the name of the site, escaped by `html`) |
| CodeQL on GitHub, 1 January 2027, and since then for every changed program and every Monday | the whole repository at `c31adad` | 32 hints. Those of the site, the panel and the library were read one by one. **Real:** `BARE` in `src/lib/notices.mjs`, a pattern whose time doubled with every "11kb" in the text of a foreign page (repaired, test "a page made to keep us busy"). **Small, repaired:** the order of decoding in `src/lib/scan.mjs`. **False:** SHA-256 in `admin/store.mjs` (a fingerprint of files, the login uses Argon2id), the link in `finder.js` (starts with our own page), the quotes in `headers.mjs` (our own fixed text), `check-*.mjs` and `speed.mjs` (they listen only to the browser they started). Tests and one-time scripts of `08-Khoj/` are left out of later runs; their hints were not read one by one. On the same day nine of the eleven false ones were made impossible in the code itself (the answer of the browser is only called when it is a function, text goes into addresses and quotes escaped). Two stay: `store.mjs` (the scanner takes the name `passwordProblem` for a password; that function returns only fixed sentences, and only those could reach the log) and `speed.mjs` (our own fixed selectors). Both were closed on GitHub as false, with the reason, after the yes of the owner |

Repeat both before a release that changes `admin/` or `src/lib/`.

### Scans not done

OWASP ZAP, SSL Labs, SecurityHeaders: no run is recorded in the repository. ZAP needs Java and a download of its own; the panel answers only on 127.0.0.1 and the site has no server program. SSL Labs and SecurityHeaders need the live site. Dependency and container scanners have nothing to scan. The project's own scan (`scanFiles`, `strictFiles`) checks finished pages; it is not a source-code scanner. The test `safety`: "no key, password file or dangerous call" looks for keys and dangerous calls in tracked files and for secret file names in the git history; since 27 December 2026 it also searches the contents of all old versions (142 commits, 12 MB, 0 findings) for private keys, tokens of the usual companies, bot tokens (also inside an address), sealed passwords and one-time-code secrets. The owner's own e-mail address and phone number are not in the history (looked for by hand on that day).

## 5. Privacy and legal

What is stored, by whom, for how long and how it is erased: [data map](../05-Legal/04-data-ka-naksha.md). In short, there are no reader accounts, comments or uploads, and analytics and ads are off. Controls in the code:

- What the site keeps in the browser must be named on the cookie page. Test `pages`: "what the site keeps in the browser".
- The search box sends its words in the page address, so the host will see them. Filters on the vacancy list stay behind `#` and are not sent (`src/assets/list.js`).
- Only the site name is passed on as referrer: `securityHeaders` in `src/lib/headers.mjs`.
- The policy text follows the ad and analytics settings (`build`). Publishing stops if the policy changed but its date did not. Test `publish`: "publishing stops when the privacy policy changed".
- Consent, age and payment records are not built, because no such data is collected.

Legal steps and complaints: [before launch](../05-Legal/01-launch-se-pehle.md), [complaints](../05-Legal/02-shikayat-aaye-to.md), [legal research](../01-Research/05-kanoon-copyright-privacy.md). Compliance with Indian privacy law has not been confirmed by a lawyer.

## 6. Backup, recovery and monitoring

What is copied, how much can be lost, and how to restore: [06-Security/04](../06-Security/04-backup-aur-wapsi.md). Routine checks and how long records are kept: [06-Security/02](../06-Security/02-niyamit-jaanch.md). For developers:

- A backup is made when the panel starts and at login if none exists for that day (`daily` in `admin/server.mjs`), before an import, a bulk change, clearing old rows and every sending, and by hand. The newest 20 and the first of each of the last 60 days are kept (`backup` in `admin/store.mjs`).
- The result of the last backup is kept in `data/backup-last.json` and shown on the page "आज": in red words while the backup here or in the second folder failed, until a new copy arrives there. A second folder that is not plugged in is no fault; a calm reminder comes after more than 8 days without a new copy (`COPY_DAYS`, `backupTrouble` in `admin/store.mjs`). An address in the network is never opened. The second folder must be a full address outside the project folder (`badPlace`), asked when the settings are saved and again at every backup. A finished full copy notes its day itself (`fullCopy`), so the reminder ends without the panel being open. Proof: `harden`: "a network folder for backups is never opened"; `admin`: "the second place for backups"; `publish`: "a finished full copy is noted at once". Tried with folders, not with a USB stick.
- The full copy uses the same password rule (`passwordProblem`). It is read back before it gets its name, and holds the log and the list of sendings (`collect`, `fullCopy`).
- Trash and old versions stay on the PC only; they are in neither the daily backup nor the full copy.
- Restore is tested by `publish`: "restore: looks without touching", `harden`: "restore refuses", and `publish`: "the locked full copy". A timed rehearsal on a second computer is not recorded.
- Uptime alerts are an owner step in [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md); not set up, because the site is not live.
- Failover to a second host: not built.

## 7. Evidence for this review

- Read: panel, login, store, publishing, git, live check, link check, restore, full copy, headers, scan, build and the cited tests.
- Run on 27 December 2026 with Node v26.15.1, all passed: test file `auth` (10 tests); in `safety` the four tests that prove V-01, V-02, V-03 and V-06 and the two about changed and untested programs; in `admin` "refused requests are written down".
- Run: the script for V-12, in a temporary folder.
- Run again on 27 December 2026 for batch `khep-2`, on commit `bba29dd`: all 227 tests passed.
- Not run in the first review: all other tests. The lead session reported all 166 as passed, before the uncommitted change named at the top. Run them with `02-Website/3-sab-test-chalayen.bat`.
- The admin server and the real publish command were not started, and `02-Website/data/` was not read.

## 8. Reporting a weakness

- The [contact page source](../02-Website/content/pages/contact.md) has a security section that asks for private reporting before publication.
- `build` writes `security.txt` once `securityEmail` in `site.config.json` is set. The address (contact@formdarpan.com) is filled in since 27 December 2026, but the mailbox works only when the domain exists, so the working way until then is GitHub: private vulnerability reporting is switched on in `programsunil/FormDarpan` (Security, "Report a vulnerability"; looked at on 1 January 2027). What stops a sending before that is the question to the name servers (`tools/publish.mjs`).
- No bug bounty and no promised reply time for security reports. The owner should decide one before launch.
- Handling a report: record it in section 4, reproduce it on a copy, fix it, add a test that fails without the fix, publish, run the live check, then tell the reporter.

## 9. Incidents

Follow the printed page, in its order: **[06-Security/03, "if hacked"](../06-Security/03-hack-ho-jaye-to.md)**. It covers the first 15 minutes, evidence, accounts, reporting to CERT-In, clean-up and fake sites.

For the developer helping the owner:

1. Do not delete anything. Copy `02-Website/data/` and `02-Website/live/`, including `live/.git/`, to separate media first.
2. Do not publish from a PC under suspicion. The fingerprints are stored on that PC and may be changed too. Do not run git by hand inside a suspicious `live/`: its settings can start programs. Our own tools are protected (V-12), a git window is not.
3. From a clean PC, compare the program with git history and the last full copy, then run the live check. `data/releases.jsonl` says what was sent and when.
4. "The log chain is broken": first ask whether a backup was restored with the panel open by a version from before the V-03 fix. If not, treat it as an incident.
5. Afterwards write down the cause, add it to section 4, and add a test.

## 10. Update this file when

- the site goes live (verify TLS, headers, DNS, `security.txt`);
- ads or analytics are switched on;
- login, panel routes, publishing or backups change; update [the ASVS list](../06-Security/05-asvs.md) with it;
- a second user, a public form or any package is proposed. Each of these changes the threat model.
