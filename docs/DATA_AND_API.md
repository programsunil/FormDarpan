# Data and API

For the next developer or AI session. Covers requirement sections 08 and 09. The overall design, trust boundaries and known defects are in [ARCHITECTURE.md](ARCHITECTURE.md).

There is no database and no public API. Data is in files; the only API is the local admin panel's. SQL, migrations, connection pools, object storage and signed URLs do not apply.

**In progress in another session**, so not described here: trash restore, Excel import/export, bulk edit, encrypted backups, data version number, data map. A first part of the panel work was merged in `ed2da76`; its routes are at `02-Website/admin/server.mjs:108-118` and `02-Website/admin/server.mjs:128-140`. Line numbers here are those of that commit.

## 1. Files and how they relate

All paths in this document are under `02-Website/` unless a citation says otherwise.

| File | Holds | Key |
|---|---|---|
| `content/posts/<slug>.json` | One full post | `slug`, must equal the file name (`02-Website/src/lib/content.mjs:168`) |
| `content/vacancies.json` | All short vacancy rows | `id`, unique |
| `content/pages/<slug>.md` | Policy and about pages | File name |
| `official-domains.json` | Checked official sites outside government endings | `domain` |
| `site.config.json` | Name, address, contact, ads, HTTPS step | One object |
| `data/` | Login, history, trash, log, backups. Never leaves the PC | See section 7 |

Relations:

- `vacancy.post` -> `post.slug`, optional. The slug's form is checked, but not that the post exists; an unknown one gives no link (`02-Website/src/lib/vacancies.mjs:103`).
- An open `job` or `admission` post joins the vacancy list and replaces the row that names it in `post`, or the only row with the same state and notice link (`02-Website/src/lib/vacancies.mjs:88-104`).
- `post.exam` groups posts. The year at its end is ignored; two or more posts make a page at `/pariksha/<exam>/` (`02-Website/src/lib/util.mjs:73`, `02-Website/build.mjs:89-90`).
- Link hosts in posts and rows are checked against `official-domains.json`.

Common types:

| Type | Rule |
|---|---|
| date | Real calendar date, `YYYY-MM-DD` (`02-Website/src/lib/util.mjs:39`). "Today" is the date in India (`02-Website/src/lib/util.mjs:50`) |
| slug | `a-z`, `0-9` and single hyphens, up to 80 characters, no Windows device names (`02-Website/src/lib/util.mjs:27-29`) |
| official host | Ends in `.gov.in`, `.nic.in`, `.mil.in` or the Hindi government ending, or is on our list, subdomains included (`02-Website/src/lib/taxonomy.mjs:52-62`) |

Empty text is `""`, an empty number is `null`. Unknown fields are dropped and long text is cut on loading. The panel refuses to save instead of cutting (`02-Website/src/lib/content.mjs:59-84`, `02-Website/admin/server.mjs:57`); for posts this does not cover `slug` and `exam`, which are cut.

## 2. Posts

Fields and sizes: `02-Website/src/lib/content.mjs:8-57`. Checks: `02-Website/src/lib/content.mjs:91-158`.

