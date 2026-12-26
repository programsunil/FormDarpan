# Backup and recovery

The steps for the owner are in Hindi: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md). What is stored where, and for how long: [05-Legal/04-data-ka-naksha.md](../05-Legal/04-data-ka-naksha.md). This page is the overview for a developer.

| Copy | Contents | When | Made by |
|---|---|---|---|
| `02-Website/data/backups` | posts, vacancy list, policy pages, settings, checked sites | first use of the panel each day, before a release | `createStore().backup` in `admin/store.mjs`, called by the panel and by `tools/publish.mjs` |
| second folder named in the settings | the same files, readable | together with the first | the same |
| full copy on USB, locked with a password | the above, all code with its history, guides, activity log | weekly, by the owner | `tools/full-copy.mjs`, `8-poori-copy-USB.bat` |
| private GitHub repository | finished pages only | every release | `tools/publish.mjs` |

The panel login, the phone code and the Telegram token are in no copy on purpose; they are made new.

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
| a damaged backup says so at once | `tests/publish.test.mjs`, "a backup that could not be put back ..." |
| restoring sees an open panel | `tests/safety.test.mjs` |
| trash gives back posts and rows, and keeps what could not go back | `tests/vacancies-admin.test.mjs`, `tests/safety.test.mjs` |

## Rehearsals

| Date | What | Result |
|---|---|---|
| 2026-12-27 | automatic tests above, temporary copies on the same computer | passed |
| not done | new computer from the USB copy, all ten steps | the owner has to do it once before launch |
| not done | going back to an earlier release at the host | possible only when the site is online |
