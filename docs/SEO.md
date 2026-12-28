# SEO

For the next developer or AI session. Covers requirement sections 14 and 15. Checked on 27 December 2026 against branch `master-prompt`, commit `cf12b7b`. Places are named by file and function, because line numbers move.

**The site is not online and has no domain.** Nothing about indexing, ranking, traffic or real speed can be known yet. Research, Google's rules and sources are in [02-seo-aur-growth.md](../01-Research/02-seo-aur-growth.md). This file says what the code does.

## 1. What each page sends

Made by `layout()` in `02-Website/src/templates/layout.mjs`.

| Item | Rule |
|---|---|
| Title | `page title \| site name`; a page title over 55 characters stands alone; the home page has its own |
| Description | From the template or the post summary |
| Robots | `index, follow, max-image-preview:large` or `noindex, follow`, nothing else |
| Canonical | The page's own address. Left out on `noindex` pages |
| Social card | Title, description, address and one picture for all pages |
| Language | `lang="hi"`; `og:locale` is `hi_IN` |
| Feed link | `/feed.xml` |
| Structured data | See section 4 |

The publishing scan stops if a page names a wrong canonical or `og:url`, has another robots value, is open without a canonical, or has not exactly one title and one `h1` (`page()` in `02-Website/src/lib/strict.mjs`).

Titles of posts are written by the editor: at least 10 characters, and a warning above 75 (`checkPost()` in `02-Website/src/lib/content.mjs`). A post description is the summary, shortened at the end of a word to 155 characters (`postPage()` in `02-Website/src/templates/post.mjs`, `brief()` in `02-Website/src/lib/util.mjs`); when the form is over it begins by saying so. A cancelled post says so in title and description.

In the scratch build (section 8) all 124 titles were different, and so were the descriptions of all pages open to search engines. 3 were longer than 70 characters. A test refuses a repeated title or description among open pages (`seo`: "titles and descriptions").

## 2. Which pages search engines may keep

| Page | Rule | Code |
|---|---|---|
| Home, posts, policy pages, tools, `/asli-site/` | open; sample posts never | `postPage()` in `02-Website/src/templates/post.mjs` |
| `/sabhi-bharti/` | page 1 only, and only if there are vacancies | `vacancyPages()` in `02-Website/src/templates/vacancies.mjs` |
| `/state/...` | from 5 entries; a post that is also a row counts once | `entries()` and `lists` in `02-Website/build.mjs` |
| `/yogyata/...` | never: twelve pages that are nearly the same | `lists` in `02-Website/build.mjs` |
| `/pariksha/...` | made from 2 posts, open from 3 | `lists` in `02-Website/build.mjs` |
| `/latest-jobs/` | when not empty | `listPages()` in `02-Website/src/templates/list.mjs` |
| The other lists by kind | from 3 posts | `lists` in `02-Website/build.mjs` |
| `/last-date/` | when not empty | `lastDatePage()` in `02-Website/src/templates/home.mjs` |
| `/exam-calendar/` | from 3 exams | `examPage()` in `02-Website/src/templates/pages.mjs` |
| `/search/`, `/offline/`, `/404.html` | never | `searchPage()`, `offlinePage()`, `notFoundPage()` in `02-Website/src/templates/pages.mjs` |
| Trial addresses `*.pages.dev` | never, by the header `X-Robots-Tag: noindex`; effect at the host not verified | `cloudflareHeaders()` in `02-Website/src/lib/headers.mjs` |

Filters do not create addresses: the choice stands behind `#` (`02-Website/src/assets/list.js`). Do not turn filters into real addresses. The one address with a `?` that open pages link to is the age tool with a date (`postPage()`); its canonical names the plain address.

## 3. Sitemap, robots, feed, redirects

