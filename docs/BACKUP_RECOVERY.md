# Backup And Recovery

The Steps For The Owner: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md). What Is Stored Where, And For How Long: [05-Legal/04-data-ka-naksha.md](../05-Legal/04-data-ka-naksha.md). This Page Is The Overview For A Developer.

| Copy | Contents | When | Made By |
|---|---|---|---|
| `02-Website/data/backups` | Posts, Vacancy List, Policy Pages, Settings, Checked Sites, Sites To Ask Before A Link (`ask-first.json`) | First Use Of The Panel Each Day, Before A Release | `createStore().backup` In `admin/store.mjs`, Called By The Panel And By `tools/publish.mjs` |
| Second Folder Named In The Settings | The Same Files, Readable | Together With The First, If The Folder Is There | The Same |
| Full Copy On USB, Locked With A Password | The Above, All Code With Its History, Guides, Activity Log, List Of Sendings, Search Tools And Proofs (`08-Khoj`: Programs, `.md`, `.json`, `.txt`; No Saved PDFs Or Pictures, Links And Junctions Are Not Followed; If The Folder Cannot Be Read, The Copy Is Made Without It And Says So) | Weekly, By The Owner | `tools/full-copy.mjs`, `8-poori-copy-USB.bat` |
| Private GitHub Repository | Finished Pages Only | Every Release | `tools/publish.mjs` |

The Panel Login, The Phone Code And The Telegram Token Are In No Copy On Purpose; They Are Made New.

**When A Copy Is Missing.** The Page "Today" Shows A Failed Backup, Here Or In The Second Folder, Until A New Copy Arrives, And It Stands In The Log. A Stick That Is Not Plugged In Is No Fault; After More Than 8 Days Without A New Copy There A Calm Reminder Comes (`backupTrouble()` In `admin/store.mjs`, Memory In `data/backup-last.json`). The Day Of A Copy Is Noted When The Panel Sees It, So After The Weekly Full Copy Press "I Have Made The Copy" On That Page, Or Open Any Tab, While The Stick Is Still In.

## Targets

| Case | Work Lost At Most | Back Within |
|---|---|---|
| Deleted Or Changed By Mistake, Or Hacked | 1 Day | Minutes To 2 Hours |
| Disk Gone | 7 Days, Only If The Weekly USB Copy Is Made | 1 Day |

Owner Of All Copies And First Contact: The Site Owner. Next Step After A Failed Restore: [Incident Guide](../06-Security/03-hack-ho-jaye-to.md) If Somebody Did It, Otherwise A Developer With This Page.

## Proof

| What | Test |
|---|---|
| Backup, Look Inside, Put Back, Old State Kept | `tests/publish.test.mjs`, "Restore: Looks Without Touching ..." |
| Checked Sites And Sites To Ask First Come Back | `tests/admin.test.mjs`, "Checked Sites And Sites That Want To Be Asked ..." |
| A Damaged Backup Says So At Once | `tests/publish.test.mjs`, "A Backup That Could Not Be Put Back ..." |
| A Failed Or Late Second Copy Is Shown | `tests/admin.test.mjs`, "A Backup That Did Not Reach The Second Folder ...", "Second Folder: Calm Words ..." |
| The Full Copy Opens Again, Holds The Log Of Sendings, And An Old Node.js Is Told So | `tests/publish.test.mjs`, "The Locked Full Copy ...", "The Full Copy On A Node.js Older Than 24.7 ...", "The Full Copy Takes The Search Tools ..." |
| Restoring Sees An Open Panel | `tests/safety.test.mjs` |
| Trash Gives Back Posts And Rows, And Keeps What Could Not Go Back | `tests/vacancies-admin.test.mjs`, `tests/safety.test.mjs` |

## Rehearsals

| Date | What | Result |
|---|---|---|
| 2026-12-27 | Automatic Tests Above, Temporary Copies On The Same Computer | Passed |
| Not Done | New Computer From The USB Copy, All Ten Steps | The Owner Has To Do It Once Before Launch |
| Not Done | Going Back To An Earlier Release At The Host | Possible Only When The Site Is Online |
