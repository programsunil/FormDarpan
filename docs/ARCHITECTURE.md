# Architecture

For The Next Developer Or AI Session. Covers Requirement Section 06 And The Storage And Panel Design Of 08 And 09. Fields, Files And Routes Are In [DATA_AND_API.md](DATA_AND_API.md).

State On 27 December 2026: Runs On The Owner's PC Only. Not Online, No Domain. Everything Below About Hosting Is Planned, And Was Not Tested Against A Real Host.

Code Is Cited By File And Function, Not By Line; Code Paths Are Under `02-Website/`. A Test Is Cited By Its File In `02-Website/tests/`. Checked Against Commit `5ff69dd` On Branch `master-prompt`, And For The Questions Before Sending Against The Change To `tools/publish.mjs` Made After It On The Same Day.

Not Repeated Here: The List Of Pages And The Owner's View Of The Fields ([04-dhaancha](../00-Yojana/04-dhaancha.md)), Personal Data ([Data Map](../05-Legal/04-data-ka-naksha.md)), Panel Security Point By Point ([ASVS List](../06-Security/05-asvs.md)), Threats ([SECURITY](SECURITY.md)), Tests ([TESTING](TESTING.md)), Releases ([DEPLOYMENT](DEPLOYMENT.md)), Backups ([BACKUP_RECOVERY](BACKUP_RECOVERY.md)).

## 1. In Short

- Level 1 Of Section 06: A Static Site. A Node.js Program Turns JSON And Markdown Files Into HTML, CSS, JS And JSON Files.
- No Packages. `02-Website/package.json` Lists None, And A Production Build Refuses To Run If Any Appear Or If `node_modules` Exists (`build()` In `build.mjs`).
- The Only Program With A Login Is The Admin Panel. It Listens On `127.0.0.1` And `::1` Only (`start` In `admin/server.mjs`).
- No Public Server Code, Database, Reader Accounts, Payments, Comments Or Uploads. Reasons: [Plan](../00-Yojana/01-kya-bana-rahe-hain.md).

## 2. Data Flow

```mermaid
flowchart LR
  subgraph PC["Owner's PC (trusted)"]
    B["Browser"] -->|"session cookie + CSRF"| P["Admin panel :4700"]
    P --> C["content/, site.config.json,<br/>official-domains.json"]
    P --> D["data/<br/>login, history, trash, backups, log"]
    C --> G["build.mjs"]
    G -->|"local look"| V["dist/ and preview :4701"]
    G -->|"one draft"| W["data/preview/ and :4702"]
    G -->|"production, in memory"| S["scan.mjs + strict.mjs"]
    S -->|"no problems; owner confirms if asked"| L["live/"]
  end
  subgraph EXT["Outside services (planned)"]
    H["Private GitHub repository"] --> F["Cloudflare Pages"]
  end
  L -->|"git push"| H
  F -->|"HTTPS, static files"| R["Reader's browser"]
  P -.->|"optional"| T["Telegram API"]
```

