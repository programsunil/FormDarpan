# Deployment and operations

For the next developer or AI session. Covers requirement sections 03, 10, 20, 21 and 24.

State on 27 December 2026: **BLOCKED on the owner's steps. Nothing is online.** No domain, no host project. The source code has been on GitHub since 31 December 2026, and the owner decided on 1 January 2027 to make it public; `live/` has no GitHub link. Everything about Cloudflare and GitHub below comes from code and official pages and was **not tested on a real host**. No staging, release or live URL exists.

Since 29 December 2026 there is a second way, not chosen yet: Hostinger shared hosting, because the owner thought of buying a plan there. Facts, order of steps and what is still to be built (a tested way back, privacy page, incident guide): [03-Hosting/06](../03-Hosting/06-hostinger-ke-kadam.md). The build writes `.htaccess` for it (`tests/hosting.test.mjs` tries its rules on the list of files; no real server has read it yet), and `tools/check-live.mjs --base` takes its trial addresses.

Checked on 27 December 2026 against branch `master-prompt`, commit `cf12b7b`. Places are named by file and function, because line numbers move.

## 1. Environments

| Environment | Made by | Where | Use |
|---|---|---|---|
| Local look | `node build.mjs` | `02-Website/dist/`, `http://127.0.0.1:4701` | Reading pages. **Not a release**: samples may be in it and live ads become empty boxes (`build()` in `02-Website/build.mjs`) |
| Tests | `node tools/run-tests.mjs` (or `3-sab-test-chalayen.bat`) | Temporary folders | Code changes |
| Release copy | `node tools/publish.mjs` | `02-Website/live/` | The scanned files, ready to send |
| Staging | **Not built** | - | See below |
| Production | `node tools/publish.mjs --send` | `live/` -> private GitHub repository -> Cloudflare Pages | Planned |

Staging: the site has no server, database or private data to separate, and the same files run everywhere. What the local look cannot show is DNS, TLS, redirects, host caching and whether the host really sends our headers. The live check covers headers, the move to https and content after the first release. It also accepts the host's trial address before the domain is connected: `node tools/check-live.mjs --base https://<name>.pages.dev` (`02-Website/tools/check-live.mjs`). If a change in hosting needs a rehearsal, use a second Pages project behind an access policy; that is not set up. The [hosting steps](../03-Hosting/02-site-live-karne-ke-kadam.md) contain a rehearsal on the trial address, before the domain is joined.

Settings live in `site.config.json`, one set for all. No secret is needed for a build. Panel secrets stay in `data/`, which git ignores (`.gitignore`, `02-Website/.gitignore`).

## 2. Release, as the code does it

The owner presses three buttons in the panel ([daily guide](../04-Updates/01-roz-ka-kaam.md)). Underneath, `publish()` in `02-Website/tools/publish.mjs` does this:

1. Builds in production mode, in memory only (`build()`).
2. Takes fingerprints of programs, settings and published posts (`identity()`), and scans every finished file (`scanFiles()`).
3. Stops on any problem. Nothing has been written yet.
4. With `--send`: stops if the programs have changed since the last sending and the tests have not passed on exactly this version. The first sending from a PC counts as changed.
5. Asks the owner about anything unusual. The answer is a code that fits only these exact questions and contents.
6. Writes changed files to `live/` and removes files an earlier build made (`writeChanged()` in `02-Website/build.mjs`).
7. Without `--send`: remembers this state as "last prepared" and ends.
8. With `--send`: refuses foreign git settings in `live/` (`plantedIn()` in `02-Website/tools/git.mjs`), makes a backup, commits, compares what git holds with the scanned files byte for byte (`compareTree()`), pushes to `main` only, and compares again with the pushed copy.
9. After a successful push only: remembers the state as "last sent", writes the list of sent files to `data/sent.json` and one line to `data/releases.jsonl`.

"Last prepared" and "last sent" are two separate memories in `data/published.json`. A yes given while preparing does not count for sending: `--send` compares with what was last sent and asks again.

Exit codes: 0 done, 1 stopped, 2 needs an answer. The panel stops any tool after three minutes (`run()` in `02-Website/admin/server.mjs`).

