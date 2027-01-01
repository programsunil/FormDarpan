# Project status

**As of 1 January 2027.** Update this page at the end of every batch. Details: [ledger](REQUIREMENTS_TRACEABILITY.md), [release report](RELEASE_REPORT.md), [tests](TESTING.md).

## In one line

The site and the panel are built and tested on the owner's computer. **Nothing is online.** The launch waits for steps only the owner can do.

| Stage | State |
|---|---|
| Coded | yes, branch `main` |
| Tested | All tests, 30 kinds of pages looked at by eye on phone and computer (28 December 2026), and the first login of the panel walked through in a browser on a copy: password button, phone code, settings saved (27 December 2026, 07:15) |
| Online | no: no domain, no host account. The panel login is made |

Of 490 demands of the [master prompt](MASTER_PROMPT.md): 354 done with evidence, 19 partly, 0 not, 56 wait for the owner or the launch, 17 deliberately later, 44 do not apply.

## Waiting for the owner, in this order

1. ~~Windows updates and the lock on the project folder~~ done on 27 December 2026 (rows 11-A4, 11-A5)
2. Domain: the owner ordered it at Cloudflare and is clearing the order with their support (1 January 2027). Steps in [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md), text for the support in [03-Hosting/04](../03-Hosting/04-cloudflare-ticket.md)
3. Trademark search: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md)
4. ~~Panel login~~ made by the owner on 27 December 2026, 07:26 (line in the panel log). Name, city, site address and contact@formdarpan.com are filled in since 27 December 2026; the mailbox itself needs the domain
5. One talk with a lawyer: [05-Legal/01](../05-Legal/01-launch-se-pehle.md)
6. One look of the owner at the published posts, if wanted. On 27 December 2026 all 29 were compared with their notices fact by fact by one AI reader, and every difference by a second one; 13 posts were corrected. The mark "compared by the owner" is only set by the owner in the panel
7. First locked copy on a USB stick, and one rehearsal on another computer: [06-Security/04](../06-Security/04-backup-aur-wapsi.md)
8. Host, rehearsal on the trial address, then the real address: [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md) for Cloudflare, or [03-Hosting/06](../03-Hosting/06-hostinger-ke-kadam.md) for Hostinger. On 29 December 2026 the owner signed in at Hostinger but has not bought a plan; that account shows prices in dollars

Advice on the order, and a time limit for the domain: [07-Suggestions/05](../07-Suggestions/05-agar-yah-meri-site-hoti.md).

**Work of the AI before the launch:** Look again at the six institutions for which `/asli-site/` prints a security warning, on the day of the launch ([05-Legal/01](../05-Legal/01-launch-se-pehle.md)); write the date of the look for each.

## Final audit, 27 December 2026

Six readers read commit `7baa202`; every finding was tried to be refuted by another reader. Three points stopped a launch and are repaired with tests: a test that failed once the real address was filled in, git refusing the folder in a second Windows account, and a rehearsal guide that ended with the old version online. What is left is in the table below. Rows changed: see the ledger.

## Open, nobody on it

| What | Ledger |
|---|---|
| Three remarks of vacancies nobody could compare with the notice: ECIL executive posts (the site forbids programs), TMC Visakhapatnam cook and fireman (picture code). A person opens the notice | 02-C2 |
| Data file per state: due when the packed file passes 450 KB (about 2,750 vacancies). Storing it in columns brought 477 KB down to 357 KB with 2,180 vacancies; 379 KB with 2,271 on 28 December | 14-13 |
| The very commit that goes online needs its own independent reading before the first sending. On 28 and 29 December the changes were read eleven times: 18, 11, 10, 10, 21 (nine about the program, twelve about texts and papers), 12, 7, 4, 13, 27 (the bilingual site) and 28 findings (the repairs of those); two were refuted, the others are repaired; the last repairs were tried by a refuting reader, whose better versions were taken over | 01-B9 |
| Exam Calendar: AFCAT, Gujarat board (no government page names their sites), Bihar Board 2027 (not out yet) | 02-C2 |
| A list of leaked passwords, only with the owner's yes to a download; DAST when the site is online | 11-B2, 11-K1 |

## Decisions that stand

No reader login, payment, comments, database or packages. The panel stays on one computer. AdSense only after 30 to 50 full posts. Reasons: [plan](../00-Yojana/01-kya-bana-rahe-hain.md) and [architecture](ARCHITECTURE.md). Name of the owner on each post (15-30): not decided.

## For the next session

1. Read [CLAUDE.md](../CLAUDE.md), this page, then `git log --oneline -10`, `git worktree list`, `git status`.
2. Take one row of the ledger, work in a worktree of your own, run the tests that belong to it.
3. Change the row (status, evidence), this page and [CHANGELOG](../CHANGELOG.md) in the same commit.