1. **Panel To Files.** `POST save` Cleans The Post, Checks It And Writes One JSON File (`api` In `admin/server.mjs`). Writes Go To A Temporary File That Is Then Renamed (`writeSafe()` In `admin/store.mjs`). Published Posts Must Pass Every Check; Drafts May Be Saved With Mistakes. A Changed Fact On A Published Post Needs A Line For The Readers.
2. **Old Files To New.** Posts, The Vacancy List And Backups Carry A Shape Number, `v`. `raise()` In `src/lib/shape.mjs` Brings Older Data Up When It Is Read And Refuses Data From A Newer Program.
3. **Files To Pages.** `build()` Checks Everything Again And Prepares All Files In Memory, So A Failed Page Leaves The Finished Site On Disk Untouched. `writeChanged()` Writes Only Changed Files. `POST preview` Runs The Same Build With One Draft As If It Were Published, Into `data/preview/`.
4. **Scan.** `publish()` In `tools/publish.mjs` Builds In Production Mode Without Writing, Then Runs `scanFiles()`. It Looks For Known Bad Things, Then `strictFiles()` Refuses Any Tag, Attribute, Vacancy Field Or File Name The Generator Does Not Make.
5. **Questions To The Owner.** New Outside Sites, Newly Listed Official Sites, Changed Settings, Changed Program Files, Posts Edited Outside The Panel, A Sudden Drop In Open Vacancies And A Sudden Change In Page Count Need A Confirmation Code Tied To Exactly Those Questions. The First Publish From A Computer Always Asks. With Nothing To Ask, It Goes On. Preparing And Sending Are Compared With Separate Memories, So A Yes While Preparing Does Not Count For Sending. A Changed Program Whose Tests Have Not Passed Is A Question While Preparing And A Stop When Sending (Test `safety`: "A Yes Given While Preparing Does Not Count For Sending...").
6. **Live And Hosting.** The Scanned Files Are Written To `live/`. With `--send`, Planted Git Settings Stop It (`plantedIn()` In `tools/git.mjs`), A Backup Is Made, The Files Are Committed, Git's Copy Is Compared With Them Byte For Byte, And Only Then Pushed To `main`. What Was Sent Is Recorded In `data/sent.json`, One Line Per Release In `data/releases.jsonl`. Cloudflare Pages Is Meant To Pick The Files Up From GitHub: [Steps](../03-Hosting/02-site-live-karne-ke-kadam.md).
7. **Reader.** Pages Work As Plain Files. Search And Filters Run In The Browser On Two JSON Files. A Service Worker Keeps Up To 60 Responses For Offline Use, Plus The `/offline/` Page (`src/assets/sw.js`).

Because Pages Are Built In Advance, Dates Age. The Browser Recounts "Days Left" (`count()` In `src/assets/app.js`) And Leaves Out Vacancies That Are Over (`vacancies()` In `src/assets/lookup.js`). A New Build Is Still Needed For New Content, Printed Counts And The Sitemap.

## 3. Trust Boundaries

| Boundary | What Is Not Trusted | What Guards It |
|---|---|---|
| Any Website Open In The Owner's Browser -> Panel | Requests From Other Origins, DNS Rebinding | Exact `Host` Value, `Sec-Fetch-Site`, `Origin`, JSON Content Type, Session Cookie, CSRF Header (`handler` In `admin/server.mjs`). Refused Requests Are Logged, At Most 20 An Hour |
| Person At The PC -> Panel | Anyone Without The Login | Password (Argon2id) And One-Time Code, Lockout, 15 Minute Idle And 8 Hour Total Session, One Open Login At A Time (`login`, `session` In `admin/auth.mjs`) |
| Typed Text -> HTML | All Content | Escaping In Templates (`html`, `esc()` In `src/lib/util.mjs`) And Before Markdown (`src/lib/markdown.mjs`) |
| Typed Links -> Readers | Unofficial Or Dead Addresses | `officialKind()` And `movedTo()` In `src/lib/taxonomy.mjs`; `publicUrl()` In `src/lib/util.mjs` Refuses Bare Numbers And Home-Network Names. Post Links Of Kind `syllabus` And `other`, And Links In The Text, May Go To Unofficial Sites (`MUST_BE_OFFICIAL`); Publish Asks About Each New Site |
| Content Files Edited Outside The Panel | Files Changed By Another Program | Rechecked In The Build; From The Second Publish On, They Are Named (`publish()`) |
| Table Pasted From Excel -> Vacancy List | Wrong, Turned-Round Or Double Values, Formulas | `readTable()` In `src/lib/table.mjs`, Then The Same Check As A Typed Row. The Server Reads The Text Again On Import; The Browser's Verdict Does Not Count |
| `live/` -> GitHub | Extra Or Changed Files, Git Hooks, Planted Git Settings | `compareTree()`, `plantedIn()` And Hooks Switched Off In `runGit()` (`tools/git.mjs`) |
| GitHub And Host -> Reader | A Changed Copy Online | `checkLive()` In `tools/check-live.mjs` Compares Served Bytes And Headers With The Record Of The Last Sending, `data/sent.json`; Without One, With `live/`. Each Run Checks The Home Page, The Privacy Page, All Files That Are Not Pages, And 10 Random Pages |
| Page Content -> Reader's Browser | A Script That Got Into A Page In Spite Of The Scan | Strict CSP (`strictCsp()` In `src/lib/headers.mjs`). It Does Not Protect Against The Host, Which Sends The CSP Itself |