**There is no CI or protected branch, and publishing does not run the tests itself.** `node tools/run-tests.mjs` runs every test file and, if all pass, records the fingerprint of the tested programs in `data/tests.json`. Without a matching record a changed program is not sent; while preparing, the same point is only a question. Changed policy pages alone do not need a test run. `npm test` runs the same tests but writes no record.

### Live check

About two minutes after sending, run "live check" in the panel, or `node tools/check-live.mjs`. It compares the online files with the list of files last sent. If this PC has no such record, it uses the prepared `live/` folder and says so. All of it is `checkLive()` in `02-Website/tools/check-live.mjs`. It checks:

- home, privacy page, every file that is not HTML, and 10 other pages at random;
- each page asked for in four ways: computer, phone, arriving from Google, Google itself (`WAYS`);
- security headers, cookies, forced moves;
- a missing address must give our 404 page, private addresses must not open;
- http and `www`, asked in the same four ways, must lead to our own address; a move to a foreign one is a fault, a site that opens under two addresses a note;
- pages, `sw.js` and the answer for a missing file must not be kept longer than an hour (`Cache-Control`); no ban for Google (`X-Robots-Tag`) at the real address;
- at a trial address of Hostinger repacked PNG files and the host's own `robots.txt` are only a note;
- when nothing came but "too many questions" (429) or a waiting page of the host, the check calls itself unfinished instead of naming the guide for a hacked site. Such words are never taken as an all-clear, because a hacker can write them too;
- files on GitHub that we did not send, after a look for foreign git settings.

A pass is a sample, not every page. Then open the changed post on a phone with mobile data.

`data/releases.jsonl` records each release (time, commit, address, pages, posts, open vacancies, program fingerprint) and each later live check. The full copy contains it (`collect()` in `02-Website/tools/full-copy.mjs`), the daily backup does not. See section 9. Note the phone check by hand.

## 3. What stops a release

| Gate | Where |
|---|---|
| Settings still hold `CHANGE-ME`, or a name, city or e-mail field is empty | `build()` |
| Sending while the domain of `site.url` is not registered or has lapsed (asked of the name server system); an unclear answer becomes a question | `domainState()`, `publish()` |
| Site name or address uses a barred word; address is not https | `build()`, `nameProblem()` |
| Any npm package or `node_modules` | `build()` |
| A published post fails its checks (for example, no source) | `checkPost()` in `02-Website/src/lib/content.mjs` |
| Two pages at one address, or a redirect that does not lead to a page of ours | `build()` |
| Ads in preview mode, or a wrong publisher ID | `build()` |
| Unknown script, tag, attribute, file type or outside resource | `scanFiles()` in `02-Website/src/lib/scan.mjs`, `strictFiles()` in `02-Website/src/lib/strict.mjs` |
| More than 20,000 files (a warning comes above 18,000) | `strictFiles()`, `publish()` |
| A file in `live/` that we did not make | `publish()` |
| Policy text changed since the last release but not its date | `policyOf()`, `publish()` |
| The vacancy list disappeared | `publish()` |
| Changed programs, or a first sending, without passed tests | `publish()` with `--send` |
| `live/` is not linked to GitHub, or its branch is not `main` | `publish()` |
| Git settings in `live/` that could start a program or change the address | `plantedIn()`. Besides that, `runGit()` lets git speak only https and to local folders. Test `safety`: "git speaks only https and to our own folders" |
| Git holds something other than the scanned files | `compareTree()` |
| GitHub has a change that did not come from this PC | the push is refused, `publish()` explains it |

**Asks first, does not stop for good:** first release from a PC, with a reminder of the trademark search, the lawyer and the folder lock; another address in `live/.git/config` than at the last sending (`originOf()`); new outside sites; settings, programs, official-site list or posts changed outside the panel; open vacancies down by more than 40 percent; page count down by more than 20 percent or up by more than 50 percent. Small counts are exempt (`ask` in `publish()`).

**Only people hold these:** the content matches the notice, the page was read on a phone, no open critical or high security item ([SECURITY, section 4](SECURITY.md)). None is open since V-09 was closed on 27 December 2026.

