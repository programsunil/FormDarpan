# Data And API

For The Next Developer Or AI Session. Covers Requirement Sections 08 And 09. The Overall Design, Trust Boundaries And Known Defects Are In [ARCHITECTURE.md](ARCHITECTURE.md).

There Is No Database And No Public API. Data Is In Files; The Only API Is The Local Admin Panel's. SQL, Migrations, Connection Pools, Object Storage And Signed URLs Do Not Apply.

Code Is Cited By File And Function, Not By Line; All Paths Are Under `02-Website/` Unless A Citation Says Otherwise. Checked Against Commit `5ff69dd`; Sources, The Panel Routes Named In Section 5 And `data/` Again On `9641282`.

Shorter, For The Owner: [Pages And Fields](../00-Yojana/04-dhaancha.md). Personal Data, Who Gets It And For How Long: [Data Map](../05-Legal/04-data-ka-naksha.md). Panel Login And Input Checks Against A Standard: [ASVS List](../06-Security/05-asvs.md).

## 1. Files And How They Relate

| File | Holds | Key |
|---|---|---|
| `content/posts/<slug>.json` | One Full Post | `slug`, Must Equal The File Name (`loadPosts()`) |
| `content/vacancies.json` | All Short Vacancy Rows | `id`, Unique |
| `content/pages/<slug>.md` | Policy And About Pages | File Name |
| `content/pages/redirects.json` | Old Addresses And Where They Lead Now. Optional; Does Not Exist Yet | Old Slug |
| `official-domains.json` | Checked Official Sites Outside Government Endings | `domain` |
| `district-sites.json` | Sites The Finder Reads: `state`, `name`, `hi`, `host`, `body` (Zila Parishad), `skip`, `since`; Districts Without A Known Site In `missing`. Public Addresses Only | `host` |
| `ask-first.json` | Official Sites That Want To Be Asked Before Somebody Links To Them, With Their Own Words And The Day Of A Permission (`askFirst()` In `src/lib/ask.mjs`) | `host` |
| `site.config.json` | Name, Address, Contact, Ads, HTTPS Step | One Object |
| `data/` | Login, History, Trash, Log, Backups, Records Of Tests And Releases. Never Published | See Section 7 |

Relations:

- `vacancy.post` -> `post.slug`, Optional. The Slug's Form Is Checked, But Not That The Post Exists; An Unknown One Gives No Link And A Warning In The Build (`withPosts()`).
- An Open `job` Or `admission` Post Joins The Vacancy List And Replaces The Row That Names It In `post`, Or The Only Row With The Same State And Notice Link (`withPosts()` In `src/lib/vacancies.mjs`).
- `post.exam` Groups Posts. The Year At Its End Is Ignored; Two Or More Posts Make A Page At `/pariksha/<exam>/` (`examKey()` In `src/lib/util.mjs`, `build()`).
- Link Hosts In Posts And Rows Are Checked Against `official-domains.json`.

Common Types:

| Type | Rule |
|---|---|
| Date | Real Calendar Date, `YYYY-MM-DD` (`isDate()` In `src/lib/util.mjs`). "Today" Is The Date In India (`todayIST()`) |
| Slug | `a-z`, `0-9` And Single Hyphens, Up To 80 Characters, No Windows Device Names (`isSlug()`) |
| Official Host | Ends In `.gov.in`, `.nic.in`, `.mil.in` Or The Government Ending In Hindi Letters (`xn--11b7cb3a6a.xn--h2brj9c`), Or Is On Our List, Subdomains Included (`officialKind()` In `src/lib/taxonomy.mjs`) |

**Every Text Field Is In English.** A Letter Between U+0900 And U+0DFF In A Post, A Vacancy Or An Exam Is An Error (`INDIAN` In `src/lib/util.mjs`), So Hindi From A Notice Can Never Slip Onto A Page.

Empty Text Is `""`, An Empty Number Is `null`. Unknown Fields Are Dropped And Long Text Is Cut On Loading. The Panel Refuses To Save Instead Of Cutting (`lost()` In `src/lib/content.mjs`, `vet` In `admin/server.mjs`); For Posts This Does Not Cover `slug` And `exam`, Which Are Cut.

### Shape Number

Posts, `vacancies.json` And Backups Carry `v`. `SHAPE` In `src/lib/shape.mjs` Is 2. A File Without `v` Counts As 1. `raise()` Brings An Older One Up In Memory When It Is Read; The File Itself Changes At The Next Save. A Higher Number Is Refused, Because This Program Would Lose What It Does Not Know. Shape 2 Added `publishedOn` To Posts. A New Shape Means: Raise `SHAPE` And Add A Line To `STEPS`. Test `admin`: "Data Has A Number For Its Shape...".

## 2. Posts

Fields And Sizes: `cleanPost()` In `src/lib/content.mjs`. Checks: `checkPost()`.