Limits To Know:

- Files Under `content/` And Most Of `data/` Are Not Encrypted. Anyone Who Can Use The Owner's Windows Account Can Read Or Change Them. Inside The Login File, The One-Time-Code Secret, The Telegram Token And The Log Mark With The Breaks Already Told Are Encrypted (`seal` In `admin/auth.mjs`). The Full Copy For A USB Stick Is Encrypted As A Whole (`tools/full-copy.mjs`); The Daily Backups And The Log Beside Them Are Not, Also Not In The Second Folder, And The Settings Page Says So.
- With Ads On, Pages That Carry Ads Get A Weaker CSP With No Script List (`ADS_CSP` In `src/lib/headers.mjs`). Other Pages Stay Strict.
- There Is One Login And No Roles.
- The Fingerprint Behind The "Tests Have Passed" Check Covers `src/`, `tools/`, `admin/` And The Start Files, Not `tests/` (`identity()`, `codeMark()` In `tools/publish.mjs`). A Weakened Test Is Not Noticed There.
- The Previews On Ports 4701 And 4702 Need No Login. Any Program On This PC Can Read Them, The Draft Being Looked At Included.

Attack Routes: [SECURITY](SECURITY.md). Incident Steps: [Incident Guide](../06-Security/03-hack-ho-jaye-to.md).

## 4. Environments

| Environment | Where | Notes |
|---|---|---|
| Local | `dist/`, `http://127.0.0.1:4701` | Sends The Planned Live Headers, Minus HSTS And `upgrade-insecure-requests` (`previewServer()` In `preview.mjs`) |
| Draft Look | `data/preview/`, `http://127.0.0.1:4702` | Started By The First `POST preview`; Ends With The Panel. Not Opened While Another Program Holds The Port (`lookOpen()` In `admin/server.mjs`) |
| Tests | Temporary Folders | `sandbox()` In `tests/helpers.mjs` |
| Staging | **Not Built** | No Accounts Or Private Data To Separate; The Preview And Scan Are The Check Before Publishing |
| Production | `live/` -> GitHub -> Cloudflare Pages | Planned, Not Online |

`dist/` Is Not A Production Build: It May Hold Sample Posts, And Live Ads Are Replaced By Empty Boxes (`build()`).

## 5. Module Map

