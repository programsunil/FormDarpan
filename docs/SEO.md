# SEO

For The Next Developer Or AI Session. Covers Requirement Sections 14 And 15. Checked On 27 December 2026 Against Branch `master-prompt`, Commit `cf12b7b`. Places Are Named By File And Function, Because Line Numbers Move.

**The Site Is Not Online And Has No Domain.** Nothing About Indexing, Ranking, Traffic Or Real Speed Can Be Known Yet. Research, Google's Rules And Sources Are In [02-seo-aur-growth.md](../01-Research/02-seo-aur-growth.md). This File Says What The Code Does.

## 1. What Each Page Sends

Made By `layout()` In `02-Website/src/templates/layout.mjs`.

| Item | Rule |
|---|---|
| Title | `page title \| site name`; A Page Title Over 55 Characters Stands Alone; The Home Page Has Its Own |
| Description | From The Template Or The Post Summary |
| Robots | `index, follow, max-image-preview:large` Or `noindex, follow`, Nothing Else |
| Canonical | The Page's Own Address. Left Out On `noindex` Pages |
| Social Card | Title, Description, Address And One Picture For All Pages |
| Language | `lang="en"`; `og:locale` Is `en_IN` |
| Feed Link | `/feed.xml` |
| Structured Data | See Section 4 |

The Publishing Scan Stops If A Page Names A Wrong Canonical Or `og:url`, Has Another Robots Value, Is Open Without A Canonical, Or Has Not Exactly One Title And One `h1` (`page()` In `02-Website/src/lib/strict.mjs`).

Titles Of Posts Are Written By The Editor: At Least 10 Characters, And A Warning Above 75 (`checkPost()` In `02-Website/src/lib/content.mjs`). A Post Description Is The Summary, Shortened At The End Of A Word To 155 Characters (`postPage()` In `02-Website/src/templates/post.mjs`, `brief()` In `02-Website/src/lib/util.mjs`); When The Form Is Over It Begins By Saying So. A Cancelled Post Says So In Title And Description.

In The Scratch Build (Section 8) All 124 Titles Were Different, And So Were The Descriptions Of All Pages Open To Search Engines. 3 Were Longer Than 70 Characters. A Test Refuses A Repeated Title Or Description Among Open Pages (`seo`: "Titles And Descriptions").

## 2. Which Pages Search Engines May Keep

| Page | Rule | Code |
|---|---|---|
| Home, Posts, Policy Pages, Tools, `/asli-site/` | Open; Sample Posts Never | `postPage()` In `02-Website/src/templates/post.mjs` |
| `/sabhi-bharti/` | Page 1 Only, And Only If There Are Vacancies | `vacancyPages()` In `02-Website/src/templates/vacancies.mjs` |
| `/state/...` | From 5 Entries; A Post That Is Also A Row Counts Once | `entries()` And `lists` In `02-Website/build.mjs` |
| `/yogyata/...` | Never: Twelve Pages That Are Nearly The Same | `lists` In `02-Website/build.mjs` |
| `/pariksha/...` | Made From 2 Posts, Open From 3 | `lists` In `02-Website/build.mjs` |
| `/latest-jobs/` | When Not Empty | `listPages()` In `02-Website/src/templates/list.mjs` |
| The Other Lists By Kind | From 3 Posts | `lists` In `02-Website/build.mjs` |
| `/last-date/` | When Not Empty | `lastDatePage()` In `02-Website/src/templates/home.mjs` |
| `/exam-calendar/` | From 3 Exams | `examPage()` In `02-Website/src/templates/pages.mjs` |
| `/search/`, `/offline/`, `/404.html` | Never | `searchPage()`, `offlinePage()`, `notFoundPage()` In `02-Website/src/templates/pages.mjs` |
| Trial Addresses `*.pages.dev` | Never, By The Header `X-Robots-Tag: noindex`; Effect At The Host Not Verified | `cloudflareHeaders()` In `02-Website/src/lib/headers.mjs` |

Filters Do Not Create Addresses: The Choice Stands Behind `#` (`02-Website/src/assets/list.js`). Do Not Turn Filters Into Real Addresses. The One Address With A `?` That Open Pages Link To Is The Age Tool With A Date (`postPage()`); Its Canonical Names The Plain Address.

## 3. Sitemap, Robots, Feed, Redirects

