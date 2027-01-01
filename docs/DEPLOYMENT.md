# Deployment And Operations

For The Next Developer Or AI Session. Covers Requirement Sections 03, 10, 20, 21 And 24.

State On 27 December 2026: **BLOCKED On The Owner's Steps. Nothing Is Online.** No Domain, No Host Project. The Source Code Has Been On GitHub Since 31 December 2026, And The Owner Decided On 1 January 2027 To Make It Public; `live/` Has No GitHub Link. Everything About Cloudflare And GitHub Below Comes From Code And Official Pages And Was **Not Tested On A Real Host**. No Staging, Release Or Live URL Exists.

Since 29 December 2026 There Is A Second Way, Not Chosen Yet: Hostinger Shared Hosting, Because The Owner Thought Of Buying A Plan There. Facts, Order Of Steps And What Is Still To Be Built (A Tested Way Back, Privacy Page, Incident Guide): [03-Hosting/06](../03-Hosting/06-hostinger-ke-kadam.md). The Build Writes `.htaccess` For It (`tests/hosting.test.mjs` Tries Its Rules On The List Of Files; No Real Server Has Read It Yet), And `tools/check-live.mjs --base` Takes Its Trial Addresses.

Checked On 27 December 2026 Against Branch `master-prompt`, Commit `cf12b7b`. Places Are Named By File And Function, Because Line Numbers Move.

## 1. Environments

| Environment | Made By | Where | Use |
|---|---|---|---|
| Local Look | `node build.mjs` | `02-Website/dist/`, `http://127.0.0.1:4701` | Reading Pages. **Not A Release**: Samples May Be In It And Live Ads Become Empty Boxes (`build()` In `02-Website/build.mjs`) |
| Tests | `node tools/run-tests.mjs` (Or `3-sab-test-chalayen.bat`) | Temporary Folders | Code Changes |
| Release Copy | `node tools/publish.mjs` | `02-Website/live/` | The Scanned Files, Ready To Send |
| Staging | **Not Built** | - | See Below |
| Production | `node tools/publish.mjs --send` | `live/` -> Private GitHub Repository -> Cloudflare Pages | Planned |

Staging: The Site Has No Server, Database Or Private Data To Separate, And The Same Files Run Everywhere. What The Local Look Cannot Show Is DNS, TLS, Redirects, Host Caching And Whether The Host Really Sends Our Headers. The Live Check Covers Headers, The Move To Https And Content After The First Release. It Also Accepts The Host's Trial Address Before The Domain Is Connected: `node tools/check-live.mjs --base https://<name>.pages.dev` (`02-Website/tools/check-live.mjs`). If A Change In Hosting Needs A Rehearsal, Use A Second Pages Project Behind An Access Policy; That Is Not Set Up. The [Hosting Steps](../03-Hosting/02-site-live-karne-ke-kadam.md) Contain A Rehearsal On The Trial Address, Before The Domain Is Joined.

Settings Live In `site.config.json`, One Set For All. No Secret Is Needed For A Build. Panel Secrets Stay In `data/`, Which Git Ignores (`.gitignore`, `02-Website/.gitignore`).

## 2. Release, As The Code Does It

The Owner Presses Three Buttons In The Panel ([Daily Guide](../04-Updates/01-roz-ka-kaam.md)). Underneath, `publish()` In `02-Website/tools/publish.mjs` Does This:

1. Builds In Production Mode, In Memory Only (`build()`).
2. Takes Fingerprints Of Programs, Settings And Published Posts (`identity()`), And Scans Every Finished File (`scanFiles()`).
3. Stops On Any Problem. Nothing Has Been Written Yet.
4. With `--send`: Stops If The Programs Have Changed Since The Last Sending And The Tests Have Not Passed On Exactly This Version. The First Sending From A PC Counts As Changed.
5. Asks The Owner About Anything Unusual. The Answer Is A Code That Fits Only These Exact Questions And Contents.
6. Writes Changed Files To `live/` And Removes Files An Earlier Build Made (`writeChanged()` In `02-Website/build.mjs`).
7. Without `--send`: Remembers This State As "Last Prepared" And Ends.
8. With `--send`: Refuses Foreign Git Settings In `live/` (`plantedIn()` In `02-Website/tools/git.mjs`), Makes A Backup, Commits, Compares What Git Holds With The Scanned Files Byte For Byte (`compareTree()`), Pushes To `main` Only, And Compares Again With The Pushed Copy.
9. After A Successful Push Only: Remembers The State As "Last Sent", Writes The List Of Sent Files To `data/sent.json` And One Line To `data/releases.jsonl`.

