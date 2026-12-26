# Security

For the next developer or AI session. Checked on 27 December 2026 against the working tree of branch `master-prompt`: commit `ed2da76` plus another session's changes that were staged but not yet committed. Line numbers move when the code changes. Covers sections 11, 12 and 13 of the [requirement source](MASTER_PROMPT.md).

**No independent professional security audit has been done.** This file is a self-review of the source by an AI session. It is not a penetration test, a certification or a claim of ASVS conformance. Likelihood and impact are judgements, not measurements. The site is not online, so nothing about the live host (TLS, headers as served, DNS, WAF) is verified.

Status words: **met** = seen in the code; **gap** = not built or incomplete; **not verified** = nobody has checked; **owner** = only the owner can do it.

In progress in another session, so not assessed here: trash restore, Excel import and export, bulk edit, encrypted backups, data version number, data map, speed and load measurement, test report. A first part of the panel work is already in this branch (routes at `02-Website/admin/server.mjs:109` and `02-Website/admin/server.mjs:128-140`). Review it against this file when it is finished.

## 1. What is being protected

### Assets

| Asset | Where | Why it matters |
|---|---|---|
| Correct notices, dates and official links | `02-Website/content/`, `02-Website/official-domains.json` | A false apply link can send a reader to a fraud site |
| Owner's accounts: e-mail, domain, Cloudflare, GitHub, Google | Outside the code; [account list](../00-Yojana/03-khaton-ki-suchi.md) | Any one of them can replace or take down the site |
| Panel login, one-time-code secret, Telegram token | `02-Website/data/admin.json` (secrets encrypted, `02-Website/admin/auth.mjs:32`) | Control of content and channel |
| Generator and tools | `02-Website/src`, `tools`, `admin`, `build.mjs` | A change here changes every page |
| Backups and activity log | `02-Website/data/` (kept out of git, `.gitignore:2`) | Recovery and evidence |
| Reader privacy | The reader's own browser | No reader records exist on our side (section 5) |

### Actors

| Actor | Can do today |
|---|---|
| Reader | Read static pages only |
| Owner | The only panel user; no roles |
| Internet attacker | Attack the accounts, the host, or the owner by phishing; the panel is not reachable from outside |
| Hostile website open in the owner's browser | Send requests to loopback addresses |
| Malware or another Windows account on the owner's PC | Read or change files directly, below the panel's checks |
| Holder of an expired official domain | Receive readers from an old link |
| Ad or analytics supplier, once switched on | Run its script on some pages |

### Attack surface

| Entry point | Exposure |
|---|---|
| Static site | Not online. No server code, database, login, upload or comment |
| Admin panel, port 4700 | Loopback only: `02-Website/admin/server.mjs:244` |
| Local preview, port 4701 | Loopback only, read only: `02-Website/preview.mjs:15`, `02-Website/preview.mjs:19` |
| Command tools and `.bat` files | Whoever can use the PC |
| Outgoing: weekly link check | Opens addresses found in content: `02-Website/tools/check-links.mjs:64` |
| Outgoing: Telegram | One fixed host: `02-Website/admin/server.mjs:179` |
| Outgoing: comparing the live site | Our own address, or a `pages.dev` trial address: `02-Website/tools/check-live.mjs:18` |
| Outgoing: git push of `live/` | `02-Website/tools/publish.mjs:87` |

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
5. Panel to disk: the panel checks what passes through it, but any program with file access can go round it. `publish.mjs` compares fingerprints to notice this.
6. Replies from outside are untrusted; control characters are removed before display (`02-Website/src/lib/util.mjs:67`).

## 2. Threats

Test names are shortened; the reference gives the file and line. "Tests" says a test exists. Only the tests listed in section 7 were run for this review.