- **Sitemap:** every page that is not `noindex`, full address, no `priority` or `changefreq`. Above 5000 addresses it becomes an index (`page()` and `maps` in `02-Website/build.mjs`). The scan checks both directions: every open page is listed, and nothing else (`strictFiles()` in `02-Website/src/lib/strict.mjs`). `lastmod` is the newest date among the things a page shows: the "updated" date of a post, the matching date of a vacancy, never simply today (`fresh()` in `02-Website/build.mjs`; test `seo`: "dates in the site map"). Policy pages and tools have none, because no date is known (16 of the 82 addresses in the build of section 8).
- **robots.txt:** everything may be crawled, so that `noindex` can be seen. Listed AI training robots are refused while `blockAiTraining` is on (`training` in `02-Website/build.mjs`). It is a request, not access control.
- **Feed:** newest 40 posts, samples left out. Short vacancy rows are not in it. Feeds per kind and IndexNow are not built.
- **404:** own page; the host must send it with status 404. `.htaccess` names it (`htaccess()` in `02-Website/src/lib/headers.mjs`). Not verified on Cloudflare.
- **http to https, www to the main address:** in `.htaccess` for shared hosting such as Hostinger (`htaccess()`, `tests/hosting.test.mjs`). On Cloudflare `www`, the second domain and `pages.dev` need a rule of their own there: [hosting steps](../03-Hosting/02-site-live-karne-ke-kadam.md). Not done yet.
- **Redirects for renamed, merged or removed posts:** the panel asks for a target when a published post is deleted or set back to draft, and keeps `{ "old-slug": "/new-page/" }` in `02-Website/content/pages/redirects.json` (the file is made with the first entry; it can also be written by hand). The build makes 302 lines (a way can be taken back in the panel, and browsers keep a 301 for good; search engines take a lasting 302 like a 301) for `_redirects` and `.htaccess` and stops if the old address is still a page or the new one is not a page of ours (`moves` in `02-Website/build.mjs`). The scan refuses every other `_redirects` content, because that is a way to hijack a site (`strictFiles()`). It covers only addresses of one part, such as posts. Test `seo`: "an old address leads to a page of our own"; not verified on Cloudflare.

## 4. Structured data

| Type | Where | Code |
|---|---|---|
| WebSite, Organization | Home | `siteLd()` in `02-Website/src/lib/seo.mjs` |
| Article | Every post except samples | `postLd()` in `02-Website/src/lib/seo.mjs` |
| BreadcrumbList | Every page with breadcrumbs | `crumbLd` in `02-Website/src/templates/layout.mjs` |

Dates carry the Indian time zone (`ist()`). The publishing date is the day the post was first published, not the day the draft was begun. Author and publisher are the organisation. `isBasedOn` lists the sources that the page shows.

**JobPosting is not used, on purpose.** Google's rules do not fit: one page may hold only one job, posting for a body without its permission counts as misrepresentation, and jobs that ask applicants for payment are not allowed (whether an exam fee counts is unclear). Expired markup can bring a penalty. Full reasoning and the conditions for thinking again: [research, 3.2](../01-Research/02-seo-aur-growth.md). FAQPage, HowTo and SearchAction are left out too. A test fails if any of the four appears (`strict`: "one lasting page per exam").

Google's Rich Results Test: not verified; it needs the site online or a pasted page.

## 5. Addresses

These must not change after launch. A change breaks links unless the old address gets a redirect (section 3).

| Address | Fixed by |
|---|---|
| `/latest-jobs/`, `/admit-card/`, `/result/`, `/answer-key/`, `/syllabus/`, `/admission/`, `/sarkari-yojana/`, `/seva/` | `path` in `TYPES`, `02-Website/src/lib/taxonomy.mjs` |
| `/state/<key>/`, `/yogyata/<key>/` | keys of `STATES` and `QUALS` in the same file |
| `/pariksha/<exam>/` | exam key without the year, so one address serves every year (`examKey()` in `02-Website/src/lib/util.mjs`) |
| `/<post>/` | the post's slug: small Latin letters, digits, hyphens, at most 80 (`isSlug()` in the same file) |
| `/sabhi-bharti/`, `/last-date/`, `/exam-calendar/`, `/asli-site/`, `/mere-liye/`, `/tools/...`, policy pages | `build()` in `02-Website/build.mjs`, file names in `02-Website/content/pages` |
| `/page/N/` | 50 posts or 100 vacancies per page (`PER_PAGE` in `02-Website/src/templates/list.mjs`, `PAGE` in `02-Website/src/templates/vacancies.mjs`) |