| Field | Type And Limit | Rule |
|---|---|---|
| `v` | Whole Number | Shape Number, Set By The Program |
| `slug` | Slug | Required. Must Not Be An Address Of The Site Itself. Cannot Change After Publishing |
| `type` | `job`, `admit-card`, `result`, `answer-key`, `syllabus`, `admission`, `yojana`, `service` | Required |
| `status` | `draft` Or `published` | Anything Else Becomes `draft` |
| `sample` | Boolean | Left Out Of The Live Site |
| `featured` | Boolean | |
| `reviseOn` | Date Or Empty | The Day On Which A Sentence Of This Post Grows Old. From Then On The Build Warns And The Page "Today" Of The Panel Names The Post |
| `noExam` | Boolean | No Written Exam: Chosen From Marks Or An Interview. The Status Line Then Shows No "Admit Card" And "Exam" Still To Come And Calls The Last Step Merit List |
| `cancelled` | Boolean | Recruitment Cancelled; For `job` And `admission` It Also Hides The Matching Vacancy Row |
| `title` | Text, 140 | At Least 10; No `<` Or `>`; Warning Above 75 |
| `subtitle` | Text, 160 | A Second Line Below The Title, Or Empty |
| `shortTitle` | Text, 80 | No `<` Or `>` |
| `org` | Text, 160 | Required |
| `advtNo` | Text, 80 | |
| `state` | Key Of `STATES` (`src/lib/taxonomy.mjs`) | Required |
| `quals` | Keys Of `QUALS` (Same File) | Warning If Empty For `job` Or `admission` |
| `exam` | Text, 60 | Group Key, For Example `ssc-gd-2026` |
| `totalPosts` | Whole Number Or `null` | 0 Or More, Below 100 Million |
| `summary` | Text, 600 | At Least 40 |
| `dates` | Object: `applyStart`, `applyEnd`, `lateEnd` (Last Date With A Late Fee, After `applyEnd`), `feeEnd`, `correctionEnd`, `admitDate`, `examDate`, `resultDate` | Valid And In Order; Most Wrong Orders Are Errors, Two Are Warnings. Warning If Over 730 Days Away |
| `tentative` | List Of The Date Names Above | Only For Dates That Are Filled |
| `otherDates` | Up To 12 Of `label` 120, `text` 160 | Both Parts Needed |
| `fees` | Up To 12 Of `label` 160, `amount` 80 | Both Parts Needed. Text, Not A Number |
| `feeNote` | Text, 600 | |
| `age` | `asOn`, `maxOn` Dates; `min`, `max` Whole Numbers; `note` 1,000 | `min` Not Above `max` |
| `tables` | Up To 8 Of `title` 160, `head` 12 X 120, `rows` 300 X 12 X 400 | |
| `selection`, `howTo`, `documents` | Up To 15, 20, 25 Lines Of 600 | |
| `body` | Small Markdown, 12000 | No E-Mail, WhatsApp Or Short Links |
| `links` | Up To 25 Of `kind`, `label` 140, `url` 900, `from` Date | `url` May Be Empty Only With `from` (Link Not Open Yet). All Kinds Except `syllabus` And `other` Must Go To An Official Host. Warning For `http://` And For A Second `http(s)://` Inside The Address |
| `faq` | Up To 12 Of `q` 240, `a` 900 | Both Parts Needed |
| `practice` | Up To 20 Of `q` 400, `options` 2 To 5 Of 200, `answer`, `why` 600 | Our Own Questions. `answer` Counts From 0 And Must Name An Option; Options Must Differ; Warning Without `why` |
| `sources` | Up To 10 Of `name` 160, `url` 900, `date` | Every Address Valid, And At Least One On An Official Or Listed Host, Else An Error; Warnings For A Further Unofficial Host, A Bare Home Page, `http://` And A Second `http(s)://` Inside The Address. `date` Is The Day Printed On The Notice, Optional And Never Guessed: Not A Real Day, Before 2000 Or In The Future Is An Error; After `checkedOn` Or More Than Three Years Before It Is A Warning |
| `checkedOn` | Date | Required, Not In The Future. When It Was Compared With The Notice |
| `checkedBy` | `owner` Or Empty | Set By The Panel When The Owner Saves A New `checkedOn`. Empty Means Compared By Computer, And The Page Says So |
| `createdOn`, `publishedOn`, `updatedOn` | Date | Set By The Panel. `publishedOn` Is The First Day Of Publishing And Stays. `updatedOn` Moves For A Published Post Only When A Change Is Written Down (`POST save`) |
| `changes` | Last 40 Of `on` Date, `text` 300 | Correction History |

Errors Block Publishing, Not Saving A Draft. Betting Words And Japanese Or Chinese Text Are Errors (`SPAM` In `src/lib/util.mjs`); So Are Links To Bare Numbers Or Home-Network Names (`publicUrl()`).

States: `draft` And `published`, In Both Directions; A Post Set Back To `draft` Leaves The Site At The Next Publish. "Expired" Is Not Stored: It Is Worked Out From `applyEnd`, And After It From `lateEnd` (`stage()`; `lastDay()`, `isLate()`, `isShut()` In `src/lib/util.mjs`; The Browser Does The Same In `app.js` And `lookup.js`). Not Built: Scheduled Publishing, A Separate Review Step, A Reviewer Name (There Is One User).

## 3. Vacancies

`content/vacancies.json` Is `{ "v": 2, "updatedOn": date, "items": [row] }`, Up To 3000 Rows (`MAX_ROWS` In `src/lib/vacancies.mjs`). The Present File Has No `v` Yet; The Panel Adds It With Its First Change. Fields: `cleanVacancy()`. Checks: `checkVacancy()`.

| Field | Type And Limit | Rule |
|---|---|---|
| `id` | Slug | Required, Unique. The Panel Makes One If Empty |
| `org` | Text, 120 | Required, At Least 2 |
| `title` | Text, 130 | Required, At Least 2; No `<` Or `>` |
| `posts` | Whole Number Above 0, Below 10 Million, Or `null` | `null` Means "See The Notice" |
| `state` | Key Of `STATES` | Required |
| `quals` | Keys Of `QUALS` | At Least One |
| `kind` | `regular`, `contract`, `apprentice`, `walkin`, `exam` | Required |
| `mode` | `online`, `offline`, `walkin` | Required |
| `level` | `central`, `state`, `district`, `city`, `village` | Filled In If Missing: `central` For All India, Otherwise `state` |
| `place` | Text, 80 | |
| `advt` | Text, 120 | Advertisement Number |
| `applyStart` | Date | Not After `applyEnd` |
| `applyEnd` | Date | Needed Unless `note` Is Filled; Not Over 400 Days Ahead |
| `lateEnd` | Date Or Empty | Last Date With A Late Fee, After `applyEnd`. Until Then The Row Stays, With This Day And The Words "With Late Fee" |
| `notice` | Address, 900 | Required, `https://`, Official Host |
| `apply` | Address, 900 | Same Rules If Filled; Warning If Empty For `online` |
| `note` | Text, 330 | Shown To Readers, In The Row And In The Sheet |
| `post` | Slug | See Section 1 |
| `checkedOn` | Date | Required, Not In The Future |
| `checkedBy` | `owner` Or Empty | As For Posts |
| `addedOn` | Date | Day The Row Came Into The List. Set By The Panel |
| `local` | True Or False | The Notice Asks For Residence, Schooling Or Registration In The State Or Area. Not For Posts That Are Only Reserved Or Preferred For Its People |
| `proof` | Text, 400 | Where The Notice Says So. Not Published |
| `hidden` | Boolean | Kept But Not Shown |

Betting Words, Short Links And Addresses Known To Be Dead Are Errors, As In Posts.

A Row With An Error Is Left Out Of The Site And Named; It Does Not Stop The Build. Hidden Rows And Rows Past `applyEnd` Are Left Out Quietly. Without `applyEnd`, A Warning Comes 21 Days After `checkedOn` (`openVacancies()`).

When The Panel Changes `applyEnd`, `posts`, `quals`, `apply` Or `notice` And `note` Was Not Changed, It Puts A Sentence For Readers In Front Of `note`, For Example "Posts Changed From 10 To 12." (`moved` In `admin/server.mjs`). The Next Change Replaces The Sentences Of The Last One, Also When The Fact Was Taken Out. The Owner's Words Are Never Cut: If 220 Signs Are Not Enough, Our Sentence Stays Away. No Sentence For A First Number, For Schooling That Was "Any", Or For A Row That Came Into The List The Same Day. Rows Written By The Collecting Tools Do Not Get Such A Sentence.