| Threat | Likelihood | Impact | Control | Test | Residual risk |
|---|---|---|---|---|---|
| **A01 Broken access control**: calling panel functions without login, path traversal | Low | High | Session required before any API function `02-Website/admin/server.mjs:224`; only named routes `02-Website/admin/server.mjs:227`; slug pattern `02-Website/src/lib/util.mjs:27`; version-name pattern `02-Website/admin/store.mjs:11` | `02-Website/tests/admin.test.mjs:31`, `02-Website/tests/vacancies-admin.test.mjs:29` | One user, so no roles and no object-level rules. File access goes round the panel |
| **A01 CSRF and DNS rebinding** from a hostile page | Medium | High | Exact Host `02-Website/admin/server.mjs:201`; Sec-Fetch-Site `02-Website/admin/server.mjs:206`; Origin `02-Website/admin/server.mjs:209`; JSON only `02-Website/admin/server.mjs:210`; CSRF token `02-Website/admin/server.mjs:225`; SameSite=Strict cookie `02-Website/admin/server.mjs:215` | `02-Website/tests/admin.test.mjs:23`, `02-Website/tests/harden.test.mjs:26` | Low |
| **A01 SSRF** through the link check | Low | Low | Redirects are followed only to the same or an official host `02-Website/tools/check-links.mjs:24`; http(s) and named hosts only `02-Website/src/lib/util.mjs:60` | `02-Website/tests/links.test.mjs:23`, `02-Website/tests/safety.test.mjs:34` | Bare IP addresses and home-network names are refused; a public name that resolves to a private address is not detected (V-06) |
| **A02 Misconfiguration**: missing headers, preview settings online | Medium | Medium | Headers generated from one file `02-Website/src/lib/headers.mjs:23`; live build refuses placeholders `02-Website/build.mjs:30`; changed header file stops publishing `02-Website/src/lib/strict.mjs:120` | `02-Website/tests/core.test.mjs:60`, `02-Website/tests/build.test.mjs:22` | Host settings are not verified; the site is not live |
| **A03 Supply chain**: poisoned package | Low | High | No packages; live build stops if any appear `02-Website/build.mjs:44` | `02-Website/tests/publish.test.mjs:38` | Node.js, Git, Windows and the browser are still trusted and updated by hand |
| **A03 Supply chain**: our own program changed | Medium | High | Fingerprints of `src`, `tools`, `admin`, policy pages, the root programs and the `.bat` files `02-Website/tools/publish.mjs:23`, `02-Website/tools/publish.mjs:24`; owner is asked about a change `02-Website/tools/publish.mjs:68` and about a program whose tests have not passed `02-Website/tools/publish.mjs:69` | `02-Website/tests/publish.test.mjs:70`, `02-Website/tests/safety.test.mjs:59` | The checker and its records lie on the same PC as the files it checks |
| **A04 Cryptographic failures**: stolen `admin.json` | Medium | High | scrypt N=2^17, r=8, p=1 `02-Website/admin/auth.mjs:9`; AES-256-GCM with a fresh IV `02-Website/admin/auth.mjs:32` | `02-Website/tests/auth.test.mjs:40` | Offline guessing of a weak password also opens the one-time-code secret, which is sealed with the password key `02-Website/admin/auth.mjs:47` |
| **A05 Injection**: XSS from content | Medium | High | Escaping by default `02-Website/src/lib/util.mjs:21`; text format escapes first `02-Website/src/lib/markdown.mjs:6`; strict CSP `02-Website/src/lib/headers.mjs:9`; tag and attribute allow-list `02-Website/src/lib/strict.mjs:13` | `02-Website/tests/pages.test.mjs:33`, `02-Website/tests/core.test.mjs:12`, `02-Website/tests/publish.test.mjs:23` | Weaker CSP on ad pages if ads go live (V-04) |
| **A05 Injection**: commands | Low | High | Programs start without a shell and with fixed arguments `02-Website/admin/server.mjs:259`; only a 12-digit hex code is passed on `02-Website/admin/server.mjs:185` | `02-Website/tests/admin.test.mjs:60` | Low. SQL injection does not apply: no database |
| **A06 Insecure design**: fake or look-alike official link | Medium | High | Kind-of-link rule `02-Website/src/lib/content.mjs:138`; official endings `02-Website/src/lib/taxonomy.mjs:52`; new outside sites need the owner's yes `02-Website/tools/publish.mjs:53` | `02-Website/tests/core.test.mjs:33`, `02-Website/tests/publish.test.mjs:31` | A human can approve a wrong site; an approved host is remembered `02-Website/tools/publish.mjs:75` |
| **A06 Expired or moved official domain** | Medium | High | Weekly check, started by hand `02-Website/tools/check-links.mjs:86`; list of old addresses `02-Website/src/lib/taxonomy.mjs:64` | `02-Website/tests/links.test.mjs:23`, `02-Website/tests/links.test.mjs:42` | Harm between two checks |
| **A07 Authentication failures**: guessing, credential stuffing | Low | High | Password and one-time code `02-Website/admin/auth.mjs:66`; growing lock from the fifth failure `02-Website/admin/auth.mjs:63`; code works once `02-Website/admin/totp.mjs:16` | `02-Website/tests/auth.test.mjs:25`, `02-Website/tests/auth.test.mjs:30` | Someone at the PC can reset the login (V-07) |
| **A07 Session hijacking** | Low | High | 15 minutes idle, 8 hours total `02-Website/admin/auth.mjs:10`; only the hash of the session id is kept `02-Website/admin/auth.mjs:34`; `__Host-`, Secure, HttpOnly `02-Website/admin/server.mjs:215` | `02-Website/tests/auth.test.mjs:37` | Malware in the browser |
| **A08 Integrity failures**: extra or changed file in what is sent | Low | High | Scan before writing `02-Website/tools/publish.mjs:42`; byte comparison before and after the push `02-Website/tools/publish.mjs:84`, `02-Website/tools/publish.mjs:88`; hooks off `02-Website/tools/git.mjs:11`; planted git settings stop it `02-Website/tools/publish.mjs:79` | `02-Website/tests/publish.test.mjs:61`, `02-Website/tests/publish.test.mjs:81`, `02-Website/tests/safety.test.mjs:46` | One way to plant a git filter is still open (V-02) |
| **A08 Crafted backup** | Low | High | Fingerprint, name list, shape check `02-Website/admin/store.mjs:119`, `02-Website/admin/store.mjs:123` | `02-Website/tests/harden.test.mjs:51`, `02-Website/tests/harden.test.mjs:80` | The fingerprint finds damage, not forgery: it has no key |
| **A09 Logging and alerting failures** | Medium | Medium | Chained log `02-Website/admin/store.mjs:77`; its end is kept in the encrypted login file `02-Website/admin/server.mjs:242` | `02-Website/tests/harden.test.mjs:35`, `02-Website/tests/harden.test.mjs:70` | No automatic alert; not everything is logged (V-08) |
| **A10 Exceptional conditions**: half-finished build, damaged file | Medium | Medium | All pages made in memory first `02-Website/build.mjs:64`; files replaced by rename `02-Website/admin/store.mjs:12`; unknown errors get a general message `02-Website/admin/server.mjs:234` | `02-Website/tests/build.test.mjs:12`, `02-Website/tests/vacancies-admin.test.mjs:68` | A post that breaks a rule stops the whole build; the old site stays |
| **Clickjacking** | Low | Medium | `frame-ancestors 'none'` `02-Website/src/lib/headers.mjs:12`; panel `02-Website/admin/server.mjs:19` | `02-Website/tests/core.test.mjs:60`, `02-Website/tests/admin.test.mjs:31` | Low |
| **Account takeover or phishing of the owner** | Medium | High | Written steps: [first security steps](../06-Security/01-shuruaati-suraksha.md) | None possible in code | Owner: whether these are done is not verified |
| **Hacked host serving other pages** | Low | High | Each page looked at is compared in four ways `02-Website/tools/check-live.mjs:13`, and GitHub is compared with what was sent `02-Website/tools/check-live.mjs:53`; started by hand | `02-Website/tests/publish.test.mjs:42`, `02-Website/tests/publish.test.mjs:53` | Ten random pages per run, besides the home and privacy pages and all other files `02-Website/tools/check-live.mjs:18`; a page added only at the host under a new address is not found |
| **DDoS, scraping, bots** | Medium | Medium | Static files only. Protection is left to the planned host | None | Not verified. No bot control is built; `robots.txt` is only a request `02-Website/build.mjs:132` |
| **Malicious upload** | None | - | No upload exists. The photo tool works inside the browser `02-Website/src/assets/photo.js:15` | None | The panel takes a table as pasted text, not as a file; assess it when finished |
| **Malware on the owner's PC** | Medium | High | Separate user, updates and folder lock are written as owner steps in [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | None possible in code | **Largest remaining risk** (V-09) |