| File | Job |
|---|---|
| `build.mjs` | Content To Finished Files; Writes Only What Changed |
| `preview.mjs` | Local Web Server For `dist/` |
| `admin/server.mjs` | Panel Server: Request Guards, Routes, Starts Build And Tools |
| `admin/auth.mjs` | Password, One-Time Code, Lockout, Sessions, Encrypted Secrets |
| `admin/store.mjs` | Reads And Writes Posts, Vacancies, History, Trash (And Back), Log, Backups; Undo Of A Step For Many Rows |
| `admin/totp.mjs` | One-Time Codes (RFC 6238) |
| `admin/qr.mjs` | Draws The Setup QR Code Locally |
| `admin/reset-login.mjs` | Sets A Lost Login Aside; Works Only At This PC, With The Panel Closed |
| `admin/ui/` | Panel Page, Style And Script |
| `src/lib/shape.mjs` | Shape Number Of The Data (`SHAPE`, Now 2) And The Steps That Bring Older Files Up |
| `src/lib/content.mjs` | Post Fields, Limits, Checks, Loading |
| `src/lib/vacancies.mjs` | Vacancy Fields, Checks, Joining Rows With Full Posts |
| `src/lib/taxonomy.mjs` | Fixed Lists: Types, States, Qualifications, Link Kinds, Official And Moved Sites |
| `src/lib/util.mjs` | Escaping, Slugs, Dates (India Time), Safe Links |
| `src/lib/markdown.mjs` | Small Text Format To HTML |
| `src/lib/headers.mjs` | CSP And Other Headers, For `_headers` And `.htaccess`; `_redirects`; Pages Without Ads (`NO_AD_PATHS`) |
| `src/lib/seo.mjs` | Structured Data |
| `src/lib/scan.mjs` | First Half Of The Scan: Known Bad Things, Outside Sites |
| `src/lib/strict.mjs` | Second Half: Allow-List Of Everything The Generator May Write |
| `src/lib/table.mjs` | Vacancy List As A Table For Excel And Back: Columns, Dates, Formulas, Unknown Words |
| `src/lib/png.mjs` | Draws Icons |
| `src/og-FormDarpan.png` | Picture For Shared Links, Used Only While The English Name Fits (`build()`) |
| `src/templates/layout.mjs`, `src/templates/parts.mjs` | Page Frame, Menu, Ad Slots; Rows And Other Shared Pieces |
| `src/templates/home.mjs`, `post.mjs`, `list.mjs`, `vacancies.mjs`, `pages.mjs` | Home And Last-Date, One Post, Archives, Vacancy List, Tools And Text Pages |
| `src/assets/app.js` | Every Page: Day Counts, Saved Items, Share, Calendar File, Service Worker Start |
| `src/lib/english.mjs` | Finds Days And Months In A Text, So That A Sentence With An Old Date Is Noticed |
| `src/assets/lookup.js` | Shared Browser Search, Eligibility Rule, Row Drawing |
| `src/assets/list.js`, `search.js`, `finder.js`, `saved.js` | Vacancy Filters, Search Page, Eligibility Finder, Saved List |
| `src/assets/age.js`, `photo.js`, `check.js` | Age Calculator, Photo Resize, Official-Site Checker |
| `src/assets/sw.js` | Offline Copies |
| `src/assets/ads-first.js`, `ads.js` | Ad Settings And Slot Filling; Used Only When Ads Are On |
| `src/assets/style.css` | All Styles Of The Site |
| `tools/publish.mjs`, `tools/git.mjs` | Production Build, Scan, Questions, Push; Safe Git Calls |
| `tools/check-live.mjs`, `tools/check-links.mjs` | Compare The Online Site With `live/`; Open Outside Links |
| `tools/find-notices.mjs`, `src/lib/notices.mjs`, `admin/notices.mjs` | New Notices Of The District Sites: The Round, Reading A Page (Pure Text In, Data Out), The Part Of The Panel. Nothing Of It Reaches The Build |
| `tools/run-tests.mjs` | All Test Files, Three At A Time; Writes `data/tests.json` Only When Every Test Passed And The Program Did Not Change Meanwhile |
| `tools/check-screen.mjs` | Every Link And Button On Phone And Computer, In Edge Or Chrome Without A Window; Started By Hand |
| `tools/check-access.mjs` | Small And Wide Screens, Double-Size Letters, Keyboard, Names, Headings, Contrast By Day And Night; Started By Hand |
| `tools/check-panel.mjs` | The Same For The Panel, With The Measuring Of `check-access.mjs`: Starts One On A Throwaway Copy With A Login Of Its Own, Goes In By Keyboard, Opens Every Tab, The Editors And The Question Before A Post Goes, And Takes Folders, Port And Browser Away Again. About A Minute; Started By Hand. A Short Form Of It Runs In The Test `access` |
| `tools/restore.mjs` | Open Or Apply A Backup; Refuses To Apply While The Panel Is Open |
| `tools/full-copy.mjs` | One Encrypted File With Code History, Newest Backup, Log And The Search Tools Of `08-Khoj/`, Without The Login; Opens It Again |
| `tests/` | Node's Built-In Test Runner. `3-sab-test-chalayen.bat` Starts `tools/run-tests.mjs`; `npm test` Runs The Same Files But Does Not Write `data/tests.json` |

Rules That Exist Twice And Must Change Together:

