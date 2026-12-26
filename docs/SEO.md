# SEO

For the next developer or AI session. Covers requirement sections 14 and 15. Read from the working tree of branch `master-prompt` on 27 December 2026; line numbers move, so search for the function name if one does not fit.

**The site is not online and has no domain.** Nothing about indexing, ranking, traffic or real speed can be known yet. Research, Google's rules and sources are in [02-seo-aur-growth.md](../01-Research/02-seo-aur-growth.md). This file says what the code does.

## 1. What each page sends

Made in `02-Website/src/templates/layout.mjs:32-96`.

| Item | Rule | Line in `layout.mjs` |
|---|---|---|
| Title | `page title \| site name`; the home page has its own | 37, 42 |
| Description | From the template or the post summary | 43 |
| Robots | `index, follow, max-image-preview:large` or `noindex, follow`, nothing else | 44 |
| Canonical | The page's own address. Left out on `noindex` pages | 45 |
| Social card | Title, description, address and one picture for all pages | 46-56 |
| Language | `lang="hi"`; `og:locale` is `hi_IN` | 38, 54 |
| Feed link | `/feed.xml` | 64 |
| Structured data | See section 4 | 72 |

The publishing scan stops if a page names a wrong canonical or `og:url`, has another robots value, or has not exactly one title and one `h1` (`02-Website/src/lib/strict.mjs:61-73`).

Titles of posts are written by the editor: at least 10 characters, and a warning above 75 (`02-Website/src/lib/content.mjs:98-99`). A post description is the summary cut at 158 characters (`02-Website/src/templates/post.mjs:116`). A cancelled post says so in title and description (`02-Website/src/templates/post.mjs:71`, `116`).

In the scratch build (section 8) all 123 titles were different. 19 were longer than 70 characters with the site name.

## 2. Which pages search engines may keep

| Page | Rule | Code |
|---|---|---|
| Home, posts, policy pages, tools, `/asli-site/` | open; sample posts never | `02-Website/src/templates/post.mjs:116` |
| `/sabhi-bharti/` | page 1 only, and only if there are vacancies | `02-Website/src/templates/vacancies.mjs:58` |
| `/state/...`, `/yogyata/...` | from 5 entries | `02-Website/build.mjs:99-100` |
| `/pariksha/...` | made from 2 posts, open from 3 | `02-Website/build.mjs:90`, `102` |
| Lists by kind | when not empty | `02-Website/src/templates/list.mjs:18` |
| `/last-date/` | when not empty | `02-Website/src/templates/home.mjs:57` |
| `/exam-calendar/` | from 3 exams | `02-Website/src/templates/pages.mjs:76` |
| `/search/`, `/offline/`, `/404.html` | never | `02-Website/src/templates/pages.mjs:18`, `83`, `88` |

Filters do not create addresses: the choice stands behind `#` (`02-Website/src/assets/list.js:12-13`, `50`). Do not turn filters into real addresses.

## 3. Sitemap, robots, feed, redirects

- **Sitemap:** every page that is not `noindex`, full address, no `priority` or `changefreq`. Above 5000 addresses it becomes an index (`02-Website/build.mjs:70-73`, `127-129`). The scan checks both directions: every open page is listed, and nothing else (`02-Website/src/lib/strict.mjs:115-116`). `lastmod` has defects, section 9.
- **robots.txt:** everything may be crawled, so that `noindex` can be seen. Listed AI training robots are refused while `blockAiTraining` is on (`02-Website/build.mjs:130-131`). It is a request, not access control.
- **Feed:** newest 40 posts, samples left out (`02-Website/build.mjs:126`). Short vacancy rows are not in it. Feeds per kind and IndexNow are not built.
- **404:** own page; the host must send it with status 404. `.htaccess` names it (`02-Website/src/lib/headers.mjs:53`). Not verified on Cloudflare.
- **http to https:** in `.htaccess` for Apache hosting (`02-Website/src/lib/headers.mjs:58-62`). `www`, the second domain and `pages.dev` are to be sent to the main address in Cloudflare: [hosting steps](../03-Hosting/02-site-live-karne-ke-kadam.md). Not done yet.
- **Redirects for changed or merged posts: not built.** The scan refuses a `_redirects` file on purpose, because it is a way to hijack a site (`02-Website/src/lib/strict.mjs:36`, tested in `02-Website/tests/strict.test.mjs:29`). To add it: write the file from a checked list in the generator and allow exactly that content in `strict.mjs`. Until then, use a rule in Cloudflare.

## 4. Structured data

| Type | Where | Code |
|---|---|---|
| WebSite, Organization | Home | `02-Website/src/lib/seo.mjs:7-10` |
| Article | Every post except samples | `02-Website/src/lib/seo.mjs:12-17` |
| BreadcrumbList | Every page with breadcrumbs | `02-Website/src/templates/layout.mjs:35` |