### The Table For Excel

`src/lib/table.mjs` Turns Rows Into CSV And Back. The Columns Are In `COLUMNS`: Every Field Above, With Plain Headings; The Field's Own Name Also Works As A Heading.

- Out (`toCsv()`): UTF-8 With A Byte Order Mark, Words Instead Of Codes, Months As Words, An Apostrophe Before A Cell That Starts Like A Formula.
- In (`readTable()`): Tab, Comma Or Semicolon. Only The Columns Present Are Changed, So A Table Of `id` And `applyEnd` Changes Nothing Else. Unknown Headings Are Named And Ignored; Unknown Words And Dates Are Errors; `05/01/2027` Is Read As Day First, With A Warning Where Day And Month Could Be Swapped.
- Refused As A Whole: Question Marks In Place Of Letters, No Known Heading, The Same Heading Twice, More Than 1000 Lines.

How Rows Are Collected: [04-Updates/05-bharti-suchi.md](../04-Updates/05-bharti-suchi.md).

## 4. Text Pages, Official Domains, Settings

**`content/pages/*.md`.** First Line `# title`, Then `> description`, Then Text. `{{name}}` And Other Settings Are Filled In; `{{host}}` Is The Site's Host Name. `{{#ads}}` And `{{^ads}}` Blocks, And The Same For `analytics`, Follow What Is Switched On (`build()`). A New Page Must Also Be Listed In `NO_AD_PATHS` (`src/lib/headers.mjs`), Or The Build Stops. The Panel Cannot Edit These Pages.

**`content/pages/redirects.json`.** `{ "old-slug": "/new-page/" }`, For Posts That Were Renamed, Merged Or Removed. The Old Address Must Be A Slug Without A Live Page, The New One A Live Page Of Ours, Or The Build Stops. It Becomes `_redirects` And Rules In `.htaccess` (302, Because The Panel Can Take A Way Back), And `strictFiles()` Checks Both Again. The Panel Writes It When A Published Post Is Set Back To Draft Or Removed And The Owner Chooses Where Its Old Address Shall Lead (`wayFor`, `reroute` In `admin/server.mjs`): To One Of The Lists That Are Always There (`goals` In `GET state`) Or To Another Published Post That Is No Sample. Anything Else Is Refused Before The Post Is Touched. The Entry Goes When The Post Is Published Again. When A Page Goes To Which Old Addresses Lead, They Follow It To Its New Address Or End, And The Answer Names Them; `data/moves-led.json` Remembers Them (What The Owner Decides Later About Such An Address Itself Counts More; A Restored Backup Sets The Memory Aside), And They Lead To It Again When It Comes Back (`led`). While An Entry Stands, A Look At The Draft Uses The Address `<slug>-dekhen`, Because The Build Allows Only A Page Or A Way, Not Both. A Damaged File Is Never Written Over. Nor Is A Loss Covered Up: The Panel Stops When The File Is Gone Although It Or The Last Publishing Knew One, And A List That Somebody Else Changed Does Not Become Ours By Being Saved Once More, So Publishing Asks About It. Both Read The Same Rule, `movesKnown()` In `tools/mark.mjs`: The Panel's Own Fingerprint, Or The List The Last Preparing Went On With If That Is Younger (The Panel Counts Its Writings, `_redirectsNo`). A Restored Backup From Before The First Old Address Leaves An Empty List, And Publishing Asks Once. By Hand Other Pages Of Ours Are Possible Too. Tests `admin`: "An Old Address Leads Only To A List Of Ours Or A Published Post", "The Build Takes Every Page The Panel Offers", "A Page To Which Old Addresses Lead Can Go Too"; `seo`: "An Old Address Leads To A Page Of Our Own And Nowhere Else". Not Tried On A Real Host.

**`official-domains.json`.** `{ "domains": [ { "domain", "note", "addedOn" } ] }`. `note` Says Where The Proof Came From: 5 To 160 Characters In The Panel. The Part Before The First `;` Is Shown To Readers As The Name (`build()`). Shared Endings Such As `co.in` Or `bihar.in`, And Hosts Where Anybody Can Publish, With Every Name Below Them (`docs.google.com`, `t.me`, `x.github.io`, `*.amazonaws.com`), Are Refused In The Panel. If One Stands In The File, Every Post Has An Error, So The Build Stops At The First Published One (`sharedHost()` In `src/lib/content.mjs`). An Entry Can Be Taken Out Again (`POST domain-remove`).

**`site.config.json`.** Rules In The Panel: `POST settings` In `admin/server.mjs`.

| Field | Rule |
|---|---|
| `name` | 160; Refused If It Looks Like A Government Name Or A Disputed One (`nameProblem()`). Once Filled It Cannot Be Emptied |
| `ownerName`, `city` | 160, Free Text. Once Filled They Cannot Be Emptied; Never Filled, They Stay `CHANGE-ME` |
| `tagline`, `hostName`, `policyDate` | 160, Free Text |
| `url` | `https://` And A Host, Nothing After It; The Same Name Check |
| `email`, `grievanceEmail`, `securityEmail` | E-Mail Form |
| `hostPolicy` | `https://` Link, 300 |
| `startedYear` | Number. Not Editable In The Panel |
| `social` | `telegram`, `telegramBot`, `whatsapp`, `youtube`, `instagram`, `facebook`, `x`, `linkedin`, `github`; `https://` Or Empty; No `wa.me` |
| `googleVerification`, `bingVerification`, `cloudflareAnalyticsToken` | 160, Or Empty |
| `ads.mode` | `off`, `preview`, `live`. `live` Needs `ads.client` As `ca-pub-` And 16 Digits |
| `ads.slots` | `postTop`, `postMid`, `postEnd`; 6 To 14 Digits Or Empty |
| `ads.extraAdsTxt` | List Of Lines. Not Editable In The Panel |
| `blockAiTraining` | Boolean, For `robots.txt`. Not Editable In The Panel |
| `httpsStep` | 1 To 4, How Long Browsers Remember HTTPS (`HSTS` In `src/lib/headers.mjs`) |

A Production Build Stops While Any Value Still Holds `CHANGE-ME`, Or While A Name, `ownerName`, `city` Or An E-Mail Address Is Empty (`build()`).

## 5. Panel API

Server: `admin/server.mjs`. Address: `http://panel-<20 hex characters>.localhost:4700`. The Random Name Is Kept In `data/panel-name.txt` (`createAdmin()`). The Same Server Gives Out `/`, `/admin.css` And `/admin.js` Without A Login.

### Rules For Every Request

Checked In This Order (`handler`):

