# Data and API

For the next developer or AI session. Covers requirement sections 08 and 09. The overall design, trust boundaries and known defects are in [ARCHITECTURE.md](ARCHITECTURE.md).

There is no database and no public API. Data is in files; the only API is the local admin panel's. SQL, migrations, connection pools, object storage and signed URLs do not apply.

Code is cited by file and function, not by line; all paths are under `02-Website/` unless a citation says otherwise. Checked against commit `5ff69dd`; sources, the panel routes named in section 5 and `data/` again on `9641282`.

In Hindi and shorter, for the owner: [pages and fields](../00-Yojana/04-dhaancha.md). Personal data, who gets it and for how long: [data map](../05-Legal/04-data-ka-naksha.md). Panel login and input checks against a standard: [ASVS list](../06-Security/05-asvs.md).

## 1. Files and how they relate

| File | Holds | Key |
|---|---|---|
| `content/posts/<slug>.json` | One full post | `slug`, must equal the file name (`loadPosts()`) |
| `content/vacancies.json` | All short vacancy rows | `id`, unique |
| `content/pages/<slug>.md` | Policy and about pages | File name |
| `content/pages/redirects.json` | Old addresses and where they lead now. Optional; does not exist yet | Old slug |
| `official-domains.json` | Checked official sites outside government endings | `domain` |
| `district-sites.json` | Sites the finder reads: `state`, `name`, `hi`, `host`, `body` (zila parishad), `skip`, `since`; districts without a known site in `missing`. Public addresses only | `host` |
| `ask-first.json` | Official sites that want to be asked before somebody links to them, with their own words and the day of a permission (`askFirst()` in `src/lib/ask.mjs`) | `host` |
| `site.config.json` | Name, address, contact, ads, HTTPS step | One object |
| `data/` | Login, history, trash, log, backups, records of tests and releases. Never published | See section 7 |

Relations:

- `vacancy.post` -> `post.slug`, optional. The slug's form is checked, but not that the post exists; an unknown one gives no link and a warning in the build (`withPosts()`).
- An open `job` or `admission` post joins the vacancy list and replaces the row that names it in `post`, or the only row with the same state and notice link (`withPosts()` in `src/lib/vacancies.mjs`).
- `post.exam` groups posts. The year at its end is ignored; two or more posts make a page at `/pariksha/<exam>/` (`examKey()` in `src/lib/util.mjs`, `build()`).
- Link hosts in posts and rows are checked against `official-domains.json`.

Common types:

| Type | Rule |
|---|---|
| date | Real calendar date, `YYYY-MM-DD` (`isDate()` in `src/lib/util.mjs`). "Today" is the date in India (`todayIST()`) |
| slug | `a-z`, `0-9` and single hyphens, up to 80 characters, no Windows device names (`isSlug()`) |
| official host | Ends in `.gov.in`, `.nic.in`, `.mil.in` or the Hindi government ending, or is on our list, subdomains included (`officialKind()` in `src/lib/taxonomy.mjs`) |

Empty text is `""`, an empty number is `null`. Unknown fields are dropped and long text is cut on loading. The panel refuses to save instead of cutting (`lost()` in `src/lib/content.mjs`, `vet` in `admin/server.mjs`); for posts this does not cover `slug` and `exam`, which are cut.

### Shape number

Posts, `vacancies.json` and backups carry `v`. `SHAPE` in `src/lib/shape.mjs` is 2. A file without `v` counts as 1. `raise()` brings an older one up in memory when it is read; the file itself changes at the next save. A higher number is refused, because this program would lose what it does not know. Shape 2 added `publishedOn` to posts. A new shape means: raise `SHAPE` and add a line to `STEPS`. Test `admin`: "data has a number for its shape...".

## 2. Posts

Fields and sizes: `cleanPost()` in `src/lib/content.mjs`. Checks: `checkPost()`.