- **Sitemap:** Every Page That Is Not `noindex`, Full Address, No `priority` Or `changefreq`. Above 5000 Addresses It Becomes An Index (`page()` And `maps` In `02-Website/build.mjs`). The Scan Checks Both Directions: Every Open Page Is Listed, And Nothing Else (`strictFiles()` In `02-Website/src/lib/strict.mjs`). `lastmod` Is The Newest Date Among The Things A Page Shows: The "Updated" Date Of A Post, The Matching Date Of A Vacancy, Never Simply Today (`fresh()` In `02-Website/build.mjs`; Test `seo`: "Dates In The Site Map"). Policy Pages And Tools Have None, Because No Date Is Known (16 Of The 82 Addresses In The Build Of Section 8).
- **robots.txt:** Everything May Be Crawled, So That `noindex` Can Be Seen. Listed AI Training Robots Are Refused While `blockAiTraining` Is On (`training` In `02-Website/build.mjs`). It Is A Request, Not Access Control.
- **Feed:** Newest 40 Posts, Samples Left Out. Short Vacancy Rows Are Not In It. Feeds Per Kind And IndexNow Are Not Built.
- **404:** Own Page; The Host Must Send It With Status 404. `.htaccess` Names It (`htaccess()` In `02-Website/src/lib/headers.mjs`). Not Verified On Cloudflare.
- **Http To Https, Www To The Main Address:** In `.htaccess` For Shared Hosting Such As Hostinger (`htaccess()`, `tests/hosting.test.mjs`). On Cloudflare `www`, The Second Domain And `pages.dev` Need A Rule Of Their Own There: [Hosting Steps](../03-Hosting/02-site-live-karne-ke-kadam.md). Not Done Yet.
- **Redirects For Renamed, Merged Or Removed Posts:** The Panel Asks For A Target When A Published Post Is Deleted Or Set Back To Draft, And Keeps `{ "old-slug": "/new-page/" }` In `02-Website/content/pages/redirects.json` (The File Is Made With The First Entry; It Can Also Be Written By Hand). The Build Makes 302 Lines (A Way Can Be Taken Back In The Panel, And Browsers Keep A 301 For Good; Search Engines Take A Lasting 302 Like A 301) For `_redirects` And `.htaccess` And Stops If The Old Address Is Still A Page Or The New One Is Not A Page Of Ours (`moves` In `02-Website/build.mjs`). The Scan Refuses Every Other `_redirects` Content, Because That Is A Way To Hijack A Site (`strictFiles()`). It Covers Only Addresses Of One Part, Such As Posts. Test `seo`: "An Old Address Leads To A Page Of Our Own"; Not Verified On Cloudflare.

## 4. Structured Data

| Type | Where | Code |
|---|---|---|
| WebSite, Organization | Home | `siteLd()` In `02-Website/src/lib/seo.mjs` |
| Article | Every Post Except Samples | `postLd()` In `02-Website/src/lib/seo.mjs` |
| BreadcrumbList | Every Page With Breadcrumbs | `crumbLd` In `02-Website/src/templates/layout.mjs` |

Dates Carry The Indian Time Zone (`ist()`). The Publishing Date Is The Day The Post Was First Published, Not The Day The Draft Was Begun. Author And Publisher Are The Organisation. `isBasedOn` Lists The Sources That The Page Shows.

**JobPosting Is Not Used, On Purpose.** Google's Rules Do Not Fit: One Page May Hold Only One Job, Posting For A Body Without Its Permission Counts As Misrepresentation, And Jobs That Ask Applicants For Payment Are Not Allowed (Whether An Exam Fee Counts Is Unclear). Expired Markup Can Bring A Penalty. Full Reasoning And The Conditions For Thinking Again: [Research, 3.2](../01-Research/02-seo-aur-growth.md). FAQPage, HowTo And SearchAction Are Left Out Too. A Test Fails If Any Of The Four Appears (`strict`: "One Lasting Page Per Exam").

Google's Rich Results Test: Not Verified; It Needs The Site Online Or A Pasted Page.

## 5. Addresses

These Must Not Change After Launch. A Change Breaks Links Unless The Old Address Gets A Redirect (Section 3).

| Address | Fixed By |
|---|---|
| `/latest-jobs/`, `/admit-card/`, `/result/`, `/answer-key/`, `/syllabus/`, `/admission/`, `/sarkari-yojana/`, `/seva/` | `path` In `TYPES`, `02-Website/src/lib/taxonomy.mjs` |
| `/state/<key>/`, `/yogyata/<key>/` | Keys Of `STATES` And `QUALS` In The Same File |
| `/pariksha/<exam>/` | Exam Key Without The Year, So One Address Serves Every Year (`examKey()` In `02-Website/src/lib/util.mjs`) |
| `/<post>/` | The Post's Slug: Small Latin Letters, Digits, Hyphens, At Most 80 (`isSlug()` In The Same File) |
| `/sabhi-bharti/`, `/last-date/`, `/exam-calendar/`, `/asli-site/`, `/mere-liye/`, `/tools/...`, Policy Pages | `build()` In `02-Website/build.mjs`, File Names In `02-Website/content/pages` |
| `/page/N/` | 50 Posts Or 100 Vacancies Per Page (`PER_PAGE` In `02-Website/src/templates/list.mjs`, `PAGE` In `02-Website/src/templates/vacancies.mjs`) |

