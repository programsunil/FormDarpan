# Project Status

**As Of 2 January 2027.** Update This Page At The End Of Every Batch. Details: [Ledger](REQUIREMENTS_TRACEABILITY.md), [Release Report](RELEASE_REPORT.md), [Tests](TESTING.md).

## In One Line

The Site And The Panel Are Built And Tested On The Owner's Computer. **Nothing Is Online.** The Launch Waits For Steps Only The Owner Can Do.

| Stage | State |
|---|---|
| Coded | Yes, Branch `main` |
| Tested | All Tests, 30 Kinds Of Pages Looked At By Eye On Phone And Computer (28 December 2026), And The First Login Of The Panel Walked Through In A Browser On A Copy: Password Button, Phone Code, Settings Saved (27 December 2026, 07:15) |
| Online | No: No Domain, No Host Account. The Panel Login Is Made |
| Channels | Telegram, WhatsApp, YouTube, Instagram, X, LinkedIn And Facebook Are Made, In English And Linked With Each Other. Telegram, YouTube, X, Facebook And LinkedIn Hold The Jobs Of Every Evening From 3 To 10 January 2027; Telegram, X And LinkedIn Also A Useful Post At 11:00 AM Every Day Of That Week, YouTube On 3, 4, 5, 7 And 9 January (6, 8 And 10 Follow When Its Daily Limit Allows) ([03-Hosting/05](../03-Hosting/05-channel-aur-code.md)). Instagram Closed The Account On 2 January And Opened It Again The Same Evening After The Appeal Of The Owner; The Owner Posts There By Hand |

Of 490 Demands Of The [Master Prompt](MASTER_PROMPT.md): 354 Done With Evidence, 19 Partly, 0 Not, 56 Wait For The Owner Or The Launch, 17 Deliberately Later, 44 Do Not Apply.

## Waiting For The Owner, In This Order

1. ~~Windows Updates And The Lock On The Project folder~~ Done On 27 December 2026 (Rows 11-A4, 11-A5)
2. Domain: The Owner Ordered It At Cloudflare And Is Clearing The Order With Their Support. On 2 January 2027, 11:51 In The Morning, The Registry Did Not Know The Name Yet; If That Is Still So On 3 January, Ask For The Money Back. Steps In [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md), Text For The Support In [03-Hosting/04](../03-Hosting/04-cloudflare-ticket.md)
3. Trademark Search: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md)
4. ~~Panel login~~ Made By The Owner On 27 December 2026, 07:26 (Line In The Panel Log). Name, City, Site Address And contact@formdarpan.com Are Filled In Since 27 December 2026; The Mailbox Itself Needs The Domain
5. One Talk With A Lawyer: [05-Legal/01](../05-Legal/01-launch-se-pehle.md)
6. One Look Of The Owner At The Published Posts, If Wanted. On 27 December 2026 All 29 Were Compared With Their Notices Fact By Fact By One AI Reader, And Every Difference By A Second One; 13 Posts Were Corrected. The Mark "Compared By The Owner" Is Only Set By The Owner In The Panel
7. First Locked Copy On A USB Stick, And One Rehearsal On Another Computer: [06-Security/04](../06-Security/04-backup-aur-wapsi.md)
8. Host, Rehearsal On The Trial Address, Then The Real Address: [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md) For Cloudflare, Or [03-Hosting/06](../03-Hosting/06-hostinger-ke-kadam.md) For Hostinger. On 29 December 2026 The Owner Signed In At Hostinger But Has Not Bought A Plan; That Account Shows Prices In Dollars

Advice On The Order, And A Time Limit For The Domain: [07-Suggestions/05](../07-Suggestions/05-agar-yah-meri-site-hoti.md).

**Work Of The AI Before The Launch:** Look Again At The Six Institutions For Which `/asli-site/` Prints A Security Warning, On The Day Of The Launch ([05-Legal/01](../05-Legal/01-launch-se-pehle.md)); Write The Date Of The Look For Each.

## Final Audit, 27 December 2026

Six Readers Read Commit `7baa202`; Every Finding Was Tried To Be Refuted By Another Reader. Three Points Stopped A Launch And Are Repaired With Tests: A Test That Failed Once The Real Address Was Filled In, Git Refusing The Folder In A Second Windows Account, And A Rehearsal Guide That Ended With The Old Version Online. What Is Left Is In The Table Below. Rows Changed: See The Ledger.

## Open, Nobody On It

| What | Ledger |
|---|---|
| Three Remarks Of Vacancies Nobody Could Compare With The Notice: ECIL Executive Posts (The Site Forbids Programs), TMC Visakhapatnam Cook And Fireman (Picture Code). A Person Opens The Notice | 02-C2 |
| Data File Per State: Due When The Packed File Passes 450 KB. Not Near: 220 KB With 2,766 Vacancies On 2 January 2027, Since The List Is In One Language (379 KB With 2,271 On 28 December) | 14-13 |
| The Very Commit That Goes Online Needs Its Own Independent Reading Before The First Sending. On 28 And 29 December The Changes Were Read Eleven Times: 18, 11, 10, 10, 21 (Nine About The Program, Twelve About Texts And Papers), 12, 7, 4, 13, 27 (The Bilingual Site) And 28 Findings (The Repairs Of Those); Two Were Refuted, The Others Are Repaired; The Last Repairs Were Tried By A Refuting Reader, Whose Better Versions Were Taken Over | 01-B9 |
| Exam Calendar: AFCAT, Gujarat Board (No Government Page Names Their Sites), Bihar Board 2027 (Not Out Yet) | 02-C2 |
| A List Of Leaked Passwords, Only With The Owner's Yes To A Download; DAST When The Site Is Online | 11-B2, 11-K1 |

## Decisions That Stand

No Reader Login, Payment, Comments, Database Or Packages. The Panel Stays On One Computer. AdSense Only After 30 To 50 Full Posts. Reasons: [Plan](../00-Yojana/01-kya-bana-rahe-hain.md) And [Architecture](ARCHITECTURE.md). Name Of The Owner On Each Post (15-30): Not Decided.

## For The Next Session

1. Read [CLAUDE.md](../CLAUDE.md), This Page, Then `git log --oneline -10`, `git worktree list`, `git status`.
2. Take One Row Of The Ledger, Work In A Worktree Of Your Own, Run The Tests That Belong To It.
3. Change The Row (Status, Evidence), This Page And [CHANGELOG](../CHANGELOG.md) In The Same Commit.