| Field | Type and limit | Rule |
|---|---|---|
| `v` | whole number | Shape number, set by the program |
| `slug` | slug | Required. Must not be an address of the site itself. Cannot change after publishing |
| `type` | `job`, `admit-card`, `result`, `answer-key`, `syllabus`, `admission`, `yojana`, `service` | Required |
| `status` | `draft` or `published` | Anything else becomes `draft` |
| `sample` | boolean | Left out of the live site |
| `featured` | boolean | |
| `reviseOn` | date or empty | The day on which a sentence of this post grows old. From then on the build warns and the page "आज" of the panel names the post |
| `noExam` | boolean | No written exam: chosen from marks or an interview. The status line then shows no "Admit Card" and "Exam" still to come and calls the last step Merit List |
| `cancelled` | boolean | Recruitment cancelled; for `job` and `admission` it also hides the matching vacancy row |
| `title` | text, 140 | At least 10; no `<` or `>`; warning above 75 |
| `titleHi` | text, 160 | |
| `shortTitle` | text, 80 | No `<` or `>` |
| `org` | text, 160 | Required |
| `advtNo` | text, 80 | |
| `state` | key of `STATES` (`src/lib/taxonomy.mjs`) | Required |
| `quals` | keys of `QUALS` (same file) | Warning if empty for `job` or `admission` |
| `exam` | text, 60 | Group key, for example `ssc-gd-2026` |
| `totalPosts` | whole number or `null` | 0 or more, below 100 million |
| `summary` | text, 600 | At least 40 |
| `dates` | object: `applyStart`, `applyEnd`, `lateEnd` (last date with a late fee, after `applyEnd`), `feeEnd`, `correctionEnd`, `admitDate`, `examDate`, `resultDate` | Valid and in order; most wrong orders are errors, two are warnings. Warning if over 730 days away |
| `tentative` | list of the date names above | Only for dates that are filled |
| `otherDates` | up to 12 of `label` 120, `text` 160 | Both parts needed |
| `fees` | up to 12 of `label` 160, `amount` 80 | Both parts needed. Text, not a number |
| `feeNote` | text, 600 | |
| `age` | `asOn`, `maxOn` dates; `min`, `max` whole numbers; `note` 1,000 | `min` not above `max` |
| `tables` | up to 8 of `title` 160, `head` 12 x 120, `rows` 300 x 12 x 400 | |
| `selection`, `howTo`, `documents` | up to 15, 20, 25 lines of 600 | |
| `body` | small Markdown, 12000 | No e-mail, WhatsApp or short links |
| `en` | the post in English: `title` 140, `org` 160, `lead` 800, `points` 14 lines of 500 | Lead needed when anything is filled; no Hindi letters; every number, day and month must stand in the Hindi post too (addresses of links do not count), and a last date named in title or lead must be one of `applyEnd`, `lateEnd`, `feeEnd`, `correctionEnd` or stand in the other dates (`enFaults()`, `staleDays()`; for the Hindi title and short text the same is a warning). Empty in a published post: warning |
| `links` | up to 25 of `kind`, `label` 140, `url` 900, `from` date | `url` may be empty only with `from` (link not open yet). All kinds except `syllabus` and `other` must go to an official host. Warning for `http://` and for a second `http(s)://` inside the address |
| `faq` | up to 12 of `q` 240, `a` 900 | Both parts needed |
| `practice` | up to 20 of `q` 400, `options` 2 to 5 of 200, `answer`, `why` 600 | Our own questions. `answer` counts from 0 and must name an option; options must differ; warning without `why` |
| `sources` | up to 10 of `name` 160, `url` 900, `date` | Every address valid, and at least one on an official or listed host, else an error; warnings for a further unofficial host, a bare home page, `http://` and a second `http(s)://` inside the address. `date` is the day printed on the notice, optional and never guessed: not a real day, before 2000 or in the future is an error; after `checkedOn` or more than three years before it is a warning |
| `checkedOn` | date | Required, not in the future. When it was compared with the notice |
| `checkedBy` | `owner` or empty | Set by the panel when the owner saves a new `checkedOn`. Empty means compared by computer, and the page says so |
| `createdOn`, `publishedOn`, `updatedOn` | date | Set by the panel. `publishedOn` is the first day of publishing and stays. `updatedOn` moves for a published post only when a change is written down (`POST save`) |
| `changes` | last 40 of `on` date, `text` 300 | Correction history |

Errors block publishing, not saving a draft. Betting words and Japanese or Chinese text are errors (`SPAM` in `src/lib/util.mjs`); so are links to bare numbers or home-network names (`publicUrl()`).

States: `draft` and `published`, in both directions; a post set back to `draft` leaves the site at the next publish. "Expired" is not stored: it is worked out from `applyEnd`, and after it from `lateEnd` (`stage()`; `lastDay()`, `isLate()`, `isShut()` in `src/lib/util.mjs`; the browser does the same in `app.js` and `lookup.js`). Not built: scheduled publishing, a separate review step, a reviewer name (there is one user).

## 3. Vacancies

`content/vacancies.json` is `{ "v": 2, "updatedOn": date, "items": [row] }`, up to 3000 rows (`MAX_ROWS` in `src/lib/vacancies.mjs`). The present file has no `v` yet; the panel adds it with its first change. Fields: `cleanVacancy()`. Checks: `checkVacancy()`.

| Field | Type and limit | Rule |
|---|---|---|
| `id` | slug | Required, unique. The panel makes one if empty |
| `org`, `orgHi` | text, 120 | Required, at least 2 |
| `title`, `titleHi` | text, 130 | Required, at least 2; no `<` or `>` |
| `posts` | whole number above 0, below 10 million, or `null` | `null` means "see the notice" |
| `state` | key of `STATES` | Required |
| `quals` | keys of `QUALS` | At least one |
| `kind` | `regular`, `contract`, `apprentice`, `walkin`, `exam` | Required |
| `mode` | `online`, `offline`, `walkin` | Required |
| `level` | `central`, `state`, `district`, `city`, `village` | Filled in if missing: `central` for all India, otherwise `state` |
| `place` | text, 80 | |
| `advt` | text, 80 | Advertisement number |
| `applyStart` | date | Not after `applyEnd` |
| `applyEnd` | date | Needed unless `note` is filled; not over 400 days ahead |
| `lateEnd` | date or empty | Last date with a late fee, after `applyEnd`. Until then the row stays, with this day and the words "Late Fee के साथ" |
| `notice` | address, 900 | Required, `https://`, official host |
| `apply` | address, 900 | Same rules if filled; warning if empty for `online` |
| `note` | text, 220 | Shown to readers |
| `noteEn` | text, 330 | The same in English, shown in the sheet of the vacancy. No Hindi letters, no number, day or month that `note` does not have (`noteFaults()`, `strangers()` in `src/lib/english.mjs`): such a remark is left out and named, the row stays. When `note` changes and `noteEn` does not, the store empties it (`noteOf()` in `admin/store.mjs`), also for the sentences the panel puts in front of `note` by itself |
| `post` | slug | See section 1 |
| `checkedOn` | date | Required, not in the future |
| `checkedBy` | `owner` or empty | As for posts |
| `addedOn` | date | Day the row came into the list. Set by the panel |
| `local` | true or false | The notice asks for residence, schooling or registration in the state or area. Not for posts that are only reserved or preferred for its people |
| `proof` | text, 400 | Where the notice says so. Not published |
| `hidden` | boolean | Kept but not shown |

Betting words, short links and addresses known to be dead are errors, as in posts.

