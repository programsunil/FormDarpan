# Project status

**As of 27 December 2026.** Update this page at the end of every batch. Details: [ledger](REQUIREMENTS_TRACEABILITY.md), [release report](RELEASE_REPORT.md), [tests](TESTING.md).

## In one line

The site and the panel are built and tested on the owner's computer. **Nothing is online.** The launch waits for steps only the owner can do.

| Stage | State |
|---|---|
| Coded | yes, branches `main` and `master-prompt` |
| Tested | 206 tests passed on `9641282` with one open change of the panel (27 December 2026); screens checked by program |
| Online | no: no domain, no host account, panel login not set up yet |

Of 490 demands of the [master prompt](MASTER_PROMPT.md): 336 done with evidence, 32 partly, 1 not, 60 wait for the owner or the launch, 17 deliberately later, 44 do not apply.

## Waiting for the owner, in this order

1. Windows updates and the lock on the project folder: [06-Security/01](../06-Security/01-shuruaati-suraksha.md)
2. Domain: the registry did not show the name on 27 December 2026; ticket text in [03-Hosting/04](../03-Hosting/04-cloudflare-ticket.md)
3. Trademark search: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md)
4. Panel login, then owner name, city and e-mail in the settings
5. One talk with a lawyer: [05-Legal/01](../05-Legal/01-launch-se-pehle.md)
6. Compare the 27 published posts with their notices once by eye
7. First locked copy on a USB stick, and one rehearsal on another computer: [06-Security/04](../06-Security/04-backup-aur-wapsi.md)
8. Host, rehearsal on the trial address, then the real address: [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md)

## In work

| What | Where | Who |
|---|---|---|
| Second batch: panel, source rule, checks ([CHANGELOG](../CHANGELOG.md)). Written and tested; last review, all tests on the joined state and joining are left | branch `khep-2` | lead session |

## Open, nobody on it

| What | Ledger |
|---|---|
| Date of the notice into the 27 posts, when the owner compares them; a request with a wrong Host into the log; the 3,000 most common passwords; asking before a published post becomes a draft | 09-16, 11-I2, 11-B2, 09-31 |
| Matched exam dates into posts, so that the exam calendar holds more than one | 02-C2, 16-C1 |
| Outside scanners (Gitleaks, Semgrep, ZAP); needs the owner's yes to the downloads | 11-K1 |
| Very long lines in the program files; one writer, one quiet moment | 06-08 |
| Pictures for the channels, voice rules | 03-D3 |
| Data file per state, when it passes 450 KB | 14-13 |
| The collecting tools in `08-Khoj` do not read robots.txt | 00-C12 |

## Decisions that stand

No reader login, payment, comments, database or packages. The panel stays on one computer. AdSense only after 30 to 50 full posts. Reasons: [plan](../00-Yojana/01-kya-bana-rahe-hain.md) and [architecture](ARCHITECTURE.md). Name of the owner on each post (15-30): not decided.

## For the next session

1. Read [CLAUDE.md](../CLAUDE.md), this page, then `git log --oneline -10`, `git worktree list`, `git status`.
2. Take one row of the ledger, work in a worktree of your own, run the tests that belong to it.
3. Change the row (status, evidence), this page and [CHANGELOG](../CHANGELOG.md) in the same commit.