| Check | Error |
|---|---|
| `Host` Is Exactly The Panel Address | 421 |
| Path Is A Panel File Or Starts With `/api/` | 404 |
| `Sec-Fetch-Site`, If Sent, Is `same-origin` | 403 |
| Method Is GET Or POST | 405 |
| POST: `Origin` Is The Panel | 403 |
| POST: Content Type Is `application/json` | 415 |
| POST: Body Is At Most 600 KB; 4 MB For `vacancy-import` And `vacancy-import-check` With A Valid Session | 413. Above 40 MB The Connection Is Closed (`readBody()`) |
| POST: Body Is A JSON Object | 400 |
| Session Cookie `__Host-sid` Is Valid | 401 |
| POST: `x-csrf` Header Matches The Session | 403 |
| Route Exists | 404 |

Success Is 200 With JSON. An Error Is `{ "error": "message" }`. Messages The Code Wrote Itself Are Shown With 400 Unless Another Code Is Named; Anything Unexpected, And Every Report Of The Computer Itself, Is 500 With A Number (`ours`); The Same Number Stands In The Activity Log And, With The Detail, In The Console. If The Log Cannot Be Written, The Message Names The Console Only.

Any Successful Answer May Also Hold `notice`: The Work Is Done, But Its Log Line Or The Mark Of The Log Could Not Be Written. After A Login It Also Holds The Warning About A New Break In The Log (`settle`). The Screen Shows It Above The Page Until It Is Read (`beside` In `admin/ui/admin.js`).

Requests Refused For A Foreign Origin Or A Wrong CSRF Mark Are Logged, Together At Most 20 An Hour (`stopped`), Those Under A Wrong `Host` With 20 Lines Of Their Own (`strayed`), All With The Path But Without The Foreign Name Or Anything Behind "?"; Tries That Failed Because The Login File Could Not Be Written Likewise (`halted`). Tries During A Lock Give A Line At The First, One With Their Number So Far At 10, 100, 1000 And So On, And One With The Whole Number Afterwards (`failed`, `heldEnd`). The Steps Are There Because A Closed Window Or A Power Cut Leaves No Time For A Last Line; Wrong Codes Of The First Set-Up Are Logged Too (`guess`), Those From The Window At Most 11 Lines Per Start.

Server Limits: 30 S Per Request To Arrive, 10 S For Headers, 60 Headers (`createAdmin()`). Build And Tools: 180 S, Last 20000 Characters Of Output (`run()`). There Is No General Rate Limit And No Pagination: `state` And `vacancies` Return Everything.

### Routes Without A Session

| Method And Path | Body | Answer | Limits And Errors |
|---|---|---|---|
| GET `/api/hello` | | `ready`, `in`, `csrf` | |
| POST `/api/setup-start` | `code`, `password` | `secret`, `codes`, `qr` | 400 If A Login Exists, The Code Is Wrong, More Than 10 Tries, Or The Password Is Weak (`setupStart`) |
| POST `/api/setup-finish` | `code` | `csrf`, Sets The Cookie | 400; 5 Tries, Within 30 Minutes (`setupFinish`) |
| POST `/api/login` | `password`, `code` (One-Time Or Recovery) | `csrf`, `recoveryLeft`, Sets The Cookie | 401 Wrong; 429 Locked; 500 When The Login File Cannot Be Written Or Node.js Is Too Old For This Login, Which Counts As No Wrong Try. From The Fifth Failure A Wait Of 1, 2, 4 Minutes And So On, Up To 60 (`prove` In `admin/auth.mjs`) |

A Login Ends Any Older Session. It Also Makes A Backup If None Exists Yet For That Day (UTC Date), As Does Starting The Panel (`daily()`).

### Routes With A Session

A POST Also Needs `x-csrf`. All Are In `api` In `admin/server.mjs`, Except `logout`, Which Is In `handler`.

**General And Posts**

| Method And Path | Body | What It Does | Own Errors |
|---|---|---|---|
| POST `/api/logout` | | Ends The Session | |
| GET `/api/state` | | Settings, Fixed Lists, Domains, Post List, Pages An Old Address May Lead To (`goals`) And Where Some Lead Now (`moves`), Damaged Files, Last 5 Backups. Also Looks Into The Second Folder And Notes The Day Of Its Newest Copy (`backupTrouble()`) | |
| GET `/api/today` | | Page Of The Day: Open Vacancies, Closing Soon, Not Compared For 14 Days, Drafts, Broken Links, Last Backup, Changes Not Sent Yet; `trouble` And `online`, See Below | |
| POST `/api/get` | `slug` | One Post, Its Versions And `rev` | 404; 400 Bad Slug |
| POST `/api/version` | `slug`, `name` | One Older Version | 404; 400 Bad Slug |
| POST `/api/check` | `post`, `was` | Errors, Warnings, Host Kinds. Saves Nothing | |
| POST `/api/preview` | `post`, `was` | Builds The Site With This Post Into `data/preview/`; Answers Its Address On Port 4702. Publishes Nothing. Before That It Asks The Port A Fresh Question Which Only This Panel's Own Server Can Answer (`X-Look`, `lookOpen()`) | 400 Bad Slug Or Mistakes; 409 Another Program Sits On Port 4702: No Address Is Given And Nothing Is Built |
| POST `/api/save` | `post`, `was`, `rev`, `change`, `to` | Saves; Keeps The Old File In History. Answers The New `rev`. `to` Counts When A Post That Was Published Becomes Or Stays A Draft: The Page Its Old Address Leads To, `""` For None, Left Out: As It Is (Section 4, `redirects.json`) | 409 Changed Elsewhere; 400: Text Would Be Cut, Bad Slug, Slug Taken, Slug Of A Once Published Post Changed, Errors In A Published Post, A Fact Changed On A Published Post Without `change`, `change` Over 300 Characters, `to` Is No Page An Old Address May Lead To, Or The Post Is Published Or Never Was |
| POST `/api/trash` | `slug`, `to` | Moves The Post To The Trash; `to` As In `save` | 400 Not Found, Or `to` As In `save` |
| GET `/api/trash` | | Newest 60 Removed Posts And 60 Removed Groups Of Vacancies | |
| POST `/api/trash-restore` | `kind` (`posts` Or `vacancies`), `file` | Puts It Back. A Post Published Before Comes Back As A Draft If It Lay There For More Than A Day; One That Comes Back Published Takes Its Address Back. Of A Group, Rows Whose `id` Is In The List Again Stay In The Trash | 409 Gone, Or Address Taken; 400 Bad Name Or List Full |

Facts On A Published Post Are Dates, Other Dates, The `tentative` Marks, Fees And Fee Note, Age, Number Of Posts, Qualifications, Links, Tables And `cancelled` (`FACTS`). A Missing Field Against An Empty One, Empty Cells At The End Of A Row And Another Order Of Ticks Are No Change (`bare`).