A row with an error is left out of the site and named; it does not stop the build. Hidden rows and rows past `applyEnd` are left out quietly. Without `applyEnd`, a warning comes 21 days after `checkedOn` (`openVacancies()`).

When the panel changes `applyEnd`, `posts`, `quals`, `apply` or `notice` and `note` was not changed, it puts a sentence for readers in front of `note`, for example "पद 10 से बदलकर 12 हुए।" (`moved` in `admin/server.mjs`). The next change replaces the sentences of the last one, also when the fact was taken out. The owner's words are never cut: if 220 signs are not enough, our sentence stays away. No sentence for a first number, for schooling that was "any", or for a row that came into the list the same day. Rows written by the collecting tools do not get such a sentence.

### The table for Excel

`src/lib/table.mjs` turns rows into CSV and back. The columns are in `COLUMNS`: every field above, with Hindi headings; the field's own name also works as a heading.

- Out (`toCsv()`): UTF-8 with a byte order mark, words instead of codes, months in Hindi, an apostrophe before a cell that starts like a formula.
- In (`readTable()`): tab, comma or semicolon. Only the columns present are changed, so a table of `id` and `applyEnd` changes nothing else. Unknown headings are named and ignored; unknown words and dates are errors; `05/01/2027` is read as day first, with a warning where day and month could be swapped.
- Refused as a whole: question marks in place of Hindi, no known heading, the same heading twice, more than 1000 lines.

How rows are collected: [04-Updates/05-bharti-suchi.md](../04-Updates/05-bharti-suchi.md).

## 4. Text pages, official domains, settings

**`content/pages/*.md`.** First line `# title`, then `> description`, then text. `{{name}}` and other settings are filled in; `{{host}}` is the site's host name. `{{#ads}}` and `{{^ads}}` blocks, and the same for `analytics`, follow what is switched on (`build()`). A new page must also be listed in `NO_AD_PATHS` (`src/lib/headers.mjs`), or the build stops. The panel cannot edit these pages.

**`content/pages/redirects.json`.** `{ "old-slug": "/new-page/" }`, for posts that were renamed, merged or removed. The old address must be a slug without a live page, the new one a live page of ours, or the build stops. It becomes `_redirects` and rules in `.htaccess` (302, because the panel can take a way back), and `strictFiles()` checks both again. The panel writes it when a published post is set back to draft or removed and the owner chooses where its old address shall lead (`wayFor`, `reroute` in `admin/server.mjs`): to one of the lists that are always there (`goals` in `GET state`) or to another published post that is no sample. Anything else is refused before the post is touched. The entry goes when the post is published again. When a page goes to which old addresses lead, they follow it to its new address or end, and the answer names them; `data/moves-led.json` remembers them (what the owner decides later about such an address itself counts more; a restored backup sets the memory aside), and they lead to it again when it comes back (`led`). While an entry stands, a look at the draft uses the address `<slug>-dekhen`, because the build allows only a page or a way, not both. A damaged file is never written over. Nor is a loss covered up: the panel stops when the file is gone although it or the last publishing knew one, and a list that somebody else changed does not become ours by being saved once more, so publishing asks about it. Both read the same rule, `movesKnown()` in `tools/mark.mjs`: the panel's own fingerprint, or the list the last preparing went on with if that is younger (the panel counts its writings, `_redirectsNo`). A restored backup from before the first old address leaves an empty list, and publishing asks once. By hand other pages of ours are possible too. Tests `admin`: "an old address leads only to a list of ours or a published post", "the build takes every page the panel offers", "a page to which old addresses lead can go too"; `seo`: "an old address leads to a page of our own and nowhere else". Not tried on a real host.

**`official-domains.json`.** `{ "domains": [ { "domain", "note", "addedOn" } ] }`. `note` says where the proof came from: 5 to 160 characters in the panel. The part before the first `;` is shown to readers as the name (`build()`). Shared endings such as `co.in` or `bihar.in`, and hosts where anybody can publish, with every name below them (`docs.google.com`, `t.me`, `x.github.io`, `*.amazonaws.com`), are refused in the panel. If one stands in the file, every post has an error, so the build stops at the first published one (`sharedHost()` in `src/lib/content.mjs`). An entry can be taken out again (`POST domain-remove`).

**`site.config.json`.** Rules in the panel: `POST settings` in `admin/server.mjs`.

| Field | Rule |
|---|---|
| `name`, `nameEn` | 160; refused if it looks like a government name or a disputed one (`nameProblem()`). Once filled it cannot be emptied |
| `ownerName`, `city` | 160, free text. Once filled they cannot be emptied; never filled, they stay `CHANGE-ME` |
| `tagline`, `hostName`, `policyDate` | 160, free text |
| `url` | `https://` and a host, nothing after it; the same name check |
| `email`, `grievanceEmail`, `securityEmail` | E-mail form |
| `hostPolicy` | `https://` link, 300 |
| `startedYear` | Number. Not editable in the panel |
| `social` | `telegram`, `whatsapp`, `youtube`, `instagram`, `facebook`, `x`, `linkedin`; `https://` or empty; no `wa.me` |
| `googleVerification`, `bingVerification`, `cloudflareAnalyticsToken` | 160, or empty |
| `ads.mode` | `off`, `preview`, `live`. `live` needs `ads.client` as `ca-pub-` and 16 digits |
| `ads.slots` | `postTop`, `postMid`, `postEnd`; 6 to 14 digits or empty |
| `ads.extraAdsTxt` | List of lines. Not editable in the panel |
| `blockAiTraining` | Boolean, for `robots.txt`. Not editable in the panel |
| `httpsStep` | 1 to 4, how long browsers remember HTTPS (`HSTS` in `src/lib/headers.mjs`) |

