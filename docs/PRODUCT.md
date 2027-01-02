# Product Map

Purpose, Readers, Problems And The Three Lists Are In [The Plan](../00-Yojana/01-kya-bana-rahe-hain.md). Phases, Risks And The Monthly Sheet Are In [04-charan-jokhim-hisab.md](../00-Yojana/04-charan-jokhim-hisab.md). Fields Of A Post And Of A Vacancy Row Are In [The Structure Page](../00-Yojana/04-dhaancha.md). This File Maps Pages And Features To Code And Tests. Checked On 27 December 2026 Against Commit `cf12b7b`.

## Pages

Exact Rules For Search Engines: [SEO, Section 2](SEO.md).

| Address | What | Template (`02-Website/src/templates`) | In Search Engines |
|---|---|---|---|
| `/` | Days Left, Schooling, Levels, States, News | `home.mjs` | Yes |
| `/sabhi-bharti/`, `/page/N/` | Every Open Vacancy, Search And Filters | `vacancies.mjs` | Page 1 Only |
| `/<slug>/` | One Post | `post.mjs` | Yes, Samples No |
| `/latest-jobs/` | Open Vacancies With A Page Of Their Own, And Job Posts | `list.mjs` | When Not Empty |
| `/admit-card/`, `/result/` And The Other Kinds | List Per Kind | `list.mjs` | From 3 Posts |
| `/state/<state>/` | List Per State | `list.mjs` | From 5 Entries |
| `/yogyata/<schooling>/` | List Per Schooling | `list.mjs` | No, The Twelve Pages Are Nearly Alike |
| `/pariksha/<exam>/` | One Lasting Page Per Exam, Made From 2 Posts | `list.mjs` | From 3 Posts |
| `/last-date/` | Open Forms By Last Date | `home.mjs` | When Not Empty |
| `/exam-calendar/` | Coming Exams | `pages.mjs` | From 3 Exams |
| `/asli-site/` | Is This Address The Government's? | `pages.mjs`, `assets/check.js` | Yes |
| `/mere-liye/`, `/tools/`, `/tools/umar-calculator/`, `/tools/photo-resize/` | Finder, My List, Age, Photo | `pages.mjs` | Yes |
| `/search/`, `/offline/`, `/404.html` | Search, No Internet, Not Found | `pages.mjs` | No |
| `/about/`, `/contact/`, `/privacy-policy/`, `/accessibility/` And The Other Texts, 11 In All | Policies | `content/pages/*.md` | Yes |

## Features

All Are Free. Nothing Is Sold. "Built" Means That The Code Exists; Nothing Has Been Used By Readers Yet, Because The Site Is Not Online. Test Names Are Files In `02-Website/tests`, Without `.test.mjs`.

### For Readers

| Feature | State | Code (`02-Website/src`) | Test |
|---|---|---|---|
| Posts With Dates, Fee, Age, Tables, Links, Sources | Built | `templates/post.mjs` | `pages`, `build` |
| Facts That Were Not Confirmed Are Named; Changes Are Listed | Built | `postPage()` | `safety`: "A Post Says What Was Not Confirmed"; The List Of Changes Has No Test Of Its Own |
| Form That Is Over, Cancelled Recruitment | Built | `clock()`, `over()`, `chip()` | `access`: "A Form That Is Over..."; `links`: "A Cancelled Recruitment..." |
| Practice Questions Of Our Own, Answer Folded Away | Built | `postPage()` | `pages`: "Practice Questions" |
| List Of Vacancies: Search, Day, Level, Filters, Order | Built | `templates/vacancies.mjs`, `assets/list.js` | `vacancies` |
| Search That Knows Several Spellings (Sipahi, Constable) And Helps With One Wrong Letter | Built | `assets/search.js`, `assets/lookup.js` | `realsite` |
| Finder By Age, Schooling, State | Built | `assets/finder.js` | `links`: "The Finder Counts Only Forms That Can Be Filled Today" |
| My List, Kept In The Browser, With A Button That Removes It | Built | `assets/app.js`, `assets/saved.js` | None For The Behaviour; `pages` Compares The Stored Names With The Cookie Page |
| Age Calculator, Photo And Signature Resizing | Built | `assets/age.js`, `assets/photo.js` | `photo` For The Photo Tool In A Real Browser; None For The Calculation Of The Age, `pages` Tests Its Finished Page |
| Calendar Reminder, Share Button | Built | `assets/app.js` | `calendar`; `pages`: "The Share Button Is Hidden Until app.js Runs" |
| Real-Site Check, Exam Calendar | Built | `assets/check.js`, `realSitePage()`, `examPage()` | `realsite` |
| Reading Without Internet, `/offline/` Page | Built | `assets/sw.js` | `realsite`: "Offline Page" |
| Feed, Sitemap, Structured Data, Old Addresses Lead On | Built | `build.mjs`, `lib/seo.mjs` | `seo`, `strict`, `pages` |
| Accessibility Aids | Built, Not Checked With A Screen Reader | [DESIGN_SYSTEM, Section 8](DESIGN_SYSTEM.md) | `access` |
| Links To The Channels | Built, Shown Once An Address Is Set | `postPage()`, `layout()` | `realsite`: "Channels" |