Two Parts Of The Answer Of `GET /api/today`:

| Part | Fields |
|---|---|
| `trouble` (`backupTrouble()` In `admin/store.mjs`) | `own`: The Backup Here Failed; `second`: The Second Folder Was There And Could Not Be Written; `late`: No New Copy Seen There For More Than 8 Days, No Fault. Empty Text Means Nothing To Say |
| `online` (`online` In `admin/server.mjs`, From `data/releases.jsonl`) | `sent` (`at`, `pages`, `posts`) Or `null`; `check` (`at`, `ok`, `bad`, `looked`, `before`: Older Than The Last Sending, `trial`: The Trial Address Or Empty) Or `null`; `due`: No Good Check Of The Real Address Since The Last Sending; `passed`: The Real Address Has Passed A Check At Least Once, Ever; `trialOk`: It Has Not, And The Last Check Of The Trial Address Since The Sending Was Good. A Failed Check Of The Real Address Does Not End `trialOk`. While `passed` Is `false` The Page Names Both Ways, The Trial Command And The Button |

**Vacancies**

| Method And Path | Body | What It Does | Own Errors |
|---|---|---|---|
| GET `/api/vacancies` | | All Rows With `rev`, Errors, Warnings; `over` | 400 Damaged File |
| POST `/api/vacancy-check` | `row`, `id`, `rev` | Errors, Warnings, Proposed `id` | |
| POST `/api/vacancy-save` | `row`, `id`, `rev` | Adds (No `id` And `rev`) Or Replaces A Row | 400 Mistakes, Same Vacancy Already There, Or List Full; 409 Changed Elsewhere |
| POST `/api/vacancy-mark` | `id`, `rev`, `what`: `hide`, `show`, `checked` | Small Change. `hide` Works Even On A Row With Mistakes | 400; 409 |
| POST `/api/vacancy-delete` | `id`, `rev` | Removes A Row; A Copy Goes To The Trash | 409 |
| POST `/api/vacancy-clear` | `rev` (The `over` Value) | Backup, Then Removes All Rows Past Their Date | 409 |
| POST `/api/vacancy-export` | `ids`, Or Nothing For All | The Rows As CSV Text | |
| POST `/api/vacancy-import-check` | `text` | Compares A Table With The List: Each Line Is `new`, `change`, `same`, `twin` (Looks Like One We Have) Or `bad`. `hosts` Names The Site Of `notice` And Of `apply` For Every New Line, For An Old One Only Of An Address That Changes: `what`, `host` ('' = No Address), `kind` `gov`, `listed` Or `null` = Neither Official Nor On The Checked List; The Screen Marks That One Red And Shows All Lines. Answers `mark`. Writes Nothing | 400 Table Not Readable Or Over 1000 Lines |
| POST `/api/vacancy-import` | `text`, `mark`, `change`, `twins` (Line Numbers) | Compares Again, Makes A Backup, Adds The New Lines And The Named Twins; Changes Rows Only With `change: true` | 409 List Changed Since The Check; 400 Nothing To Do |
| POST `/api/vacancy-bulk-check` | `keys` (`id`, `rev`; Up To 1000), `set` | Shows What The Step Would Do, First 200 Rows | 400; 409 |
| POST `/api/vacancy-bulk` | The Same And `sure`, The Number Of Rows | Backup, Then All Rows Or None | 400 Wrong Number Or A Row With A Mistake; 409 |
| POST `/api/vacancy-undo` | `file` (The `was` Value Of The Bulk Answer) | Takes A Bulk Change Back; Rows Changed Again Since Stay As They Are | 409; 400 |
| GET `/api/day-text` | | `text` And `short` (X) Of The Message Of Today, `jobs`: The Eight Biggest Of Today As Single Messages |
| GET `/api/hand-posts` | | The Posts Of Today For Instagram And WhatsApp: `posts` With `at`, `title`, `text`, `pic`, `png` (Base64). Read From `08-Khoj/post/instagram-whatsapp/`; Only Files Named `YYYY-MM-DD HHMM Title.txt` |
| GET `/api/notices` | | New Notices Of The District Sites: `items`, `running`, `on`, `all`, `read`, `never`, `trouble` (Why Which Sites Were Not Read), `missing`. Links Are Checked Again Here With `safeLinks()`; Others Are Only Counted (`strange`) | `off: true` Without `district-sites.json` |
| POST `/api/notices-find` | | Starts `tools/find-notices.mjs` And Does Not Wait. `started: false` When One Runs Already | 400 |
| POST `/api/notices-mark` | `ids`, `done` | Puts Notices Aside Or Takes Them Back. Never Touches The Vacancies | 409 None Of Them Is Kept Any More |
| POST `/api/notices-auto` | `on` | Once A Day By Itself, Or Only By The Button | |

`set.what` Is `field`, `hide`, `show` Or `delete`. `field` Takes `set.field` And `set.value` For `applyEnd`, `applyStart`, `state`, `level`, `place`, `kind`, `mode` Or `note` (`BULK`). "Checked Today" Is Not Offered For Many Rows, Because Each Notice Has To Be Opened. A Bulk Removal Is Taken Back Through The Trash.

**Site, Settings, Sending**