- All page addresses end in `/`, except `/404.html`.
- The panel refuses a new address for a post that is or ever was published, also after it went back to draft (`POST save` in `02-Website/admin/server.mjs`). Moving a post to the trash and writing it again under another address is not noticed: add a redirect by hand.
- Changing `site.url` after launch moves the whole site. Do it only with redirects from the old domain.

## 6. Language

Two languages on one page since 29 December 2026: Hindi, with exam names in Latin letters because people search that way, and the English of each page beside it, marked `lang="en"` ([WORDS](WORDS.md)). The page itself stays `hi`. No `hreflang` and no second address per page: there is only one page, and hundreds of thin copies would be a spam risk. Reasons: [research, 5.6](../01-Research/02-seo-aur-growth.md). If one day each language gets pages of its own, they need their own addresses, a self-referring canonical, `hreflang` in both directions, and an extended allow-list in `strict.mjs` (`html lang` accepts only `hi`, `TAGS`).

## 7. Content rules

The working routine is in [04-Updates](../04-Updates/01-roz-ka-kaam.md); the public promise is `02-Website/content/pages/editorial-policy.md`.

- A published post needs a summary of at least 40 characters, at least one source and the date of matching (`checkPost()` in `02-Website/src/lib/content.mjs`). At least one source has to be a government address or on the checked list, otherwise the post is refused; a further source from elsewhere gives a warning (same place).
- The "updated" date of a published post moves only when a change is written down (`POST save` in `02-Website/admin/server.mjs`). When a date, fee, age limit, number of posts, schooling or link of a published post changes, the panel demands that line (`FACTS` in the same file). Test `admin`: "a published post: facts change only with a line".
- Closed recruitments stay online and are marked closed; the browser recounts this every day (`count()` in `02-Website/src/assets/app.js`).
- AI text for a post should stay a draft until a person has matched it with the notice. The build does not enforce this: a post or vacancy row that the owner has not matched says "by computer" beside the matching date (`postPage()`, `open()` in `02-Website/src/assets/app.js`), and the public policy explains it. On 27 December 2026 the owner is recorded as checker for 0 of the 27 published posts. No bulk pages, no copied text, no keyword lists, no bought links.
- No page only to say "result coming soon".
- Links between posts: same exam, exam hub, same state or kind (`postPage()`). A link in a post to a page of ours that is gone gives a warning in the build (`bodyLinks()`).
- Paid or affiliate links: none exist. The allow-list has no `rel="sponsored"` (`TAGS` in `strict.mjs`); add it before the first one.

## 8. Speed

### Measured sizes

Scratch development build of commit `fc7e9d4`, 27 December 2026: 124 pages, 27 posts, 1619 open vacancies, ads off. Compressed with gzip level 9 on this PC. 1 KB = 1024 bytes. What the host will send is not verified. No speed or load measurement with real phones or connections is recorded.

| Page type | Pages | HTML gzip, median | HTML gzip, largest | Unpacked, largest | CSS + JS gzip |
|---|---|---|---|---|---|
| Home | 1 | 9.4 | 9.4 | 41.0 | 14.1 |
| Post | 27 | 5.5 | 9.8 | 41.9 | 14.1 |
| All vacancies | 17 | 27.3 | 28.5 | 178.1 | 25.2 |
| State | 37 | 9.4 | 22.4 | 160.7 | 14.1 |
| Schooling | 12 | 24.1 | 24.8 | 158.0 | 14.1 |
| Last date | 1 | 35.2 | 35.2 | 217.7 | 14.1 |
| Lists by kind | 8 | 2.8 | 3.9 | 14.6 | 14.1 |
| Policy pages | 11 | 3.3 | 4.9 | 16.7 | 14.1 |
| Tools, search, real-site check, calendar, 404, offline | 9 | 2.9 | 12.6 | 58.6 | 14.1 to 23.0 |

All sizes in KB. The two "largest" columns may come from different pages. A state page shows at most 100 rows (`listPages()`); the largest unpacked is `/state/maharashtra/`. The one exam page (2.7 KB) is not in the table.