## 4. Rollback and forward recovery

Trigger a rollback when the live check fails twice, five minutes apart; when a wrong date or link is on a busy page and cannot be corrected at once; or when pages open without style. If the online content was changed by somebody else, follow [if hacked](../06-Security/03-hack-ho-jaye-to.md) instead.

**Fast: host rollback.** [Click path](../03-Hosting/02-site-live-karne-ke-kadam.md). Cloudflare allows it only to a successful production deployment that still exists, not to a preview. Deployments older than 30 days are deleted, except the 100 newest and the current one ([official page](https://developers.cloudflare.com/pages/configuration/rollbacks/), opened 27 December 2026). It changes only what the host shows. GitHub and `live/` still hold the bad version, so:

- the live check will report differences until the next good release. That is expected here;
- the next release goes out from the PC as usual, so **correct the source before sending anything**. Sending unchanged content makes no new commit, so it cannot undo a rollback; use the Deployments page for that. How Pages treats the first push after a rollback was not verified; check the Deployments page.

**Normal: forward recovery.** Correct the post in the panel, or bring back an older version of it, then release again. For most wrong facts this is the right way, because it also leaves a "what changed" note for readers.

**Content damaged on the PC:** [backup and restore](../06-Security/04-backup-aur-wapsi.md). The tool refuses to put a backup in place while the panel is open (`panelOpen()` in `02-Website/tools/restore.mjs`). The next release will ask about posts changed outside the panel; that is expected.

**Program broken:** return the source to the last good commit in this repository, run `node tools/run-tests.mjs`, build, release. The next release names the changed programs.

**Never** edit files in `live/` by hand, force-push `live/`, or delete the GitHub repository to "clean up": the release would stop or the evidence would be lost.

There is no database and a release does not change stored posts. Posts, the vacancy list and backups carry a shape number: older data is brought up when it is read, data of a newer program is refused (`02-Website/src/lib/shape.mjs`; test `admin`: "data has a number for its shape"). So after going back to an older program, newer data may be refused; restore a backup from that time.

Rehearsal of rollback: **not done**, the site is not online. Do it on the trial address before the domain is joined ([steps](../03-Hosting/02-site-live-karne-ke-kadam.md)): release a harmless wording change, roll back, look, then change one more word and release again: a release without a change sends nothing, and the live check would go on reporting the older version.

## 5. First launch, in order

"Owner" means nobody else may do it: identity, money, passwords or consent are involved.

| # | Step | Who | Guide | State |
|---|---|---|---|---|
| 1 | PC updates and folder lock (V-09) | Owner | [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | Done, 27 December 2026 |
| 2 | Trademark look-up, buy domain, two-step login, auto-renew, transfer lock | Owner | [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md) | Waiting for the owner |
| 3 | Lawyer's answers | Owner | [05-Legal/01](../05-Legal/01-launch-se-pehle.md) | Open |
| 4 | Site mail address | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), part A | Open |
| 5 | Panel login; site address, name, city, mail in settings | Owner | Same, part B | Done, 27 December 2026; the mailbox is step 4 |
| 6 | Full tests with `node tools/run-tests.mjs` (the first sending stops without them), `node tools/check-links.mjs`, build, read pages on a phone-size screen | AI or developer | [README](../02-Website/README.md) | Repeat on the release version |
| 7 | Locked full copy on USB (`8-poori-copy-USB.bat`) | Owner | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) | Open |
| 8 | Private GitHub repository, link `live/`, first send, read every line of the first question | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), part B | Open |
| 8a | Look again at the six institutions for which `/asli-site/` prints a security warning, on the day of the launch | AI | [05-Legal/01](../05-Legal/01-launch-se-pehle.md) | Open |
| 9 | Host project: no build command, output `/`, branch `main`. Then live check with `--base` on the `pages.dev` address, before step 10 redirects it. Rehearse a rollback here | Owner | Same, part C | Open |
| 10 | Address, https, redirects of `www`, `.in` and `pages.dev`; mail hiding and script injection off | Owner | Same, part D | Open |
| 11 | Live check, phone on mobile data, redirect check | Owner with AI | Same, part E | Open |
| 12 | DNS export, SPF, DKIM, DMARC, uptime alert and a test alert | Owner | [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md) | Open |
| 13 | Search Console, sitemap, channels | Owner | [03-Hosting/03](../03-Hosting/03-live-hone-ke-baad.md) | Open |

