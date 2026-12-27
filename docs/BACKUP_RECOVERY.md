# Backup and recovery

The steps for the owner are in Hindi: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md). What is stored where, and for how long: [05-Legal/04-data-ka-naksha.md](../05-Legal/04-data-ka-naksha.md). This page is the overview for a developer.

| Copy | Contents | When | Made by |
|---|---|---|---|
| `02-Website/data/backups` | posts, vacancy list, policy pages, settings, checked sites, sites to ask before a link (`ask-first.json`) | first use of the panel each day, before a release | `createStore().backup` in `admin/store.mjs`, called by the panel and by `tools/publish.mjs` |
| second folder named in the settings | the same files, readable | together with the first, if the folder is there | the same |
| full copy on USB, locked with a password | the above, all code with its history, guides, activity log, list of sendings, search tools and proofs (`08-Khoj`: programs, `.md`, `.json`, `.txt`; no saved PDFs or pictures, links and junctions are not followed; if the folder cannot be read, the copy is made without it and says so) | weekly, by the owner | `tools/full-copy.mjs`, `8-poori-copy-USB.bat` |
| private GitHub repository | finished pages only | every release | `tools/publish.mjs` |

The panel login, the phone code and the Telegram token are in no copy on purpose; they are made new.

**When a copy is missing.** The page "आज" shows a failed backup, here or in the second folder, until a new copy arrives, and it stands in the log. A stick that is not plugged in is no fault; after more than 8 days without a new copy there a calm reminder comes (`backupTrouble()` in `admin/store.mjs`, memory in `data/backup-last.json`). The day of a copy is noted when the panel sees it, so after the weekly full copy press "मैंने कॉपी बना ली" on that page, or open any tab, while the stick is still in.

## Targets

| Case | Work lost at most | Back within |
|---|---|---|
| deleted or changed by mistake, or hacked | 1 day | minutes to 2 hours |
| disk gone | 7 days, only if the weekly USB copy is made | 1 day |

Owner of all copies and first contact: the site owner. Next step after a failed restore: [incident guide](../06-Security/03-hack-ho-jaye-to.md) if somebody did it, otherwise a developer with this page.

## Proof

| What | Test |
|---|---|
| backup, look inside, put back, old state kept | `tests/publish.test.mjs`, "restore: looks without touching ..." |
| checked sites and sites to ask first come back | `tests/admin.test.mjs`, "checked sites and sites that want to be asked ..." |
| a damaged backup says so at once | `tests/publish.test.mjs`, "a backup that could not be put back ..." |
| a failed or late second copy is shown | `tests/admin.test.mjs`, "a backup that did not reach the second folder ...", "second folder: calm words ..." |
| the full copy opens again, holds the log of sendings, and an old Node.js is told so | `tests/publish.test.mjs`, "the locked full copy ...", "the full copy on a Node.js older than 24.7 ...", "the full copy takes the search tools ..." |
| restoring sees an open panel | `tests/safety.test.mjs` |
| trash gives back posts and rows, and keeps what could not go back | `tests/vacancies-admin.test.mjs`, `tests/safety.test.mjs` |

## Rehearsals

| Date | What | Result |
|---|---|---|
| 2026-12-27 | automatic tests above, temporary copies on the same computer | passed |
| not done | new computer from the USB copy, all ten steps | the owner has to do it once before launch |
| not done | going back to an earlier release at the host | possible only when the site is online |
