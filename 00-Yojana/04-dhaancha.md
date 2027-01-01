# Structure: Which Page Is Where, What Is In Which Post

**Version:** 1, 27 December 2026. Any New Helper Who Comes, A Person Or An AI, Should Read The [Plan](01-kya-bana-rahe-hain.md) And This Page Before The Code. If A Page, Field Or Test Is Added, Write It Here Too.

## 1. How Things Are Connected

`Panel (only on this computer) → content files → build.mjs → dist (for viewing) or live (for sending) → GitHub → Cloudflare → reader`

No Database, No Outside Package, No Server Running A Program For Readers.

**There Is Only One Role: Owner.** The Login In The Panel Can Do Everything. There Is No Second Editor, Reader Account Or Guest Login. If A Second Person Ever Has To Be Added, Roles Must Be Made First; Do Not Give Your Login.

## 2. Pages And Their Addresses

| Page | Address | Made From |
|---|---|---|
| Home | `/` | `src/templates/home.mjs` |
| One Post | `/post-address/`, Like `/bpsc-aedo-bharti-2026/` | `post.mjs` |
| All Open Recruitments, With Filtering | `/sabhi-bharti/` | `vacancies.mjs` |
| Forms Closing Soon | `/last-date/` | `home.mjs` |
| Lists Of Eight Types | `/latest-jobs/` `/admit-card/` `/result/` `/answer-key/` `/syllabus/` `/admission/` `/sarkari-yojana/` `/seva/` | `list.mjs` |
| State | `/state/state-name/`, Like `/state/bihar/` | `list.mjs` |
| Education | `/yogyata/education/`, Like `/yogyata/10th/` | `list.mjs` |
| Fixed Page Of One Exam (When There Are Two Notices) | `/pariksha/code/`, Like `/pariksha/bpsc-aedo/` | `list.mjs` |
| Search | `/search/` | `pages.mjs` |
| Jobs For Me | `/mere-liye/` | `pages.mjs` |
| My List And Tools | `/tools/` `/tools/umar-calculator/` `/tools/photo-resize/` | `pages.mjs` |
| Identify The Real Government Site | `/asli-site/` | `pages.mjs`, `assets/check.js` |
| Exam Calendar | `/exam-calendar/` | `pages.mjs`; Dates From `content/exams.json` And The Exam Date Of The Post |
| 11 Policy And Information Pages | `/about/` `/contact/` `/privacy-policy/` `/cookies-and-ads/` `/disclaimer/` `/terms/` `/copyright/` `/correction-policy/` `/editorial-policy/` `/advertise/` `/accessibility/` | `content/pages/*.md` |
| Page Not Found | `/404.html` | `pages.mjs` |
| No Internet | `/offline/` | `pages.mjs`, `sw.js` Keeps It In The Phone |
| For Machines | `/sitemap.xml` `/feed.xml` `/robots.txt` `/ads.txt` (With Advertisements) `/.well-known/security.txt` | `build.mjs` |

**Once An Address Has Gone Online It Does Not Change**, Otherwise People's And Google's Old Links Break.

**The Reader's Path:** Home Or Google → Recruitment Slip Or Post → Government Notice → Form On The Government Site.
**The Owner's Path:** "Today" In The Panel → Draft → Check Against The Notice → Publish → Make The Site → Send Live → Check The Live Site.

## 3. Fields Of A Post (`src/lib/content.mjs`, `cleanPost`)