| Shared file | gzip | Unpacked |
|---|---|---|
| `style.css` | 9.2 | 35.6 |
| `app.js` | 4.8 | 12.3 |
| `lookup.js` | 6.5 | 16.0 |
| `list.js` | 4.6 | 11.7 |
| Vacancy data (`bharti.*.json`), 2,180 vacancies, stored in columns | **357** | 1969 |
| `search-index.json` | 3.2 | 16.5 |
| `og.png` (only for shared links) | 37.1 | 39.9 |

The vacancy data is by far the heaviest file. Search, finder and saved list load it when they need it. The list page loads it when the reader turns to the search or the filters, near the end of the first 100 rows, or when a filter is in the address (the day, schooling and level links of the home page have one) (`02-Website/src/assets/list.js`). A list page built on an earlier day now only hides the days that are over; it no longer fetches the whole file for every visitor (read in `list.js`, no test).

### Why pages are light

No web fonts, no content pictures, no framework, no third-party script while ads and analytics are off. Scripts are deferred (`layout()`). CSS and JS have a hash in the name and may be cached for a year (`cloudflareHeaders()` in `02-Website/src/lib/headers.mjs`). Long lists skip drawing rows that are off screen (`content-visibility` in `02-Website/src/assets/style.css`). Ad space is reserved in CSS (`.ad`). CSS and JS are not minified.

### Budget

Enforced by a test (`seo`: "weight: pages stay light"), compressed with gzip, on the real content:

| What | Limit |
|---|---|
| Home, HTML | 15 KB |
| Vacancy list, state, schooling, last date, latest jobs, real-site check, HTML | 40 KB |
| A post in Hindi and English, HTML | 22 KB (since 29 December 2026; the heaviest has 19.7 KB. Its parts are drawn only near the screen, so on a slow phone it shows after 2.0 s, before the English part and that change it was 2.7 s; `tools/speed.mjs` always opens the heaviest post) |
| Every other page, HTML | 18 KB |
| All CSS and JS files together | under 40 KB (37 KB in this build; remarks on lines of their own are left out when the site is built) |

Two more checks: publishing warns, without stopping, when the vacancy data is over 450 KB gzip (`heavy` in `02-Website/tools/publish.mjs`), and a test with 5000 posts demands that page 1 of the vacancy list stays under 200,000 bytes unpacked (`load`).

### Core Web Vitals

| Measure | Target, 75th percentile, phone and computer | Today |
|---|---|---|
| LCP | 2.5 s or less | not measurable before launch |
| INP | 200 ms or less | not measurable before launch |
| CLS | 0.1 or less | not measurable before launch |

These need real visits. Lighthouse 90 or more is a lab hint, not proof; not run for this document. Measure again when ads are switched on: they add outside scripts to posts.

## 9. Defects

None known to be open on 27 December 2026. Fixed since the first version of this page:

| Defect | Now | Proof |
|---|---|---|
| A published post could get a new address after going back to draft | `POST save` refuses a new address for every post with a day of publishing | Test `admin`, "post life", proves the refusal for a published post. The way through a draft was only read in the code |
| The scan accepted an open page without a canonical | `page()` in `02-Website/src/lib/strict.mjs` refuses it | Repeated on 27 December 2026: canonical line removed from a home page, the scan named it. No test of its own; `strict` tests only a wrong value |

## 10. Status with search engines

| Task | Status |
|---|---|
| Google Search Console, Bing Webmaster Tools | not set up; needs the domain and the owner's account. [Steps](../03-Hosting/03-live-hone-ke-baad.md) |
| Verification codes | Fields exist and are empty (`googleVerification`, `bingVerification` in `02-Website/site.config.json`); the scan refuses any other code (`strict`: "a foreign code of a search engine") |
| Sitemap sent, coverage, queries, clicks | after launch |
| Outside links in posts | `node tools/check-links.mjs`; not run for this document |

First checks after launch: one address per page (`www`, second domain, `pages.dev`), real 404 status, sitemap accepted, Rich Results Test on one post, compression and cache headers.
