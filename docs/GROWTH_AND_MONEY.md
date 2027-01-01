# Growth And Money

For The Next Developer Or AI Session. Covers Requirement Sections 16, 17 And 18, And The Money Side Of 24. Domain And Brand (03) And Running Costs In Operation Are In [DEPLOYMENT.md](DEPLOYMENT.md).

State On 27 December 2026: Not Online, No Domain, Six Channels Opened And Linked On Every Page Since 27 And 28 December (Telegram, WhatsApp, YouTube, Instagram, X, LinkedIn; `02-Website/site.config.json`, `social`; Facebook Page Added On 2 January 2027), First Posts On 2 January 2027, Analytics Off, Ads Off. So There Is **No Traffic, No Follower And No Income Data**. Every Number Below Is A Project Estimate, A Price From A Linked Page, Or Arithmetic. None Is A Forecast.

Checked On 27 December 2026 Against Branch `master-prompt`, Commit `cf12b7b`. Places Are Named By File And Function, Because Line Numbers Move.

## 1. Funnel

| Step | What Serves It | State |
|---|---|---|
| Found | Google Search, Channel Messages, Readers Sharing A Page | Pages Built; Google And Channels Need The Site Online |
| Useful | Vacancy List, Posts, Finder, Age And Photo Tools, Real-Site Check | Built: [PRODUCT](PRODUCT.md) |
| Comes Back | Saved List In The Browser, Calendar Reminder, Exam Pages And Exam Calendar, Plain Links To The Two Channels Under A Post (`channels` In `02-Website/src/templates/post.mjs`) | Built; Channel Links Appear Only After They Are Filled In |
| Opt-In Subscriber | Following The Telegram Or WhatsApp Channel | Channels Exist And Are Linked; The First Messages Come After The Launch |
| Paying Customer | Nothing Is Sold | Not Built, On Purpose: [Plan](../00-Yojana/01-kya-bana-rahe-hain.md) |

## 2. Channels: Only Three At First

1. **Google Search**, Bihar And A Few Large Exams First. Why: [Research 02](../01-Research/02-seo-aur-growth.md).
2. **Telegram Channel.** The Panel Can Send A Prepared Message After The Owner Confirms, And Asks Again Before Sending The Same Text Twice (`share()` In `02-Website/admin/ui/admin.js`, `POST telegram` In `02-Website/admin/server.mjs`). Not Used With A Real Channel Yet.
3. **WhatsApp Channel**, Never A Group: Members Of A Group See Each Other's Numbers. Copy And Paste Only; No Automatic Sending. The Panel Also Draws A Poster For The Status Or For Instagram (`poster()` In The Same File).

The Prepared Message Carries The Page Address (`share()`), Because Telegram Was Blocked In India For Some Days In June 2026 ([Research 02, 6.2](../01-Research/02-seo-aur-growth.md)).

Not Now: YouTube (From Month 4), Web Push (After Month 6), App (After A Year). Instagram, Facebook And A Newsletter Have No Start Date. Order And Reasons: [Suggestions](../07-Suggestions/01-mere-sujhav.md).

## 3. 30, 60 And 90 Days

Day 1 Is The Day The Live Check Passes, Not A Calendar Date. **Owner** Is The Site Owner, **AI** Is A Coding Or Drafting Session Working For The Owner. The Owner Matches Every Post With The Official Notice Before It Is Published.

Money For Promotion: Rs 0 In All Three Periods. Domain Cost Is In Section 6. The Owner's Time Is Not Priced; The [Plan](../00-Yojana/01-kya-bana-rahe-hain.md) Says 45 To 60 Minutes A Day.