| Method And Path | Body | What It Does | Own Errors |
|---|---|---|---|
| POST `/api/build` | | Builds `dist/`. Builds And Publishing Run One After Another | `ok: false` With Output |
| POST `/api/backup` | | Makes A Backup, Also In The Second Folder If Set. Answers `name`, `files`, `second` (Words For The Owner), `away`: `true` When The Second Folder Is Not There Now, `problem`: Empty Unless Something Went Wrong; A Folder That Is Away Is No Problem | 400 The Backup Here Could Not Be Made |
| POST `/api/domain` | `domain`, `note` | Adds An Official Site. Answers `domains` | 400 Bad Address, Shared Ending, Host Where Anybody Can Publish, Or Note Under 5 Characters |
| POST `/api/domain-remove` | `domain` | Makes A Backup, Then Takes The Site Out Of The List. Answers `domains` And `gone`, The Entry Removed | 404 Not In The List; 409 A Link Or Source Of A Published Post, Or An Open Vacancy, Still Needs It; The Message Names Them (`needs`). Drafts And Hidden Rows Do Not Count |
| POST `/api/settings` | `site`, `prefs` | Saves Settings, See Section 4. Answers `away`: `true` When The Second Folder Is Not There Now | 400 Per Field, Also For Emptying `name`, `ownerName` Or `city` Once Filled, And For A Second Folder That Is In The Network, Not A Full Address, Or Inside The Project (`badPlace` In `admin/store.mjs`); Nothing Is Written Then |
| POST `/api/telegram-token` | `token` | Stores It Encrypted; Empty Removes It | 400 |
| POST `/api/telegram` | `slug`, `text` (Cut At 3500), `again` | Sends A Message About A Published Post. 15 S Limit | 409 The Same Message Was Sent Before, Unless `again` Is `true`; 400; 502 Telegram Refused Or Not Reached |
| POST `/api/publish` | `send`, `accept` | Production Build And Scan; Sends If `send` Is `true` | `ok: false`; `ask: true` With `key` Means The Owner Must Confirm |
| POST `/api/check-live` | | Compares The Online Site With What Was Sent | `ok: false` With Output |
| POST `/api/check-links` | | Opens Outside Links | `ok: false` With Output |
| POST `/api/password` | `old`, `fresh`, `code` (One-Time Or Recovery) | New Password; Ends All Sessions, Returns A New One. A Weak New Password, Or One Equal To `old`, Is Refused Before The Code Is Used Up. Failures Count As Failed Logins; At The Fifth All Sessions End (`changePassword`, `prove`) | 400, Also While Locked |
| GET `/api/audit` | | Last 150 Log Lines, `ok` (Log Is Unbroken), `cut` (The End Does Not Fit The Mark), `fresh` (Breaks The Owner Was Not Told Yet), `old` (Breaks He Was Told At A Login) | |

A Failed Build, Publish Or Check Still Answers 200: Read `ok`, Not The Status.

### Concurrency And Repeats

- **Vacancies:** `rev` Is A Fingerprint Of The Row As It Was Shown. If It No Longer Matches, Nothing Is Written (`vacAt()`, `manyVacancies()` In `admin/store.mjs`). `mark` Is The Same For The Whole List.
- **Posts:** `rev` Is A Fingerprint Of The File. The Panel Always Sends It; A Request That Leaves It Out Is Not Checked.
- **Repeating A Request:** A New Vacancy Equal In Name, Organisation, Notice, State, Place And Last Date Is Refused; One With Only The Same Name And Organisation Gives A Warning (`vet`). Saving A New Post Twice Is Refused Because The Slug Is Taken. The Same Telegram Message Needs `again`. There Are No Idempotency Keys.

### Roles

One Login With All Rights. Editor, Author And Reader Roles, Account Suspension And A User List Are **Not Built**, Because There Is One Owner And The Panel Is Not Online.

## 6. Files The Site Publishes For Browsers

All Are Static, Read-Only And Public. No Route Accepts Data From Readers. The Full List Of Allowed File Names Is In `FILE` In `src/lib/strict.mjs`.

### `/assets/bharti.<hash>.json`

The Open Vacancies, One Column Per Field: `{"i": [ids], "t": [titles], ...}`, Every Column As Long As `i`, An Empty Place Is `""`. This Packs A Quarter Smaller Than One Object Per Row. Made By `packed()` In `src/templates/parts.mjs` And `toColumns()` In `src/lib/vacancies.mjs`, Turned Back Into Rows By `rowsOf` In `src/assets/lookup.js` (Reader) And `fromColumns()` (Scan, Tests), Checked By `vacancyFile()` In `src/lib/strict.mjs`. The Name Changes With The Content; Pages Give It In `data-src`.

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `i` | Id | `u` | Notice Address |
| `t` | Short Title | `a` | Apply Address |
| `o` | Who, With The Place | `m` | Mode |
| `s` | State | `w` | Note |
| `l` | Level | `d` | Advertisement Number |
| `k` | Kind, Or `admission` | `g` | Our Own Page, If Any |
| `q` | Qualifications, List | `p` | Id Of The Row That A Post Replaced |
| `n` | Posts, 0 If Unknown | `c` | Checked On |
| `b`, `e` | First And Last Date | `f` | Only For The Search: The Other Names Of A Vacancy With A Full Post |
| `h` | 1 If The Owner Compared It | | |

A New Key Must Also Go Into `COLUMNS` In `src/lib/vacancies.mjs` And `ROW` In `src/lib/strict.mjs`, Or It Does Not Reach The Reader And Publishing Stops.

### `/search-index.json`

Up To 6000 Published Posts, Newest First (`build()`).

| Key | Meaning | Key | Meaning |
|---|---|---|---|
| `s` | Slug | `a` | `[minimum age, maximum age]`, `null` If Unknown; `y`: The Upper Limit Stands Only In Words, And The Finder Says So |
| `t` | Title | `o` | Age Counted On |
| `o2` | Organisation | `m` | Date For The Maximum Age, If Different |
| `k` | More Words For Search | `b`, `bt` | Form Opens; Date Is Tentative |
| `c` | Type | `e`, `l` | Last Date; Date Is Tentative |
| `r` | State | `x` | Cancelled |
| `q` | Qualifications | `u` | Updated On |

The Browser Gives Up On Either File After 25 S And Offers A Retry (`read`, `failed` In `src/assets/lookup.js`).

### Other Files

Made By `build()` Unless Another File Is Named.

| Path | Content |
|---|---|
| `/feed.xml` | RSS, Newest 40 Posts |
| `/sitemap.xml` | Pages Open To Search Engines. Above 5000 Addresses It Becomes An Index Of `sitemap-1.xml` And So On |
| `/robots.txt` | Allows Search Engines; Refuses AI Training Robots If `blockAiTraining` Is On |
| `/ads.txt` | Only With Live Ads |
| `/.well-known/security.txt` | Only When The Security E-Mail Is Filled; Expires 330 Days After The Build |
| `/site.webmanifest`, Icons, `/og.png`, `/favicon.svg` | App Name And Pictures |
| `/sw.js` | Offline Copies. Never Keeps `/mere-liye/`, `/tools/`, `/search/`; Shows `/offline/` Instead When There Is No Connection (`src/assets/sw.js`) |
| `/speculation.json` | Which Pages A Browser May Load Early (`SPECULATION` In `src/lib/headers.mjs`) |
| `/assets/*.js`, `/assets/*.css` | Hash In The Name; May Be Cached For A Year (`cloudflareHeaders()`) |
| `_headers`, `.htaccess` | Read By The Host, Not Meant For Readers. `_headers` Also Keeps The Host's Trial Addresses Out Of Search Engines |
| `_redirects` | Only If `redirects.json` Has Entries. Read By The Host (`redirectText()`) |

Kept In The Reader's Own Browser And Never Sent: `saved` (Posts), `fd-list` (Vacancies) And `fd-seen` (The Day Of This Visit And Of The One Before) In Local Storage (`src/assets/app.js`), `fd-filter` (State And Qualification Chosen Last, `src/assets/list.js`), And The Offline Copies In The Caches `pages-v5` And `help-v1` (`src/assets/sw.js`). Purpose And Deletion: [Data Map](../05-Legal/04-data-ka-naksha.md).