### OWASP API Security

The only API is the panel's local one.

| Risk | State |
|---|---|
| Object, function and property authorization | One owner has every right. Unknown fields are dropped: `02-Website/src/lib/content.mjs:19`, `02-Website/src/lib/vacancies.mjs:19` |
| Resource consumption | Body limit 600 KB `02-Website/admin/server.mjs:22`, 4 MB for a table and only after login `02-Website/admin/server.mjs:211`; time limits `02-Website/admin/server.mjs:238`; child programs stop after 3 minutes `02-Website/admin/server.mjs:261`. No general rate limit after login |
| Inventory | All routes are in one object, `02-Website/admin/server.mjs:86`, plus five fixed ones (`hello`, setup in two steps, login, logout) at `02-Website/admin/server.mjs:217-226` |
| Third-party API | Telegram only: fixed host, no redirects, 15-second limit `02-Website/admin/server.mjs:179` |

## 3. ASVS 5.0, chapter level

Chapter names were checked on 27 December 2026 in the [official OWASP repository](https://github.com/OWASP/ASVS/tree/master/5.0/en). Suggested target: Level 1 for the public site, Level 2 for the panel login. This is a **chapter overview**. Individual requirements were not assessed, so no level is claimed.

| Chapter | Applies | Met | Evidence | Gap |
|---|---|---|---|---|
| V1 Encoding and Sanitization | Yes | Escaping by default, safe JSON in pages, no shell | `02-Website/src/lib/util.mjs:21`, `02-Website/src/lib/util.mjs:25`, `02-Website/admin/server.mjs:259` | None known at this level |
| V2 Validation and Business Logic | Yes | Same rules in panel and build; size limits; stale vacancy edits refused | `02-Website/src/lib/content.mjs:91`, `02-Website/src/lib/vacancies.mjs:34`, `02-Website/admin/store.mjs:108` | Posts have no such stale-edit check: the last save wins, the older form is kept in the history `02-Website/admin/store.mjs:33` |
| V3 Web Frontend Security | Yes | CSP, Trusted Types, cookie flags, framing off | `02-Website/src/lib/headers.mjs:9`, `02-Website/admin/server.mjs:19`, `02-Website/admin/server.mjs:215` | No integrity hash on the outside scripts `02-Website/src/templates/layout.mjs:70`, `02-Website/src/templates/layout.mjs:72` (both off today); V-04; headers as served not verified |
| V4 API and Web Service | Yes, panel only | Content type, method and Host checked | `02-Website/admin/server.mjs:201`, `02-Website/admin/server.mjs:210` | GraphQL and WebSocket: not used |
| V5 File Handling | Partly | Fixed names, restore checks, no public upload | `02-Website/admin/store.mjs:123`, `02-Website/admin/store.mjs:138` | Table import not assessed: in progress |
| V6 Authentication | Yes, panel only | Two factors, lock, strong hash, one-time recovery codes | `02-Website/admin/auth.mjs:15`, `02-Website/admin/auth.mjs:46`, `02-Website/admin/auth.mjs:63` | Password check uses a list of 11 words, not a large list of leaked passwords `02-Website/admin/auth.mjs:13`; changing the password does not ask for the one-time code `02-Website/admin/auth.mjs:85` |
| V7 Session Management | Yes, panel only | Random ids, time limits, logout, all sessions end on password change | `02-Website/admin/auth.mjs:34`, `02-Website/admin/auth.mjs:80`, `02-Website/admin/auth.mjs:93` | No list of open sessions |
| V8 Authorization | Limited | Needs a session: everything except the empty panel page, `hello` (says only whether a login exists and is open), setup and login | `02-Website/admin/server.mjs:203`, `02-Website/admin/server.mjs:217`, `02-Website/admin/server.mjs:224` | Single user by design. Add roles before any second user |
| V9 Self-contained Tokens | No | - | Sessions are held in memory, `02-Website/admin/auth.mjs:28` | - |
| V10 OAuth and OIDC | No | - | Not used in our code | - |
| V11 Cryptography | Yes | Standard Node functions, secure random, constant-time compare | `02-Website/admin/auth.mjs:2`, `02-Website/admin/auth.mjs:12` | No written crypto inventory apart from this file. Moving to Argon2id is an [open decision](../00-Yojana/02-jaanch-soochi.md) |
| V12 Secure Communication | Yes | HTTPS required for the live address; HSTS in steps | `02-Website/build.mjs:40`, `02-Website/src/lib/headers.mjs:21` | TLS not verified: not live. Panel is plain HTTP on loopback |
| V13 Configuration | Yes | Live build refuses unfinished settings; secrets kept out of git | `02-Website/build.mjs:30`, `.gitignore:2` | Host settings not verified |
| V14 Data Protection | Yes | No reader records; panel replies not cached; private tools not kept offline | `02-Website/admin/server.mjs:196`, `02-Website/src/assets/sw.js:3` | Data map in progress in another session; backups are not encrypted today |
| V15 Secure Coding and Architecture | Yes | No packages; builds run one at a time | `02-Website/build.mjs:44`, `02-Website/admin/server.mjs:143` | No CI and no pinned Node version; only `>=22` is stated `02-Website/package.json:7` |
| V16 Security Logging and Error Handling | Yes | Chained log, general error text | `02-Website/admin/store.mjs:77`, `02-Website/admin/server.mjs:234` | V-08 |
| V17 WebRTC | No | - | Not used | - |

## 4. Vulnerability register

Only items found in the code or already written in our guides. No CVE is recorded because no scanner run is recorded in the repository. "Reproduced" means shown with a small script in a temporary folder on 27 December 2026. "Fixed" means the fix was read in the working tree; it was staged, not committed. No dates are set for open items: the owner has not chosen any.

| ID | Item | Severity | Evidence | Mitigation until fixed | Fix | Status |
|---|---|---|---|---|---|---|
| V-01 | Four addresses of our own pages were missing from the reserved list: `asli-site`, `exam-calendar`, `accessibility`, `offline`. A published post with such a slug passed the panel's check, then every build stopped | Low (availability; the old site stays) | Stop at `02-Website/build.mjs:68`. Reproduced before the fix | - | Names added `02-Website/src/lib/content.mjs:88`; a test compares the list with the pages really built `02-Website/tests/safety.test.mjs:30` (run, passed) | Fixed |
| V-02 | A program planted in the git settings of `live/` runs during `git add`. The new guard reads `.git/config` and `.git/info/attributes`, but not `.git/config.worktree`, which git also obeys once `extensions.worktreeConfig` is set. The guard does not notice a changed `pushurl` either | Low (needs write access to the folder, which already allows changing our tools) | Guard `02-Website/tools/git.mjs:20`, used at `02-Website/tools/publish.mjs:79`, before `git add` at `02-Website/tools/publish.mjs:81`. Reproduced with the guard in place: it reported nothing and the planted filter ran | Folder lock, [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | Refuse `config.worktree`, `[extensions] worktreeConfig` and `pushurl`; better, allow only the settings our own setup writes | Partly fixed |
| V-03 | Restoring a backup while the panel was open broke the log chain, so a false tampering alarm appeared | Low (false alarm) | Chain `02-Website/admin/store.mjs:77`. Log effect reproduced before the fix | - | The restore command now stops if the panel answers on port 4700 `02-Website/tools/restore.mjs:27`. No test covers this check | Fixed |
| V-04 | If ads go live, post pages get a CSP without a script list, so CSP no longer limits scripts there | Medium when ads are on; none today | `02-Website/src/lib/headers.mjs:17`; ads are off `02-Website/site.config.json:27` | Pages without ads stay strict `02-Website/src/lib/headers.mjs:42` | None with ready-made pages; reasons in [research 06](../01-Research/06-security-research.md) | Accepted in the design; decide again before ads |
| V-05 | The program fingerprint left out `preview.mjs`, `package.json` and the `.bat` files | Low | Found by reading | - | Added `02-Website/tools/publish.mjs:24` | Fixed |
| V-06 | The link check opened a private network address placed in a post body | Low (the owner writes the content) | Opens links at `02-Website/tools/check-links.mjs:64` | Read links before publishing | Bare IP addresses and `.local`, `.internal`, `.localhost` names are refused `02-Website/src/lib/util.mjs:60`; test `02-Website/tests/safety.test.mjs:34` (run, passed). Names that resolve to a private address are still opened | Fixed; the rest accepted as low |
| V-07 | Anyone using the owner's Windows session can reset the panel login without the old password | Medium | `02-Website/admin/reset-login.mjs:15` | Screen lock; reset is logged; sealed secrets are not opened by it | None without losing recovery | Accepted by design |
| V-08 | Log gaps: attempts during a lock and refused cross-site requests are not logged; no alert is sent; the log is not in the daily backup | Low | `02-Website/admin/server.mjs:222`, `02-Website/admin/server.mjs:206`, `02-Website/admin/store.mjs:87` | Login warns about a changed log `02-Website/admin/server.mjs:221`; monthly full copy | Log these events; include the log in backups | Open |
| V-09 | Owner's PC: missing Windows updates, and every Windows account can change the project folder | High | Found on 26 December 2026: [06-Security/01](../06-Security/01-shuruaati-suraksha.md), parts 1 and 3. Not rechecked | Steps in that guide | Owner | Open; do before launch |
| V-10 | Daily backups are plain JSON | Low (they hold content and settings, not the login) | `02-Website/admin/store.mjs:90` | Keep the USB locked away | In progress in another session | Open |
| V-11 | Links to plain `http://` official pages are allowed with a warning, so the target page can be altered on the way | Low | `02-Website/src/lib/content.mjs:140` | Prefer https; vacancy rows require it `02-Website/src/lib/vacancies.mjs:51` | Owner's decision per link | Accepted, some offices have no https (not verified per link) |

Rule from the requirement source: an open critical or high item that can be exploited blocks launch. **V-09 therefore blocks launch until the owner confirms it is done.** Record a new item with evidence, severity, mitigation and status; do not delete closed ones.

### Scans not done

Semgrep, Gitleaks, OWASP ZAP, SSL Labs, SecurityHeaders: no run is recorded in the repository. SSL Labs and SecurityHeaders need the live site. Dependency and container scanners have nothing to scan: no packages, no containers. The project's own scan (`02-Website/src/lib/scan.mjs:18`, `02-Website/src/lib/strict.mjs:96`) checks finished pages; it is not a source-code scanner.

## 5. Privacy and legal

- No reader accounts, comments or uploads. Saved lists stay in the browser: `02-Website/src/assets/app.js:49`, `02-Website/src/assets/app.js:75`. The reader can erase them: `02-Website/src/assets/saved.js:20`.
- The search box sends its words in the page address (`02-Website/src/assets/search.js:3`), so the host will be able to see them. Filters on the vacancy list stay behind `#` and are not sent: `02-Website/src/assets/list.js:51`.
- Only the site name is passed on as referrer: `02-Website/src/lib/headers.mjs:30`.
- Analytics and ads are off. The policy text follows the settings: `02-Website/build.mjs:114`. Publishing stops if the policy changed but its date did not: `02-Website/tools/publish.mjs:44`.
- Consent, age and payment records: not built, because no such data is collected.
- Legal steps, complaints and open questions for a lawyer: [before launch](../05-Legal/01-launch-se-pehle.md), [complaints](../05-Legal/02-shikayat-aaye-to.md), [legal research](../01-Research/05-kanoon-copyright-privacy.md). Compliance with Indian privacy law has not been confirmed by a lawyer.
- Data map: in progress in another session.

## 6. Backup, recovery and monitoring

- What is copied, where, and how to restore: [06-Security/04](../06-Security/04-backup-aur-wapsi.md). Targets (1 day of data, 2 hours to recover) are in the [21-point list](../00-Yojana/02-jaanch-soochi.md).
- One backup is made at the first login of each day: `02-Website/admin/server.mjs:243`. Retention: `02-Website/admin/store.mjs:97`. No login that day means no automatic backup; one can also be made by hand in the panel (`02-Website/admin/server.mjs:144`).
- Restore is covered by tests `02-Website/tests/publish.test.mjs:49` and `02-Website/tests/harden.test.mjs:51`. A timed rehearsal on a second computer is not recorded.
- The daily backup does not contain the program, the log or the login file: `02-Website/admin/store.mjs:87`. The monthly full copy does.
- Routine checks: [06-Security/02](../06-Security/02-niyamit-jaanch.md). Uptime alerts are written as an owner step in [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md); not set up, because the site is not live.
- Failover to a second host: not built.

## 7. Evidence for this review

- Source read: panel, tools, build, scan, headers, content rules, tests.
- Run on 27 December 2026 with Node v26.15.1 on the working tree named at the top: test files `auth`, `core`, `strict`, `pages` and `build` (37 tests, 37 passed) and three tests of `safety` (secrets in the history, reserved addresses, home-network addresses; 3 passed). The code was still being changed, so run them again before relying on this.
- Not run in this review: the rest of `safety` and all other test files, including `admin`, `harden` and `publish`. Run everything with `02-Website/3-sab-test-chalayen.bat`.
- The admin server and the real publish command were not started.

## 8. Reporting a weakness

- The [contact page source](../02-Website/content/pages/contact.md) has a security section that asks for private reporting before publication.
- `security.txt` is generated once the security e-mail is set: `02-Website/build.mjs:134`. It is still a placeholder (`02-Website/site.config.json:10`), so **no working security contact exists yet**. The live build refuses to run until it is filled.
- No bug bounty and no promised reply time. The owner should decide a reply time before launch.
- Handling a report: record it in section 4, reproduce it on a copy, fix it, add a test that fails without the fix, publish, run the live check, then tell the reporter.

## 9. Incidents

Follow the printed page, in its order: **[06-Security/03, "if hacked"](../06-Security/03-hack-ho-jaye-to.md)**. It covers the first 15 minutes, rollback, accounts, reporting to CERT-In, clean-up and fake sites. Do not restate it here.

For the developer helping the owner:

1. Do not delete anything. Copy `02-Website/data/` (log, `published.json`, `posts-seen.json`, `sent.json`, `releases.jsonl`) and `02-Website/live/` to separate media first.
2. Do not publish from a PC under suspicion. The fingerprints are stored on that PC and may be changed too.
3. From a clean PC, compare the program with git history and the monthly copy, then run the live check.
4. "The log chain is broken": first ask whether a backup was restored with the panel open by a version from before the V-03 fix. If not, treat it as an incident.
5. Afterwards write down the cause, add it to section 4, and add a test.

## 10. Update this file when

- the site goes live (verify TLS, headers, DNS, `security.txt`);
- ads or analytics are switched on;
- the import, trash restore, bulk edit or encrypted backups are finished;
- a second user, a public form or any package is proposed. Each of these changes the threat model.