A production build stops while any value still holds `CHANGE-ME`, or while a name, `ownerName`, `city` or an e-mail address is empty (`build()`).

## 5. Panel API

Server: `admin/server.mjs`. Address: `http://panel-<20 hex characters>.localhost:4700`. The random name is kept in `data/panel-name.txt` (`createAdmin()`). The same server gives out `/`, `/admin.css` and `/admin.js` without a login.

### Rules for every request

Checked in this order (`handler`):

| Check | Error |
|---|---|
| `Host` is exactly the panel address | 421 |
| Path is a panel file or starts with `/api/` | 404 |
| `Sec-Fetch-Site`, if sent, is `same-origin` | 403 |
| Method is GET or POST | 405 |
| POST: `Origin` is the panel | 403 |
| POST: content type is `application/json` | 415 |
| POST: body is at most 600 KB; 4 MB for `vacancy-import` and `vacancy-import-check` with a valid session | 413. Above 40 MB the connection is closed (`readBody()`) |
| POST: body is a JSON object | 400 |
| Session cookie `__Host-sid` is valid | 401 |
| POST: `x-csrf` header matches the session | 403 |
| Route exists | 404 |

Success is 200 with JSON. An error is `{ "error": "message" }`, in Hindi except a few such as `not found`. Messages the code wrote itself are shown with 400 unless another code is named; anything unexpected, and every report of the computer itself, is 500 with a number (`ours`); the same number stands in the activity log and, with the detail, in the console. If the log cannot be written, the message names the console only.

Any successful answer may also hold `notice`: the work is done, but its log line or the mark of the log could not be written. After a login it also holds the warning about a new break in the log (`settle`). The screen shows it above the page until it is read (`beside` in `admin/ui/admin.js`).

Requests refused for a foreign origin or a wrong CSRF mark are logged, together at most 20 an hour (`stopped`), those under a wrong `Host` with 20 lines of their own (`strayed`), all with the path but without the foreign name or anything behind "?"; tries that failed because the login file could not be written likewise (`halted`). Tries during a lock give a line at the first, one with their number so far at 10, 100, 1000 and so on, and one with the whole number afterwards (`failed`, `heldEnd`). The steps are there because a closed window or a power cut leaves no time for a last line; wrong codes of the first set-up are logged too (`guess`), those from the window at most 11 lines per start.

Server limits: 30 s per request to arrive, 10 s for headers, 60 headers (`createAdmin()`). Build and tools: 180 s, last 20000 characters of output (`run()`). There is no general rate limit and no pagination: `state` and `vacancies` return everything.

### Routes without a session

| Method and path | Body | Answer | Limits and errors |
|---|---|---|---|
| GET `/api/hello` | | `ready`, `in`, `csrf` | |
| POST `/api/setup-start` | `code`, `password` | `secret`, `codes`, `qr` | 400 if a login exists, the code is wrong, more than 10 tries, or the password is weak (`setupStart`) |
| POST `/api/setup-finish` | `code` | `csrf`, sets the cookie | 400; 5 tries, within 30 minutes (`setupFinish`) |
| POST `/api/login` | `password`, `code` (one-time or recovery) | `csrf`, `recoveryLeft`, sets the cookie | 401 wrong; 429 locked; 500 when the login file cannot be written or Node.js is too old for this login, which counts as no wrong try. From the fifth failure a wait of 1, 2, 4 minutes and so on, up to 60 (`prove` in `admin/auth.mjs`) |

A login ends any older session. It also makes a backup if none exists yet for that day (UTC date), as does starting the panel (`daily()`).

### Routes with a session

A POST also needs `x-csrf`. All are in `api` in `admin/server.mjs`, except `logout`, which is in `handler`.

**General and posts**

| Method and path | Body | What it does | Own errors |
|---|---|---|---|
| POST `/api/logout` | | Ends the session | |
| GET `/api/state` | | Settings, fixed lists, domains, post list, pages an old address may lead to (`goals`) and where some lead now (`moves`), damaged files, last 5 backups. Also looks into the second folder and notes the day of its newest copy (`backupTrouble()`) | |
| GET `/api/today` | | Page of the day: open vacancies, closing soon, not compared for 14 days, drafts, broken links, last backup, changes not sent yet; `trouble` and `online`, see below | |
| POST `/api/get` | `slug` | One post, its versions and `rev` | 404; 400 bad slug |
| POST `/api/version` | `slug`, `name` | One older version | 404; 400 bad slug |
| POST `/api/check` | `post`, `was` | Errors, warnings, host kinds. Saves nothing | |
| POST `/api/preview` | `post`, `was` | Builds the site with this post into `data/preview/`; answers its address on port 4702. Publishes nothing. Before that it asks the port a fresh question which only this panel's own server can answer (`X-Look`, `lookOpen()`) | 400 bad slug or mistakes; 409 another program sits on port 4702: no address is given and nothing is built |
| POST `/api/save` | `post`, `was`, `rev`, `change`, `to` | Saves; keeps the old file in history. Answers the new `rev`. `to` counts when a post that was published becomes or stays a draft: the page its old address leads to, `""` for none, left out: as it is (section 4, `redirects.json`) | 409 changed elsewhere; 400: text would be cut, bad slug, slug taken, slug of a once published post changed, errors in a published post, a fact changed on a published post without `change`, `change` over 300 characters, `to` is no page an old address may lead to, or the post is published or never was |
| POST `/api/trash` | `slug`, `to` | Moves the post to the trash; `to` as in `save` | 400 not found, or `to` as in `save` |
| GET `/api/trash` | | Newest 60 removed posts and 60 removed groups of vacancies | |
| POST `/api/trash-restore` | `kind` (`posts` or `vacancies`), `file` | Puts it back. A post published before comes back as a draft if it lay there for more than a day; one that comes back published takes its address back. Of a group, rows whose `id` is in the list again stay in the trash | 409 gone, or address taken; 400 bad name or list full |