| Field | What | Limit Or Rule |
|---|---|---|
| `slug` | Address Of The Page | **Required.** Small English Letters, Digits And `-` |
| `type` | Type, One Of The Eight Above | **Required** |
| `status` | `draft` Or `published` | |
| `title`, `subtitle`, `shortTitle` | Title, Subtitle, Short Name | Title **Required**, 10 To 140 Characters |
| `org`, `advtNo` | Department, Advertisement Number | Department **Required** |
| `state`, `quals`, `exam` | State, Qualification, Code Of The Exam | State **Required** |
| `totalPosts` | Total Posts | Whole Number |
| `summary` | Short Information | **Required**, 40 To 600 Characters |
| `dates` | Eight Dates: Application Start, Last, Last With Late Fee (`lateEnd`), Fee, Correction, Admit Card, Exam, Result | The Order Before And After Is Checked |
| `noExam` | There Is No Written Exam: Then "Exam Still To Come" Is Not Written | Does Not Go With An Exam Date |
| `tentative` | Which Of These Are "Tentative" | |
| `otherDates`, `fees`, `feeNote` | Other Dates, Fee | 12 Lines Each |
| `age` | Minimum, Maximum, On Which Date, Relaxation | |
| `tables` | Tables | 8 Tables, 12 Columns, 300 Lines |
| `selection`, `howTo`, `documents` | Selection, Steps Of The Form, Papers | 15, 20, 25 |
| `body`, `faq` | More Information, Questions And Answers | 12,000 Characters, 12 Questions |
| `practice` | Practice Questions Made By Us | 20 |
| `links` | Links For Application, Notice, Result And So On | 25. Only A Government Or Checked Site |
| `sources` | Where The Information Was Taken From: Name, Address And, If You Wish, The Date Printed On The Notice | **At Least One Required, From A Government Or Checked Site** |
| `checkedOn`, `checkedBy` | When Checked Against The Notice, Whether By The Owner Himself Or Not | Date **Required** |
| `reviseOn` | Day To Look At The Article Again | From That Day The Panel's "Today" Page And The Program That Makes The Site Remind |
| `createdOn`, `publishedOn`, `updatedOn`, `changes` | When Made, When Published, When Changed, What Changed | The Panel Fills These Itself |
| `featured`, `cancelled`, `sample` | Show On Top, Recruitment Cancelled, Sample | A Sample Does Not Go To The Live Site |
| `v` | Version Number Of The Data | `src/lib/shape.mjs` |

## 4. One Line Of The Recruitment List (`src/lib/vacancies.mjs`, `cleanVacancy`)

All Are In `content/vacancies.json`, At Most 3,000 Lines. A Line With An Error Does Not Go On The Site; The Rest Of The Site Is Still Made.

| Field | What |
|---|---|
| `id` | Identity, **Required**, Only Once |
| `org`, `title` | Department And Name Of The Recruitment, Both **Required** |
| `state`, `level`, `place` | State (**Required**), Level (Central, State, District, City, Panchayat), Place |
| `kind` | Permanent, Contract, Apprentice, Walk-In, Eligibility Test. **Required** |
| `quals`, `posts`, `advt` | Qualification (**Required**), Posts, Advertisement Number |
| `applyStart`, `applyEnd`, `lateEnd` | Dates. If There Is No Last Date, `note` Is Required. `lateEnd` = Last Date With Late Fee |
| `notice` | Address Of The Government Notice, **Required**, Https |
| `apply`, `mode` | Address Of The Form; Online, Post Or Direct Interview (Method **Required**) |
| `note`, `post` | Please Note, Address Of Our Full Post |
| `checkedOn`, `checkedBy`, `addedOn` | When Checked (**Required**), Whether By The Owner Himself Or Not, When It Came Into The List |
| `proof`, `hidden` | The Line Of The Notice It Was Checked Against; Hidden |

## 5. Tests (`02-Website/tests`; Latest Count And Result In [TESTING](../docs/TESTING.md))

