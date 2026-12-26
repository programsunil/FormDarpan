# Deployment and operations

For the next developer or AI session. Covers requirement sections 03, 10, 20, 21 and 24.

State on 27 December 2026: **BLOCKED on the owner's steps. Nothing is online.** No domain, no GitHub link, no host project. Everything about Cloudflare and GitHub below comes from code and official pages and was **not tested on a real host**. No staging, release or live URL exists.

Checked on 27 December 2026 against the working tree of branch `master-prompt`: commit `ed2da76` plus changes from another session that were not yet committed. Line numbers move; search for the function name if one does not fit.

## 1. Environments

| Environment | Made by | Where | Use |
|---|---|---|---|
| Local look | `node build.mjs` | `02-Website/dist/`, `http://127.0.0.1:4701` | Reading pages. **Not a release**: samples may be in it and live ads become empty boxes (`02-Website/build.mjs:35`, `02-Website/build.mjs:52`) |
| Tests | `node tools/run-tests.mjs` (or `3-sab-test-chalayen.bat`) | Temporary folders | Code changes |
| Release copy | `node tools/publish.mjs` | `02-Website/live/` | The scanned files, ready to send |
| Staging | **Not built** | - | See below |
| Production | `node tools/publish.mjs --send` | `live/` -> private GitHub repository -> Cloudflare Pages | Planned |

Staging: the site has no server, database or private data to separate, and the same files run everywhere. What the local look cannot show is DNS, TLS, redirects, host caching and whether the host really sends our headers. The live check covers headers, the move to https and content after the first release. It also accepts the host's trial address before the domain is connected: `node tools/check-live.mjs --base https://<name>.pages.dev` (`02-Website/tools/check-live.mjs:62-63`). If a change in hosting needs a rehearsal, use a second Pages project behind an access policy; that is not set up.

Settings live in `site.config.json`, one set for all. No secret is needed for a build. Panel secrets stay in `data/`, which git ignores (`.gitignore`, `02-Website/.gitignore`).

## 2. Release, as the code does it

The owner presses three buttons in the panel ([daily guide](../04-Updates/01-roz-ka-kaam.md)). Underneath, `publish()` in `02-Website/tools/publish.mjs` does this:

1. Builds in production mode, in memory only (line 38).
2. Takes fingerprints of programs, settings and published posts (lines 21-29), and scans every finished file (line 42).
3. Stops on any problem. Nothing has been written yet (line 46).
4. Asks the owner about anything unusual. The answer is a code that fits only these exact questions and contents (lines 52-71).
5. Writes changed files to `live/` and removes files an earlier build made (line 73, `02-Website/build.mjs:152-170`).
6. Without `--send`: remembers this state for the next comparison and ends (lines 75-76).
7. With `--send`: refuses foreign git settings in `live/` (line 79), commits (lines 81-82), compares what git holds with the scanned files byte for byte (line 84), pushes to `main` only (lines 86-87), and compares again with the pushed copy (line 88).
8. After a successful push only: remembers the state, writes the list of sent files to `data/sent.json` and one line to `data/releases.jsonl` (lines 89-93).

Exit codes: 0 done, 1 stopped, 2 needs an answer (line 5). The panel stops any tool after three minutes (`02-Website/admin/server.mjs:257-264`).

**There is no CI or protected branch, and publishing does not run the tests.** `node tools/run-tests.mjs` runs every test file and, if all pass, records the fingerprint of the tested programs in `data/tests.json`. On the first release, or after a program change, `publish.mjs` asks when that record does not match (line 69). It is a question, not a stop. `npm test` runs the same tests but writes no record (`02-Website/package.json:17`). Send nothing if a test fails.

### Live check

About two minutes after sending, run "live check" in the panel, or `node tools/check-live.mjs`. It compares the online files with the list of files last sent. If this PC has no such record, it uses the prepared `live/` folder and says so (`02-Website/tools/check-live.mjs:20-24`). It checks:

- home, privacy page, every file that is not HTML, and 10 other pages at random (`:18`, `:24-26`);
- each page asked for in four ways: computer, phone, arriving from Google, Google itself (`:13`, `:37-40`);
- security headers, cookies, forced moves (`:31-35`);
- a missing address must give our 404 page, private addresses must not open, http must lead to https (`:44-49`);
- files on GitHub that we did not send (`:51-56`).

A pass is a sample, not every page. Then open the changed post on a phone with mobile data.

`data/releases.jsonl` records each release (time, commit, address, pages, posts, open vacancies, program fingerprint) and each later live check (`02-Website/tools/publish.mjs:93`, `02-Website/tools/check-live.mjs:64`). It is not in the daily backup (`02-Website/admin/store.mjs:85-88`), only in the monthly full copy. Note the phone check by hand.