Facts on a published post are dates, other dates, the `tentative` marks, fees and fee note, age, number of posts, qualifications, links, tables and `cancelled` (`FACTS`). A missing field against an empty one, empty cells at the end of a row and another order of ticks are no change (`bare`).

Two parts of the answer of `GET /api/today`:

| Part | Fields |
|---|---|
| `trouble` (`backupTrouble()` in `admin/store.mjs`) | `own`: the backup here failed; `second`: the second folder was there and could not be written; `late`: no new copy seen there for more than 8 days, no fault. Empty text means nothing to say |
| `online` (`online` in `admin/server.mjs`, from `data/releases.jsonl`) | `sent` (`at`, `pages`, `posts`) or `null`; `check` (`at`, `ok`, `bad`, `looked`, `before`: older than the last sending, `trial`: the trial address or empty) or `null`; `due`: no good check of the real address since the last sending; `passed`: the real address has passed a check at least once, ever; `trialOk`: it has not, and the last check of the trial address since the sending was good. A failed check of the real address does not end `trialOk`. While `passed` is `false` the page names both ways, the trial command and the button |

**Vacancies**

| Method and path | Body | What it does | Own errors |
|---|---|---|---|
| GET `/api/vacancies` | | All rows with `rev`, errors, warnings; `over` | 400 damaged file |
| POST `/api/vacancy-check` | `row`, `id`, `rev` | Errors, warnings, proposed `id` | |
| POST `/api/vacancy-save` | `row`, `id`, `rev` | Adds (no `id` and `rev`) or replaces a row | 400 mistakes, same vacancy already there, or list full; 409 changed elsewhere |
| POST `/api/vacancy-mark` | `id`, `rev`, `what`: `hide`, `show`, `checked` | Small change. `hide` works even on a row with mistakes | 400; 409 |
| POST `/api/vacancy-delete` | `id`, `rev` | Removes a row; a copy goes to the trash | 409 |
| POST `/api/vacancy-clear` | `rev` (the `over` value) | Backup, then removes all rows past their date | 409 |
| POST `/api/vacancy-export` | `ids`, or nothing for all | The rows as CSV text | |
| POST `/api/vacancy-import-check` | `text` | Compares a table with the list: each line is `new`, `change`, `same`, `twin` (looks like one we have) or `bad`. `hosts` names the site of `notice` and of `apply` for every new line, for an old one only of an address that changes: `what`, `host` ('' = no address), `kind` `gov`, `listed` or `null` = neither official nor on the checked list; the screen marks that one red and shows all lines. Answers `mark`. Writes nothing | 400 table not readable or over 1000 lines |
| POST `/api/vacancy-import` | `text`, `mark`, `change`, `twins` (line numbers) | Compares again, makes a backup, adds the new lines and the named twins; changes rows only with `change: true` | 409 list changed since the check; 400 nothing to do |
| POST `/api/vacancy-bulk-check` | `keys` (`id`, `rev`; up to 1000), `set` | Shows what the step would do, first 200 rows | 400; 409 |
| POST `/api/vacancy-bulk` | the same and `sure`, the number of rows | Backup, then all rows or none | 400 wrong number or a row with a mistake; 409 |
| POST `/api/vacancy-undo` | `file` (the `was` value of the bulk answer) | Takes a bulk change back; rows changed again since stay as they are | 409; 400 |
| GET `/api/notices` | | New notices of the district sites: `items`, `running`, `on`, `all`, `read`, `never`, `trouble` (why which sites were not read), `missing`. Links are checked again here with `safeLinks()`; others are only counted (`strange`) | `off: true` without `district-sites.json` |
| POST `/api/notices-find` | | Starts `tools/find-notices.mjs` and does not wait. `started: false` when one runs already | 400 |
| POST `/api/notices-mark` | `ids`, `done` | Puts notices aside or takes them back. Never touches the vacancies | 409 none of them is kept any more |
| POST `/api/notices-auto` | `on` | Once a day by itself, or only by the button | |

`set.what` is `field`, `hide`, `show` or `delete`. `field` takes `set.field` and `set.value` for `applyEnd`, `applyStart`, `state`, `level`, `place`, `kind`, `mode` or `note` (`BULK`). "Compared today" is not offered for many rows, because each notice has to be opened. A bulk removal is taken back through the trash.

**Site, settings, sending**

| Method and path | Body | What it does | Own errors |
|---|---|---|---|
| POST `/api/build` | | Builds `dist/`. Builds and publishing run one after another | `ok: false` with output |
| POST `/api/backup` | | Makes a backup, also in the second folder if set. Answers `name`, `files`, `second` (words for the owner), `away`: `true` when the second folder is not there now, `problem`: empty unless something went wrong; a folder that is away is no problem | 400 the backup here could not be made |
| POST `/api/domain` | `domain`, `note` | Adds an official site. Answers `domains` | 400 bad address, shared ending, host where anybody can publish, or note under 5 characters |
| POST `/api/domain-remove` | `domain` | Makes a backup, then takes the site out of the list. Answers `domains` and `gone`, the entry removed | 404 not in the list; 409 a link or source of a published post, or an open vacancy, still needs it; the message names them (`needs`). Drafts and hidden rows do not count |
| POST `/api/settings` | `site`, `prefs` | Saves settings, see section 4. Answers `away`: `true` when the second folder is not there now | 400 per field, also for emptying `name`, `nameEn`, `ownerName` or `city` once filled, and for a second folder that is in the network, not a full address, or inside the project (`badPlace` in `admin/store.mjs`); nothing is written then |
| POST `/api/telegram-token` | `token` | Stores it encrypted; empty removes it | 400 |
| POST `/api/telegram` | `slug`, `text` (cut at 3500), `again` | Sends a message about a published post. 15 s limit | 409 the same message was sent before, unless `again` is `true`; 400; 502 Telegram refused or not reached |
| POST `/api/publish` | `send`, `accept` | Production build and scan; sends if `send` is `true` | `ok: false`; `ask: true` with `key` means the owner must confirm |
| POST `/api/check-live` | | Compares the online site with what was sent | `ok: false` with output |
| POST `/api/check-links` | | Opens outside links | `ok: false` with output |
| POST `/api/password` | `old`, `fresh`, `code` (one-time or recovery) | New password; ends all sessions, returns a new one. A weak new password, or one equal to `old`, is refused before the code is used up. Failures count as failed logins; at the fifth all sessions end (`changePassword`, `prove`) | 400, also while locked |
| GET `/api/audit` | | Last 150 log lines, `ok` (log is unbroken), `cut` (the end does not fit the mark), `fresh` (breaks the owner was not told yet), `old` (breaks he was told at a login) | |