| Field | Type and limit | Rule |
|---|---|---|
| `slug` | slug | Required. Must not be an address of the site itself. Cannot change after publishing |
| `type` | `job`, `admit-card`, `result`, `answer-key`, `syllabus`, `admission`, `yojana`, `service` | Required |
| `status` | `draft` or `published` | Anything else becomes `draft` |
| `sample` | boolean | Left out of the live site |
| `featured` | boolean | |
| `cancelled` | boolean | Recruitment cancelled; for `job` and `admission` it also hides the matching vacancy row |
| `title` | text, 140 | At least 10; no `<` or `>`; warning above 75 |
| `titleHi` | text, 160 | |
| `shortTitle` | text, 80 | No `<` or `>` |
| `org` | text, 160 | Required |
| `advtNo` | text, 80 | |
| `state` | key of `STATES` (`02-Website/src/lib/taxonomy.mjs:14`) | Required |
| `quals` | keys of `QUALS` (`02-Website/src/lib/taxonomy.mjs:26`) | Warning if empty for `job` or `admission` |
| `exam` | text, 60 | Group key, for example `ssc-gd-2026` |
| `totalPosts` | whole number or `null` | 0 or more, below 100 million |
| `summary` | text, 600 | At least 40 |
| `dates` | object: `applyStart`, `applyEnd`, `feeEnd`, `correctionEnd`, `admitDate`, `examDate`, `resultDate` | Valid and in order; most wrong orders are errors, two are warnings. Warning if over 730 days away |
| `tentative` | list of the date names above | Only for dates that are filled |
| `otherDates` | up to 12 of `label` 120, `text` 160 | Both parts needed |
| `fees` | up to 12 of `label` 160, `amount` 80 | Both parts needed. Text, not a number |
| `feeNote` | text, 600 | |
| `age` | `asOn`, `maxOn` dates; `min`, `max` whole numbers; `note` 600 | `min` not above `max` |
| `tables` | up to 8 of `title` 160, `head` 12 x 120, `rows` 300 x 12 x 400 | |
| `selection`, `howTo`, `documents` | up to 15, 20, 25 lines of 600 | |
| `body` | small Markdown, 12000 | No e-mail, WhatsApp or short links |
| `links` | up to 25 of `kind`, `label` 140, `url` 900, `from` date | `url` may be empty only with `from` (link not open yet). All kinds except `syllabus` and `other` must go to an official host |
| `faq` | up to 12 of `q` 240, `a` 900 | Both parts needed |
| `sources` | up to 10 of `name` 160, `url` 900 | At least one, with a valid address. Unofficial host is a warning |
| `checkedOn` | date | Required, not in the future. When it was compared with the notice |
| `createdOn`, `updatedOn` | date | Set by the panel. `updatedOn` moves for a published post only when a change is written down (`02-Website/admin/server.mjs:102-103`) |
| `changes` | last 40 of `on` date, `text` 300 | Correction history |

Errors block publishing, not saving a draft. Betting words and Japanese or Chinese text are errors (`02-Website/src/lib/content.mjs:87`).

States: `draft` and `published`, in both directions; a post set back to `draft` leaves the site at the next publish. "Expired" is not stored: it is worked out from `applyEnd` (`02-Website/src/lib/content.mjs:175-188`). Not built: scheduled publishing, a separate review step, a reviewer name (there is one user).

## 3. Vacancies

`content/vacancies.json` is `{ "updatedOn": date, "items": [row] }`, up to 3000 rows (`02-Website/src/lib/vacancies.mjs:12`, `02-Website/src/lib/vacancies.mjs:66`). Fields: `02-Website/src/lib/vacancies.mjs:13-29`. Checks: `02-Website/src/lib/vacancies.mjs:34-59`.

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
| `notice` | address, 900 | Required, `https://`, official host |
| `apply` | address, 900 | Same rules if filled; warning if empty for `online` |
| `note` | text, 220 | Shown to readers |
| `post` | slug | See section 1 |
| `checkedOn` | date | Required, not in the future |
| `proof` | text, 400 | Where the notice says so. Not published |
| `hidden` | boolean | Kept but not shown |

Betting words, short links and addresses known to be dead are errors, as in posts.

A row with an error is left out of the site and named; it does not stop the build. Hidden rows and rows past `applyEnd` are left out quietly. Without `applyEnd`, a warning comes 21 days after `checkedOn` (`02-Website/src/lib/vacancies.mjs:71-82`).

How rows are collected: [04-Updates/05-bharti-suchi.md](../04-Updates/05-bharti-suchi.md).

## 4. Text pages, official domains, settings

**`content/pages/*.md`.** First line `# title`, then `> description`, then text. `{{name}}` and other settings are filled in; `{{host}}` is the site's host name. `{{#ads}}` and `{{^ads}}` blocks, and the same for `analytics`, follow what is switched on (`02-Website/build.mjs:110-123`). A new page must also be listed in `NO_AD_PATHS` (`02-Website/src/lib/headers.mjs:6`). The panel cannot edit these pages.

**`official-domains.json`.** `{ "domains": [ { "domain", "note", "addedOn" } ] }`. `note` says where the proof came from: 5 to 160 characters in the panel. The part before the first `;` is shown to readers as the name (`02-Website/build.mjs:26`).

**`site.config.json`.** Rules in the panel: `02-Website/admin/server.mjs:152-173`.