- All Page Addresses End In `/`, Except `/404.html`.
- The Panel Refuses A New Address For A Post That Is Or Ever Was Published, Also After It Went Back To Draft (`POST save` In `02-Website/admin/server.mjs`). Moving A Post To The Trash And Writing It Again Under Another Address Is Not Noticed: Add A Redirect By Hand.
- Changing `site.url` After Launch Moves The Whole Site. Do It Only With Redirects From The Old Domain.

## 6. Language

One Language, English, Since 2 January 2027 ([WORDS](WORDS.md)). No `hreflang`: There Is Only One Page For Each Subject.

## 7. Content Rules

The Working Routine Is In [04-Updates](../04-Updates/01-roz-ka-kaam.md); The Public Promise Is `02-Website/content/pages/editorial-policy.md`.

- A Published Post Needs A Summary Of At Least 40 Characters, At Least One Source And The Date Of Matching (`checkPost()` In `02-Website/src/lib/content.mjs`). At Least One Source Has To Be A Government Address Or On The Checked List, Otherwise The Post Is Refused; A Further Source From Elsewhere Gives A Warning (Same Place).
- The "Updated" Date Of A Published Post Moves Only When A Change Is Written Down (`POST save` In `02-Website/admin/server.mjs`). When A Date, Fee, Age Limit, Number Of Posts, Schooling Or Link Of A Published Post Changes, The Panel Demands That Line (`FACTS` In The Same File). Test `admin`: "A Published Post: Facts Change Only With A Line".
- Closed Recruitments Stay Online And Are Marked Closed; The Browser Recounts This Every Day (`count()` In `02-Website/src/assets/app.js`).
- AI Text For A Post Should Stay A Draft Until A Person Has Matched It With The Notice. The Build Does Not Enforce This: A Post Or Vacancy Row That The Owner Has Not Matched Says "By Computer" Beside The Matching Date (`postPage()`, `open()` In `02-Website/src/assets/app.js`), And The Public Policy Explains It. On 27 December 2026 The Owner Is Recorded As Checker For 0 Of The 27 Published Posts. No Bulk Pages, No Copied Text, No Keyword Lists, No Bought Links.
- No Page Only To Say "Result Coming Soon".
- Links Between Posts: Same Exam, Exam Hub, Same State Or Kind (`postPage()`). A Link In A Post To A Page Of Ours That Is Gone Gives A Warning In The Build (`bodyLinks()`).
- Paid Or Affiliate Links: None Exist. The Allow-List Has No `rel="sponsored"` (`TAGS` In `strict.mjs`); Add It Before The First One.

## 8. Speed

### Measured Sizes

Scratch Development Build Of Commit `fc7e9d4`, 27 December 2026: 124 Pages, 27 Posts, 1619 Open Vacancies, Ads Off. Compressed With Gzip Level 9 On This PC. 1 KB = 1024 Bytes. What The Host Will Send Is Not Verified. No Speed Or Load Measurement With Real Phones Or Connections Is Recorded.

| Page Type | Pages | HTML Gzip, Median | HTML Gzip, Largest | Unpacked, Largest | CSS + JS Gzip |
|---|---|---|---|---|---|
| Home | 1 | 9.4 | 9.4 | 41.0 | 14.1 |
| Post | 27 | 5.5 | 9.8 | 41.9 | 14.1 |
| All Vacancies | 17 | 27.3 | 28.5 | 178.1 | 25.2 |
| State | 37 | 9.4 | 22.4 | 160.7 | 14.1 |
| Schooling | 12 | 24.1 | 24.8 | 158.0 | 14.1 |
| Last Date | 1 | 35.2 | 35.2 | 217.7 | 14.1 |
| Lists By Kind | 8 | 2.8 | 3.9 | 14.6 | 14.1 |
| Policy Pages | 11 | 3.3 | 4.9 | 16.7 | 14.1 |
| Tools, Search, Real-Site Check, Calendar, 404, Offline | 9 | 2.9 | 12.6 | 58.6 | 14.1 To 23.0 |

All Sizes In KB. The Two "Largest" Columns May Come From Different Pages. A State Page Shows At Most 100 Rows (`listPages()`); The Largest Unpacked Is `/state/maharashtra/`. The One Exam Page (2.7 KB) Is Not In The Table.