"Last Prepared" And "Last Sent" Are Two Separate Memories In `data/published.json`. A Yes Given While Preparing Does Not Count For Sending: `--send` Compares With What Was Last Sent And Asks Again.

Exit Codes: 0 Done, 1 Stopped, 2 Needs An Answer. The Panel Stops Any Tool After Three Minutes (`run()` In `02-Website/admin/server.mjs`).

**There Is No CI Or Protected Branch, And Publishing Does Not Run The Tests Itself.** `node tools/run-tests.mjs` Runs Every Test File And, If All Pass, Records The Fingerprint Of The Tested Programs In `data/tests.json`. Without A Matching Record A Changed Program Is Not Sent; While Preparing, The Same Point Is Only A Question. Changed Policy Pages Alone Do Not Need A Test Run. `npm test` Runs The Same Tests But Writes No Record.

### Live Check

About Two Minutes After Sending, Run "Live Check" In The Panel, Or `node tools/check-live.mjs`. It Compares The Online Files With The List Of Files Last Sent. If This PC Has No Such Record, It Uses The Prepared `live/` Folder And Says So. All Of It Is `checkLive()` In `02-Website/tools/check-live.mjs`. It Checks:

- Home, Privacy Page, Every File That Is Not HTML, And 10 Other Pages At Random;
- Each Page Asked For In Four Ways: Computer, Phone, Arriving From Google, Google Itself (`WAYS`);
- Security Headers, Cookies, Forced Moves;
- A Missing Address Must Give Our 404 Page, Private Addresses Must Not Open;
- Http And `www`, Asked In The Same Four Ways, Must Lead To Our Own Address; A Move To A Foreign One Is A Fault, A Site That Opens Under Two Addresses A Note;
- Pages, `sw.js` And The Answer For A Missing File Must Not Be Kept Longer Than An Hour (`Cache-Control`); No Ban For Google (`X-Robots-Tag`) At The Real Address;
- At A Trial Address Of Hostinger Repacked PNG Files And The Host's Own `robots.txt` Are Only A Note;
- When Nothing Came But "Too Many Questions" (429) Or A Waiting Page Of The Host, The Check Calls Itself Unfinished Instead Of Naming The Guide For A Hacked Site. Such Words Are Never Taken As An All-Clear, Because A Hacker Can Write Them Too;
- Files On GitHub That We Did Not Send, After A Look For Foreign Git Settings.

A Pass Is A Sample, Not Every Page. Then Open The Changed Post On A Phone With Mobile Data.

`data/releases.jsonl` Records Each Release (Time, Commit, Address, Pages, Posts, Open Vacancies, Program Fingerprint) And Each Later Live Check. The Full Copy Contains It (`collect()` In `02-Website/tools/full-copy.mjs`), The Daily Backup Does Not. See Section 9. Note The Phone Check By Hand.

## 3. What Stops A Release

| Gate | Where |
|---|---|
| Settings Still Hold `CHANGE-ME`, Or A Name, City Or E-Mail Field Is Empty | `build()` |
| Sending While The Domain Of `site.url` Is Not Registered Or Has Lapsed (Asked Of The Name Server System); An Unclear Answer Becomes A Question | `domainState()`, `publish()` |
| Site Name Or Address Uses A Barred Word; Address Is Not Https | `build()`, `nameProblem()` |
| Any Npm Package Or `node_modules` | `build()` |
| A Published Post Fails Its Checks (For Example, No Source) | `checkPost()` In `02-Website/src/lib/content.mjs` |
| Two Pages At One Address, Or A Redirect That Does Not Lead To A Page Of Ours | `build()` |
| Ads In Preview Mode, Or A Wrong Publisher ID | `build()` |
| Unknown Script, Tag, Attribute, File Type Or Outside Resource | `scanFiles()` In `02-Website/src/lib/scan.mjs`, `strictFiles()` In `02-Website/src/lib/strict.mjs` |
| More Than 20,000 Files (A Warning Comes Above 18,000) | `strictFiles()`, `publish()` |
| A File In `live/` That We Did Not Make | `publish()` |
| Policy Text Changed Since The Last Release But Not Its Date | `policyOf()`, `publish()` |
| The Vacancy List Disappeared | `publish()` |
| Changed Programs, Or A First Sending, Without Passed Tests | `publish()` With `--send` |
| `live/` Is Not Linked To GitHub, Or Its Branch Is Not `main` | `publish()` |
| Git Settings In `live/` That Could Start A Program Or Change The Address | `plantedIn()`. Besides That, `runGit()` Lets Git Speak Only Https And To Local Folders. Test `safety`: "Git Speaks Only Https And To Our Own Folders" |
| Git Holds Something Other Than The Scanned Files | `compareTree()` |
| GitHub Has A Change That Did Not Come From This PC | The Push Is Refused, `publish()` Explains It |