| Field | Rule |
|---|---|
| `name`, `nameEn` | 160; refused if it looks like a government name or a disputed one (`02-Website/src/lib/taxonomy.mjs:81-84`) |
| `tagline`, `ownerName`, `city`, `hostName`, `policyDate` | 160, free text |
| `url` | `https://` and a host, nothing after it; the same name check |
| `email`, `grievanceEmail`, `securityEmail` | E-mail form |
| `hostPolicy` | `https://` link, 300 |
| `startedYear` | Number. Not editable in the panel |
| `social` | `telegram`, `whatsapp`, `youtube`, `instagram`, `facebook`, `x`; `https://` or empty; no `wa.me` |
| `googleVerification`, `bingVerification`, `cloudflareAnalyticsToken` | 160, or empty |
| `ads.mode` | `off`, `preview`, `live`. `live` needs `ads.client` as `ca-pub-` and 16 digits |
| `ads.slots` | `postTop`, `postMid`, `postEnd`; 6 to 14 digits or empty |
| `ads.extraAdsTxt` | List of lines. Not editable in the panel |
| `blockAiTraining` | Boolean, for `robots.txt`. Not editable in the panel |
| `httpsStep` | 1 to 4, how long browsers remember HTTPS (`02-Website/src/lib/headers.mjs:21`) |

A production build stops while any value still holds `CHANGE-ME` (`02-Website/build.mjs:28-30`).

## 5. Panel API

Server: `02-Website/admin/server.mjs`. Address: `http://panel-<20 hex characters>.localhost:4700`. The random name is kept in `data/panel-name.txt` (`02-Website/admin/server.mjs:38`). The same server gives out `/`, `/admin.css` and `/admin.js` without a login.

### Rules for every request

Checked in this order (`02-Website/admin/server.mjs:200-227`):

| Check | Error |
|---|---|
| `Host` is exactly the panel address | 421 |
| Path is a panel file or starts with `/api/` | 404 |
| `Sec-Fetch-Site`, if sent, is `same-origin` | 403 |
| Method is GET or POST | 405 |
| POST: `Origin` is the panel | 403 |
| POST: content type is `application/json` | 415 |
| POST: body is a JSON object | 400 |
| POST: body is at most 600 KB | Connection is closed. The code means 413, but closes the socket first, so the browser sees a network error (`02-Website/admin/server.mjs:251`). The import routes in progress allow more |
| Session cookie `__Host-sid` is valid | 401 |
| POST: `x-csrf` header matches the session | 403 |
| Route exists | 404 |

Success is 200 with JSON. An error is `{ "error": "message" }`, in Hindi except a few such as `not found`. Messages the code wrote itself are shown with 400 unless another code is named; anything unexpected is 500 with a general message, and the detail goes to the console only (`02-Website/admin/server.mjs:231-235`).

Server limits: 30 s per request to arrive, 10 s for headers, 60 headers (`02-Website/admin/server.mjs:238`). Build and tools: 180 s, last 20000 characters of output (`02-Website/admin/server.mjs:257-264`). There is no general rate limit and no pagination: `state` and `vacancies` return everything.

### Routes without a session

| Method and path | Body | Answer | Limits and errors |
|---|---|---|---|
| GET `/api/hello` | | `ready`, `in`, `csrf` | |
| POST `/api/setup-start` | `code`, `password` | `secret`, `codes`, `qr` | 400 if a login exists, the code is wrong, more than 10 tries, or the password is weak (`02-Website/admin/auth.mjs:40-49`) |
| POST `/api/setup-finish` | `code` | `csrf`, sets the cookie | 400; 5 tries, within 30 minutes (`02-Website/admin/auth.mjs:50-57`) |
| POST `/api/login` | `password`, `code` (one-time or recovery) | `csrf`, `recoveryLeft`, sets the cookie | 401 wrong; 429 locked. From the fifth failure a wait of 1, 2, 4 minutes and so on, up to 60 (`02-Website/admin/auth.mjs:58-77`) |

A login also makes a backup if none exists yet for that day (UTC date) (`02-Website/admin/server.mjs:243`).

### Routes with a session

A POST also needs `x-csrf`. Lines are in `02-Website/admin/server.mjs`.

