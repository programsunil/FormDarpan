# Project status

**As of 27 December 2026.** Update this page at the end of every batch. Details: [ledger](REQUIREMENTS_TRACEABILITY.md), [release report](RELEASE_REPORT.md), [tests](TESTING.md).

## In one line

The site and the panel are built and tested on the owner's computer. **Nothing is online.** The launch waits for steps only the owner can do.

| Stage | State |
|---|---|
| Coded | yes, branches `main` and `master-prompt` |
| Tested | All tests, 11 pages in 9 views, and the first login of the panel walked through in a browser on a copy: password button, phone code, settings saved (27 December 2026, 07:15) |
| Online | no: no domain, no host account, panel login not set up yet |

Of 490 demands of the [master prompt](MASTER_PROMPT.md): 335 done with evidence, 36 partly, 1 not, 57 wait for the owner or the launch, 17 deliberately later, 44 do not apply.

## Waiting for the owner, in this order

1. ~~Windows updates and the lock on the project folder~~ done on 27 December 2026 (rows 11-A4, 11-A5)
2. Domain: the registry did not show the name on 27 December 2026, 01:28 UTC; the owner says the ticket was sent that morning, case number not noted yet. Text in [03-Hosting/04](../03-Hosting/04-cloudflare-ticket.md)
3. Trademark search: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md)
4. ~~Panel login~~ made by the owner on 27 December 2026, 07:26 (line in the panel log). Name, city, site address and contact@formdarpan.com are filled in since 27 December 2026; the mailbox itself needs the domain
5. One talk with a lawyer: [05-Legal/01](../05-Legal/01-launch-se-pehle.md)
6. Compare every published post with its notice once by eye (29 on 27 December 2026; the panel shows which)
7. First locked copy on a USB stick, and one rehearsal on another computer: [06-Security/04](../06-Security/04-backup-aur-wapsi.md)
8. Host, rehearsal on the trial address, then the real address: [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md)

**Work of the AI before the launch:** Look again at the six institutions for which `/asli-site/` prints a security warning, on the day of the launch ([05-Legal/01](../05-Legal/01-launch-se-pehle.md)); write the date of the look for each.

## Final audit, 27 December 2026

Six readers read commit `7baa202`; every finding was tried to be refuted by another reader. Three points stopped a launch and are repaired with tests: a test that failed once the real address was filled in, git refusing the folder in a second Windows account, and a rehearsal guide that ended with the old version online. What is left is in the table below. Rows changed: see the ledger.

## Open, nobody on it

| What | Ledger |
|---|---|
| A changed number of posts, qualification or link in the short list leaves no line for readers; the policy page now says so | 12-17 |
| The locked copy leaves out `08-Khoj` (collecting tools and proofs) | 13-05 |
| No test for the recount in the browser on later days; old totals on the list page; a phone clock that is behind | 07-13 |
| Addresses in an imported table are not shown before importing; `ask-first.json` is not in the daily backup; preview opens a foreign program on port 4702; unsaved draft stays in the browser after "discard" | 11 |
| Fixed bar covers up to 29% of a small phone on 9 posts; calendar button stays on a closed form | 04, 07 |
| Date of the notice into the published posts, when the owner compares them; a request with a wrong Host into the log; the 3,000 most common passwords; asking before a published post becomes a draft | 09-16, 11-I2, 11-B2, 09-31 |
| Matched exam dates into posts, so that the exam calendar holds more than one | 02-C2, 16-C1 |
| Outside scanners (Gitleaks, Semgrep, ZAP); needs the owner's yes to the downloads | 11-K1 |
| Very long lines in the program files; one writer, one quiet moment | 06-08 |
| Pictures for the channels, voice rules | 03-D3 |
| Data file per state: due when the packed file passes 450 KB (about 2,750 vacancies). Storing it in columns brought 477 KB down to 357 KB with 2,180 vacancies | 14-13 |
| The collecting tools in `08-Khoj` do not read robots.txt | 00-C12 |

## Decisions that stand

No reader login, payment, comments, database or packages. The panel stays on one computer. AdSense only after 30 to 50 full posts. Reasons: [plan](../00-Yojana/01-kya-bana-rahe-hain.md) and [architecture](ARCHITECTURE.md). Name of the owner on each post (15-30): not decided.

## For the next session

1. Read [CLAUDE.md](../CLAUDE.md), this page, then `git log --oneline -10`, `git worktree list`, `git status`.
2. Take one row of the ledger, work in a worktree of your own, run the tests that belong to it.
3. Change the row (status, evidence), this page and [CHANGELOG](../CHANGELOG.md) in the same commit.
