# Release report

Section 23 of the [master prompt](MASTER_PROMPT.md), 28 December 2026, branch `main`. The version before it was `7baa202` of 27 December.

## Verdict: not ready to go online

The program is ready for a rehearsal on the trial address of the host. The real launch waits for the owner's steps below. This is a check by AI readers with tests and tools, not an audit by an outside expert, and no promise that the site cannot be hacked.

| Gate | Result | Evidence | Open | Who |
|---|---|---|---|---|
| Planning and ownership | BLOCKED | [plan](../00-Yojana/01-kya-bana-rahe-hain.md), [phases and risks](../00-Yojana/04-charan-jokhim-hisab.md) | domain (not in the registry on 28 December, 00:18), trademark search, accounts in the owner's name | owner |
| Look and use | PASS by program and by eye | `check-access` and `check-screen` in [TESTING](TESTING.md); 30 kinds of pages and ten states looked at one by one on 28 December (row 04-19) | a real phone, TalkBack, iPhone, Firefox | owner |
| Panel and data | PASS | `tests/admin`, `editor`, `vacancies-admin`, `tools/check-panel.mjs` | - | - |
| Security of the program | PASS, small points open | [SECURITY](SECURITY.md), [ASVS list](../06-Security/05-asvs.md), `tests/strict`, `harden`, `safety`, `auth`; Gitleaks and Semgrep ran on 27 December, 11 hints, none real | list of leaked passwords (V-13); a scan from outside once the site has an address | later |
| Security of the computer and accounts | BLOCKED | [06-Security/01](../06-Security/01-shuruaati-suraksha.md); Windows updates, folder lock and panel login are done (27 December) | two-step login everywhere | owner |
| Privacy and law | BLOCKED | [data map](../05-Legal/04-data-ka-naksha.md), 11 policy pages with name, city and address | lawyer; the mailbox needs the domain | owner |
| Content | PARTIAL | every post names a source on an official or checked site, or it is refused; 49 posts and 326 exams matched by program and AI, each by two readers | no person has recorded comparing them | owner |
| Search engines and speed | PASS in the lab | [SEO](SEO.md), `tests/seo` | Search Console, measurements from real readers | after launch |
| Tests | PASS | all of `node tools/run-tests.mjs`; the number and the day stand in [TESTING](TESTING.md) | once more on the released version | lead |
| Independent reading | PASS for the state of 28 December | 27 December: 35 findings; 28 December, four readings one after the other: 18, 11, 10 and 10. All repaired with tests; the repairs of the last reading were read by their builder only ([CHANGELOG](../CHANGELOG.md)) | the very commit that goes online | lead |
| Trial address | BLOCKED | steps in [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md) | host account | owner |
| Backup and going back | PARTIAL | [BACKUP_RECOVERY](BACKUP_RECOVERY.md) | first USB copy, new computer, going back at the host never tried | owner |
| Watching | BLOCKED | [bell when the site is down](../03-Hosting/03-live-hone-ke-baad.md), [when to do what](../03-Hosting/05-email-dns-aur-nigrani.md) | account and a trial alarm | owner |
| Income rules | later | [GROWTH_AND_MONEY](GROWTH_AND_MONEY.md) | AdSense after 30 to 50 posts | later |

The program itself stops a sending when the owner's name, city or e-mail is missing, when the scan finds something it does not know, or when the tests have not run on this version. At the first sending it asks about trademark, lawyer and the computer.

## Risks that stay after launch

- A wrong date in a post. It is the risk with the greatest harm to a reader; the only real protection is comparing with the notice.
- The owner is the only person who can act. Nobody is named for the days when that is not possible.
- Pages with ads need a weaker script rule than the rest; see [SECURITY](SECURITY.md).

## Before the next report

When the trial address exists: rehearsal, live check, one independent reader over the commit that goes online, and this page anew.