**Asks First, Does Not Stop For Good:** First Release From A PC, With A Reminder Of The Trademark Search, The Lawyer And The Folder Lock; Another Address In `live/.git/config` Than At The Last Sending (`originOf()`); New Outside Sites; Settings, Programs, Official-Site List Or Posts Changed Outside The Panel; Open Vacancies Down By More Than 40 Percent; Page Count Down By More Than 20 Percent Or Up By More Than 50 Percent. Small Counts Are Exempt (`ask` In `publish()`).

**Only People Hold These:** The Content Matches The Notice, The Page Was Read On A Phone, No Open Critical Or High Security Item ([SECURITY, Section 4](SECURITY.md)). None Is Open Since V-09 Was Closed On 27 December 2026.

## 4. Rollback And Forward Recovery

Trigger A Rollback When The Live Check Fails Twice, Five Minutes Apart; When A Wrong Date Or Link Is On A Busy Page And Cannot Be Corrected At Once; Or When Pages Open Without Style. If The Online Content Was Changed By Somebody Else, Follow [If Hacked](../06-Security/03-hack-ho-jaye-to.md) Instead.

**Fast: Host Rollback.** [Click Path](../03-Hosting/02-site-live-karne-ke-kadam.md). Cloudflare Allows It Only To A Successful Production Deployment That Still Exists, Not To A Preview. Deployments Older Than 30 Days Are Deleted, Except The 100 Newest And The Current One ([Official Page](https://developers.cloudflare.com/pages/configuration/rollbacks/), Opened 27 December 2026). It Changes Only What The Host Shows. GitHub And `live/` Still Hold The Bad Version, So:

- The Live Check Will Report Differences Until The Next Good Release. That Is Expected Here;
- The Next Release Goes Out From The PC As Usual, So **Correct The Source Before Sending Anything**. Sending Unchanged Content Makes No New Commit, So It Cannot Undo A Rollback; Use The Deployments Page For That. How Pages Treats The First Push After A Rollback Was Not Verified; Check The Deployments Page.

**Normal: Forward Recovery.** Correct The Post In The Panel, Or Bring Back An Older Version Of It, Then Release Again. For Most Wrong Facts This Is The Right Way, Because It Also Leaves A "What Changed" Note For Readers.

**Content Damaged On The PC:** [Backup And Restore](../06-Security/04-backup-aur-wapsi.md). The Tool Refuses To Put A Backup In Place While The Panel Is Open (`panelOpen()` In `02-Website/tools/restore.mjs`). The Next Release Will Ask About Posts Changed Outside The Panel; That Is Expected.

**Program Broken:** Return The Source To The Last Good Commit In This Repository, Run `node tools/run-tests.mjs`, Build, Release. The Next Release Names The Changed Programs.

**Never** Edit Files In `live/` By Hand, Force-Push `live/`, Or Delete The GitHub Repository To "Clean Up": The Release Would Stop Or The Evidence Would Be Lost.

There Is No Database And A Release Does Not Change Stored Posts. Posts, The Vacancy List And Backups Carry A Shape Number: Older Data Is Brought Up When It Is Read, Data Of A Newer Program Is Refused (`02-Website/src/lib/shape.mjs`; Test `admin`: "Data Has A Number For Its Shape"). So After Going Back To An Older Program, Newer Data May Be Refused; Restore A Backup From That Time.

Rehearsal Of Rollback: **Not Done**, The Site Is Not Online. Do It On The Trial Address Before The Domain Is Joined ([Steps](../03-Hosting/02-site-live-karne-ke-kadam.md)): Release A Harmless Wording Change, Roll Back, Look, Then Change One More Word And Release Again: A Release Without A Change Sends Nothing, And The Live Check Would Go On Reporting The Older Version.

## 5. First Launch, In Order

"Owner" Means Nobody Else May Do It: Identity, Money, Passwords Or Consent Are Involved.

| # | Step | Who | Guide | State |
|---|---|---|---|---|
| 1 | PC Updates And Folder Lock (V-09) | Owner | [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | Done, 27 December 2026 |
| 2 | Trademark Look-Up, Buy Domain, Two-Step Login, Auto-Renew, Transfer Lock | Owner | [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md) | Waiting For The Owner |
| 3 | Lawyer's Answers | Owner | [05-Legal/01](../05-Legal/01-launch-se-pehle.md) | Open |
| 4 | Site Mail Address | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), Part A | Open |
| 5 | Panel Login; Site Address, Name, City, Mail In Settings | Owner | Same, Part B | Done, 27 December 2026; The Mailbox Is Step 4 |
| 6 | Full Tests With `node tools/run-tests.mjs` (The First Sending Stops Without Them), `node tools/check-links.mjs`, Build, Read Pages On A Phone-Size Screen | AI Or Developer | [README](../02-Website/README.md) | Repeat On The Release Version |
| 7 | Locked Full Copy On USB (`8-poori-copy-USB.bat`) | Owner | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) | Open |
| 8 | Private GitHub Repository, Link `live/`, First Send, Read Every Line Of The First Question | Owner | [03-Hosting/02](../03-Hosting/02-site-live-karne-ke-kadam.md), Part B | Open |
| 8a | Look Again At The Six Institutions For Which `/asli-site/` Prints A Security Warning, On The Day Of The Launch | AI | [05-Legal/01](../05-Legal/01-launch-se-pehle.md) | Open |
| 9 | Host Project: No Build Command, Output `/`, Branch `main`. Then Live Check With `--base` On The `pages.dev` Address, Before Step 10 Redirects It. Rehearse A Rollback Here | Owner | Same, Part C | Open |
| 10 | Address, Https, Redirects Of `www`, `.in` And `pages.dev`; Mail Hiding And Script Injection Off | Owner | Same, Part D | Open |
| 11 | Live Check, Phone On Mobile Data, Redirect Check | Owner With AI | Same, Part E | Open |
| 12 | DNS Export, SPF, DKIM, DMARC, Uptime Alert And A Test Alert | Owner | [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md) | Open |
| 13 | Search Console, Sitemap, Channels | Owner | [03-Hosting/03](../03-Hosting/03-live-hone-ke-baad.md) | Open |

Only Step 11 Passing Allows The Words "The Site Is Live". Watch It Daily For The First Week. HTTPS Memory In Browsers (HSTS) Starts At Five Minutes And Is Raised In Steps (`HSTS` In `02-Website/src/lib/headers.mjs`). Raise It Late: A Browser Keeps The Rule For The Whole Period Unless It Reaches The Site Again Over Working HTTPS.

**Days Needed.** The 30-day Schedule In Section 24 Of The Requirements Assumes A Backend And Accounts, Which This Site Does Not Have. Building Is Largely Done; The Time To Launch Depends On Steps 1 To 5, So No Date Is Given.

**Brand Kit.** Name And Domain Reasons: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md). Icons And The Mark Are Drawn By The Build (`emblem()` In `02-Website/src/lib/png.mjs`); Share Picture `02-Website/src/og-FormDarpan.png`; Licences: [ASSET_LICENSES](ASSET_LICENSES.md). Trademark Search: Not Done.