| Method and path | Body | What it does | Own errors | Line |
|---|---|---|---|---|
| POST `/api/logout` | | Ends the session | | 226 |
| GET `/api/state` | | Settings, fixed lists, domains, post list, damaged files, last 5 backups | | 87 |
| POST `/api/get` | `slug` | One post and its versions | 404; 400 bad slug | 90 |
| POST `/api/version` | `slug`, `name` | One older version | 400 bad name | 91 |
| POST `/api/check` | `post`, `was` | Errors, warnings, host kinds. Saves nothing | | 92 |
| POST `/api/save` | `post`, `was`, `change` | Saves; keeps the old file in history | 400: text would be cut, bad slug, slug taken, published slug changed, errors in a published post | 93 |
| POST `/api/trash` | `slug` | Moves the post to the trash | 400 not found | 107 |
| GET `/api/vacancies` | | All rows with `rev`, errors, warnings; `over` | 400 damaged file | 119 |
| POST `/api/vacancy-check` | `row`, `id`, `rev` | Errors, warnings, proposed `id` | | 123 |
| POST `/api/vacancy-save` | `row`, `id`, `rev` | Adds (no `id` and `rev`) or replaces a row | 400 mistakes or list full; 409 changed elsewhere | 124 |
| POST `/api/vacancy-mark` | `id`, `rev`, `what`: `hide`, `show`, `checked` | Small change. `hide` works even on a row with mistakes | 400; 409 | 126 |
| POST `/api/vacancy-delete` | `id`, `rev` | Removes a row; a copy goes to the trash | 409 | 127 |
| POST `/api/vacancy-clear` | `rev` (the `over` value) | Backup, then removes all rows past their date | 409 | 141 |
| POST `/api/build` | | Builds `dist/`. Builds run one after another | `ok: false` with output | 143 |
| POST `/api/backup` | | Makes a backup, also in the second folder if set | Second folder's result is in `second` | 144 |
| POST `/api/domain` | `domain`, `note` | Adds an official site | 400 bad address or note under 5 characters | 145 |
| POST `/api/settings` | `site`, `prefs` | Saves settings, see section 4 | 400 per field | 152 |
| POST `/api/telegram-token` | `token` | Stores it encrypted; empty removes it | 400 | 174 |
| POST `/api/telegram` | `slug`, `text` (cut at 3500) | Sends a message about a published post. 15 s limit | 400; 502 Telegram refused or not reached | 175 |
| POST `/api/publish` | `send`, `accept` | Production build and scan; sends if `send` is `true` | `ok: false`; `ask: true` with `key` means the owner must confirm | 184 |
| POST `/api/check-live` | | Compares the online site | `ok: false` with output | 188 |
| POST `/api/check-links` | | Opens outside links | `ok: false` with output | 189 |
| POST `/api/password` | `old`, `fresh` | New password; ends all sessions, returns a new one. Failures count as failed logins; at the fifth all sessions end (`02-Website/admin/auth.mjs:85-94`) | 400, also while locked | 190 |
| GET `/api/audit` | | Last 150 log lines and `ok` (log is unbroken) | | 191 |

A failed build, publish or check still answers 200: read `ok`, not the status.

### Concurrency and repeats

- **Vacancies:** `rev` is a fingerprint of the row as it was shown. If it no longer matches, nothing is written (`02-Website/admin/store.mjs:105-108`).
- **Posts:** no such check. The last save wins and the earlier file goes to history.
- **Repeating a request:** adding the same new vacancy twice without an `id` makes two rows; the answer only carries a warning (`02-Website/admin/server.mjs:52-61`). Saving a new post twice is refused because the slug is taken. There are no idempotency keys.

### Roles

One login with all rights. Editor, author and reader roles, account suspension and a user list are **not built**, because there is one owner and the panel is not online.

## 6. Files the site publishes for browsers

All are static, read-only and public. No route accepts data from readers. The full list of allowed file names is in `02-Website/src/lib/strict.mjs:36`.

### `/assets/bharti.<hash>.json`

The open vacancies, as an array. Made by `packed()` (`02-Website/src/templates/parts.mjs:59`), checked by `02-Website/src/lib/strict.mjs:81-93`. Empty text fields are left out. The name changes with the content; pages give it in `data-src`.

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `i` | id | `u` | notice address |
| `t` | short Hindi title | `a` | apply address |
| `o` | who, in Hindi, with the place | `m` | mode |
| `s` | state | `w` | note |
| `l` | level | `d` | advertisement number |
| `k` | kind, or `admission` | `g` | our own page, if any |
| `q` | qualifications, list | `p` | id of the row that a post replaced |
| `n` | posts, 0 if unknown | `c` | checked on |
| `b`, `e` | first and last date | `x` | English name and title, for search |

### `/search-index.json`

Up to 6000 published posts, newest first (`02-Website/build.mjs:125`).

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `s` | slug | `a` | `[minimum age, maximum age]`, `null` if unknown |
| `t` | title | `o` | age counted on |
| `o2` | organisation | `m` | date for the maximum age, if different |
| `k` | more words for search | `b`, `bt` | form opens; date is tentative |
| `c` | type | `e`, `l` | last date; date is tentative |
| `r` | state | `x` | cancelled |
| `q` | qualifications | `u` | updated on |