| File | What It Looks At |
|---|---|
| `auth` | Password, Phone Code, Lock, Login Time |
| `admin` | Panel: From Draft To Publishing And Removing, Attack From Another Site, Telegram |
| `harden` | Special Methods Of Attack, Broken Record, Broken Backup |
| `vacancies`, `vacancies-admin` | Rules Of The Recruitment List; Adding, Changing In The Panel, Excel, Bringing Back |
| `editor` | Nothing Is Lost On Opening And Saving A Post |
| `core` | Check Of Dates, Links And Government Addresses |
| `build`, `pages` | Making Of The Site; Match Of Every Link, Title, Page With Cookies |
| `strict`, `publish` | Scan Before Sending, Sending, Live Check, Full Copy |
| `access` | Colour Difference, Name Of Every Field And Button, No Button Showing On A Closed Form |
| `links` | Weekly Check Of Government Links |
| `exams` | Exam Calendar File: A Wrong Date Or Address Stops The Site, A Past Exam Is Removed |
| `latefee` | Late Fee Date: Post, List, Search, Excel; Day To Look At The Article Again |
| `calendar` | File Made From "Set Reminder" |
| `notices` | Finding New Notices From District Sites |
| `photo` | Tool That Makes A Photo Small, In A Real Browser |
| `audit` | Catching Tampering In The Work Record |
| `tidy` | Nothing Useless Is Left In The Program |
| `load` | The Site Is Made In Time Even With 5,000 Posts |
| `realsite` | Real Site Page, Exam Calendar, Search Of A Wrongly Typed Word, Page Without Internet |
| `seo` | Link To Every Page, Title, Description, Weight, True Date, Old Addresses |
| `safety` | Hidden Key Or Dangerous Code, Incomplete Setting, Incomplete Sending, Hidden Git Setting |
| `agent-setup` | Rules For The Helping AI |
| `window` | Hindi In The Black Window |
| `speed` | Every Page Arrives Complete With Many Requests At Once |

All Together: `3-sab-test-chalayen.bat`. How Many Passed In Total Is Written At The End. `node --test tests/` Also Runs The Same Tests, But Its Result Is Not Recorded. The Sending Program Looks Only At The Result Of The `.bat`.

## 6. Comparison With GIGW 3.0, The Rules For Government Sites

GIGW Is The Book Made For Government Websites ([guidelines.india.gov.in](https://guidelines.india.gov.in/), Read On 27 December 2026). **It Does Not Apply To Us, And We Do Not Claim It Anywhere.** We Have Only Learnt From It. The Numbers Are Of That Book.

| Point | Status | Reason Or Remaining Work |
|---|---|---|
| Every Page Should Say Whose Site It Is (5.1.2) | Yes | "This Is Not A Government Website" Is Also On Every Page. Your Name And City Are On The "About Us" And "Contact" Pages |
| Source Of The Information (5.1.3) | Yes | A Post Is Not Published Without A Source |
| Date Of The Last Check (5.1.5) | Partly | It Is On Every Post And Recruitment, Not On The Home Page |
| Old Notices Should Be Removed Or Go Into An Archive (5.1.8) | Partly | A Past Recruitment Removes Itself From The List, "Application Closed" Comes On The Post. There Is No Separate Archive Page Of Old Notices |
| Contact Page (5.1.10) | Yes | The Reply Time Is Also Written: 24 Hours And 15 Days |
| Reader's Feedback Through An Online Form (5.1.11) | No | Deliberately. We Take It By Email, So That Readers' Data Does Not Collect On The Site |
| Check On Different Browsers (5.1.13) | Partly | Remaining On Firefox And Safari |
| "Help" Page (5.1.14) | No | Questions And Answers Are In The Posts. Make It When Readers Ask The Same Thing Again And Again |
| Small Screen, Correct Title, Print (5.1.15, 5.1.17, 5.1.20) | Yes | |
| Readable By Everyone (5.2, From WCAG 2.1) | Partly | Our Target Is WCAG 2.2 AA. The `/accessibility/` Page Is Made For The Reader. Check On A Screen Reader (A Program That Reads The Page Aloud) Is Remaining |
| Security Check From A Recognised Lab Before The Site Opens (5.3.1) | No | It Is For Government Sites. Here We Have Our Own Scan, Tests And [Two Free Outside Checks](../03-Hosting/03-live-hone-ke-baad.md) |
| Plan For The Day Of Trouble (5.3.3) | Yes | [Hack](../06-Security/03-hack-ho-jaye-to.md) And [Backup](../06-Security/04-backup-aur-wapsi.md) |
| Written Policies (5.4.3) | Yes | Copyright, Terms, Editorial, Correction, Monitoring. No Archive Policy |
| Mark On Outside Links, Check Of Broken Links (5.4.4, 5.4.7) | Yes | Once A Week |
| Full Review Once A Year | Yes | Written In [Regular Check](../06-Security/02-niyamit-jaanch.md) |
| Government Symbol, gov.in Address, Link With Government Services (5.1.1, 5.1.12, 5.1.21, 5.1.22) | **Never** | We Are Not Government. Looking Like That Would Be Cheating The Reader |