- `canApply()` In `src/lib/taxonomy.mjs` And `src/assets/lookup.js`.
- The Vacancy Row: `row()` In `src/templates/parts.mjs` And `src/assets/lookup.js`.
- The Keys Of The Vacancy File: `packed()` In `src/templates/parts.mjs` And `ROW` In `src/lib/strict.mjs`.
- State And Qualification Names In `src/lib/taxonomy.mjs` And `src/assets/lookup.js`.
- The Stage Of A Post (Open, Last Days, Closed): `stage()` In `src/lib/content.mjs` And `count()` In `src/assets/app.js`.
- Government Endings And The Rule For Old RRB Addresses In `src/lib/taxonomy.mjs` And `src/assets/check.js`. The Listed And Moved Sites Themselves Are Written Into The Page From One List.
- The First Part Of Every Page Address Of Our Own: `RESERVED` In `src/lib/content.mjs` (Test `safety`).
- A New Tag, Attribute Or Output File Must Be Added To `src/lib/strict.mjs`, Or Publishing Stops.

## 6. Failure Modes

| Failure | What Happens | What To Do |
|---|---|---|
| Damaged Post File | Build Stops And Names It; The Panel Still Opens And Lists It (`loadPosts()`) | Fix The File Or Restore A Backup |
| Mistake In A Published Post | Whole Build Stops (`build()`) | Correct The Post |
| Mistake In One Vacancy Row | Row Is Left Out And Named; The Build Goes On (`openVacancies()`) | Correct The Row |
| Damaged `vacancies.json` | Build Stops; The Panel Never Writes Over It (`vacRead()` In `admin/store.mjs`) | Restore A Backup |
| Damaged `notices.json` | The Panel Says So; The Next Round Puts It Aside As `.kharab` And Begins Anew, Showing Notices Put Up In The Last 30 Days At Most (`findNotices()`) | Nothing |
| District Sites Change Their Layout | The Site Is Named As "Opened, But Its List Was Not Understood", Never As "Nothing New" (`readSite()`) | Correct `src/lib/notices.mjs` |
| Data From A Newer Program | Refused With Both Numbers Named (`raise()`) | Install The Newer Program |
| Mistake In `redirects.json`, Or A Text Page Missing From `NO_AD_PATHS` | Build Stops And Names It (`build()`). The Panel Itself Writes Only Entries The Build Takes (`wayFor`, `reroute` In `admin/server.mjs`) | Correct The Entry, Or Add The Page |
| Vacancy Changed Elsewhere While Open | 409, Nothing Is Written (`vacAt()` In `admin/store.mjs`) | Reopen The List |
| Same Post Open In Two Tabs | The Second Save Gets 409 And Nothing Is Written (`POST save`, `rev`) | Copy The Text, Reopen The Post |
| Post Or Vacancies Removed By Mistake | They Lie In The Trash | Put Them Back In The Panel (`untrash()`); After A Day A Published Post Returns As A Draft |
| Damaged Login File | Panel Refuses To Start (`createAuth()`) | `6-password-bhool-gaye.bat` |
| Login File Cannot Be Written, For Example A Full Disk | The Record From Before Goes On Counting And The Message Says So (`put` In `admin/auth.mjs`) | Make Room, Do It Again |
| Backup Fails, Or The Second Folder Cannot Be Written | The Page "Today" Says So Until A New Copy Arrives (`backupTrouble()` In `admin/store.mjs`) | Do What Stands There, Press The Button |
| Node.js Too Old | `1-admin-kholen.bat`, The Login And The Full Copy Say So In Words | Install The LTS Version |
| Port 4700 In Use | Panel Does Not Start And Warns Against Typing The Password (End Of `admin/server.mjs`) | Use The Open Panel, Or Restart The PC |
| Build Or Tool Runs Over 3 Minutes | It Is Stopped And Reported As Failed (`run()` In `admin/server.mjs`) | Run It From The Command Line To See Where It Hangs |
| Scan Finds A Problem | Nothing Is Written To `live/` Or Sent (`publish()`) | Read The Message; See [Incident Guide](../06-Security/03-hack-ho-jaye-to.md) |
| Site Grows Past 20000 Files | Publish Warns Above 18000 And Stops Above 20000, The Free Limit Of The Planned Host (`publish()`, `strictFiles()`) | Remove Old Posts Or Change The Plan |
| Push Rejected | Stops And Warns Of A Possible Account Break-In (`publish()`). The Live Check Still Compares With The Last Real Sending | Same Guide |
| Bad Version Already Online | Nothing Automatic. The Host Is Expected To Keep Older Deployments | [Rollback Steps](../03-Hosting/02-site-live-karne-ke-kadam.md) (Not Tested, Site Is Not Online) |
| PC Lost | Site Stays Online But Cannot Be Updated | Open The Full Copy On Another PC: [Backup And Restore](../06-Security/04-backup-aur-wapsi.md) |
| Nobody Publishes For Days | Browser Hides Closed Vacancies, New Ones Do Not Appear | Build And Publish By Hand; No Automatic Build Exists |