A failed build, publish or check still answers 200: read `ok`, not the status.

### Concurrency and repeats

- **Vacancies:** `rev` is a fingerprint of the row as it was shown. If it no longer matches, nothing is written (`vacAt()`, `manyVacancies()` in `admin/store.mjs`). `mark` is the same for the whole list.
- **Posts:** `rev` is a fingerprint of the file. The panel always sends it; a request that leaves it out is not checked.
- **Repeating a request:** a new vacancy equal in name, organisation, notice, state, place and last date is refused; one with only the same name and organisation gives a warning (`vet`). Saving a new post twice is refused because the slug is taken. The same Telegram message needs `again`. There are no idempotency keys.

### Roles

One login with all rights. Editor, author and reader roles, account suspension and a user list are **not built**, because there is one owner and the panel is not online.

## 6. Files the site publishes for browsers

All are static, read-only and public. No route accepts data from readers. The full list of allowed file names is in `FILE` in `src/lib/strict.mjs`.

### `/assets/bharti.<hash>.json`

The open vacancies, one column per field: `{"i": [ids], "t": [titles], ...}`, every column as long as `i`, an empty place is `""`. This packs a quarter smaller than one object per row. Made by `packed()` in `src/templates/parts.mjs` and `toColumns()` in `src/lib/vacancies.mjs`, turned back into rows by `rowsOf` in `src/assets/lookup.js` (reader) and `fromColumns()` (scan, tests), checked by `vacancyFile()` in `src/lib/strict.mjs`. The name changes with the content; pages give it in `data-src`.

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `i` | id | `u` | notice address |
| `t` | short Hindi title | `a` | apply address |
| `o` | who, in Hindi, with the place | `m` | mode |
| `s` | state | `w` | note, in Hindi |
| `l` | level | `d` | advertisement number |
| `k` | kind, or `admission` | `g` | our own page, if any |
| `q` | qualifications, list | `p` | id of the row that a post replaced |
| `n` | posts, 0 if unknown | `c` | checked on |
| `b`, `e` | first and last date | `x` | the body in English, empty when the name says it already, then a bar and the Hindi name (second line of the row); `t` is the English name; `f` only for the search: the other names of a vacancy with a full post |
| `h` | 1 if the owner compared it | | |

A new key must also go into `COLUMNS` in `src/lib/vacancies.mjs` and `ROW` in `src/lib/strict.mjs`, or it does not reach the reader and publishing stops.

### `/assets/shart.<hash>.json`

The remarks in English: `{"<id>": "<text>"}`, only rows without a page of their own that have one. Kept apart so that the lists do not get heavier: `app.js` fetches it once, when the first vacancy is opened (`inEnglish()`); pages with rows name it in `data-en` of `#said`. Without the file, or for a row without English, the sheet says that the conditions are in Hindi. Checked by `remarkFile()` in `src/lib/strict.mjs`: plain text up to 330 letters, no address.

### `/search-index.json`

Up to 6000 published posts, newest first (`build()`).

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `s` | slug | `a` | `[minimum age, maximum age]`, `null` if unknown; `y`: the upper limit stands only in words, and the finder says so |
| `t` | title | `o` | age counted on |
| `o2` | organisation | `m` | date for the maximum age, if different |
| `k` | more words for search | `b`, `bt` | form opens; date is tentative |
| `c` | type | `e`, `l` | last date; date is tentative |
| `r` | state | `x` | cancelled |
| `q` | qualifications | `u` | updated on |

The browser gives up on either file after 25 s and offers a retry (`read`, `failed` in `src/assets/lookup.js`).

### Other files

Made by `build()` unless another file is named.

| Path | Content |
|---|---|
| `/feed.xml` | RSS, newest 40 posts |
| `/sitemap.xml` | Pages open to search engines. Above 5000 addresses it becomes an index of `sitemap-1.xml` and so on |
| `/robots.txt` | Allows search engines; refuses AI training robots if `blockAiTraining` is on |
| `/ads.txt` | Only with live ads |
| `/.well-known/security.txt` | Only when the security e-mail is filled; expires 330 days after the build |
| `/site.webmanifest`, icons, `/og.png`, `/favicon.svg` | App name and pictures |
| `/sw.js` | Offline copies. Never keeps `/mere-liye/`, `/tools/`, `/search/`; shows `/offline/` instead when there is no connection (`src/assets/sw.js`) |
| `/speculation.json` | Which pages a browser may load early (`SPECULATION` in `src/lib/headers.mjs`) |
| `/assets/*.js`, `/assets/*.css` | Hash in the name; may be cached for a year (`cloudflareHeaders()`) |
| `_headers`, `.htaccess` | Read by the host, not meant for readers. `_headers` also keeps the host's trial addresses out of search engines |
| `_redirects` | Only if `redirects.json` has entries. Read by the host (`redirectText()`) |

