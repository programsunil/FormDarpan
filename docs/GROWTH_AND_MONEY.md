# Growth and money

For the next developer or AI session. Covers requirement sections 16, 17 and 18, and the money side of 24. Domain and brand (03) and running costs in operation are in [DEPLOYMENT.md](DEPLOYMENT.md).

State on 27 December 2026: not online, no domain, six channels opened and linked on every page since 27 and 28 December (Telegram, WhatsApp, YouTube, Instagram, X, LinkedIn; `02-Website/site.config.json`, `social`; Facebook left out), nothing posted in them yet, analytics off, ads off. So there is **no traffic, no follower and no income data**. Every number below is a project estimate, a price from a linked page, or arithmetic. None is a forecast.

Checked on 27 December 2026 against branch `master-prompt`, commit `cf12b7b`. Places are named by file and function, because line numbers move.

## 1. Funnel

| Step | What serves it | State |
|---|---|---|
| Found | Google Search, channel messages, readers sharing a page | Pages built; Google and channels need the site online |
| Useful | Vacancy list, posts, finder, age and photo tools, real-site check | Built: [PRODUCT](PRODUCT.md) |
| Comes back | Saved list in the browser, calendar reminder, exam pages and exam calendar, plain links to the two channels under a post (`channels` in `02-Website/src/templates/post.mjs`) | Built; channel links appear only after they are filled in |
| Opt-in subscriber | Following the Telegram or WhatsApp channel | Channels exist and are linked; the first messages come after the launch |
| Paying customer | Nothing is sold | Not built, on purpose: [plan](../00-Yojana/01-kya-bana-rahe-hain.md) |

## 2. Channels: only three at first

1. **Google Search**, Bihar and a few large exams first. Why: [research 02](../01-Research/02-seo-aur-growth.md).
2. **Telegram channel.** The panel can send a prepared message after the owner confirms, and asks again before sending the same text twice (`share()` in `02-Website/admin/ui/admin.js`, `POST telegram` in `02-Website/admin/server.mjs`). Not used with a real channel yet.
3. **WhatsApp Channel**, never a group: members of a group see each other's numbers. Copy and paste only; no automatic sending. The panel also draws a poster for the status or for Instagram (`poster()` in the same file).

The prepared message carries the page address (`share()`), because Telegram was blocked in India for some days in June 2026 ([research 02, 6.2](../01-Research/02-seo-aur-growth.md)).

Not now: YouTube (from month 4), web push (after month 6), app (after a year). Instagram, Facebook and a newsletter have no start date. Order and reasons: [suggestions](../07-Suggestions/01-mere-sujhav.md).

## 3. 30, 60 and 90 days

Day 1 is the day the live check passes, not a calendar date. **Owner** is the site owner, **AI** is a coding or drafting session working for the owner. The owner matches every post with the official notice before it is published.

Money for promotion: Rs 0 in all three periods. Domain cost is in section 6. The owner's time is not priced; the [plan](../00-Yojana/01-kya-bana-rahe-hain.md) says 45 to 60 minutes a day.

