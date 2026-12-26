# Security

For the next developer or AI session. Read from the working tree of branch `master-prompt` on 27 December 2026, while another session was still changing the public pages; line numbers move when the code changes. Covers sections 11, 12 and 13 of the [requirement source](MASTER_PROMPT.md).

**No independent professional security audit has been done.** This file is a self-review of the source by an AI session. It is not a penetration test, a certification or a claim of ASVS conformance. Likelihood and impact are judgements, not measurements. The site is not online, so nothing about the live host (TLS, headers as served, DNS, WAF) is verified.

Status words: **met** = seen in the code; **gap** = not built or incomplete; **not verified** = nobody has checked; **owner** = only the owner can do it.

Work in progress in another session, not described here as existing: trash restore, Excel import and export, bulk edit, encrypted backups, data version number, data map, speed and load measurement, test report. Review the new import and restore paths against this file when they land.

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
| Admin panel, port 4700 | Loopback only: `02-Website/admin/server.mjs:193` |
| Local preview, port 4701 | Loopback only, read only: `02-Website/preview.mjs:15`, `02-Website/preview.mjs:19` |
| Command tools and `.bat` files | Whoever can use the PC |
| Outgoing: weekly link check | Opens addresses found in content: `02-Website/tools/check-links.mjs:46` |
| Outgoing: Telegram | One fixed host: `02-Website/admin/server.mjs:128` |
| Outgoing: git push of `live/` | `02-Website/tools/publish.mjs:79` |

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

Test names are shortened; the reference gives the file and line. "Tests" says a test exists. Only the four files listed in section 7 were run for this review.