Kept in the reader's own browser and never sent: `saved` (posts), `fd-list` (vacancies) and `fd-seen` (the day of this visit and of the one before) in local storage (`src/assets/app.js`), `fd-filter` (state and qualification chosen last, `src/assets/list.js`), and the offline copies in the caches `pages-v5` and `help-v1` (`src/assets/sw.js`). Purpose and deletion: [data map](../05-Legal/04-data-ka-naksha.md).

These files are not a promised public API: keys may change with any build.

## 7. The `data/` folder

Private. Not in git (`.gitignore`) and never published. Backups also go to the owner's second folder, the full copy to a USB stick.

| Path | Content |
|---|---|
| `admin.json` | Login: password check value, encrypted secrets, hashed recovery codes, lockout (`createAuth()`). `admin.old-<time>.json` after a reset |
| `panel-name.txt` | Random name of the panel address |
| `prefs.json` | `backupDir`, `telegramChat` (`POST settings`) |
| `history/<slug>/<time>.json` | Post as it was before each save. The panel lists the newest 50 (`versions`); older ones stay on disk |
| `history/_redirects/<time>.json` | `redirects.json` as it was before each change by the panel (`saveMoves`) |
| `history/_vacancies/`, `trash/_vacancies/` | Rows before a change, and removed rows. After a bulk change, `many.<time>.json` also holds the new fingerprints in `after`, which undo needs (`vacAside()`) |
| `trash/<slug>.<time>.json` | Removed posts. Never emptied automatically; restoring one takes it out |
| `backups/backup-<time>.json` | All of `content/`, `site.config.json`, `official-domains.json` and `ask-first.json` (`LISTS` in `admin/store.mjs`), with a SHA-256 value. An older backup without `ask-first.json` leaves the present one when it is restored. Keeps the newest 20, plus the first of each day for 60 days that have one (`backup`). In the second folder nothing is removed |
| `backups/audit-<time>.jsonl` | The activity log as it was at that backup, also in the second folder; removed together with its backup (`logOf`). A restore never puts it back: an older log in the place of today's would itself be a cut. It names posts, sites and files, never a password, code or token. Test `admin`: "the activity log lies beside every backup" |
| `backup-last.json` | Last backup: `at`, `own` (what went wrong here), and for the second folder `dir`, `since` (day it was first asked about), `reached` (day of the newest copy seen there), `second`, `failedOn` (last failure and its day). Days in the future are not believed. The full copy writes `reached` too. `secondNow`, `copyNote` in `admin/store.mjs` |
| `audit.jsonl` | One line per action: `at`, `action`, `detail`, `p` (previous fingerprint), `h`. A changed or removed line shows (`log`, `audit`). See "Breaks in the log" below |
| `posts-seen.json` | Fingerprint of each file as the panel wrote it (`mark`) |
| `published.json` | What was last prepared or sent: outside sites, page count, settings, fingerprints of programs and posts, for the questions before the next one; `sent` holds the same for the last real sending (`remember` in `tools/publish.mjs`) |
| `sent.json` | The last real sending: `at`, `commit`, and for each file its SHA-256 and git fingerprint. The live check compares with this (`publish()`, `checkLive()`) |
| `releases.jsonl` | One line per sending: `at`, `what`, `url`, `commit`, `pages`, `posts`, `open`, `code`, `node`. Once the file exists, each live check adds `at`, `what`, `url`, `ok`, `looked`, `bad` |
| `opener.json` | Marks of the openers that full copies have put on a stick, `mark` and `on`, the last 60. Without it the next copy cannot say whether the program on the stick was changed (`openerChanged()`) |
| `moves-led.json` | Per post that went: the old addresses that led to it, so that they lead there again when it comes back, in the order in which the posts went (`led()`, `saveLed()`) |
| `tests.json` | Written by `tools/run-tests.mjs` when every test passed: `at`, `pass`, `code`, `tests`. `code` is the fingerprint of the programs, `tests` that of the tests (`tools/mark.mjs`); if the program changed and this does not match it, preparing asks and sending stops (`codeMark()`) |
| `telegram-sent.json` | Fingerprint and day of the last 500 messages sent |
| `preview/`, `preview.build-files.json` | The last draft that was looked at |
| `links.json`, `links-last.json` | Last result for each outside link; summary of the last run (`checkLinks()`) |
| `notices.json` | Written only by `tools/find-notices.mjs`. `sites`: per host the last reading, why it failed, its lists (searched anew every 7 days), robots.txt, and fingerprints of the notices seen (kept 200 days, at most 8000). `items`: new notices, kept until 30 days after the site takes them down, or 60 days where it names no day, at most 300 per site and 4000 in all; `last`: the last round and what the owner should know of it; `on`: the last round over all sites |
| `notices.json.kharab` | A memory that could not be read, put aside by the next round |
| `notices-seen.json` | Written only by the panel (`admin/notices.mjs`): notices put aside, and whether the daily round is on |
| `notices.lock` | While a round runs: process number, start, progress |
| `opened-<time>/`, `before-restore-<time>/` | Made by a restore (`restore()`) |

**Breaks in the log.** A break is a place where a line does not follow the one before it, or a last line that no longer fits the mark in the login file. It is named by the two lines it lies between, so any further change beside it gives it another name. A login that finds a name it does not know warns: a line "चेतावनी" in the log with the place, and a `notice` on the screen. The name goes into the encrypted login file, behind the mark, with the next request of that browser; an answer that never arrived is given again. From then on a login only notes "पहले बताई हुई टूट … वैसी ही है". Who can write into the log alone cannot make a break known, nor hide one behind another. At most 200 names are kept; a log with more breaks warns at every login (`settle`, `anchor` in `admin/server.mjs`). Tests `admin`: "a break in the log is warned about once", "nobody can hide a break". Not covered: login file and log both put back to an older state together.