The browser gives up on either file after 25 s and offers a retry (`02-Website/src/assets/lookup.js:47-52`).

### Other files

| Path | Content |
|---|---|
| `/feed.xml` | RSS, newest 40 posts (`02-Website/build.mjs:126`) |
| `/sitemap.xml` | Pages open to search engines. Above 5000 addresses it becomes an index of `sitemap-1.xml` and so on (`02-Website/build.mjs:127-129`) |
| `/robots.txt` | Allows search engines; refuses AI training robots if `blockAiTraining` is on (`02-Website/build.mjs:130-131`) |
| `/ads.txt` | Only with live ads (`02-Website/build.mjs:132`) |
| `/.well-known/security.txt` | Only when the security e-mail is filled; expires 330 days after the build (`02-Website/build.mjs:133`) |
| `/site.webmanifest`, icons, `/og.png`, `/favicon.svg` | App name and pictures (`02-Website/build.mjs:136-141`) |
| `/sw.js` | Offline copies. Never keeps `/mere-liye/`, `/tools/`, `/search/`; shows `/offline/` instead when there is no connection (`02-Website/src/assets/sw.js:3-6`) |
| `/speculation.json` | Which pages a browser may load early (`02-Website/src/lib/headers.mjs:37`) |
| `/assets/*.js`, `/assets/*.css` | Hash in the name; may be cached for a year (`02-Website/src/lib/headers.mjs:44-47`) |
| `_headers`, `.htaccess` | Read by the host, not meant for readers |

Kept in the reader's own browser and never sent: `saved` (posts) and `fd-list` (vacancies) in local storage (`02-Website/src/assets/app.js:41`, `02-Website/src/assets/app.js:66`).

These files are not a promised public API: keys may change with any build.

## 7. The `data/` folder

Private. Not in git (`.gitignore:2`) and never sent.

| Path | Content |
|---|---|
| `admin.json` | Login: password check value, encrypted secrets, hashed recovery codes, lockout (`02-Website/admin/auth.mjs:47`). `admin.old-<time>.json` after a reset |
| `panel-name.txt` | Random name of the panel address |
| `prefs.json` | `backupDir`, `telegramChat` (`02-Website/admin/server.mjs:37`) |
| `history/<slug>/<time>.json` | Post as it was before each save. The panel lists the newest 50 (`02-Website/admin/store.mjs:52`); older ones stay on disk |
| `history/_vacancies/`, `trash/_vacancies/` | Rows before a change, and removed rows (`02-Website/admin/store.mjs:57-75`, `02-Website/admin/store.mjs:110-111`) |
| `trash/<slug>.<time>.json` | Removed posts. Never emptied automatically |
| `backups/backup-<time>.json` | All of `content/`, settings and domains, with a SHA-256 value. Keeps the newest 20, plus the first of each day for 60 days that have one (`02-Website/admin/store.mjs:85-98`) |
| `audit.jsonl` | One line per action: `at`, `action`, `detail`, `p` (previous fingerprint), `h`. A changed or removed line shows (`02-Website/admin/store.mjs:76-84`) |
| `posts-seen.json` | Fingerprint of each file as the panel wrote it (`02-Website/admin/store.mjs:20`) |
| `published.json` | What was last published, for the questions before the next one (`02-Website/tools/publish.mjs:68`) |
| `links.json`, `links-last.json` | Last result for each outside link; summary of the last run (`02-Website/tools/check-links.mjs:49`, `02-Website/tools/check-links.mjs:83`) |
| `opened-<time>/`, `before-restore-<time>/` | Made by a restore (`02-Website/tools/restore.mjs:13-20`) |

Backups do not hold `data/` itself, so the login, history, trash and log are not in them. Times in names and in the log are UTC; dates in content are India dates. Restoring: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md).

No automatic deletion exists for history, trash or the log.

## 8. Section 08 and 09 items that are not built

| Item | Why |
|---|---|
| Users, roles, sessions table | One owner, no reader accounts |
| Exams, attempts, results, payments | No mock tests and nothing sold |
| Media library and uploads | Posts link to the original notice; the panel has no upload route |
| Background queue | Builds and checks are started by the owner |
| Notifications to readers | Only a Telegram channel message, sent by hand |
| Redirects for removed posts | The panel does not make them: a trashed post's address gives 404 after publishing. Changing the slug of a published post is refused |
| Database alerts | No database |
| OpenAPI file | This page is the inventory; the only client is the panel's own script |