## 6. Capacity And Cost

### Host Limits, Free Plan

From Cloudflare's Own Pages, Opened 27 December 2026. Read Them Again Before Launch.

| Limit | Value | Source |
|---|---|---|
| Requests For Static Files | Free And Unlimited, On Free And Paid Plans | [Pages Pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| Files Per Site | 20,000 | [Pages Limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Size Of One File | 25 MiB | Same |
| Builds | 500 A Month, One At A Time, 20 Minutes Each | Same |
| Header Rules | 100 Rules, 2,000 Characters A Line | Same |

Whether A Push Without A Build Command Counts As A Build Was Not Verified. Assume It Does: 500 / 30 Is About 16 Releases A Day.

The Free Plan Carries No Uptime Guarantee, Is Described For Personal And Hobby Projects, And May Be Ended By Cloudflare At Will; No Ban On Ads Was Found In The Terms ([Research 07, 2.2](../01-Research/07-technology-aur-hosting.md)). Do Not Promise Readers An Uptime. That Research Advises The Paid Plan Once There Is Income.

### Our Size

Scratch Development Build Of Commit `fc7e9d4` On 27 December 2026: 124 Pages, 27 Posts, 1,619 Open Vacancies, 150 Files, 9.5 MB In All. Sizes By Page Type: [SEO, Section 8](SEO.md).

| File | Raw | Gzip |
|---|---:|---:|
| Home Page | 41 KB | 9 KB |
| Vacancy List, Largest Page | 178 KB | 29 KB |
| Vacancy Data, Loaded When The List Is Searched Or Filtered | 1,969 KB | 357 KB With 2,180 Vacancies On This Computer; Without The 128 Rows Held Back A Little Less |
| Style Sheet | 36 KB | 9 KB |

Gzip Was Measured On The PC (1 KB = 1,024 Bytes). Cloudflare Says It Serves Gzip And Brotli When Possible ([Official Page](https://developers.cloudflare.com/pages/configuration/serving-pages/)); The Real Transfer Size Was Not Measured. Publishing Warns When The Vacancy Data Passes 450 KB After Gzip (`heavy` In `publish()`).

### Exam Or Result Day

There Is No Server Of Ours, No Database And No Function, So More Readers Mean More Static Requests At The Host's Edge. Illustrative: 100,000 Views X 6 Files Each = 600,000 Requests; If Each View Moved 100 KB, About 10 GB. Both Inputs Are Assumptions. At The Prices Above This Costs Rs 0. **How Many Readers At Once The Site Can Carry Is Not Known, And No Number Should Be Claimed.** No Measurement With Many Readers Exists; Why, Is In [TESTING](TESTING.md). The Test `load` Measures Building 5,000 Posts, Not Readers. Do Not Load-Test The Public Host Without Checking Its Rules.

What Can Really Go Wrong, And The Answer:

| Weak Point | Answer |
|---|---|
| Government Site Is Down | Give A Second Official Way If One Exists; Never Copy A Login Page |
| Old Page Asks For A Style File That The New Release Removed. Names Change With Content And Old Files Are Removed (`names` And `writeChanged()` In `02-Website/build.mjs`) | No Design Or Program Change On A Peak Day. The Host May Keep Old Files For Up To A Week But Says They Can Disappear At Any Time ([Official Page](https://developers.cloudflare.com/pages/configuration/serving-pages/)) |
| Host Trouble While Sending | The Old Site Stays. Try Again Later, One Release At A Time |
| Vacancy Data Grows | About 357 KB Per Reader Who Searches (Our Own Limit: 450 KB) Is The Heaviest Part On A Slow Phone. At This Size Per Row The Limit Is Reached Near 2,750 Vacancies; Then The File Must Be Split By State |
| Wrong News Spreads Fast | Page Prepared Beforehand With "Not Out Yet"; Same Address; Change Link And Status Only |

Never Add: Pages Functions, Workers Code In Front Of The Files, Or Custom Cache Rules. Functions Bring A Daily Request Limit; [Cloudflare Warns](https://developers.cloudflare.com/pages/configuration/serving-pages/) That Custom Caching Can Serve Old Content After A Release.

WAF Rules, Rate Limits, Load Balancing, Autoscaling, Connection Pools, A Second Host: **Not Built**, Because There Is No Origin Server To Protect Or Scale. The Host's DDoS Protection Applies On Every Plan ([Research 07](../01-Research/07-technology-aur-hosting.md)). Host Comparison: Same File, Section 2.3.

Costs, Break-Even And The Paid Plan: [GROWTH_AND_MONEY, Section 6](GROWTH_AND_MONEY.md). The Free Plan Has No Bill, So No Spending Alert Is Needed. Set One The Same Day A Paid Plan Is Bought.

## 7. Maintenance Calendar

Routine Details Are In The Linked Guides; This Is The Order. All By The Owner Unless Marked.

| When | What | Guide |
|---|---|---|
| Daily | New Notices, Changed Last Dates, Reader Corrections | [04-Updates/01](../04-Updates/01-roz-ka-kaam.md) |
| Daily | Open The Panel Once: The Day's Backup Is Made Then (`daily()` In `02-Website/admin/server.mjs`). Every Sending Makes One Too | [06-Security/04](../06-Security/04-backup-aur-wapsi.md) |
| Daily | Uptime Alert, Search Console Mail | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Each Release | Live Check After Two Minutes | Section 2 |
| Weekly | A Release Even Without News: Counts, Lists And The Sitemap Age Otherwise. No Automatic Build Exists | Section 2 |
| Weekly | Link Check, Live Check, Search Console, Spam Search, Locked Full Copy On USB | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |
| Monthly | Windows Updates, All Tests, Account Members | Same |
| Monthly | Monthly Sheet: Posts, Corrections, Clicks, Followers, Money | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| Monthly (AI) | Node.js Security News; There Are No Packages To Update. File Count Against 20,000 | [07-technology](../01-Research/07-technology-aur-hosting.md) |
| Quarterly | Open A Backup In A Separate Folder; Rehearse The First 15 Minutes Of An Incident | [06-Security/03](../06-Security/03-hack-ho-jaye-to.md) |
| Quarterly | Risks, Host Limits And Terms, Privacy Text, Licences | [00-Yojana/04](../00-Yojana/04-charan-jokhim-hisab.md) |
| January And July | Log In To Every Account Once | [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) |
| Yearly | Domain Renewal, Recovery Codes, Policy Pages | [06-Security/02](../06-Security/02-niyamit-jaanch.md) |

`security.txt` Expires 330 Days After The Last Build (`build()`), So Regular Releases Keep It Valid. TLS Certificates Are The Host's Work; Not Verified Until The Site Is Online.

## 8. Handover

On Call: The Owner, Alone. No Deputy Is Named And No Support Hours Are Promised. That Is A Risk, Not A Plan.

Give To The Next Person:

- [ ] This Repository With Its History. It Is Only On The Owner's PC; Check With `git remote -v`
- [ ] `02-Website/data/` On Separate Media, From Hand To Hand: It Holds The Login File, And Neither Git Nor The Full Copy Holds It
- [ ] [CLAUDE.md](../CLAUDE.md), [ARCHITECTURE](ARCHITECTURE.md), [SECURITY](SECURITY.md), This File
- [ ] The Filled [Account List](../00-Yojana/03-khaton-ki-suchi.md): Who Owns What And Where Recovery Codes Lie, Never The Codes
- [ ] Domain Expiry Date And Registrar, DNS Export
- [ ] Last Release And Live Check: The Last Lines Of `02-Website/data/releases.jsonl`
- [ ] Last Backup, Last Restore Test, Open Items Of The Vulnerability Register
- [ ] Decisions Waiting For The Owner, And What Must Not Be Done Without A Yes: Release, Spending, DNS, Messages

Accounts Stay In The Owner's Name. Helpers Get Their Own Login With The Least Rights, Removed Afterwards. After A Handover The Old Holder's Sessions And Access Are Removed And Secrets Changed.

Moving To Another Host: [Steps](../00-Yojana/03-khaton-ki-suchi.md). Send The Files Of `live/` Without `.git`, Never `dist/` (Section 1). HTTPS, Redirects And Headers Must Be Checked Again There.

## 9. Known Defects

More Are Listed In [ARCHITECTURE, Section 10](ARCHITECTURE.md) And [SECURITY, Section 4](SECURITY.md).

Open On 27 December 2026:

**The Memory Of The Last Sending Is In No Backup.** `data/sent.json` And `data/published.json` Are Neither In The Daily Backup (`makeBackup()` In `02-Website/admin/store.mjs`) Nor In The Full Copy (`collect()` In `02-Website/tools/full-copy.mjs`). After A Lost Disk The First Sending From A New PC Has Nothing To Compare With, So It Asks Everything Again. Found By Reading.

Fixed Since The First Version Of This Page:

| Defect | Now | Proof |
|---|---|---|
| The List Of Sendings, `data/releases.jsonl`, Was In No Backup | It Is In The Full Copy, Not In The Daily Backup | Test `publish`: "The Locked Full Copy" |
| Preparing Counted As Sending | Two Memories; `--send` Compares Only With What Was Last Sent | Test `safety`: "A Yes Given While Preparing Does Not Count For Sending; An Untested Program Is Never Sent" |
| Tests Were A Question, Not A Gate | `--send` Stops When The Tests Have Not Passed On This Program | Same Test |
| A Failed Or Only Prepared Release Made The Live Check Report Differences | It Compares With `data/sent.json` | Test `safety`: "A Sending That Fails Is No 'hacked Site'" |
| The Host-Moving Guide Named `dist` | It Names `live` And Warns Against `dist` | Read In [00-Yojana/03](../00-Yojana/03-khaton-ki-suchi.md) |