| Threat | Likelihood | Impact | Control | Test | Residual risk |
|---|---|---|---|---|---|
| **A01 Broken access control**: calling panel functions without login, path traversal | Low | High | Session required before any API function `02-Website/admin/server.mjs:173`; only named routes `02-Website/admin/server.mjs:176`; slug pattern `02-Website/src/lib/util.mjs:27`; version-name pattern `02-Website/admin/store.mjs:11` | `02-Website/tests/admin.test.mjs:31`, `02-Website/tests/vacancies-admin.test.mjs:28` | One user, so no roles and no object-level rules. File access goes round the panel |
| **A01 CSRF and DNS rebinding** from a hostile page | Medium | High | Exact Host `02-Website/admin/server.mjs:150`; Sec-Fetch-Site `02-Website/admin/server.mjs:155`; Origin `02-Website/admin/server.mjs:158`; JSON only `02-Website/admin/server.mjs:159`; CSRF token `02-Website/admin/server.mjs:174`; SameSite=Strict cookie `02-Website/admin/server.mjs:164` | `02-Website/tests/admin.test.mjs:23`, `02-Website/tests/harden.test.mjs:26` | Low |
| **A01 SSRF** through the link check | Low | Low | Redirects are followed only to the same or an official host `02-Website/tools/check-links.mjs:24`; http(s) only `02-Website/src/lib/util.mjs:57` | `02-Website/tests/links.test.mjs:23` | The first address is not checked for private ranges (V-06) |
| **A02 Misconfiguration**: missing headers, preview settings online | Medium | Medium | Headers generated from one file `02-Website/src/lib/headers.mjs:23`; live build refuses placeholders `02-Website/build.mjs:30`; changed header file stops publishing `02-Website/src/lib/strict.mjs:120` | `02-Website/tests/core.test.mjs:60`, `02-Website/tests/build.test.mjs:22` | Host settings are not verified; the site is not live |
| **A03 Supply chain**: poisoned package | Low | High | No packages; live build stops if any appear `02-Website/build.mjs:43` | `02-Website/tests/publish.test.mjs:38` | Node.js, Git, Windows and the browser are still trusted and updated by hand |
| **A03 Supply chain**: our own program changed | Medium | High | Fingerprints of `src`, `tools`, `admin`, policy pages and `build.mjs` `02-Website/tools/publish.mjs:22`; owner is asked `02-Website/tools/publish.mjs:62` | `02-Website/tests/publish.test.mjs:70` | The checker lives on the same PC as the files it checks; some files are not covered (V-05) |
| **A04 Cryptographic failures**: stolen `admin.json` | Medium | High | scrypt N=2^17, r=8, p=1 `02-Website/admin/auth.mjs:9`; AES-256-GCM with a fresh IV `02-Website/admin/auth.mjs:32` | `02-Website/tests/auth.test.mjs:40` | Offline guessing of a weak password also opens the one-time-code secret, which is sealed with the password key `02-Website/admin/auth.mjs:47` |
| **A05 Injection**: XSS from content | Medium | High | Escaping by default `02-Website/src/lib/util.mjs:21`; text format escapes first `02-Website/src/lib/markdown.mjs:6`; strict CSP `02-Website/src/lib/headers.mjs:9`; tag and attribute allow-list `02-Website/src/lib/strict.mjs:13` | `02-Website/tests/pages.test.mjs:33`, `02-Website/tests/core.test.mjs:12`, `02-Website/tests/publish.test.mjs:23` | Weaker CSP on ad pages if ads go live (V-04) |
| **A05 Injection**: commands | Low | High | Programs start without a shell and with fixed arguments `02-Website/admin/server.mjs:208`; only a 12-digit hex code is passed on `02-Website/admin/server.mjs:134` | `02-Website/tests/admin.test.mjs:60` | Low. SQL injection does not apply: no database |
| **A06 Insecure design**: fake or look-alike official link | Medium | High | Kind-of-link rule `02-Website/src/lib/content.mjs:138`; official endings `02-Website/src/lib/taxonomy.mjs:52`; new outside sites need the owner's yes `02-Website/tools/publish.mjs:47` | `02-Website/tests/core.test.mjs:33`, `02-Website/tests/publish.test.mjs:31` | A human can approve a wrong site; an approved host is remembered `02-Website/tools/publish.mjs:68` |
| **A06 Expired or moved official domain** | Medium | High | Weekly check, started by hand `02-Website/tools/check-links.mjs:61`; list of old addresses `02-Website/src/lib/taxonomy.mjs:64` | `02-Website/tests/links.test.mjs:23`, `02-Website/tests/links.test.mjs:42` | Harm between two checks |
| **A07 Authentication failures**: guessing, credential stuffing | Low | High | Password and one-time code `02-Website/admin/auth.mjs:66`; growing lock from the fifth failure `02-Website/admin/auth.mjs:63`; code works once `02-Website/admin/totp.mjs:16` | `02-Website/tests/auth.test.mjs:25`, `02-Website/tests/auth.test.mjs:30` | Someone at the PC can reset the login (V-07) |
| **A07 Session hijacking** | Low | High | 15 minutes idle, 8 hours total `02-Website/admin/auth.mjs:10`; only the hash of the session id is kept `02-Website/admin/auth.mjs:34`; `__Host-`, Secure, HttpOnly `02-Website/admin/server.mjs:164` | `02-Website/tests/auth.test.mjs:37` | Malware in the browser |
| **A08 Integrity failures**: extra or changed file in what is sent | Low | High | Scan before writing `02-Website/tools/publish.mjs:39`; byte comparison before and after the push `02-Website/tools/publish.mjs:76`, `02-Website/tools/publish.mjs:80`; hooks off `02-Website/tools/git.mjs:10` | `02-Website/tests/publish.test.mjs:61`, `02-Website/tests/publish.test.mjs:81` | A planted git filter can still run (V-02) |
| **A08 Crafted backup** | Low | High | Fingerprint, name list, shape check `02-Website/admin/store.mjs:95`, `02-Website/admin/store.mjs:99` | `02-Website/tests/harden.test.mjs:51`, `02-Website/tests/harden.test.mjs:80` | The fingerprint finds damage, not forgery: it has no key |
| **A09 Logging and alerting failures** | Medium | Medium | Chained log `02-Website/admin/store.mjs:53`; its end is kept in the encrypted login file `02-Website/admin/server.mjs:191` | `02-Website/tests/harden.test.mjs:35`, `02-Website/tests/harden.test.mjs:70` | No automatic alert; not everything is logged (V-08) |
| **A10 Exceptional conditions**: half-finished build, damaged file | Medium | Medium | All pages made in memory first `02-Website/build.mjs:62`; files replaced by rename `02-Website/admin/store.mjs:12`; unknown errors get a general message `02-Website/admin/server.mjs:183` | `02-Website/tests/build.test.mjs:12`, `02-Website/tests/vacancies-admin.test.mjs:67` | V-01 and V-03 are cases of this |
| **Clickjacking** | Low | Medium | `frame-ancestors 'none'` `02-Website/src/lib/headers.mjs:12`; panel `02-Website/admin/server.mjs:18` | `02-Website/tests/core.test.mjs:60`, `02-Website/tests/admin.test.mjs:31` | Low |
| **Account takeover or phishing of the owner** | Medium | High | Written steps: [first security steps](../06-Security/01-shuruaati-suraksha.md) | None possible in code | Owner: whether these are done is not verified |
| **Hacked host serving other pages** | Low | High | Live comparison in four ways `02-Website/tools/check-live.mjs:13`, started by hand | `02-Website/tests/publish.test.mjs:42`, `02-Website/tests/publish.test.mjs:53` | Checks a sample of pages; a page at a new address is not found |
| **DDoS, scraping, bots** | Medium | Medium | Static files only. Protection is left to the planned host | None | Not verified. No bot control is built; `robots.txt` is only a request `02-Website/build.mjs:131` |
| **Malicious upload** | None | - | No upload exists. The photo tool works inside the browser `02-Website/src/assets/photo.js:14` | None | Review again when Excel import lands |
| **Malware on the owner's PC** | Medium | High | Separate user, updates and folder lock are written as owner steps in [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | None possible in code | **Largest remaining risk** (V-09) |

