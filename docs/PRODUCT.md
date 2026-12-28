# Product map

Purpose, readers, problems and the three lists are in [the plan](../00-Yojana/01-kya-bana-rahe-hain.md). Phases, risks and the monthly sheet are in [04-charan-jokhim-hisab.md](../00-Yojana/04-charan-jokhim-hisab.md). Fields of a post and of a vacancy row are in [the structure page](../00-Yojana/04-dhaancha.md). This file maps pages and features to code and tests. Checked on 27 December 2026 against commit `cf12b7b`.

## Pages

Exact rules for search engines: [SEO, section 2](SEO.md).

| Address | What | Template (`02-Website/src/templates`) | In search engines |
|---|---|---|---|
| `/` | days left, schooling, levels, states, news | `home.mjs` | yes |
| `/sabhi-bharti/`, `/page/N/` | every open vacancy, search and filters | `vacancies.mjs` | page 1 only |
| `/<slug>/` | one post | `post.mjs` | yes, samples no |
| `/latest-jobs/` | open vacancies with a page of their own, and job posts | `list.mjs` | when not empty |
| `/admit-card/`, `/result/` and the other kinds | list per kind | `list.mjs` | from 3 posts |
| `/state/<state>/` | list per state | `list.mjs` | from 5 entries |
| `/yogyata/<schooling>/` | list per schooling | `list.mjs` | no, the twelve pages are nearly alike |
| `/pariksha/<exam>/` | one lasting page per exam, made from 2 posts | `list.mjs` | from 3 posts |
| `/last-date/` | open forms by last date | `home.mjs` | when not empty |
| `/exam-calendar/` | coming exams | `pages.mjs` | from 3 exams |
| `/asli-site/` | is this address the government's? | `pages.mjs`, `assets/check.js` | yes |
| `/mere-liye/`, `/tools/`, `/tools/umar-calculator/`, `/tools/photo-resize/` | finder, my list, age, photo | `pages.mjs` | yes |
| `/search/`, `/offline/`, `/404.html` | search, no internet, not found | `pages.mjs` | no |
| `/about/`, `/contact/`, `/privacy-policy/`, `/accessibility/` and the other texts, 11 in all | policies | `content/pages/*.md` | yes |

## Features

All are free. Nothing is sold. "Built" means that the code exists; nothing has been used by readers yet, because the site is not online. Test names are files in `02-Website/tests`, without `.test.mjs`.

### For readers

| Feature | State | Code (`02-Website/src`) | Test |
|---|---|---|---|
| Posts with dates, fee, age, tables, links, sources | built | `templates/post.mjs` | `pages`, `build` |
| Facts that were not confirmed are named; changes are listed | built | `postPage()` | `safety`: "a post says what was not confirmed"; the list of changes has no test of its own |
| Form that is over, cancelled recruitment | built | `clock()`, `over()`, `chip()` | `access`: "a form that is over..."; `links`: "a cancelled recruitment..." |
| Practice questions of our own, answer folded away | built | `postPage()` | `pages`: "practice questions" |
| List of vacancies: search, day, level, filters, order | built | `templates/vacancies.mjs`, `assets/list.js` | `vacancies` |
| Search with Hindi in Roman letters and one-letter help | built | `assets/search.js`, `assets/lookup.js`, `lib/roman.mjs` | `realsite`: "search: Hindi words in Roman letters" |
| Finder by age, schooling, state | built | `assets/finder.js` | `links`: "the finder counts only forms that can be filled today" |
| My list, kept in the browser, with a button that removes it | built | `assets/app.js`, `assets/saved.js` | none for the behaviour; `pages` compares the stored names with the cookie page |
| Age calculator, photo and signature resizing | built | `assets/age.js`, `assets/photo.js` | `photo` for the photo tool in a real browser; none for the calculation of the age, `pages` tests its finished page |
| Calendar reminder, share button | built | `assets/app.js` | `calendar`; `pages`: "the share button is hidden until app.js runs" |
| Real-site check, exam calendar | built | `assets/check.js`, `realSitePage()`, `examPage()` | `realsite` |
| Reading without internet, `/offline/` page | built | `assets/sw.js` | `realsite`: "offline page" |
| Feed, sitemap, structured data, old addresses lead on | built | `build.mjs`, `lib/seo.mjs` | `seo`, `strict`, `pages` |
| Accessibility aids | built, not checked with a screen reader | [DESIGN_SYSTEM, section 8](DESIGN_SYSTEM.md) | `access` |
| Links to the channels | built, shown once an address is set | `postPage()`, `layout()` | `realsite`: "channels" |

### For the owner, in the panel or by a tool

| Feature | State | Code (`02-Website`) | Test |
|---|---|---|---|
| Login with password and phone code, recovery codes | built | `admin/auth.mjs` | `auth`, `harden` |
| Post: draft, look, publish, correct, older version, withdraw | built | `admin/server.mjs`, `admin/ui/admin.js` | `admin`, `editor` |
| List of vacancies: add, change, hide, mark as compared | built | `admin/server.mjs`, `admin/store.mjs` | `vacancies-admin` |
| Excel out and in, many rows at once, undo | built | `src/lib/table.mjs`, `admin/server.mjs` | `vacancies-admin`: "Excel to the list", "many rows at once" |
| Trash and bringing back | built | `untrash` in `admin/store.mjs` | `vacancies-admin`: "a removed post comes back"; `safety` |
| "Today" page: closing, drafts, broken links, last backup, changes not yet sent | built | `GET today` in `admin/server.mjs` | `vacancies-admin`; `safety` checks the memory it reads |
| Share text and poster | built | `share()`, `poster()` in `admin/ui/admin.js` | `editor`: "the poster" |
| Message to a Telegram channel | built, not used with a real channel | `POST telegram` in `admin/server.mjs` | `admin`: two Telegram tests, with a stand-in for Telegram |
| Activity log that shows tampering | built | `log`, `audit` in `admin/store.mjs` | `admin`, `harden` |
| Publishing: scan, questions, sending, release record | built, never sent to a real host | [DEPLOYMENT](DEPLOYMENT.md) | `strict`, `publish`, `safety` |
| Live check | built, never run against a real host | `tools/check-live.mjs` | `publish`, `safety` |
| Link check of official sites | built | `tools/check-links.mjs` | `links` |
| New notices of about 780 district sites, once a day | built | `tools/find-notices.mjs`, `admin/notices.mjs` | `notices` |
| Daily backup, restore, locked full copy | built | [BACKUP_RECOVERY](BACKUP_RECOVERY.md) | `publish`, `harden`, `safety` |

### Prepared, waiting or left out

| Feature | State |
|---|---|
| Ads (AdSense), only in posts | code built, off. Tests `build`, `strict`. The consent banner is **not built**: [GROWTH_AND_MONEY, section 5](GROWTH_AND_MONEY.md) |
| Visitor counting (Cloudflare Web Analytics) | code built, off |
| Six channels | opened and linked since 27 December 2026, nothing posted before the launch |
| Uptime alert, Search Console | needs the owner's accounts |
| Web push, mock tests, Android app | later, only on demand |
| Reader login, payment, comments, chatbot | deliberately not built, reasons in the plan |