Only step 11 passing allows the words "the site is live". Watch it daily for the first week. HTTPS memory in browsers (HSTS) starts at five minutes and is raised in steps (`HSTS` in `02-Website/src/lib/headers.mjs`). Raise it late: a browser keeps the rule for the whole period unless it reaches the site again over working HTTPS.

**Days needed.** The 30-day schedule in section 24 of the requirements assumes a backend and accounts, which this site does not have. Building is largely done; the time to launch depends on steps 1 to 5, so no date is given.

**Brand kit.** Name and domain reasons: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md). Icons and the mark are drawn by the build (`emblem()` in `02-Website/src/lib/png.mjs`); share picture `02-Website/src/og-FormDarpan.png`; licences: [ASSET_LICENSES](ASSET_LICENSES.md). Trademark search: not done.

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

Scratch development build of commit `fc7e9d4` on 27 December 2026: 124 pages, 27 posts, 1,619 open vacancies, 150 files, 9.5 MB in all. Sizes by page type: [SEO, section 8](SEO.md).

| File | Raw | gzip |
|---|---:|---:|
| Home page | 41 KB | 9 KB |
| Vacancy list, largest page | 178 KB | 29 KB |
| Vacancy data, loaded when the list is searched or filtered | 1,969 KB | 357 KB with 2,180 vacancies on this computer; without the 128 rows held back a little less |
| Style sheet | 36 KB | 9 KB |