| Shared File | Gzip | Unpacked |
|---|---|---|
| `style.css` | 9.2 | 35.6 |
| `app.js` | 4.8 | 12.3 |
| `lookup.js` | 6.5 | 16.0 |
| `list.js` | 4.6 | 11.7 |
| Vacancy Data (`bharti.*.json`), 2,180 Vacancies, Stored In Columns | **357** | 1969 |
| `search-index.json` | 3.2 | 16.5 |
| `og.png` (Only For Shared Links) | 37.1 | 39.9 |

The Vacancy Data Is By Far The Heaviest File. Search, Finder And Saved List Load It When They Need It. The List Page Loads It When The Reader Turns To The Search Or The Filters, Near The End Of The First 100 Rows, Or When A Filter Is In The Address (The Day, Schooling And Level Links Of The Home Page Have One) (`02-Website/src/assets/list.js`). A List Page Built On An Earlier Day Now Only Hides The Days That Are Over; It No Longer Fetches The Whole File For Every Visitor (Read In `list.js`, No Test).

### Why Pages Are Light

No Web Fonts, No Content Pictures, No Framework, No Third-Party Script While Ads And Analytics Are Off. Scripts Are Deferred (`layout()`). CSS And JS Have A Hash In The Name And May Be Cached For A Year (`cloudflareHeaders()` In `02-Website/src/lib/headers.mjs`). Long Lists Skip Drawing Rows That Are Off Screen (`content-visibility` In `02-Website/src/assets/style.css`). Ad Space Is Reserved In CSS (`.ad`). CSS And JS Are Not Minified.

### Budget

Enforced By A Test (`seo`: "Weight: Pages Stay Light"), Compressed With Gzip, On The Real Content:

| What | Limit |
|---|---|
| Home, HTML | 15 KB |
| Vacancy List, State, Schooling, Last Date, Latest Jobs, Real-Site Check, HTML | 40 KB |
| A Post, HTML | 22 KB (Its Parts Are Drawn Only Near The Screen; `tools/speed.mjs` Always Opens The Heaviest Post) |
| Every Other Page, HTML | 18 KB |
| All CSS And JS Files Together | Under 40 KB (37 KB In This Build; Remarks On Lines Of Their Own Are Left Out When The Site Is Built) |

Two More Checks: Publishing Warns, Without Stopping, When The Vacancy Data Is Over 450 KB Gzip (`heavy` In `02-Website/tools/publish.mjs`), And A Test With 5000 Posts Demands That Page 1 Of The Vacancy List Stays Under 200,000 Bytes Unpacked (`load`).

### Core Web Vitals

| Measure | Target, 75th Percentile, Phone And Computer | Today |
|---|---|---|
| LCP | 2.5 S Or Less | Not Measurable Before Launch |
| INP | 200 Ms Or Less | Not Measurable Before Launch |
| CLS | 0.1 Or Less | Not Measurable Before Launch |

These Need Real Visits. Lighthouse 90 Or More Is A Lab Hint, Not Proof; Not Run For This Document. Measure Again When Ads Are Switched On: They Add Outside Scripts To Posts.

## 9. Defects

None Known To Be Open On 27 December 2026. Fixed Since The First Version Of This Page:

| Defect | Now | Proof |
|---|---|---|
| A Published Post Could Get A New Address After Going Back To Draft | `POST save` Refuses A New Address For Every Post With A Day Of Publishing | Test `admin`, "Post Life", Proves The Refusal For A Published Post. The Way Through A Draft Was Only Read In The Code |
| The Scan Accepted An Open Page Without A Canonical | `page()` In `02-Website/src/lib/strict.mjs` Refuses It | Repeated On 27 December 2026: Canonical Line Removed From A Home Page, The Scan Named It. No Test Of Its Own; `strict` Tests Only A Wrong Value |

## 10. Status With Search Engines

| Task | Status |
|---|---|
| Google Search Console, Bing Webmaster Tools | Not Set Up; Needs The Domain And The Owner's Account. [Steps](../03-Hosting/03-live-hone-ke-baad.md) |
| Verification Codes | Fields Exist And Are Empty (`googleVerification`, `bingVerification` In `02-Website/site.config.json`); The Scan Refuses Any Other Code (`strict`: "A Foreign Code Of A Search Engine") |
| Sitemap Sent, Coverage, Queries, Clicks | After Launch |
| Outside Links In Posts | `node tools/check-links.mjs`; Not Run For This Document |

First Checks After Launch: One Address Per Page (`www`, Second Domain, `pages.dev`), Real 404 Status, Sitemap Accepted, Rich Results Test On One Post, Compression And Cache Headers.