These Files Are Not A Promised Public API: Keys May Change With Any Build.

## 7. The `data/` Folder

Private. Not In Git (`.gitignore`) And Never Published. Backups Also Go To The Owner's Second Folder, The Full Copy To A USB Stick.

| Path | Content |
|---|---|
| `admin.json` | Login: Password Check Value, Encrypted Secrets, Hashed Recovery Codes, Lockout (`createAuth()`). `admin.old-<time>.json` After A Reset |
| `panel-name.txt` | Random Name Of The Panel Address |
| `prefs.json` | `backupDir`, `telegramChat` (`POST settings`) |
| `history/<slug>/<time>.json` | Post As It Was Before Each Save. The Panel Lists The Newest 50 (`versions`); Older Ones Stay On Disk |
| `history/_redirects/<time>.json` | `redirects.json` As It Was Before Each Change By The Panel (`saveMoves`) |
| `history/_vacancies/`, `trash/_vacancies/` | Rows Before A Change, And Removed Rows. After A Bulk Change, `many.<time>.json` Also Holds The New Fingerprints In `after`, Which Undo Needs (`vacAside()`) |
| `trash/<slug>.<time>.json` | Removed Posts. Never Emptied Automatically; Restoring One Takes It Out |
| `backups/backup-<time>.json` | All Of `content/`, `site.config.json`, `official-domains.json` And `ask-first.json` (`LISTS` In `admin/store.mjs`), With A SHA-256 Value. An Older Backup Without `ask-first.json` Leaves The Present One When It Is Restored. Keeps The Newest 20, Plus The First Of Each Day For 60 Days That Have One (`backup`). In The Second Folder Nothing Is Removed |
| `backups/audit-<time>.jsonl` | The Activity Log As It Was At That Backup, Also In The Second Folder; Removed Together With Its Backup (`logOf`). A Restore Never Puts It Back: An Older Log In The Place Of Today's Would Itself Be A Cut. It Names Posts, Sites And Files, Never A Password, Code Or Token. Test `admin`: "The Activity Log Lies Beside Every Backup" |
| `backup-last.json` | Last Backup: `at`, `own` (What Went Wrong Here), And For The Second Folder `dir`, `since` (Day It Was First Asked About), `reached` (Day Of The Newest Copy Seen There), `second`, `failedOn` (Last Failure And Its Day). Days In The Future Are Not Believed. The Full Copy Writes `reached` Too. `secondNow`, `copyNote` In `admin/store.mjs` |
| `audit.jsonl` | One Line Per Action: `at`, `action`, `detail`, `p` (Previous Fingerprint), `h`. A Changed Or Removed Line Shows (`log`, `audit`). See "Breaks In The Log" Below |
| `posts-seen.json` | Fingerprint Of Each File As The Panel Wrote It (`mark`) |
| `published.json` | What Was Last Prepared Or Sent: Outside Sites, Page Count, Settings, Fingerprints Of Programs And Posts, For The Questions Before The Next One; `sent` Holds The Same For The Last Real Sending (`remember` In `tools/publish.mjs`) |
| `sent.json` | The Last Real Sending: `at`, `commit`, And For Each File Its SHA-256 And Git Fingerprint. The Live Check Compares With This (`publish()`, `checkLive()`) |
| `releases.jsonl` | One Line Per Sending: `at`, `what`, `url`, `commit`, `pages`, `posts`, `open`, `code`, `node`. Once The File Exists, Each Live Check Adds `at`, `what`, `url`, `ok`, `looked`, `bad` |
| `opener.json` | Marks Of The Openers That Full Copies Have Put On A Stick, `mark` And `on`, The Last 60. Without It The Next Copy Cannot Say Whether The Program On The Stick Was Changed (`openerChanged()`) |
| `moves-led.json` | Per Post That Went: The Old Addresses That Led To It, So That They Lead There Again When It Comes Back, In The Order In Which The Posts Went (`led()`, `saveLed()`) |
| `tests.json` | Written By `tools/run-tests.mjs` When Every Test Passed: `at`, `pass`, `code`, `tests`. `code` Is The Fingerprint Of The Programs, `tests` That Of The Tests (`tools/mark.mjs`); If The Program Changed And This Does Not Match It, Preparing Asks And Sending Stops (`codeMark()`) |
| `telegram-sent.json` | Fingerprint And Day Of The Last 500 Messages Sent |
| `preview/`, `preview.build-files.json` | The Last Draft That Was Looked At |
| `links.json`, `links-last.json` | Last Result For Each Outside Link; Summary Of The Last Run (`checkLinks()`) |
| `notices.json` | Written Only By `tools/find-notices.mjs`. `sites`: Per Host The Last Reading, Why It Failed, Its Lists (Searched Anew Every 7 Days), robots.txt, And Fingerprints Of The Notices Seen (Kept 200 Days, At Most 8000). `items`: New Notices, Kept Until 30 Days After The Site Takes Them Down, Or 60 Days Where It Names No Day, At Most 300 Per Site And 4000 In All; `last`: The Last Round And What The Owner Should Know Of It; `on`: The Last Round Over All Sites |
| `notices.json.kharab` | A Memory That Could Not Be Read, Put Aside By The Next Round |
| `notices-seen.json` | Written Only By The Panel (`admin/notices.mjs`): Notices Put Aside, And Whether The Daily Round Is On |
| `notices.lock` | While A Round Runs: Process Number, Start, Progress |
| `opened-<time>/`, `before-restore-<time>/` | Made By A Restore (`restore()`) |

**Breaks In The Log.** A Break Is A Place Where A Line Does Not Follow The One Before It, Or A Last Line That No Longer Fits The Mark In The Login File. It Is Named By The Two Lines It Lies Between, So Any Further Change Beside It Gives It Another Name. A Login That Finds A Name It Does Not Know Warns: A Line "Warning" In The Log With The Place, And A `notice` On The Screen. The Name Goes Into The Encrypted Login File, Behind The Mark, With The Next Request Of That Browser; An Answer That Never Arrived Is Given Again. From Then On A Login Only Notes "The Break Reported Before … Is Still The Same". Who Can Write Into The Log Alone Cannot Make A Break Known, Nor Hide One Behind Another. At Most 200 Names Are Kept; A Log With More Breaks Warns At Every Login (`settle`, `anchor` In `admin/server.mjs`). Tests `admin`: "A Break In The Log Is Warned About Once", "Nobody Can Hide A Break". Not Covered: Login File And Log Both Put Back To An Older State Together.