### For The Owner, In The Panel Or By A Tool

| Feature | State | Code (`02-Website`) | Test |
|---|---|---|---|
| Login With Password And Phone Code, Recovery Codes | Built | `admin/auth.mjs` | `auth`, `harden` |
| Post: Draft, Look, Publish, Correct, Older Version, Withdraw | Built | `admin/server.mjs`, `admin/ui/admin.js` | `admin`, `editor` |
| List Of Vacancies: Add, Change, Hide, Mark As Compared | Built | `admin/server.mjs`, `admin/store.mjs` | `vacancies-admin` |
| Excel Out And In, Many Rows At Once, Undo | Built | `src/lib/table.mjs`, `admin/server.mjs` | `vacancies-admin`: "Excel To The List", "Many Rows At Once" |
| Trash And Bringing Back | Built | `untrash` In `admin/store.mjs` | `vacancies-admin`: "A Removed Post Comes Back"; `safety` |
| "Today" Page: Closing, Drafts, Broken Links, Last Backup, Changes Not Yet Sent | Built | `GET today` In `admin/server.mjs` | `vacancies-admin`; `safety` Checks The Memory It Reads |
| "Channels" Page: The Message Of Today Copied And Every Channel Opened With One Press, Links To The Scheduled Posts | Built | `channels()` In `admin/ui/admin.js`, `CHANNEL_DESK` In `src/lib/taxonomy.mjs` | `admin`: "The Channels Stand On One Page" |
| Share Text And Poster | Built | `share()`, `poster()` In `admin/ui/admin.js` | `editor`: "The Poster" |
| Message To A Telegram Channel | Built, Not Used With A Real Channel | `POST telegram` In `admin/server.mjs` | `admin`: Two Telegram Tests, With A Stand-In For Telegram |
| Activity Log That Shows Tampering | Built | `log`, `audit` In `admin/store.mjs` | `admin`, `harden` |
| Publishing: Scan, Questions, Sending, Release Record | Built, Never Sent To A Real Host | [DEPLOYMENT](DEPLOYMENT.md) | `strict`, `publish`, `safety` |
| Live Check | Built, Never Run Against A Real Host | `tools/check-live.mjs` | `publish`, `safety` |
| Link Check Of Official Sites | Built | `tools/check-links.mjs` | `links` |
| New Notices Of About 780 District Sites, Once A Day | Built | `tools/find-notices.mjs`, `admin/notices.mjs` | `notices` |
| Daily Backup, Restore, Locked Full Copy | Built | [BACKUP_RECOVERY](BACKUP_RECOVERY.md) | `publish`, `harden`, `safety` |

### Prepared, Waiting Or Left Out

| Feature | State |
|---|---|
| Ads (AdSense), Only In Posts | Code Built, Off. Tests `build`, `strict`. The Consent Banner Is **Not Built**: [GROWTH_AND_MONEY, Section 5](GROWTH_AND_MONEY.md) |
| Visitor Counting (Cloudflare Web Analytics) | Code Built, Off |
| Six Channels | Opened And Linked Since 27 December 2026, Nothing Posted Before The Launch |
| Uptime Alert, Search Console | Needs The Owner's Accounts |
| Web Push, Mock Tests, Android App | Later, Only On Demand |
| Reader Login, Payment, Comments, Chatbot | Deliberately Not Built, Reasons In The Plan |