## 3. What stops a release

| Gate | Where |
|---|---|
| Settings still hold `CHANGE-ME`, or a name, city or e-mail field is empty | `02-Website/build.mjs:28-33` |
| Site name or address uses a barred word; address is not https | `02-Website/build.mjs:39-40` |
| Any npm package or `node_modules` | `02-Website/build.mjs:42-45` |
| A published post fails its checks (for example, no source) | `02-Website/build.mjs:53-54` |
| Two pages at one address | `02-Website/build.mjs:68` |
| Ads in preview mode, or a wrong publisher ID | `02-Website/build.mjs:36-37` |
| Unknown script, tag, attribute, file type or outside resource | `02-Website/src/lib/scan.mjs:18`, `02-Website/src/lib/strict.mjs:96` |
| More than 20,000 files (a warning comes above 18,000) | `02-Website/src/lib/strict.mjs:98`, `02-Website/tools/publish.mjs:47` |
| A file in `live/` that we did not make | `02-Website/tools/publish.mjs:43` |
| Policy text changed since the last release but not its date | `02-Website/tools/publish.mjs:44` |
| The vacancy list disappeared | `02-Website/tools/publish.mjs:45` |
| `live/` is not linked to GitHub, or its branch is not `main` | `02-Website/tools/publish.mjs:78`, `:86` |
| Git settings in `live/` that could start a program or change the address | `02-Website/tools/publish.mjs:79`, `02-Website/tools/git.mjs:20-25`; a gap is V-02 in [SECURITY](SECURITY.md) |
| Git holds something other than the scanned files | `02-Website/tools/publish.mjs:84`, `:88` |
| GitHub has a change that did not come from this PC | `02-Website/tools/publish.mjs:87` |

**Asks first, does not stop for good:** first release from a PC; new outside sites; settings, programs, official-site list or posts changed outside the panel; programs whose tests are not recorded as passed; open vacancies down by more than 40 percent; page count down by more than 20 percent or up by more than 50 percent. Small counts are exempt (`02-Website/tools/publish.mjs:52-69`).

**Only people hold these:** the content matches the notice, the page was read on a phone, no open critical or high security item ([SECURITY, section 4](SECURITY.md)). V-09 there blocks the first launch.

## 4. Rollback and forward recovery

Trigger a rollback when the live check fails twice, five minutes apart; when a wrong date or link is on a busy page and cannot be corrected at once; or when pages open without style. If the online content was changed by somebody else, follow [if hacked](../06-Security/03-hack-ho-jaye-to.md) instead.

**Fast: host rollback.** [Click path](../03-Hosting/02-site-live-karne-ke-kadam.md). Cloudflare allows it only to a successful production deployment that still exists, not to a preview. Deployments older than 30 days are deleted, except the 100 newest and the current one ([official page](https://developers.cloudflare.com/pages/configuration/rollbacks/), opened 27 December 2026). It changes only what the host shows. GitHub and `live/` still hold the bad version, so:

- the live check will report differences until the next good release. That is expected here;
- the next release goes out from the PC as usual, so **correct the source before sending anything**. Sending unchanged content makes no new commit (`02-Website/tools/publish.mjs:82`), so it cannot undo a rollback; use the Deployments page for that. How Pages treats the first push after a rollback was not verified; check the Deployments page.

**Normal: forward recovery.** Correct the post in the panel, or bring back an older version of it, then release again. For most wrong facts this is the right way, because it also leaves a "what changed" note for readers.

**Content damaged on the PC:** [backup and restore](../06-Security/04-backup-aur-wapsi.md). The tool refuses to put a backup in place while the panel is open (`02-Website/tools/restore.mjs:27`). The next release will ask about posts changed outside the panel; that is expected.

**Program broken:** return the source to the last good commit in this repository, run `node tools/run-tests.mjs`, build, release. The next release names the changed programs.

**Never** edit files in `live/` by hand, force-push `live/`, or delete the GitHub repository to "clean up": the release would stop or the evidence would be lost.

There are no database migrations, so nothing in a release changes stored data. A data version number is in progress in another session.

Rehearsal of rollback: **not done**, the site is not online. Do one in the first week: release a harmless wording change, roll back, look, release again.

## 5. First launch, in order

"Owner" means nobody else may do it: identity, money, passwords or consent are involved.

| # | Step | Who | Guide | State |
|---|---|---|---|---|
| 1 | PC updates and folder lock (V-09) | Owner | [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | Open |
| 2 | Trademark look-up, buy domain, two-step login, auto-renew, transfer lock | Owner | [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md) | Waiting for the owner |
| 3 | Lawyer's answers | Owner | [05-Legal/01](../05-Legal/01-launch-se-pehle.md) | Open |
| 4 | Site mail address | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), part A | Open |
| 5 | Panel login; site address, name, city, mail in settings | Owner | Same, part B | Open |
| 6 | Full tests, `node tools/check-links.mjs`, build, read pages on a phone-size screen | AI or developer | [README](../02-Website/README.md) | Repeat on the release version |
| 7 | Backup, and a copy on USB | Owner | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) | Open |
| 8 | Private GitHub repository, link `live/`, first send, read every line of the first question | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), part B | Open |
| 9 | Host project: no build command, output `/`, branch `main`. Then live check with `--base` on the `pages.dev` address, before step 10 redirects it | Owner | Same, part C | Open |
| 10 | Address, https, redirects of `www`, `.in` and `pages.dev`; mail hiding and script injection off | Owner | Same, part D | Open |
| 11 | Live check, phone on mobile data, redirect check | Owner with AI | Same, part E | Open |
| 12 | DNS export, SPF, DKIM, DMARC, uptime alert and a test alert | Owner | [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md) | Open |
| 13 | Search Console, sitemap, channels | Owner | [03-Hosting/03](../03-Hosting/03-live-hone-ke-baad.md) | Open |