## 7. Vendors And Exit Path

| Vendor | Used For | If It Goes Away |
|---|---|---|
| Node.js (24.7 Or Newer, `engines` In `package.json`) | Build, Panel, Tests | Nothing At Run Time: The Published Site Needs No Node.js |
| Git | Sending `live/` | Upload The Files By Hand |
| GitHub (Planned) | Private Copy Of Finished Pages Only | Any Git Host, Or Direct Upload |
| Cloudflare Pages (Planned) | Serving Files | Any Static Host. `_headers` Serves Cloudflare And Netlify, `.htaccess` Serves Apache And LiteSpeed (`cloudflareHeaders()`, `htaccess()`) |
| Domain Registrar (None Yet) | Address | Transfer Rules In The [Account List](../00-Yojana/03-khaton-ki-suchi.md) |
| Telegram (Optional) | Posting To A Channel | Leave The Token Empty |
| Google AdSense (Off) | Income | Set Ads To Off |
| Cloudflare Analytics (Off) | Visit Counts | Leave The Token Empty |

Content Is Plain JSON And Markdown, So It Can Be Moved To Another Generator. Moving Host: [Steps](../00-Yojana/03-khaton-ki-suchi.md). Use The Files In `live/` Without `.git`, Never `dist/` (Section 4).

## 8. Decisions

The Reasons Come From The Linked Pages. "Would Change It" Is A Suggestion For The Next Developer Unless A Source Is Named.