Dates carry the Indian time zone (`02-Website/src/lib/seo.mjs:5`). Author and publisher are the organisation. `isBasedOn` lists the official sources that the page shows.

**JobPosting is not used, on purpose.** Google's rules do not fit: one page may hold only one job, posting for a body without its permission counts as misrepresentation, and jobs that ask applicants for payment are not allowed (whether an exam fee counts is unclear). Expired markup can bring a penalty. Full reasoning and the conditions for thinking again: [research, 3.2](../01-Research/02-seo-aur-growth.md). FAQPage, HowTo and SearchAction are left out too. A test fails if any of the four appears (`02-Website/tests/strict.test.mjs:41`).

Google's Rich Results Test: not verified; it needs the site online or a pasted page.

## 5. Addresses

These must not change after launch. With no redirects built, a change breaks links and loses whatever trust the page had.

| Address | Fixed by |
|---|---|
| `/latest-jobs/`, `/admit-card/`, `/result/`, `/answer-key/`, `/syllabus/`, `/admission/`, `/sarkari-yojana/`, `/seva/` | `path` in `02-Website/src/lib/taxonomy.mjs:3-12` |
| `/state/<key>/`, `/yogyata/<key>/` | keys of `STATES` and `QUALS` in the same file |
| `/pariksha/<exam>/` | exam key without the year, so one address serves every year (`02-Website/src/lib/util.mjs:73`) |
| `/<post>/` | the post's slug: small Latin letters, digits, hyphens, at most 80 (`02-Website/src/lib/util.mjs:27-29`) |
| `/sabhi-bharti/`, `/last-date/`, `/exam-calendar/`, `/asli-site/`, `/mere-liye/`, `/tools/...`, policy pages | `02-Website/build.mjs:105-108`, file names in `02-Website/content/pages` |
| `/page/N/` | 50 posts or 100 vacancies per page (`02-Website/src/templates/list.mjs:6`, `02-Website/src/templates/vacancies.mjs:7`) |

- All page addresses end in `/`.
- The panel refuses a new address for a published post (`02-Website/admin/server.mjs:71`). Going back to draft first gets round this: section 9.
- Changing `site.url` after launch moves the whole site. Do it only with redirects from the old domain.

## 6. Language

One language: Hindi, with exam names in Latin letters because people search that way. No `hreflang` and no English copies: nobody could check them by hand, and bulk machine translation is a spam risk. Reasons: [research, 5.6](../01-Research/02-seo-aur-growth.md). If a second language comes, it needs its own addresses, a self-referring canonical, `hreflang` in both directions, and an extended allow-list in `strict.mjs` (`html lang` accepts only `hi`, `02-Website/src/lib/strict.mjs:14`).

## 7. Content rules

The working routine is in [04-Updates](../04-Updates/01-roz-ka-kaam.md); the public promise is `02-Website/content/pages/editorial-policy.md`.

- A published post needs a summary of at least 40 characters, at least one official source and the date of matching (`02-Website/src/lib/content.mjs:103`, `143`, `154`).
- The "updated" date moves only when a change is written down (`02-Website/admin/server.mjs:74-75`).
- Closed recruitments stay online and are marked closed; the browser recounts this every day (`02-Website/src/assets/app.js:9-36`).
- AI text is a draft until a person has matched it with the notice. No bulk pages, no copied text, no keyword lists, no bought links.
- No page only to say "result coming soon".
- Links between posts: same exam, exam hub, same state or kind (`02-Website/src/templates/post.mjs:112-115`). A link in a post to a page of ours that is gone gives a warning in the build (`02-Website/build.mjs:143`).
- Paid or affiliate links: none exist. The allow-list has no `rel="sponsored"` (`02-Website/src/lib/strict.mjs:19`); add it before the first one.

## 8. Speed

### Measured sizes

Scratch development build of 27 December 2026: 123 pages, 27 posts, 1507 open vacancies, ads off. Compressed with gzip level 9 on this PC. 1 KB = 1024 bytes. What the host will send is not verified. Another session is measuring speed and load; its report is not part of this.

| Page type | Pages | HTML gzip, middle | HTML gzip, largest | Largest, unpacked | CSS + JS gzip |
|---|---|---|---|---|---|
| Home | 1 | 9.9 | 9.9 | 44.3 | 13.2 |
| Post | 27 | 5.3 | 9.6 | 41.5 | 13.2 |
| All vacancies | 16 | 26.9 | 27.9 | 165.3 | 22.9 |
| State | 37 | 9.0 | 30.3 | 299.2 | 13.2 |
| Schooling | 12 | 23.5 | 24.3 | 150.7 | 13.2 |
| Last date | 1 | 33.5 | 33.5 | 206.6 | 13.2 |
| Lists by kind | 8 | 2.6 | 3.8 | 14.2 | 13.2 |
| Policy pages | 11 | 3.1 | 4.6 | 15.4 | 13.2 |
| Tools, search, 404, calendar | 9 | 2.8 | 11.7 | 54.4 | 13.2 plus the tool's own script |