Only step 11 passing allows the words "the site is live". Watch it daily for the first week. HTTPS memory in browsers (HSTS) starts at five minutes and is raised in steps (`02-Website/src/lib/headers.mjs:20-21`). Raise it late: a browser keeps the rule for the whole period unless it reaches the site again over working HTTPS.

**Days needed.** The 30-day schedule in section 24 of the requirements assumes a backend and accounts, which this site does not have. Building is largely done; the time to launch depends on steps 1 to 5, so no date is given.

**Brand kit.** Name and domain reasons: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md). Icons and the mark are drawn by the build (`02-Website/build.mjs:138-141`); share picture `02-Website/src/og-FormDarpan.png`; licences: [ASSET_LICENSES](ASSET_LICENSES.md). Trademark search: not done.

## 6. Capacity and cost

### Host limits, free plan

From Cloudflare's own pages, opened 27 December 2026. Read them again before launch.

| Limit | Value | Source |
|---|---|---|
| Requests for static files | Free and unlimited, on free and paid plans | [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| Files per site | 20,000 | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Size of one file | 25 MiB | Same |
| Builds | 500 a month, one at a time, 20 minutes each | Same |
| Header rules | 100 rules, 2,000 characters a line | Same |

Whether a push without a build command counts as a build was not verified. Assume it does: 500 / 30 is about 16 releases a day.

The free plan carries no uptime guarantee, is described for personal and hobby projects, and may be ended by Cloudflare at will; no ban on ads was found in the terms ([research 07, 2.2](../01-Research/07-technology-aur-hosting.md)). Do not promise readers an uptime. That research advises the paid plan once there is income.

### Our size

Development build in memory on 27 December 2026: 124 pages, 27 posts, 1,619 open vacancies, 150 files, 10.3 MB in all.

| File | Raw | gzip |
|---|---:|---:|
| Home page | 41 KB | 10 KB |
| Vacancy list, page 1 | 170 KB | 29 KB |
| Vacancy data, loaded when the list is searched or filtered | 1,531 KB | 332 KB |
| Style sheet | 34 KB | 9 KB |

gzip was measured on the PC (1 KB = 1,024 bytes). Cloudflare says it serves gzip and Brotli when possible ([official page](https://developers.cloudflare.com/pages/configuration/serving-pages/)); the real transfer size was not measured. Publishing warns when the vacancy data passes 450 KB after gzip (`02-Website/tools/publish.mjs:49`).

### Exam or result day

There is no server of ours, no database and no function, so more readers mean more static requests at the host's edge. Illustrative: 100,000 views x 6 files each = 600,000 requests; if each view moved 100 KB, about 10 GB. Both inputs are assumptions. At the prices above this costs Rs 0. **How many readers at once the site can carry is not known, and no number should be claimed.** Speed and load measurement is in progress in another session. The existing load test measures building 5,000 posts, not readers (`02-Website/tests/load.test.mjs:7`). Do not load-test the public host without checking its rules.

What can really go wrong, and the answer:

| Weak point | Answer |
|---|---|
| Government site is down | Give a second official way if one exists; never copy a login page |
| Old page asks for a style file that the new release removed. Names change with content (`02-Website/build.mjs:82-83`) and old files are removed (`02-Website/build.mjs:164-166`) | No design or program change on a peak day. The host may keep old files for up to a week but says they can disappear at any time ([official page](https://developers.cloudflare.com/pages/configuration/serving-pages/)) |
| Host trouble while sending | The old site stays. Try again later, one release at a time |
| Vacancy data grows | 332 KB per reader who searches is the heaviest part on a slow phone. Watch it when rows are added |
| Wrong news spreads fast | Page prepared beforehand with "not out yet"; same address; change link and status only |

Never add: Pages Functions, Workers code in front of the files, or custom Cache Rules. Functions bring a daily request limit; [Cloudflare warns](https://developers.cloudflare.com/pages/configuration/serving-pages/) that custom caching can serve old content after a release.

WAF rules, rate limits, load balancing, autoscaling, connection pools, a second host: **not built**, because there is no origin server to protect or scale. The host's DDoS protection applies on every plan ([research 07](../01-Research/07-technology-aur-hosting.md)). Host comparison: same file, section 2.3.

Costs, break-even and the paid plan: [GROWTH_AND_MONEY, section 6](GROWTH_AND_MONEY.md). The free plan has no bill, so no spending alert is needed. Set one the same day a paid plan is bought.

## 7. Maintenance calendar

Routine details are in the linked guides; this is the order. All by the owner unless marked.

| When | What | Guide |
|---|---|---|
| Daily | New notices, changed last dates, reader corrections | [04-Updates/01](../04-Updates/01-roz-ka-kaam.md) |
| Daily | Log in once: the day's backup is made then (`02-Website/admin/server.mjs:243`) | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) |
| Daily | Uptime alert, Search Console mail | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Each release | Live check after two minutes | Section 2 |
| Weekly | A release even without news: counts, lists and the sitemap age otherwise. No automatic build exists | Section 2 |
| Weekly | Link check, live check, Search Console, spam search, USB backup | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Monthly | Windows updates, all tests, account members, full copy on USB | Same |
| Monthly | Monthly sheet: posts, corrections, clicks, followers, money | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| Monthly (AI) | Node.js security news; there are no packages to update. File count against 20,000 | [07-technology](../01-Research/07-technology-aur-hosting.md) |
| Quarterly | Open a backup in a separate folder; rehearse the first 15 minutes of an incident | [06-Security/03](../06-Security/03-hack-ho-jaye-to.md) |
| Quarterly | Risks, host limits and terms, privacy text, licences | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| January and July | Log in to every account once | [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) |
| Yearly | Domain renewal, recovery codes, policy pages | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |

`security.txt` expires 330 days after the last build (`02-Website/build.mjs:134`), so regular releases keep it valid. TLS certificates are the host's work; not verified until the site is online.

## 8. Handover

On call: the owner, alone. No deputy is named and no support hours are promised. That is a risk, not a plan.

Give to the next person:

- [ ] This repository with its history. It is only on the owner's PC; check with `git remote -v`
- [ ] `02-Website/data/` on separate media, from hand to hand: it holds the login file, and git does not hold it
- [ ] [CLAUDE.md](../CLAUDE.md), [ARCHITECTURE](ARCHITECTURE.md), [SECURITY](SECURITY.md), this file
- [ ] The filled [account list](../00-Yojana/03-khaton-ki-suchi.md): who owns what and where recovery codes lie, never the codes
- [ ] Domain expiry date and registrar, DNS export
- [ ] Last release and live check: the last lines of `02-Website/data/releases.jsonl`
- [ ] Last backup, last restore test, open items of the vulnerability register
- [ ] Decisions waiting for the owner, and what must not be done without a yes: release, spending, DNS, messages

Accounts stay in the owner's name. Helpers get their own login with the least rights, removed afterwards. After a handover the old holder's sessions and access are removed and secrets changed.

Moving to another host: [steps](../00-Yojana/03-khaton-ki-suchi.md), but send the files of `live/` without `.git`, not `dist/` as that page says (section 1). HTTPS, redirects and headers must be checked again there.

## 9. Known defects

Open on 27 December 2026. Number 1 was reproduced with a small script in a temporary folder. More are listed in [ARCHITECTURE, section 10](ARCHITECTURE.md) and [SECURITY, section 4](SECURITY.md).

1. **Preparing counts as sending.** Without `--send`, `02-Website/tools/publish.mjs:75-76` still stores the new settings, programs, posts, outside sites and page count as "last time". A later `--send` no longer asks about them, not even about tests that never ran. In the panel the prepare button shows only until GitHub is linked (`02-Website/admin/ui/admin.js:291`), so this concerns the command line and the first linked release. Until fixed: read the questions at the prepare step as if it were the release.
2. **Wrong folder in the host-moving guide.** [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) says to upload `dist`, which is unscanned and not a production build.
3. **Tests are a question, not a gate.** The owner can accept it and release a program whose tests did not run (`02-Website/tools/publish.mjs:69-71`).

Fixed in the uncommitted changes: a failed or only prepared release no longer makes the live check report differences. The check now uses `data/sent.json`. Repeated with a failed push and a prepare: 0 differences each time.