gzip was measured on the PC (1 KB = 1,024 bytes). Cloudflare says it serves gzip and Brotli when possible ([official page](https://developers.cloudflare.com/pages/configuration/serving-pages/)); the real transfer size was not measured. Publishing warns when the vacancy data passes 450 KB after gzip (`heavy` in `publish()`).

### Exam or result day

There is no server of ours, no database and no function, so more readers mean more static requests at the host's edge. Illustrative: 100,000 views x 6 files each = 600,000 requests; if each view moved 100 KB, about 10 GB. Both inputs are assumptions. At the prices above this costs Rs 0. **How many readers at once the site can carry is not known, and no number should be claimed.** No measurement with many readers exists; why, is in [TESTING](TESTING.md). The test `load` measures building 5,000 posts, not readers. Do not load-test the public host without checking its rules.

What can really go wrong, and the answer:

| Weak point | Answer |
|---|---|
| Government site is down | Give a second official way if one exists; never copy a login page |
| Old page asks for a style file that the new release removed. Names change with content and old files are removed (`names` and `writeChanged()` in `02-Website/build.mjs`) | No design or program change on a peak day. The host may keep old files for up to a week but says they can disappear at any time ([official page](https://developers.cloudflare.com/pages/configuration/serving-pages/)) |
| Host trouble while sending | The old site stays. Try again later, one release at a time |
| Vacancy data grows | About 357 KB per reader who searches (our own limit: 450 KB) is the heaviest part on a slow phone. At this size per row the limit is reached near 2,750 vacancies; then the file must be split by state |
| Wrong news spreads fast | Page prepared beforehand with "not out yet"; same address; change link and status only |

Never add: Pages Functions, Workers code in front of the files, or custom Cache Rules. Functions bring a daily request limit; [Cloudflare warns](https://developers.cloudflare.com/pages/configuration/serving-pages/) that custom caching can serve old content after a release.

WAF rules, rate limits, load balancing, autoscaling, connection pools, a second host: **not built**, because there is no origin server to protect or scale. The host's DDoS protection applies on every plan ([research 07](../01-Research/07-technology-aur-hosting.md)). Host comparison: same file, section 2.3.

Costs, break-even and the paid plan: [GROWTH_AND_MONEY, section 6](GROWTH_AND_MONEY.md). The free plan has no bill, so no spending alert is needed. Set one the same day a paid plan is bought.

## 7. Maintenance calendar

Routine details are in the linked guides; this is the order. All by the owner unless marked.

| When | What | Guide |
|---|---|---|
| Daily | New notices, changed last dates, reader corrections | [04-Updates/01](../04-Updates/01-roz-ka-kaam.md) |
| Daily | Open the panel once: the day's backup is made then (`daily()` in `02-Website/admin/server.mjs`). Every sending makes one too | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) |
| Daily | Uptime alert, Search Console mail | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Each release | Live check after two minutes | Section 2 |
| Weekly | A release even without news: counts, lists and the sitemap age otherwise. No automatic build exists | Section 2 |
| Weekly | Link check, live check, Search Console, spam search, locked full copy on USB | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Monthly | Windows updates, all tests, account members | Same |
| Monthly | Monthly sheet: posts, corrections, clicks, followers, money | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| Monthly (AI) | Node.js security news; there are no packages to update. File count against 20,000 | [07-technology](../01-Research/07-technology-aur-hosting.md) |
| Quarterly | Open a backup in a separate folder; rehearse the first 15 minutes of an incident | [06-Security/03](../06-Security/03-hack-ho-jaye-to.md) |
| Quarterly | Risks, host limits and terms, privacy text, licences | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| January and July | Log in to every account once | [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) |
| Yearly | Domain renewal, recovery codes, policy pages | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |

`security.txt` expires 330 days after the last build (`build()`), so regular releases keep it valid. TLS certificates are the host's work; not verified until the site is online.

## 8. Handover

On call: the owner, alone. No deputy is named and no support hours are promised. That is a risk, not a plan.

Give to the next person:

- [ ] This repository with its history. It is only on the owner's PC; check with `git remote -v`
- [ ] `02-Website/data/` on separate media, from hand to hand: it holds the login file, and neither git nor the full copy holds it
- [ ] [CLAUDE.md](../CLAUDE.md), [ARCHITECTURE](ARCHITECTURE.md), [SECURITY](SECURITY.md), this file
- [ ] The filled [account list](../00-Yojana/03-khaton-ki-suchi.md): who owns what and where recovery codes lie, never the codes
- [ ] Domain expiry date and registrar, DNS export
- [ ] Last release and live check: the last lines of `02-Website/data/releases.jsonl`
- [ ] Last backup, last restore test, open items of the vulnerability register
- [ ] Decisions waiting for the owner, and what must not be done without a yes: release, spending, DNS, messages

Accounts stay in the owner's name. Helpers get their own login with the least rights, removed afterwards. After a handover the old holder's sessions and access are removed and secrets changed.

Moving to another host: [steps](../00-Yojana/03-khaton-ki-suchi.md). Send the files of `live/` without `.git`, never `dist/` (section 1). HTTPS, redirects and headers must be checked again there.

## 9. Known defects

More are listed in [ARCHITECTURE, section 10](ARCHITECTURE.md) and [SECURITY, section 4](SECURITY.md).

Open on 27 December 2026:

**The memory of the last sending is in no backup.** `data/sent.json` and `data/published.json` are neither in the daily backup (`makeBackup()` in `02-Website/admin/store.mjs`) nor in the full copy (`collect()` in `02-Website/tools/full-copy.mjs`). After a lost disk the first sending from a new PC has nothing to compare with, so it asks everything again. Found by reading.

Fixed since the first version of this page:

| Defect | Now | Proof |
|---|---|---|
| The list of sendings, `data/releases.jsonl`, was in no backup | It is in the full copy, not in the daily backup | Test `publish`: "the locked full copy" |
| Preparing counted as sending | Two memories; `--send` compares only with what was last sent | Test `safety`: "a yes given while preparing does not count for sending; an untested program is never sent" |
| Tests were a question, not a gate | `--send` stops when the tests have not passed on this program | Same test |
| A failed or only prepared release made the live check report differences | It compares with `data/sent.json` | Test `safety`: "a sending that fails is no 'hacked site'" |
| The host-moving guide named `dist` | It names `live` and warns against `dist` | Read in [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) |