All sizes in KB. The largest state page is Maharashtra.

| Shared file | gzip | Unpacked |
|---|---|---|
| `style.css` | 8.7 | 33.6 |
| `app.js` | 4.5 | 11.5 |
| `lookup.js` | 5.6 | 13.6 |
| `list.js` | 4.1 | 10.3 |
| Vacancy data (`bharti.*.json`) | **304.1** | 1418.9 |
| `search-index.json` | 3.2 | 16.5 |
| `og.png` (only for shared links) | 37.1 | 39.9 |

The vacancy data is by far the heaviest file. Search, finder and saved list load it when they need it. The list page loads it near the end of the first 100 rows, when a filter is in the address, or at once when the first day of the strip is over (`02-Website/src/assets/list.js:68-74`). So a build that is a day old can cost every visitor of the list the full file. Regular publishing keeps this away.

### Why pages are light

No web fonts, no content pictures, no framework, no third-party script while ads and analytics are off. Scripts are deferred (`02-Website/src/templates/layout.mjs:66-67`). CSS and JS have a hash in the name and may be cached for a year (`02-Website/src/lib/headers.mjs:44-47`). Long lists skip drawing rows that are off screen (`style.css:108`). Ad space is reserved in CSS (`style.css:327-329`). CSS and JS are not minified.

### Budget

Proposed here from the sizes above, not yet agreed and not enforced:

| Page type | HTML gzip | CSS + JS gzip |
|---|---|---|
| Home, post, policy, tools | 15 KB | 25 KB |
| Lists (vacancies, state, schooling, last date) | 40 KB | 30 KB |
| Vacancy data | 400 KB, then split it (for example by state) | |

The only automatic size check today: with 5000 posts, page 1 of the vacancy list stays under 200,000 bytes unpacked (`02-Website/tests/load.test.mjs:11`). State pages have no upper limit, because they show all rows (`02-Website/src/templates/list.mjs:10`).

### Core Web Vitals

| Measure | Target, 75th percentile, phone and computer | Today |
|---|---|---|
| LCP | 2.5 s or less | not measurable before launch |
| INP | 200 ms or less | not measurable before launch |
| CLS | 0.1 or less | not measurable before launch |

These need real visits. Lighthouse 90 or more is a lab hint, not proof; not run for this document. Measure again when ads are switched on: they add outside scripts to posts.

## 9. Defects open on 27 December 2026

None is fixed here.

1. **Thin lists pass as full.** `02-Website/build.mjs:99-100` adds posts and vacancy rows, but a post with an open form is in both. Three such posts count as six: a test build with three made the state page and the schooling page open to search engines, against the rule of five.
2. **`lastmod` of the vacancy list is always the build date** (`02-Website/build.mjs:105`), changed or not.
3. **`lastmod` of other lists ignores vacancies.** Home, last date, state and schooling pages take the date of the newest post (`02-Website/build.mjs:95`, `104`, `106`). When rows change, the date stays old; without posts it is missing. In the scratch build 51 of 93 addresses had none, 35 of them state and schooling pages.
4. **Descriptions are cut inside a word.** `02-Website/src/templates/post.mjs:116` cuts at 158 characters without looking for a space. 24 of 27 posts reached that length.
5. **Later pages of a list repeat the description of page 1** (`02-Website/src/templates/list.mjs:18`) and are open to search engines. Not visible yet: no list by kind has more than 50 posts.
6. **The address lock has a gap.** `02-Website/admin/server.mjs:71` looks only at the last saved state. Save as draft, then change the slug, and the old address is gone without a warning or redirect. Found by reading, not tried in the panel.

## 10. Status with search engines

| Task | Status |
|---|---|
| Google Search Console, Bing Webmaster Tools | not set up; needs the domain and the owner's account. [Steps](../03-Hosting/03-live-hone-ke-baad.md) |
| Verification codes | Fields exist and are empty (`googleVerification`, `bingVerification` in `02-Website/site.config.json`); the scan refuses any other code (`02-Website/src/lib/strict.mjs:62`) |
| Sitemap sent, coverage, queries, clicks | after launch |
| Outside links in posts | `node tools/check-links.mjs`; not run for this document |

First checks after launch: one address per page (`www`, second domain, `pages.dev`), real 404 status, sitemap accepted, Rich Results Test on one post, compression and cache headers.