Backups do not hold `data/` itself, so the login, history and trash are not in them; a copy of the log lies beside them. They are not encrypted, also not in the second folder. The full copy (`tools/full-copy.mjs`, file `formdarpan-<date>.copy`) is one encrypted file with the git history, the newest backup, the log, `releases.jsonl` and the programs and text files of `08-Khoj/` (which is not in git), also without the login; the newest 8 are kept. The password is not stored anywhere. Times in names and in the log are UTC; dates in content are India dates. Restoring: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md).

Not in this folder: half-written work of a post or a vacancy lies in the owner's browser (`localStorage`, key `adhura-kaam`, only under the panel's address) in case the power goes. It is removed after a successful save, when the owner answers "yes" to throwing the changes away, when the post goes to the trash, and at logout. Closing the page keeps it; the page "आज" then offers it. Test `vacancies-admin`: "screen: thrown away means gone".

No automatic deletion exists for history, trash or the log.

## 8. Section 08 and 09 items that are not built

| Item | Why |
|---|---|
| Users, roles, sessions table | One owner, no reader accounts |
| Exams, attempts, results, payments | No mock tests and nothing sold |
| Media library and uploads | Posts link to the original notice; the panel has no upload route. A table for Excel is sent as text and not kept |
| Background queue | Builds and checks are started by the owner |
| Notifications to readers | Only a Telegram channel message, sent by hand |
| A page for all old addresses in the panel | The panel asks only when a published post goes (section 4). Without an answer its address gives 404 after publishing. Other entries of `content/pages/redirects.json` are written by hand |
| Database alerts | No database |
| OpenAPI file | This page is the inventory; the only client is the panel's own script |

## 9. Exam calendar

`content/exams.json` is `{ "v": 1, "items": [row] }`, up to 500 rows (`MAX_EXAMS` in `src/lib/exams.mjs`). Dates of coming exams that have no full post, or whose post does not say everything. No file is an empty list. `v` has its own count (`EXAMS_SHAPE`), apart from `SHAPE` in section 1; a file without it counts as 1, any other number is refused. Written by hand; the panel cannot edit it, but it refuses to take a listed site away that a coming exam needs (`needs`). Steps for the owner: [04-Updates/06](../04-Updates/06-exam-calendar.md). Fields: `cleanExam()`. Checks: `checkExam()`.

| Field | Type and limit | Rule |
|---|---|---|
| `id` | slug | Required, unique. The jump address of the line is `#v-<id>` |
| `exam` | text, 90 | Required. The name people search, in English letters; Hindi letters are an error. Shown first |
| `examHi` | text, 120 | Required, with Hindi letters. Shown smaller below |
| `org` | text, 120 | Required, Hindi name of the body |
| `state` | key of `STATES` | Required |
| `from` | date, or month `YYYY-MM` | Required. A month only when the official calendar names no day; the page then says "महीना तय, तारीख बाकी", or "महीना संभावित" where the notice is tentative |
| `to` | date, month or empty | Last day, or last month ("May-June"). With a day in `from` and only a month here the last day is not known: the line stays until that month is over and says "से शुरू" (`openEnd()`). Not before `from`, not over 200 days after it |
| `tentative` | `true` or `false` | Required, anything else is an error. Shown as "(संभावित)" |
| `notice` | address, 900 | Required. The same rules as `notice` of a vacancy: `https://`, official or listed host, not on `UNSAFE`, no short link, no dead old address |
| `noticeDate` | date or empty | Day printed on the notice. Not in the future; after `checkedOn` is a warning |
| `checkedOn` | date | Required, not in the future. An exam that was already over on this day is an error: the year is wrong |
| `post` | slug or empty | Our post about this exam. An unknown one gives a warning and the link to the notice |
| `note` | text, 160 | One short sentence for readers with Hindi letters, or empty. One without is not shown, and the build says so |

Differences to the vacancies: **a wrong row stops the build**, and all wrong rows are named with their `id`; a wrong vacancy is only left out. Too long text is an error, it is never cut. `from` more than two years ahead is an error.

- **Over.** `openExams()` drops a row at the build after its last day, or after its last month. A row that is over is still checked, except for its link. An exam that runs today stands under the present month.
- **One line per exam.** `examLines()` joins the rows with the exams of our published posts (`dates.examDate`). A row belongs to a post when `post` names it, when `id` is the slug or the `exam` of the post, or when the post it names is about the same `exam`. Each post gives its day to the one row nearest in time, whatever the order of the file. Same day, or a day inside the month of the row: one line, linked to the post; the line goes after that day. Two months in a row may mean "for so long" or "some time in these", so the build tells the owner to write the first day and the last day or month when the exam goes on. Up to 30 days apart (`ONE_EXAM`): one of the two is out of date; the page shows the day of the post without the note of the row, or nothing when the post says that the exam is over, and the build warns every time. Farther apart: another stage (Mains, Tier 2); the row keeps its own day and the post has its own line. A row that names a post in force stays although an older post of the same exam was cancelled.
- **Sites that want to be asked first** (`askFirst()`): their rows stay off the live site as vacancies do, with a warning.
- `build()` makes the list once (`ctx.exams`), because the menu of every page asks whether it is empty. Page: `examPage()` in `src/templates/pages.mjs`. Hidden from search engines below three exams. `lastmod` in the site map is the newest `checkedOn`.

Tests: `exams`, and "exam calendar" in `realsite`.