| Days | Channel | Work | Who | KPI |
|---|---|---|---|---|
| 1-30 | Google | Search Console And Sitemap On Day 1. 2 To 3 Checked Posts A Day | Owner; AI Drafts | Sitemap Accepted; Most Pages Indexed; 0 Wrong Dates |
| 1-30 | Telegram | Open The Channel, Two-Step Login, Link In Settings. 1 To 3 Messages A Day, One Of Them "Last Dates Today" | Owner | Posting Days Kept; Followers Noted Weekly As The Starting Line |
| 1-30 | WhatsApp | Same As Telegram, Separate Work Number | Owner | Same |
| 31-60 | Google | All Bihar Vacancies And The Large Central Exams In Depth. Read Which Queries Bring People And Write For Those | Owner Reads; AI Drafts | Indexed Pages And Clicks Against Days 1-30 |
| 31-60 | Google | Apply For AdSense **Only** At 30 To 50 Complete Posts (Own Rule, Not Google's) | Owner | Application Sent, Or A Reason Why Not |
| 31-60 | Both Channels | Keep The Kinds Of Message That Bring Followers, Drop The Others | Owner | Followers Against Day 30 |
| 61-90 | Google | Syllabus Pages For Large Exams. Improve Titles Of Pages With Impressions But Few Clicks | Owner And AI | Clicks Rising Week On Week; First Searches For The Site's Own Name |
| 61-90 | Both Channels | Printed Or Shared List Of "Last Dates" For Local Readers | Owner | Followers Against Day 60 |
| 90 | All | Decide: Continue, Drop A Channel, Or Start YouTube In Month 4 | Owner | Filled Rows In The [Monthly Sheet](../00-Yojana/04-charan-jokhim-hisab.md) |

One Task Follows The Calendar, Not The Day Count: Have The Board-Result Page Ready By February ([Suggestions](../07-Suggestions/01-mere-sujhav.md)).

Expected Visits In Months 1 To 3: Near 0 In The Weak Case, 100 To 2,000 A Month In The Normal Case. This Is The Project's Own Estimate, Not A Model ([Research 02, 7.2](../01-Research/02-seo-aur-growth.md)). Traffic Jumps On Result Days, So Judge Weekly Averages.

Editorial Calendar: Daily Sources And The Weekday Plan Are In The [Daily Guide](../04-Updates/01-roz-ka-kaam.md); Exam Dates Come From The Site's Own `/exam-calendar/`.

## 4. Metrics

Rule: No Target For Reach Or Money Before 30 Days Of Data. Write That Baseline In The Monthly Sheet First.

| Metric | Exact Meaning | Source | Timeframe | Who | Target |
|---|---|---|---|---|---|
| Wrong Dates | Published Date That Did Not Match The Notice When Published | Reader E-Mail And Own Corrections | Week, Month | Owner | 0 |
| New Posts | Posts Published In The Month | Panel | Month | Owner | 2 To 5 A Day (Project Estimate's Condition) |
| Indexed Pages | Pages Google Reports As Indexed | Search Console, Pages | Week | Owner | Set After 30 Days Of Data |
| Impressions, Clicks, CTR | As Search Console Defines Them; CTR = Clicks / Impressions | Search Console, Performance | Last 28 Days | Owner | Set After 30 Days Of Data |
| Name Searches | Clicks On Queries That Contain The Site's Name | Same, Query Filter | Last 28 Days | Owner | Set After 30 Days Of Data |
| Channel Followers | Count Shown In Each App, Per Channel | Telegram, WhatsApp | Week | Owner | Set After 30 Days Of Data |
| Page Views | Pages Counted By The Host's Tool. Blockers And Lost Scripts Make It Too Low | Cloudflare Web Analytics, **Off Now** | Month | Owner | Set After 30 Days Of Data |
| Page RPM | Ad Income / Page Views X 1,000 | AdSense, After Approval | Month | Owner | Set After 30 Days Of Ads |
| Uptime | Share Of Keyword Checks That Passed | Uptime Monitor, **Not Set Up**: [Steps](../03-Hosting/05-email-dns-aur-nigrani.md) | Month | Owner | Set After 30 Days Of Data |
| Live Check | Pass Or Fail Of `tools/check-live.mjs` | Panel | Each Publish, Each Week | Owner | Pass |
| Net Result | Income Received - Money Spent, Tax And Labour Noted Apart | Own Sheet | Month | Owner | Set After 30 Days Of Data |

The Weekly Reading Is 15 Minutes: [Research 02, 7.4](../01-Research/02-seo-aur-growth.md). There Is No Dashboard; The Monthly Sheet Is The Report.

**Not Measured, And Why**

- Returning Visitors, Active Users, Engagement Time: No Reader Identifier Exists, On Purpose. Followers And Name Searches Stand In For Loyalty.
- Use Of The Finder, Tools, Filters And Downloads: No Event Tracking Is Built. These Run In The Reader's Browser.
- Server Latency And Error Rate: No Log Access Is Set Up. Page Weight Is Limited By A Test ([SEO, Section 8](SEO.md)); Speed For Real Readers Is Not Measured.
- CAC, Churn, LTV, Subscriptions: Nothing Is Sold And No Advertising Is Bought.
- UTM Campaigns: **Not Built.** The Share Text And The Share Button Use The Plain Address (`share()` In The Panel, `postPage()` In `02-Website/src/templates/post.mjs`, `send()` In `02-Website/src/assets/app.js`). Nothing On The Site Reads UTM Values. Add Them Only Together With A Tool That Does.
- A/B Tests: Not Built; There Would Be Too Few Readers At First To Learn From One.

## 5. Consent And Privacy Limits

These Limits Come Before Any Growth Idea. Which Data Goes Where, And For How Long, Is In The [Data Map](../05-Legal/04-data-ka-naksha.md).

1. No GA4, Clarity, Sentry Or Similar. The Scan Refuses Unknown Scripts (`scanFiles()` In `02-Website/src/lib/scan.mjs`). Search Console Needs No Script On The Page.
2. Only Two Outside Scripts Are Allowed, Each Only When Its Setting Is Filled: Google Ads And Cloudflare's Counter (`ADS` And `CF` In The Same File).
3. Turning On Either One Changes The Privacy Text By Itself (`flags` In `02-Website/build.mjs`). After The First Release The Policy Date Must Be Changed Too, Or Publishing Stops (Test `publish`: "Publishing Stops When The Privacy Policy Changed But Its Date Did Not").
4. For Cloudflare's Counter Use The JS Snippet Token, Never Automatic Injection: [Steps](../03-Hosting/02-site-live-karne-ke-kadam.md), Part D.
5. Birth Date, Photo, Filters And The Saved List Stay In The Browser. Do Not Turn Them Into Events. Search Words Do Reach The Host In The Page Address, And The [Policy](../02-Website/content/pages/privacy-policy.md) Says So.
6. Ads: Non-Personalised Ads Are Requested Before Google's File Starts (`02-Website/src/assets/ads-first.js`) And Each Ad Asks For The Teenager Treatment (`adSlot()` In `02-Website/src/templates/layout.mjs`). Google Still Uses Cookies For Counting.
7. **Consent Banner For Readers In India: Not Built.** It Has To Be Built Before Ads Are Switched On, And The Lawyer Has To Say From When It Is Needed: [After Launch](../03-Hosting/03-live-hone-ke-baad.md). Nothing In The Code Stops Ads From Being Switched On Without It.
8. Readers In The EEA, UK And Switzerland: Google's Consent Message Has To Be Switched On In The AdSense Account. **Not Tested** With This Site's Headers.
9. Channel Followers Opted In Themselves. Never Collect Numbers, Never Message People First.
10. Push, Newsletter Or A WhatsApp Group Would Each Need New Consent And Policy Text. Not Built.

## 6. Money

### Costs

| Item | Per Year | Source |
|---|---:|---|
| `.com` Domain | Rs 1,040 | [Domain Guide](../03-Hosting/01-naam-aur-domain.md), Price Of 26 December 2026 |
| `.in` Domain, First Year With GST | Rs 650 | Same. Renewal About Rs 1,061 ([Research 07, 5](../01-Research/07-technology-aur-hosting.md)) |
| Hosting, Mail Forwarding, Monitoring | Rs 0 | Free Plans; Limits In [DEPLOYMENT](DEPLOYMENT.md) |
| Workers Paid, Optional, Once There Is Income | About Rs 465 A Month | [After Launch](../03-Hosting/03-live-hone-ke-baad.md) |

Not Included: Tax On Foreign Payments, Bank Fees, Lawyer, Tax Adviser, AI Tools, Internet, The Owner's Time. Check Each Price Again Before Paying.

First Year: 1,040 + 650 = **Rs 1,690**, Or About **Rs 141 A Month**. With Workers Paid: 141 + 465 = About **Rs 606 A Month**.

### Income: Arithmetic, Not A Forecast

Formula: Page Views X RPM / 1,000. The Low Case, **Rs 20 Per 1,000 Page Views, Is The One To Plan With**. Rs 50 And Rs 150 Are The Project's Middle And High Assumptions ([Research 03, 8](../01-Research/03-ads-aur-kamai.md)). Income Is 0 Until AdSense Approves The Site, And Approval Is Not Guaranteed.

| Page Views A Month | Low, Rs 20 | Middle, Rs 50 | High, Rs 150 | Low Minus Rs 141 | Low Minus Rs 606 |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 20 | 50 | 150 | -121 | -586 |
| 10,000 | 200 | 500 | 1,500 | 59 | -406 |
| 100,000 | 2,000 | 5,000 | 15,000 | 1,859 | 1,394 |
| 1,000,000 | 20,000 | 50,000 | 1,50,000 | 19,859 | 19,394 |

- Break-Even At The Low Case: 141 / 20 X 1,000 = About **7,050 Page Views A Month**; With Workers Paid About **30,300**.
- These Are Gross Figures. Clawed-Back Clicks, Bank Fees, Tax And Labour Come Off.
- Google Pays Out At $100. At The Low Case That Is About 4.64 Lakh Page Views **In Total**, So Money Can Arrive Many Months After It Is Earned ([Same Source](../01-Research/03-ads-aur-kamai.md)).
- Visits Are Not Page Views. Do Not Put The Visit Estimate Of Section 3 Into This Table Without A Measured Pages-Per-Visit Figure.

### Streams

| Stream | State |
|---|---|
| Google AdSense | Ad Places Are Built, Off (`02-Website/site.config.json`, `ads.mode`). The Consent Banner Is Missing (Section 5). Not Tested With A Real Account |
| Direct Ads From Coaching Or Book Shops | Rules Page Exists (`02-Website/content/pages/advertise.md`). **No Placement Is Built**, And No `rel="sponsored"` Link Exists In The Code. Consider At About 10 Lakh Page Views A Month |
| Affiliate Links | Not Built. Expected Income Small ([Research 03, 10](../01-Research/03-ads-aur-kamai.md)) |
| PDF Notes, Mocks, Courses, Membership, SaaS | Not Built. Would Need Payments, Refunds, Accounts And Legal Review |
| Payment Gateway, Test Payments | Not Applicable: Nothing Is Sold |

Official Information Stays Free To Read, Whatever Is Added Later.

## 7. AdSense Checklist

Google's Own Pages: [Eligibility](https://support.google.com/adsense/answer/9724) (18 Or Older, Original Content, Access To The Site's Code, Policies; No Traffic Minimum Is Stated) And [Invalid Traffic](https://support.google.com/adsense/answer/16737) (The Publisher Is Responsible Even If Somebody Else Causes It). Both Opened On 27 December 2026. Account Steps Are In [After Launch](../03-Hosting/03-live-hone-ke-baad.md); Full Research In [Research 03](../01-Research/03-ads-aur-kamai.md).

| Check | Who Holds It |
|---|---|
| 30 To 50 Complete Posts, Each With Own Explanation And An Official Source | Owner. A Post Without A Source Cannot Be Published |
| Policy, About And Contact Pages Filled With Real Details | Owner. Placeholders And Empty Fields Stop The Live Build (`build()` In `02-Website/build.mjs`) |
| No Ads On Home, Lists, Tools, Search, Policy Or Error Pages | Code: Only Post Pages Call The Ad Slots (`postPage()`); The Scan Refuses Them Elsewhere (`page()` In `02-Website/src/lib/strict.mjs`). Test `strict`: "Ads: Only In Posts" |
| At Most 1 Ad Under 300 Words, 2 Under 600, Otherwise 3 | Code: `adSpots()` In `02-Website/src/templates/post.mjs` |
| Label Above Each Ad | Code: `adSlot()` In `02-Website/src/templates/layout.mjs` |
| No Ad Near Apply, Download Or Result Buttons | Code: The Scan Refuses An Ad In Or Right Beside A Section With Buttons (Same Place). It Cannot Measure Distance On A Screen, So **Look At A Real Phone** After Approval, Without Touching An Ad |
| `ads.txt` Matches The Settings | Code: Made By `build()`, Checked By `strictFiles()` |
| Publisher ID Has The Right Form | Code: `build()` Stops Otherwise |
| Own Ads Never Seen On The Owner's PC | Code: Local Builds Show Empty Boxes (`build()`). The Live Site Shows Real Ones, So Do Not Click There |
| Auto Ads, Vignette, Anchor, Ad Intents, Offerwall Off | Owner, In AdSense |
| Consent Banner For Readers In India | **Not Built** (Section 5). Developer, Before Ads Are Switched On |
| Consent Message For EEA, UK, Switzerland On | Owner, In AdSense |
| Policy Date Changed On The Same Day | Code: Publishing Stops Otherwise (`publish()`) |
| Accept That Post Pages Get A Weaker Script Rule With Ads On | Owner: V-04 In [SECURITY](SECURITY.md) |

## 8. Not Allowed

- Clicking Own Ads, Asking Others To Click, "Support Us" Near An Ad.
- Bought Traffic, Bots, Click Exchanges, Bought Links, An Old Domain Bought For Its Rank.
- Popunders, Forced Redirects, A Second Ad Network Of That Kind, A Wall That Hides Information Until An Ad Is Watched.
- An Ad, A Channel Link Or A Paid Link Dressed As Apply, Download Or Admit Card.
- "Result Out" Before It Is Out, Invented Dates, False Scarcity, Leaked-Paper Or "Sure Question" Claims.
- A Fee That Looks Like A Government Fee; An Emblem, Name Or Wording That Suggests The Site Is Official.
- Cold Messages, Mass Posting In Other People's Groups, Selling Or Sharing Contacts.
- Copying Another Site's Posts Or Tables, Also When Reworded By AI. Pages In Bulk Without A Human Check.

## 9. Experiments And Review

One Change At A Time, One Metric, Start Date Written Down, Two Weeks At Least, Result Noted In The Monthly Sheet. Spending Any Money Needs The Owner's Clear Yes. Review This File On Day 30 (Replace "Set After 30 Days"), Day 60 And Day 90.