Backups Do Not Hold `data/` Itself, So The Login, History And Trash Are Not In Them; A Copy Of The Log Lies Beside Them. They Are Not Encrypted, Also Not In The Second Folder. The Full Copy (`tools/full-copy.mjs`, File `formdarpan-<date>.copy`) Is One Encrypted File With The Git History, The Newest Backup, The Log, `releases.jsonl` And The Programs And Text Files Of `08-Khoj/` (Which Is Not In Git), Also Without The Login; The Newest 8 Are Kept. The Password Is Not Stored Anywhere. Times In Names And In The Log Are UTC; Dates In Content Are India Dates. Restoring: [06-Security/04-backup-aur-wapsi.md](../06-Security/04-backup-aur-wapsi.md).

Not In This Folder: Half-Written Work Of A Post Or A Vacancy Lies In The Owner's Browser (`localStorage`, Key `adhura-kaam`, Only Under The Panel's Address) In Case The Power Goes. It Is Removed After A Successful Save, When The Owner Answers "Yes" To Throwing The Changes Away, When The Post Goes To The Trash, And At Logout. Closing The Page Keeps It; The Page "Today" Then Offers It. Test `vacancies-admin`: "Screen: Thrown Away Means Gone".

No Automatic Deletion Exists For History, Trash Or The Log.

## 8. Section 08 And 09 Items That Are Not Built

| Item | Why |
|---|---|
| Users, Roles, Sessions Table | One Owner, No Reader Accounts |
| Exams, Attempts, Results, Payments | No Mock Tests And Nothing Sold |
| Media Library And Uploads | Posts Link To The Original Notice; The Panel Has No Upload Route. A Table For Excel Is Sent As Text And Not Kept |
| Background Queue | Builds And Checks Are Started By The Owner |
| Notifications To Readers | Only A Telegram Channel Message, Sent By Hand |
| A Page For All Old Addresses In The Panel | The Panel Asks Only When A Published Post Goes (Section 4). Without An Answer Its Address Gives 404 After Publishing. Other Entries Of `content/pages/redirects.json` Are Written By Hand |
| Database Alerts | No Database |
| OpenAPI File | This Page Is The Inventory; The Only Client Is The Panel's Own Script |

## 9. Exam Calendar

`content/exams.json` Is `{ "v": 1, "items": [row] }`, Up To 500 Rows (`MAX_EXAMS` In `src/lib/exams.mjs`). Dates Of Coming Exams That Have No Full Post, Or Whose Post Does Not Say Everything. No File Is An Empty List. `v` Has Its Own Count (`EXAMS_SHAPE`), Apart From `SHAPE` In Section 1; A File Without It Counts As 1, Any Other Number Is Refused. Written By Hand; The Panel Cannot Edit It, But It Refuses To Take A Listed Site Away That A Coming Exam Needs (`needs`). Steps For The Owner: [04-Updates/06](../04-Updates/06-exam-calendar.md). Fields: `cleanExam()`. Checks: `checkExam()`.

| Field | Type And Limit | Rule |
|---|---|---|
| `id` | Slug | Required, Unique. The Jump Address Of The Line Is `#v-<id>` |
| `exam` | Text, 90 | Required. The Name People Search |
| `org` | Text, 120 | Required, Name Of The Body |
| `state` | Key Of `STATES` | Required |
| `from` | Date, Or Month `YYYY-MM` | Required. A Month Only When The Official Calendar Names No Day; The Page Then Says "Month Fixed, Date Still To Come", Or "Month Tentative" Where The Notice Is Tentative |
| `to` | Date, Month Or Empty | Last Day, Or Last Month ("May-June"). With A Day In `from` And Only A Month Here The Last Day Is Not Known: The Line Stays Until That Month Is Over And Says "Starts From" (`openEnd()`). Not Before `from`, Not Over 200 Days After It |
| `tentative` | `true` Or `false` | Required, Anything Else Is An Error. Shown As "(Tentative)" |
| `notice` | Address, 900 | Required. The Same Rules As `notice` Of A Vacancy: `https://`, Official Or Listed Host, Not On `UNSAFE`, No Short Link, No Dead Old Address |
| `noticeDate` | Date Or Empty | Day Printed On The Notice. Not In The Future; After `checkedOn` Is A Warning |
| `checkedOn` | Date | Required, Not In The Future. An Exam That Was Already Over On This Day Is An Error: The Year Is Wrong |
| `post` | Slug Or Empty | Our Post About This Exam. An Unknown One Gives A Warning And The Link To The Notice |
| `note` | Text, 160 | One Short Sentence For Readers, Or Empty |

Differences To The Vacancies: **A Wrong Row Stops The Build**, And All Wrong Rows Are Named With Their `id`; A Wrong Vacancy Is Only Left Out. Too Long Text Is An Error, It Is Never Cut. `from` More Than Two Years Ahead Is An Error.

- **Over.** `openExams()` Drops A Row At The Build After Its Last Day, Or After Its Last Month. A Row That Is Over Is Still Checked, Except For Its Link. An Exam That Runs Today Stands Under The Present Month.
- **One Line Per Exam.** `examLines()` Joins The Rows With The Exams Of Our Published Posts (`dates.examDate`). A Row Belongs To A Post When `post` Names It, When `id` Is The Slug Or The `exam` Of The Post, Or When The Post It Names Is About The Same `exam`. Each Post Gives Its Day To The One Row Nearest In Time, Whatever The Order Of The File. Same Day, Or A Day Inside The Month Of The Row: One Line, Linked To The Post; The Line Goes After That Day. Two Months In A Row May Mean "For So Long" Or "Some Time In These", So The Build Tells The Owner To Write The First Day And The Last Day Or Month When The Exam Goes On. Up To 30 Days Apart (`ONE_EXAM`): One Of The Two Is Out Of Date; The Page Shows The Day Of The Post Without The Note Of The Row, Or Nothing When The Post Says That The Exam Is Over, And The Build Warns Every Time. Farther Apart: Another Stage (Mains, Tier 2); The Row Keeps Its Own Day And The Post Has Its Own Line. A Row That Names A Post In Force Stays Although An Older Post Of The Same Exam Was Cancelled.
- **Sites That Want To Be Asked First** (`askFirst()`): Their Rows Stay Off The Live Site As Vacancies Do, With A Warning.
- `build()` Makes The List Once (`ctx.exams`), Because The Menu Of Every Page Asks Whether It Is Empty. Page: `examPage()` In `src/templates/pages.mjs`. Hidden From Search Engines Below Three Exams. `lastmod` In The Site Map Is The Newest `checkedOn`.

Tests: `exams`, And "Exam Calendar" In `realsite`.