| # | Decision | Reason | Would Change It |
|---|---|---|---|
| 1 | Static Pages, No Database Server | Nothing To Attack, No Rent ([Plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | Data That Must Be Written By Readers |
| 2 | Own Generator, No Packages | Plain Code Is Enough, And A Package's Weakness Cannot Arrive Here ([Plan](../00-Yojana/01-kya-bana-rahe-hain.md), [Comparison](../01-Research/07-technology-aur-hosting.md)). Known Cost: No Community Behind It | A Need That Would Take Much More Own Code Than A Reviewed Package |
| 3 | No Next.js, Tailwind, WordPress | Same Two Sources | As Above, Or A Team That Needs A Hosted Editor |
| 4 | Panel Only On The Owner's PC | It Has No Internet Address, So Nobody Outside Can Open It ([README](../02-Website/README.md)) | A Second Editor In Another Place. That Needs Roles, Hosting And A New Security Review |
| 5 | No Reader Accounts | Reading Needs None, And Data That Is Not Held Cannot Be Stolen ([Plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | A Paid Mock Test, If Readers Ask For It (Listed There As Future) |
| 6 | No Payments, Chatbot Or Comments | Nothing To Sell; Daily Moderation And False Information ([Plan](../00-Yojana/01-kya-bana-rahe-hain.md)) | Something To Sell, Through A Trusted Gateway |
| 7 | Cloudflare Pages Through A Private GitHub Repository | No Cloudflare Key On The PC, And History Of Each Change ([Research](../01-Research/07-technology-aur-hosting.md)) | Pages Being Closed Or Limited; The Same Page Says `live/` Can Move To Workers |
| 8 | Only `live/` Is Sent, Never Code Or `data/` | Login, Backups And Drafts Stay On The PC ([README](../02-Website/README.md)) | Nothing Foreseen |
| 9 | One File For All Vacancies, One File Per Post | Rows Are Short And Have No Page Of Their Own (`src/lib/vacancies.mjs`) | The Limit Of 3000 Rows (`MAX_ROWS`); There Were 1618 On 27 December 2026 |
| 10 | Allow-List Scan Before Publishing | It Refuses Everything The Generator Would Not Write (`src/lib/strict.mjs`) | Nothing Foreseen; Extend The List With Each Template Change |

New Decisions: Change [The Plan](../00-Yojana/01-kya-bana-rahe-hain.md) First (Its Own Rule), Then The Code, Then This Table.

## 9. Section 06 Items That Are Not Built

| Item | State |
|---|---|
| CI | Not Built. No Workflow Files. Tests Are Started By Hand; A Changed Program Is Not Sent Until They Have Passed On It |
| TypeScript, Linter, Formatter | Not Built. They Are Packages Or Need Them; Some Functions Carry JSDoc Comments |
| Lockfile | Not Needed: No Packages |
| `.env.example` | Not Needed: The Site Code Uses No Secret Environment Variables. Settings Are In `site.config.json`, Secrets In The Encrypted Part Of `data/admin.json` |
| Queues, Cache Server, Autoscaling, Failover | Not Built: There Is No Server To Scale |
| API Versioning | Not Built: Panel Page And Server Ship Together |

Reproducible Setup: Install Node.js, Open `02-Website`, Run The Files Listed In Its [README](../02-Website/README.md). On 27 December 2026 A Development Build Of `5ff69dd` Into A Scratch Folder Completed On Node.js 26.15.1: 124 Pages, 27 Published Posts, 1619 Open Vacancies, 150 Files. The Strict Half Of The Scan Found Nothing In It. The Test Suite Was Not Run For This Document.

## 10. Known Defects

None Open On 27 December 2026. Defects Of The Release Step Are In [DEPLOYMENT, Section 9](DEPLOYMENT.md), Security Findings In [SECURITY, Section 4](SECURITY.md).

Fixed Since The First Version Of This Page:

| Defect | Now | Proof |
|---|---|---|
| A Row Compared By The Owner (`h` In The Data File) Stopped Publishing | `ROW` In `src/lib/strict.mjs` Knows It | `safety`: "... A Row The Owner Compared Passes The Scan" |
| Four Page Addresses Were Not Reserved | All Are In `RESERVED` | Test `safety`: "The First Part Of Every Page Address Of Our Own Is Reserved..." |
| A Live Build Passed With Empty Owner Details | `build()` Stops And Names The Field | Test `safety`: "An Empty Owner, City Or E-Mail Stops The Live Build..." |
| A Post Without `createdOn` Gave A Broken Date | `build()` Uses `updatedOn` Or `checkedOn` | Same Test |
| A Post Saved In Two Windows Lost The First Save | 409 When `rev` No Longer Matches | Test `admin`: "A Published Post: ... Two Windows Do Not Undo Each Other..." |
| Endings Such As `co.in` Could Be Listed As Official | `sharedHost` In `src/lib/content.mjs` Refuses Them, In The Panel And In The Build | Test `admin`: "A Checked Site Can Be Taken Out Again ... Endings Anybody Can Buy Never Go In" |
| No Way To Remove An Official Site In The Panel | `POST domain-remove` In `admin/server.mjs`, With A Button In The Settings; Refused While A Published Post Or An Open Vacancy Needs The Site | Same Test |
| The Panel Saved An Empty Site Name, Owner Name Or City | `POST settings` Refuses To Empty What Was Filled | Test `admin`: "Name, Owner And City Cannot Be Emptied Once They Are Filled" |
| Settings Were Half Saved When The Backup Folder Was Refused | The Folder Is Checked Before Anything Is Written | Read In `POST settings`; Test `harden` Proves The Refusal, Not That The Site Settings Stay As They Were |
| A Question To The Owner Named An Old Number Of Official Sites | `publish()` Counts The List | Read In The Code; No Test Of Its Own |