### OWASP API Security

The only API is the panel's local one.

| Risk | State |
|---|---|
| Object, function and property authorization | One owner has every right. Unknown fields are dropped: `02-Website/src/lib/content.mjs:19`, `02-Website/src/lib/vacancies.mjs:19` |
| Resource consumption | Body limit 600 KB `02-Website/admin/server.mjs:21`; time limits `02-Website/admin/server.mjs:187`; child programs stop after 3 minutes `02-Website/admin/server.mjs:210`. No general rate limit after login |
| Inventory | All routes are in one object, `02-Website/admin/server.mjs:59`, plus login and setup at `02-Website/admin/server.mjs:166` |
| Third-party API | Telegram only: fixed host, no redirects, 15-second limit `02-Website/admin/server.mjs:128` |

## 3. ASVS 5.0, chapter level

Chapter names were checked on 27 December 2026 in the [official OWASP repository](https://github.com/OWASP/ASVS/tree/master/5.0/en). Suggested target: Level 1 for the public site, Level 2 for the panel login. This is a **chapter overview**. Individual requirements were not assessed, so no level is claimed.

| Chapter | Applies | Met | Evidence | Gap |
|---|---|---|---|---|
| V1 Encoding and Sanitization | Yes | Escaping by default, safe JSON in pages, no shell | `02-Website/src/lib/util.mjs:21`, `02-Website/src/lib/util.mjs:25`, `02-Website/admin/server.mjs:208` | None known at this level |
| V2 Validation and Business Logic | Yes | Same rules in panel and build; size limits; stale edits refused | `02-Website/src/lib/content.mjs:91`, `02-Website/src/lib/vacancies.mjs:34`, `02-Website/admin/store.mjs:84` | V-01 |
| V3 Web Frontend Security | Yes | CSP, Trusted Types, cookie flags, framing off | `02-Website/src/lib/headers.mjs:9`, `02-Website/admin/server.mjs:18`, `02-Website/admin/server.mjs:164` | No integrity hash on the outside scripts `02-Website/src/templates/layout.mjs:69`, `02-Website/src/templates/layout.mjs:71` (both off today); V-04; headers as served not verified |
| V4 API and Web Service | Yes, panel only | Content type, method and Host checked | `02-Website/admin/server.mjs:150`, `02-Website/admin/server.mjs:159` | GraphQL and WebSocket: not used |
| V5 File Handling | Partly | Fixed names, restore checks, no public upload | `02-Website/admin/store.mjs:99`, `02-Website/admin/store.mjs:114` | Assess the coming import |
| V6 Authentication | Yes, panel only | Two factors, lock, strong hash, one-time recovery codes | `02-Website/admin/auth.mjs:15`, `02-Website/admin/auth.mjs:46`, `02-Website/admin/auth.mjs:63` | Password check uses a list of 11 words, not a large list of leaked passwords `02-Website/admin/auth.mjs:13`; changing the password does not ask for the one-time code `02-Website/admin/auth.mjs:85` |
| V7 Session Management | Yes, panel only | Random ids, time limits, logout, all sessions end on password change | `02-Website/admin/auth.mjs:34`, `02-Website/admin/auth.mjs:80`, `02-Website/admin/auth.mjs:93` | No list of open sessions |
| V8 Authorization | Limited | Everything but login and setup needs a session | `02-Website/admin/server.mjs:173` | Single user by design. Add roles before any second user |
| V9 Self-contained Tokens | No | - | Sessions are held in memory, `02-Website/admin/auth.mjs:28` | - |
| V10 OAuth and OIDC | No | - | Not used in our code | - |
| V11 Cryptography | Yes | Standard Node functions, secure random, constant-time compare | `02-Website/admin/auth.mjs:2`, `02-Website/admin/auth.mjs:12` | No written crypto inventory apart from this file. Moving to Argon2id is an [open decision](../00-Yojana/02-jaanch-soochi.md) |
| V12 Secure Communication | Yes | HTTPS required for the live address; HSTS in steps | `02-Website/build.mjs:39`, `02-Website/src/lib/headers.mjs:21` | TLS not verified: not live. Panel is plain HTTP on loopback |
| V13 Configuration | Yes | Live build refuses unfinished settings; secrets kept out of git | `02-Website/build.mjs:30`, `.gitignore:2` | Host settings not verified |
| V14 Data Protection | Yes | No reader records; panel replies not cached; private tools not kept offline | `02-Website/admin/server.mjs:145`, `02-Website/src/assets/sw.js:3` | Data map in progress in another session; backups are not encrypted today |
| V15 Secure Coding and Architecture | Yes | No packages; builds run one at a time | `02-Website/build.mjs:43`, `02-Website/admin/server.mjs:92` | No CI and no pinned Node version; only `>=22` is stated `02-Website/package.json:7` |
| V16 Security Logging and Error Handling | Yes | Chained log, general error text | `02-Website/admin/store.mjs:53`, `02-Website/admin/server.mjs:183` | V-03, V-08 |
| V17 WebRTC | No | - | Not used | - |

## 4. Vulnerability register

Only items found in the code or already written in our guides. No CVE is recorded because no scanner run is recorded in the repository. "Reproduced" means shown with a small script in a temporary folder on 27 December 2026. No fix dates are set: the owner has not chosen any.

| ID | Item | Severity | Evidence | Mitigation until fixed | Fix | Status |
|---|---|---|---|---|---|---|
| V-01 | Four addresses of our own pages are missing from the reserved list: `asli-site`, `exam-calendar`, `accessibility`, `offline`. A published post with such a slug passes the panel's check, then every build stops | Low (availability; the old site stays) | `02-Website/src/lib/content.mjs:88`, stop at `02-Website/build.mjs:67`. Reproduced | Do not use these slugs | Add the four names; better, derive the list from the pages | Open |
| V-02 | The comment says git "starts no other program", but a filter planted in `live/.git/config` with `live/.git/info/attributes` runs during `git add` | Low (needs write access to the folder, which already allows changing our tools) | `02-Website/tools/git.mjs:1`, options at `02-Website/tools/git.mjs:10`, call at `02-Website/tools/publish.mjs:73`. Reproduced with a filter | Folder lock, [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | Refuse unknown keys in `live/.git/config` and a non-empty `info/attributes` before using git | Open |
| V-03 | Restoring a backup while the panel is open breaks the log chain, so a false tampering alarm appears. The restore tool does not check for an open panel; the login reset does | Low (false alarm) | `02-Website/tools/restore.mjs:20` against `02-Website/admin/store.mjs:53`; existing check `02-Website/admin/reset-login.mjs:11`. Log effect reproduced | Close the panel first, as [06-Security/04](../06-Security/04-backup-aur-wapsi.md) says | Use the same port check in `restore.mjs` | Open |
| V-04 | If ads go live, post pages get a CSP without a script list, so CSP no longer limits scripts there | Medium when ads are on; none today | `02-Website/src/lib/headers.mjs:17`; ads are off `02-Website/site.config.json:27` | Pages without ads stay strict `02-Website/src/lib/headers.mjs:42` | None with ready-made pages; reasons in [research 06](../01-Research/06-security-research.md) | Accepted in the design; decide again before ads |
| V-05 | The program fingerprint leaves out `preview.mjs`, `package.json` and the `.bat` files | Low | `02-Website/tools/publish.mjs:22`, `02-Website/tools/publish.mjs:23` | Folder lock | Add them to `identity()` | Open |
| V-06 | The link check opens the first address in a post body even if it is a private network address | Low (the owner writes the content) | `02-Website/tools/check-links.mjs:54`, `02-Website/src/lib/util.mjs:60` | Read links before publishing | Refuse IP-address hosts in `safeUrl` | Open |
| V-07 | Anyone using the owner's Windows session can reset the panel login without the old password | Medium | `02-Website/admin/reset-login.mjs:15` | Screen lock; reset is logged; sealed secrets are not opened by it | None without losing recovery | Accepted by design |
| V-08 | Log gaps: attempts during a lock and refused cross-site requests are not logged; no alert is sent; the log is not in the daily backup | Low | `02-Website/admin/server.mjs:171`, `02-Website/admin/server.mjs:155`, `02-Website/admin/store.mjs:63` | Login warns about a changed log `02-Website/admin/server.mjs:170`; monthly full copy | Log these events; include the log in backups | Open |
| V-09 | Owner's PC: missing Windows updates, and every Windows account can change the project folder | High | Found on 26 December 2026: [06-Security/01](../06-Security/01-shuruaati-suraksha.md), parts 1 and 3. Not rechecked | Steps in that guide | Owner | Open; do before launch |
| V-10 | Daily backups are plain JSON | Low (they hold content and settings, not the login) | `02-Website/admin/store.mjs:65` | Keep the USB locked away | In progress in another session | Open |
| V-11 | Links to plain `http://` official pages are allowed with a warning, so the target page can be altered on the way | Low | `02-Website/src/lib/content.mjs:140` | Prefer https; vacancy rows require it `02-Website/src/lib/vacancies.mjs:51` | Owner's decision per link | Accepted, some offices have no https (not verified per link) |

Rule from the requirement source: an open critical or high item that can be exploited blocks launch. **V-09 therefore blocks launch until the owner confirms it is done.** Record a new item with evidence, severity, mitigation and status; do not delete closed ones.

### Scans not done

Semgrep, Gitleaks, OWASP ZAP, SSL Labs, SecurityHeaders: no run is recorded in the repository. SSL Labs and SecurityHeaders need the live site. Dependency and container scanners have nothing to scan: no packages, no containers. The project's own scan (`02-Website/src/lib/scan.mjs:18`, `02-Website/src/lib/strict.mjs:96`) checks finished pages; it is not a source-code scanner.

## 5. Privacy and legal

- No reader accounts, comments or uploads. Saved lists stay in the browser: `02-Website/src/assets/app.js:49`, `02-Website/src/assets/app.js:76`.
- The search box sends its words in the page address (`02-Website/src/assets/search.js:3`), so the host will be able to see them. Filters on the vacancy list stay behind `#` and are not sent: `02-Website/src/assets/list.js:12`.
- Only the site name is passed on as referrer: `02-Website/src/lib/headers.mjs:30`.
- Analytics and ads are off. The policy text follows the settings: `02-Website/build.mjs:114`. Publishing stops if the policy changed but its date did not: `02-Website/tools/publish.mjs:41`.
- Consent, age and payment records: not built, because no such data is collected.
- Legal steps, complaints and open questions for a lawyer: [before launch](../05-Legal/01-launch-se-pehle.md), [complaints](../05-Legal/02-shikayat-aaye-to.md), [legal research](../01-Research/05-kanoon-copyright-privacy.md). Compliance with Indian privacy law has not been confirmed by a lawyer.
- Data map: in progress in another session.

## 6. Backup, recovery and monitoring

- What is copied, where, and how to restore: [06-Security/04](../06-Security/04-backup-aur-wapsi.md). Targets (1 day of data, 2 hours to recover) are in the [21-point list](../00-Yojana/02-jaanch-soochi.md).
- One backup is made at the first login of each day: `02-Website/admin/server.mjs:192`. Retention: `02-Website/admin/store.mjs:73`. No login that day means no backup.
- Restore is covered by tests `02-Website/tests/publish.test.mjs:49` and `02-Website/tests/harden.test.mjs:51`. A timed rehearsal on a second computer is not recorded.
- The daily backup does not contain the program, the log or the login file: `02-Website/admin/store.mjs:63`. The monthly full copy does.
- Routine checks: [06-Security/02](../06-Security/02-niyamit-jaanch.md). Uptime alerts are written as an owner step in [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md); not set up, because the site is not live.
- Failover to a second host: not built.

## 7. Evidence for this review

- Source read: panel, tools, build, scan, headers, content rules, tests.
- Run on 27 December 2026 with Node v26.15.1: `auth`, `core`, `strict` and `pages` test files. 33 tests, 33 passed. Public page files were changed by the other session during this review, so run them again before relying on this.
- Not run in this review: all other test files, including `admin`, `harden` and `publish`. Run everything with `02-Website/3-sab-test-chalayen.bat`.
- The admin server and the real publish command were not started.

## 8. Reporting a weakness

- The [contact page source](../02-Website/content/pages/contact.md) has a security section that asks for private reporting before publication.
- `security.txt` is generated once the security e-mail is set: `02-Website/build.mjs:133`. It is still a placeholder (`02-Website/site.config.json:10`), so **no working security contact exists yet**. The live build refuses to run until it is filled.
- No bug bounty and no promised reply time. The owner should decide a reply time before launch.
- Handling a report: record it in section 4, reproduce it on a copy, fix it, add a test that fails without the fix, publish, run the live check, then tell the reporter.

## 9. Incidents

Follow the printed page, in its order: **[06-Security/03, "if hacked"](../06-Security/03-hack-ho-jaye-to.md)**. It covers the first 15 minutes, rollback, accounts, reporting to CERT-In, clean-up and fake sites. Do not restate it here.

For the developer helping the owner:

1. Do not delete anything. Copy `02-Website/data/` (log, `published.json`, `posts-seen.json`) and `02-Website/live/` to separate media first.
2. Do not publish from a PC under suspicion. The fingerprints are stored on that PC and may be changed too.
3. From a clean PC, compare the program with git history and the monthly copy, then run the live check.
4. "The log chain is broken": first ask whether a backup was restored with the panel open (V-03). If not, treat it as an incident.
5. Afterwards write down the cause, add it to section 4, and add a test.

## 10. Update this file when

- the site goes live (verify TLS, headers, DNS, `security.txt`);
- ads or analytics are switched on;
- import, encrypted backups or trash restore are merged;
- a second user, a public form or any package is proposed. Each of these changes the threat model.
