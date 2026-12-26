# Product map

Purpose, readers, problems and the three lists are in [the plan](../00-Yojana/01-kya-bana-rahe-hain.md). Phases, risks and the monthly sheet are in [04-charan-jokhim-hisab.md](../00-Yojana/04-charan-jokhim-hisab.md). This file maps pages and features to code and tests.

## Pages

| Address | What | Template (`02-Website/src/templates`) | In search engines |
|---|---|---|---|
| `/` | days left, schooling, levels, states, news | `home.mjs` | yes |
| `/sabhi-bharti/`, `/page/N/` | every open vacancy, search and filters | `vacancies.mjs` | page 1 only |
| `/<slug>/` | one post | `post.mjs` | yes, samples no |
| `/latest-jobs/`, `/admit-card/`, `/result/` and the other kinds | list per kind | `list.mjs` | when not empty |
| `/state/<state>/`, `/yogyata/<schooling>/` | list per state and schooling | `list.mjs` | from 5 entries |
| `/pariksha/<exam>/` | one lasting page per exam | `list.mjs` | from 3 posts |
| `/last-date/` | open forms by last date | `home.mjs` | when not empty |
| `/exam-calendar/` | coming exams | `pages.mjs` | from 3 exams |
| `/asli-site/` | is this address the government's? | `pages.mjs`, `assets/check.js` | yes |
| `/mere-liye/`, `/tools/`, `/tools/umar-calculator/`, `/tools/photo-resize/` | finder, my list, age, photo | `pages.mjs` | yes |
| `/search/` | search | `pages.mjs` | no |
| `/about/`, `/contact/`, `/privacy-policy/` and the other texts | policies | `content/pages/*.md` | yes |

## Features

All are free. Nothing is sold.

| Feature | State | Test |
|---|---|---|
| Posts, lists, 404, structured data | built | `tests/pages.test.mjs`, `build.test.mjs` |
| List of vacancies with search, filters, days left | built | `tests/vacancies.test.mjs` |
| Real-site check, exam calendar | built | `tests/realsite.test.mjs` |
| Panel: login with code, draft, preview, publish, history | built | `tests/auth.test.mjs`, `admin.test.mjs`, `editor.test.mjs` |
| Publishing scan and live check | built | `tests/strict.test.mjs`, `harden.test.mjs`, `publish.test.mjs` |
| Panel: trash restore, Excel, bulk edit; locked backup | in work in another session | - |
| Channels, uptime alert, Search Console | needs the owner's accounts | - |
| Web push, mock tests, Android app | later, only on demand | - |
| Reader login, payment, comments, chatbot | deliberately not built, reasons in the plan | - |