| Days | Channel | Work | Who | KPI |
|---|---|---|---|---|
| 1-30 | Google | Search Console and sitemap on day 1. 2 to 3 checked posts a day | Owner; AI drafts | Sitemap accepted; most pages indexed; 0 wrong dates |
| 1-30 | Telegram | Open the channel, two-step login, link in settings. 1 to 3 messages a day, one of them "last dates today" | Owner | Posting days kept; followers noted weekly as the starting line |
| 1-30 | WhatsApp | Same as Telegram, separate work number | Owner | Same |
| 31-60 | Google | All Bihar vacancies and the large central exams in depth. Read which queries bring people and write for those | Owner reads; AI drafts | Indexed pages and clicks against days 1-30 |
| 31-60 | Google | Apply for AdSense **only** at 30 to 50 complete posts (own rule, not Google's) | Owner | Application sent, or a reason why not |
| 31-60 | Both channels | Keep the kinds of message that bring followers, drop the others | Owner | Followers against day 30 |
| 61-90 | Google | Syllabus pages for large exams. Improve titles of pages with impressions but few clicks | Owner and AI | Clicks rising week on week; first searches for the site's own name |
| 61-90 | Both channels | Printed or shared list of "last dates" for local readers | Owner | Followers against day 60 |
| 90 | All | Decide: continue, drop a channel, or start YouTube in month 4 | Owner | Filled rows in the [monthly sheet](../00-Yojana/04-charan-jokhim-hisab.md) |

One task follows the calendar, not the day count: have the board-result page ready by February ([suggestions](../07-Suggestions/01-mere-sujhav.md)).

Expected visits in months 1 to 3: near 0 in the weak case, 100 to 2,000 a month in the normal case. This is the project's own estimate, not a model ([research 02, 7.2](../01-Research/02-seo-aur-growth.md)). Traffic jumps on result days, so judge weekly averages.

Editorial calendar: daily sources and the weekday plan are in the [daily guide](../04-Updates/01-roz-ka-kaam.md); exam dates come from the site's own `/exam-calendar/`.

## 4. Metrics

Rule: no target for reach or money before 30 days of data. Write that baseline in the monthly sheet first.

| Metric | Exact meaning | Source | Timeframe | Who | Target |
|---|---|---|---|---|---|
| Wrong dates | Published date that did not match the notice when published | Reader e-mail and own corrections | Week, month | Owner | 0 |
| New posts | Posts published in the month | Panel | Month | Owner | 2 to 5 a day (project estimate's condition) |
| Indexed pages | Pages Google reports as indexed | Search Console, Pages | Week | Owner | Set after 30 days of data |
| Impressions, clicks, CTR | As Search Console defines them; CTR = clicks / impressions | Search Console, Performance | Last 28 days | Owner | Set after 30 days of data |
| Name searches | Clicks on queries that contain the site's name | Same, query filter | Last 28 days | Owner | Set after 30 days of data |
| Channel followers | Count shown in each app, per channel | Telegram, WhatsApp | Week | Owner | Set after 30 days of data |
| Page views | Pages counted by the host's tool. Blockers and lost scripts make it too low | Cloudflare Web Analytics, **off now** | Month | Owner | Set after 30 days of data |
| Page RPM | Ad income / page views x 1,000 | AdSense, after approval | Month | Owner | Set after 30 days of ads |
| Uptime | Share of keyword checks that passed | Uptime monitor, **not set up**: [steps](../03-Hosting/05-email-dns-aur-nigrani.md) | Month | Owner | Set after 30 days of data |
| Live check | Pass or fail of `tools/check-live.mjs` | Panel | Each publish, each week | Owner | Pass |
| Net result | Income received - money spent, tax and labour noted apart | Own sheet | Month | Owner | Set after 30 days of data |

The weekly reading is 15 minutes: [research 02, 7.4](../01-Research/02-seo-aur-growth.md). There is no dashboard; the monthly sheet is the report.

**Not measured, and why**

- Returning visitors, active users, engagement time: no reader identifier exists, on purpose. Followers and name searches stand in for loyalty.
- Use of the finder, tools, filters and downloads: no event tracking is built. These run in the reader's browser.
- Server latency and error rate: no log access is set up. Page weight is limited by a test ([SEO, section 8](SEO.md)); speed for real readers is not measured.
- CAC, churn, LTV, subscriptions: nothing is sold and no advertising is bought.
- UTM campaigns: **not built.** The share text and the share button use the plain address (`share()` in the panel, `postPage()` in `02-Website/src/templates/post.mjs`, `send()` in `02-Website/src/assets/app.js`). Nothing on the site reads UTM values. Add them only together with a tool that does.
- A/B tests: not built; there would be too few readers at first to learn from one.

## 5. Consent and privacy limits

These limits come before any growth idea. Which data goes where, and for how long, is in the [data map](../05-Legal/04-data-ka-naksha.md).

1. No GA4, Clarity, Sentry or similar. The scan refuses unknown scripts (`scanFiles()` in `02-Website/src/lib/scan.mjs`). Search Console needs no script on the page.
2. Only two outside scripts are allowed, each only when its setting is filled: Google ads and Cloudflare's counter (`ADS` and `CF` in the same file).
3. Turning on either one changes the privacy text by itself (`flags` in `02-Website/build.mjs`). After the first release the policy date must be changed too, or publishing stops (test `publish`: "publishing stops when the privacy policy changed but its date did not").
4. For Cloudflare's counter use the JS snippet token, never automatic injection: [steps](../03-Hosting/02-site-live-karne-ke-kadam.md), part D.
5. Birth date, photo, filters and the saved list stay in the browser. Do not turn them into events. Search words do reach the host in the page address, and the [policy](../02-Website/content/pages/privacy-policy.md) says so.
6. Ads: non-personalised ads are requested before Google's file starts (`02-Website/src/assets/ads-first.js`) and each ad asks for the teenager treatment (`adSlot()` in `02-Website/src/templates/layout.mjs`). Google still uses cookies for counting.
7. **Consent banner for readers in India: not built.** It has to be built before ads are switched on, and the lawyer has to say from when it is needed: [after launch](../03-Hosting/03-live-hone-ke-baad.md). Nothing in the code stops ads from being switched on without it.
8. Readers in the EEA, UK and Switzerland: Google's consent message has to be switched on in the AdSense account. **Not tested** with this site's headers.
9. Channel followers opted in themselves. Never collect numbers, never message people first.
10. Push, newsletter or a WhatsApp group would each need new consent and policy text. Not built.

## 6. Money

### Costs

| Item | Per year | Source |
|---|---:|---|
| `.com` domain | Rs 1,040 | [Domain guide](../03-Hosting/01-naam-aur-domain.md), price of 26 December 2026 |
| `.in` domain, first year with GST | Rs 650 | Same. Renewal about Rs 1,061 ([research 07, 5](../01-Research/07-technology-aur-hosting.md)) |
| Hosting, mail forwarding, monitoring | Rs 0 | Free plans; limits in [DEPLOYMENT](DEPLOYMENT.md) |
| Workers Paid, optional, once there is income | about Rs 465 a month | [After launch](../03-Hosting/03-live-hone-ke-baad.md) |

Not included: tax on foreign payments, bank fees, lawyer, tax adviser, AI tools, internet, the owner's time. Check each price again before paying.

First year: 1,040 + 650 = **Rs 1,690**, or about **Rs 141 a month**. With Workers Paid: 141 + 465 = about **Rs 606 a month**.

### Income: arithmetic, not a forecast

Formula: page views x RPM / 1,000. The low case, **Rs 20 per 1,000 page views, is the one to plan with**. Rs 50 and Rs 150 are the project's middle and high assumptions ([research 03, 8](../01-Research/03-ads-aur-kamai.md)). Income is 0 until AdSense approves the site, and approval is not guaranteed.

| Page views a month | Low, Rs 20 | Middle, Rs 50 | High, Rs 150 | Low minus Rs 141 | Low minus Rs 606 |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 20 | 50 | 150 | -121 | -586 |
| 10,000 | 200 | 500 | 1,500 | 59 | -406 |
| 100,000 | 2,000 | 5,000 | 15,000 | 1,859 | 1,394 |
| 1,000,000 | 20,000 | 50,000 | 1,50,000 | 19,859 | 19,394 |

- Break-even at the low case: 141 / 20 x 1,000 = about **7,050 page views a month**; with Workers Paid about **30,300**.
- These are gross figures. Clawed-back clicks, bank fees, tax and labour come off.
- Google pays out at $100. At the low case that is about 4.64 lakh page views **in total**, so money can arrive many months after it is earned ([same source](../01-Research/03-ads-aur-kamai.md)).
- Visits are not page views. Do not put the visit estimate of section 3 into this table without a measured pages-per-visit figure.

### Streams

| Stream | State |
|---|---|
| Google AdSense | Ad places are built, off (`02-Website/site.config.json`, `ads.mode`). The consent banner is missing (section 5). Not tested with a real account |
| Direct ads from coaching or book shops | Rules page exists (`02-Website/content/pages/advertise.md`). **No placement is built**, and no `rel="sponsored"` link exists in the code. Consider at about 10 lakh page views a month |
| Affiliate links | Not built. Expected income small ([research 03, 10](../01-Research/03-ads-aur-kamai.md)) |
| PDF notes, mocks, courses, membership, SaaS | Not built. Would need payments, refunds, accounts and legal review |
| Payment gateway, test payments | Not applicable: nothing is sold |

Official information stays free to read, whatever is added later.

## 7. AdSense checklist

Google's own pages: [eligibility](https://support.google.com/adsense/answer/9724) (18 or older, original content, access to the site's code, policies; no traffic minimum is stated) and [invalid traffic](https://support.google.com/adsense/answer/16737) (the publisher is responsible even if somebody else causes it). Both opened on 27 December 2026. Account steps are in [after launch](../03-Hosting/03-live-hone-ke-baad.md); full research in [research 03](../01-Research/03-ads-aur-kamai.md).

| Check | Who holds it |
|---|---|
| 30 to 50 complete posts, each with own explanation and an official source | Owner. A post without a source cannot be published |
| Policy, about and contact pages filled with real details | Owner. Placeholders and empty fields stop the live build (`build()` in `02-Website/build.mjs`) |
| No ads on home, lists, tools, search, policy or error pages | Code: only post pages call the ad slots (`postPage()`); the scan refuses them elsewhere (`page()` in `02-Website/src/lib/strict.mjs`). Test `strict`: "ads: only in posts" |
| At most 1 ad under 300 words, 2 under 600, otherwise 3 | Code: `adSpots()` in `02-Website/src/templates/post.mjs` |
| Label above each ad | Code: `adSlot()` in `02-Website/src/templates/layout.mjs` |
| No ad near Apply, Download or Result buttons | Code: the scan refuses an ad in or right beside a section with buttons (same place). It cannot measure distance on a screen, so **look at a real phone** after approval, without touching an ad |
| `ads.txt` matches the settings | Code: made by `build()`, checked by `strictFiles()` |
| Publisher ID has the right form | Code: `build()` stops otherwise |
| Own ads never seen on the owner's PC | Code: local builds show empty boxes (`build()`). The live site shows real ones, so do not click there |
| Auto ads, vignette, anchor, ad intents, Offerwall off | Owner, in AdSense |
| Consent banner for readers in India | **Not built** (section 5). Developer, before ads are switched on |
| Consent message for EEA, UK, Switzerland on | Owner, in AdSense |
| Policy date changed on the same day | Code: publishing stops otherwise (`publish()`) |
| Accept that post pages get a weaker script rule with ads on | Owner: V-04 in [SECURITY](SECURITY.md) |

## 8. Not allowed

- Clicking own ads, asking others to click, "support us" near an ad.
- Bought traffic, bots, click exchanges, bought links, an old domain bought for its rank.
- Popunders, forced redirects, a second ad network of that kind, a wall that hides information until an ad is watched.
- An ad, a channel link or a paid link dressed as Apply, Download or Admit Card.
- "Result out" before it is out, invented dates, false scarcity, leaked-paper or "sure question" claims.
- A fee that looks like a government fee; an emblem, name or wording that suggests the site is official.
- Cold messages, mass posting in other people's groups, selling or sharing contacts.
- Copying another site's posts or tables, also when reworded by AI. Pages in bulk without a human check.

## 9. Experiments and review

One change at a time, one metric, start date written down, two weeks at least, result noted in the monthly sheet. Spending any money needs the owner's clear yes. Review this file on day 30 (replace "set after 30 days"), day 60 and day 90.
