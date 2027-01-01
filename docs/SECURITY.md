# Security

For The Next Developer Or AI Session. Checked On 27 December 2026 Against Commit `5ff69dd` Of Branch `master-prompt`, Plus One Change To `tools/publish.mjs` That Was Not Yet Committed (Separate Memories For Prepared And Sent). What Batch `khep-2` Touched (Login, Password, Log, Backup Notice, List Of Official Sites, Source Rule, Full Copy) Was Read Again On Commit `9641282`. Covers Sections 11, 12 And 13 Of The [Requirement Source](MASTER_PROMPT.md).

**No Independent Professional Security Audit Has Been Done.** This Is A Self-Review Of The Source By An AI Session, Not A Penetration Test, A Certification Or A Claim Of ASVS Conformance. Likelihood And Impact Are Judgements, Not Measurements. The Site Is Not Online, So Nothing About The Live Host (TLS, Headers As Served, DNS, WAF) Is Verified.

**How To Read The References.** Code Is Cited As File And Function, Because Line Numbers Go Stale. Paths That Start With `src/`, `admin/`, `tools/` Or `tests/`, And `build.mjs`, `preview.mjs`, `site.config.json` And `package.json`, Are In `02-Website/`. A Test Is Cited As Test File And The Start Of Its Name: `auth`: "Sessions End" Is In `tests/auth.test.mjs`. A Cited Test Exists; Section 7 Says Which Ones Were Run Here.

Not Repeated Here:

| Subject | Where |
|---|---|
| Roles, Pages, Post And Vacancy Fields | [00-Yojana/04-dhaancha.md](../00-Yojana/04-dhaancha.md) |
| Whose Data Is Where, For How Long, How It Is Erased | [05-Legal/04-data-ka-naksha.md](../05-Legal/04-data-ka-naksha.md) |
| Panel Against OWASP ASVS 5.0.0, Point By Point | [06-Security/05-asvs.md](../06-Security/05-asvs.md) |
| Panel Routes And Files | [DATA_AND_API](DATA_AND_API.md) |

## 1. What Is Being Protected

### Assets

| Asset | Where | Why It Matters |
|---|---|---|
| Correct Notices, Dates And Official Links | `02-Website/content/`, `02-Website/official-domains.json` | A False Apply Link Can Send A Reader To A Fraud Site |
| Owner's Accounts: E-Mail, Domain, Cloudflare, GitHub, Google | Outside The Code; [Account List](../00-Yojana/03-khaton-ki-suchi.md) | Any One Of Them Can Replace Or Take Down The Site |
| Panel Login, One-Time-Code Secret, Telegram Token | `02-Website/data/admin.json` (Secrets Sealed By `seal` In `admin/auth.mjs`) | Control Of Content And Channel |
| Generator And Tools | `src/`, `tools/`, `admin/`, `build.mjs` | A Change Here Changes Every Page |
| Backups, Trash, Old Versions, Activity Log | `02-Website/data/`, Kept Out Of Git By `.gitignore` | Recovery And Evidence |
| Full Copy | USB Stick, Encrypted | Recovery When The PC Is Lost |

### Actors

| Actor | Can Do Today |
|---|---|
| Reader | Read Static Pages Only |
| Owner | The Only Panel User |
| Internet Attacker | Attack The Accounts, The Host, Or The Owner By Phishing; The Panel Is Not Reachable From Outside |
| Hostile Website Open In The Owner's Browser | Send Requests To Loopback Addresses |
| Malware Or Another Windows Account On The Owner's PC | Read Or Change Files Directly, Below The Panel's Checks |
| Holder Of An Expired Official Domain | Receive Readers From An Old Link |
| Finder Or Thief Of The USB Stick | Read The Daily Backups On It, Try Passwords On The Full Copy, Swap The Opener Program (V-14) |
| Ad Or Analytics Supplier, Once Switched On | Run Its Script On Some Pages |

### Attack Surface

| Entry Point | Exposure |
|---|---|
| Static Site | Not Online. No Server Code, Database, Login, Upload Or Comment |
| Admin Panel, Port 4700 | Loopback Only, Under Its Own Secret Host Name: `createAdmin` In `admin/server.mjs` |
| Local Preview, Port 4701 | Loopback Only, Read Only, Checks Host: `previewServer` In `preview.mjs` |
| Preview Of One Draft, Port 4702 | Same Server, Opened By The Panel Route `POST preview`. **Needs No Login**: Once Opened, Any Program On The PC Can Read That Draft Until The Panel Is Closed. Nothing Secret Is In It. If Another Program Already Sits On The Port, The Panel Gives No Address And Says So: The Answer To A Fresh Question Must Come From Its Own Server (`lookOpen` In `admin/server.mjs`). Proof: `admin`: "A Draft Is Not Opened When Another Program" |
| Table From Excel | Pasted Text, After Login Only: `compare` In `admin/server.mjs`, `readTable` In `src/lib/table.mjs` |
| Command Tools And `.bat` Files | Whoever Can Use The PC |
| Outgoing: Weekly Link Check | Opens Addresses Found In Content: `checkLinks` In `tools/check-links.mjs` |
| Outgoing: Daily Round Over The District Sites | Hosts From `district-sites.json` Only, Government Endings Only: `findNotices` In `tools/find-notices.mjs`. Says A True Program Name And Nothing About The Owner Or This Project |
| Outgoing: Telegram | One Fixed Host: Route `POST telegram` In `admin/server.mjs` |
| Outgoing: Comparing The Live Site | Our Own Address With Its `www` Name, Over Http And Https, Or A Trial Address On `pages.dev` Or `hostingersite.com`: `checkLive` In `tools/check-live.mjs` |
| Outgoing: Git Push And Fetch In `live/` | `publish` In `tools/publish.mjs`, `checkLive` |

### Trust Boundaries

```
Reader's browser  <--1--  Host (planned: Cloudflare)  <--2--  GitHub  <--3--  Owner's PC
                                                                              panel and tools
Owner's browser   --4-->  panel (loopback, HTTP)      --5-->  files in 02-Website
Panel and tools   --6-->  official sites, Telegram
```

1. Host To Reader: TLS And Headers. Not Live.
2. GitHub To Host: Whoever Controls GitHub Controls The Site.
3. PC To GitHub: The Scan And The Byte Comparison Sit Here.
4. Browser To Panel: Host, Origin, Session And CSRF Checks Sit Here.
5. Panel To Disk: The Panel Checks What Passes Through It, But Any Program With File Access Can Go Round It. `publish` Compares Fingerprints To Notice This.
6. Replies From Outside Are Untrusted; Control Characters Are Removed Before Display (`plain` In `src/lib/util.mjs`).

## 2. Threats

| Threat | Likelihood | Impact | Control | Test | Residual Risk |
|---|---|---|---|---|---|
| **A01 Broken Access Control**: Panel Functions Without Login, Path Traversal | Low | High | `handler` In `admin/server.mjs` Asks For A Session Before Any Route And Serves Only Named Routes; `isSlug` In `src/lib/util.mjs`; `VERSION_RE` And `TRASH_RE` In `admin/store.mjs` | `admin`: "Odd Addresses, Methods"; `vacancies-admin`: "Nothing Works Without A Login" | One User, So No Object-Level Rules. File Access Goes Round The Panel |
| **A01 CSRF And DNS Rebinding** From A Hostile Page | Medium | High | `handler`: Exact Host, Sec-Fetch-Site, Origin, JSON Only, CSRF Token, `SameSite=Strict` Cookie | `admin`: "Requests From Other Websites"; `harden`: "The Panel Answers Only Under Its Own Secret Name" | Low |
| **A01 SSRF** Through The Link Check | Low | Low | `viaFetch` And `runCurl` In `tools/check-links.mjs` Follow Redirects Only To The Same Or An Official Host; `publicUrl` In `src/lib/util.mjs` Refuses Bare IP Addresses And Home-Network Names | `links`: "A Link That Ends On Somebody Else's Site"; `safety`: "Addresses Of A Home Network" | A Public Name That Resolves To A Private Address Is Not Detected (V-06) |
| **Hostile Or Broken-Into District Site** Read By The Finder | Medium | Low | `page` In `tools/find-notices.mjs`: Https Only, At Most 5 Forwardings, Each Stop Official And Not On The List Of Taken-Over Names, 3 MB Per Page And 200 S Per Site; `src/lib/notices.mjs` Cuts And Cleans Text, The Panel Shows It As Text, Links Pass `safeLinks()` When Stored Notices Are Shown; Nothing Becomes A Vacancy Without The Form | `notices`: "Foreign Text And Addresses", "A Page Made To Keep Us Busy", "Only Links Of Official Sites" | A Forged Notice On A Real Government Site Looks Real; The Owner Reads It Before Use |
| **A02 Misconfiguration**: Missing Headers, Unfinished Settings Online | Medium | Medium | Headers Come From One File, `src/lib/headers.mjs`; `build` Refuses Placeholders And Empty Owner Details, And The Panel Does Not Let A Filled Name, Owner Or City Be Emptied (`POST settings`); `strictFiles` In `src/lib/strict.mjs` Refuses Changed Side Files | `core`: "Security Headers Are Strict"; `build`: "Live Build Refuses"; `safety`: "An Empty Owner, City Or E-Mail"; `strict`: "Hidden Redirects"; `admin`: "Name, Owner And City Cannot Be Emptied" | Host Settings Are Not Verified |
| **A03 Supply Chain**: Poisoned Package | Low | High | No Packages; `build` For Live Stops If Any Appear | `publish`: "Publishing Asks When Many Pages Vanish; Outside Packages Are Refused" | Node.js, Git, Windows And The Browser Are Trusted And Updated By Hand |
| **A03 Supply Chain**: Our Own Program Changed | Medium | High | `identity` In `tools/publish.mjs` Takes Fingerprints Of Programs, `.bat` Files And Policy Pages; `publish` Asks About A Change, Does Not Count A Yes Given While Only Preparing, And Refuses To Send A Program Whose Tests Have Not Passed | `publish`: "Publishing Asks When A Setting"; `safety`: "A Changed Program Is Asked About", "A Yes Given While Preparing Does Not Count" | The Checker And Its Records, The Note That The Tests Passed Included, Lie On The Same PC As The Files It Checks |
| **A04 Cryptographic Failures**: Stolen `admin.json` | Medium | High | Argon2id, 64 MiB, 3 Passes (`ARGON` In `admin/auth.mjs`); AES-256-GCM With A Fresh IV (`seal`). A Login Made Earlier Keeps Scrypt Until The Password Is Changed | `auth`: "A New Login Uses Argon2id", "File On Disk Holds No Readable Secret" | Guessing A Weak Password Offline Also Opens The One-Time-Code Secret, Which Is Sealed With The Password Key |
| **A05 Injection**: XSS From Content | Medium | High | `html` And `esc` In `src/lib/util.mjs` Escape By Default; `md` In `src/lib/markdown.mjs` Escapes First; `strictCsp`; Allow-List `TAGS` In `src/lib/strict.mjs` | `pages`: "Hostile Text In Every Field"; `core`: "Text From A Post Can Never Become HTML"; `publish`: "The Scan Finds Every Kind Of Planted Code" | Weaker CSP On Ad Pages If Ads Go Live (V-04) |
| **A05 Injection**: Commands | Low | High | `run` In `admin/server.mjs`: Fixed Program, `shell: false`; Only A 12-digit Hex Code Is Passed On | `admin`: "Going Live Asks The Owner" | Low. No Database, So No SQL Injection |
| **A05 Injection**: Formulas In The Excel File | Low | Medium | `cell` In `src/lib/table.mjs` Puts An Apostrophe Before A Cell That Starts Like A Formula | `vacancies-admin`: "Table For Excel: Every Field Comes Back Unchanged" | Low |
| **A06 Insecure Design**: Fake Or Look-Alike Official Link | Medium | High | `MUST_BE_OFFICIAL` And `officialKind` In `src/lib/taxonomy.mjs`, Used By `checkPost` And `checkVacancy`; A Post Needs At Least One Source On An Official Or Listed Site (`checkPost`); Endings That Anybody Can Buy Under (`co.in`) And Hosts Where Anybody Can Put Up A Page, Form Or File (Google Docs, Telegram, `github.io`, Amazon Storage And The Like, With Every Name Below Them) Are Refused By The Panel And Again By The Build, Should One Stand In The File (`sharedHost` In `src/lib/content.mjs`); `publish` Asks About New Outside Sites | `core`: "Official Address Check Cannot Be Fooled", "A Private Site Alone Is No Source"; `admin`: "A Checked Site Can Be Taken Out Again", "Hosts On Which Anybody Can Publish", "The Build Stops When Such A Host"; `publish`: "Publishing: Clean Site Goes" | The List Of Such Hosts Is Our Own And Cannot Be Complete. The Build Asks It Only While Checking A Published Post. A Human Can Approve A Wrong Site, And An Approved Host Is Remembered. A Wrong Entry Can Be Taken Out In The Panel (`POST domain-remove`), Once No Published Post Or Open Vacancy Needs It |
| **A06 Insecure Design**: A Wrong Bulk Change Or Import | Medium | Medium | Compare First, Right Count Needed, All Or Nothing, Backup Before It, Undo: `together` And `compare` In `admin/server.mjs`, `manyVacancies` And `undoMany` In `admin/store.mjs`. The Server Names The Site Of The Notice And Of The Form For Every New Line, And Marks One That Is Neither Official Nor On The Checked List (`sites`) | `vacancies-admin`: "Many Rows At Once", "Excel To The List", "Screen: Every New Line Of A Table" | A Wrong Value The Owner Confirms Is Saved |
| **A06 Expired Or Moved Official Domain** | Medium | High | `checkLinks`, Started By Hand Once A Week; `MOVED` In `src/lib/taxonomy.mjs` | `links`: "A Link That Ends On Somebody Else's Site", "Old Addresses Are Refused" | Harm Between Two Checks |
| **A07 Authentication Failures**: Guessing, Credential Stuffing | Low | High | Password And One-Time Code, Lock From The Fifth Failure, A Code Works Once: `prove` In `admin/auth.mjs`, The Same Check For The Login And For Changing The Password; `verify` In `admin/totp.mjs` | `auth`: "Login Needs Both Password And Code", "Repeated Guesses Lock The Login", "A New Password Needs The One-Time Code Too" | Someone At The PC Can Reset The Login (V-07) |
| **A07 Session Hijacking** | Low | High | 15 Minutes Idle, 8 Hours Total (`session`); A New Login Ends The Older One (`login`); Only The Hash Of The Id Is Kept (`start`); `__Host-`, Secure, HttpOnly Cookie | `auth`: "Sessions End By Themselves", "Login Needs Both Password And Code" | Malware In The Browser |
| **A08 Integrity Failures**: Extra Or Changed File In What Is Sent | Low | High | `scanFiles` Before Writing; `compareTree` Before And After The Push; Hooks Off (`SAFE` In `tools/git.mjs`); `plantedIn` Stops On Foreign Git Settings, Also Before The Live Check Starts Git | `publish`: "Real Git: Hooks And Hidden Files", "What Git Sends Is What Was Checked"; `safety`: "A Sending That Fails", "A Second Git Settings File" | `plantedIn` Accepts Only The Settings Our Own Setup Writes |
| **A08 Crafted Backup** | Low | High | `readBackup` And `checkFiles` In `admin/store.mjs`: Fingerprint, Name List, Shape, Data Version | `harden`: "Restore Refuses An Empty, Half Or Damaged Backup", "A Network Folder In The Settings File" | The Fingerprint Of A Daily Backup Finds Damage, Not Forgery: It Has No Key. The Full Copy Is Authenticated By Its Password (`unseal` In `tools/full-copy.mjs`) |
| **A09 Logging And Alerting Failures** | Medium | Medium | Chained Log (`log` In `admin/store.mjs`); Its End Is Kept In The Encrypted Login File (`anchor` In `admin/server.mjs`); Refused Requests Are Logged, At Most 20 An Hour (`stopped`; Wrong Names Apart, `strayed`), And So Are Tries That Failed Because The Login File Could Not Be Written (`halted`); Tries During A Lock Give One Line At The First And One With Their Number Afterwards (`failed`, `heldEnd`); Wrong Codes Of The First Set-Up Are Logged Too (`guess`), Those From The Window At Most 11 Lines Per Start | `harden`: "A Cut, Replaced Or Deleted Activity Log"; `admin`: "Refused Requests Are Written Down", "Tries During A Lock" | No Automatic Alert; A Wrong Host Is Not Logged (V-08) |
| **A10 Exceptional Conditions**: Half-Finished Build, Damaged File | Medium | Medium | `build` Makes All Pages In Memory First; `writeSafe` Replaces Panel Files By Rename; If The Login File Cannot Be Written, The Record From Before Goes On Counting And The Owner Is Told (`put` In `admin/auth.mjs`); A Failed Backup Stays On The First Page (`backupTrouble` In `admin/store.mjs`); What The Computer Itself Reports Shows Only A Number (`ours`, `handler`); If Only The Log Line Or Its Mark Cannot Be Written, The Finished Work Is Answered As Done, With A Separate Notice (`asides`) | `build`: "The Build Stops Instead Of Publishing"; `vacancies-admin`: "A Damaged Or Full File"; `admin`: "The Same Message Goes To Telegram Once", "A Backup That Did Not Reach The Second Folder", "Work That Is Done Is Never Answered As", "Login And A New Password Succeed With A Log That Is Locked", "What The Computer Itself Reports"; `auth`: "When The Login File Cannot Be Written" | A Post That Breaks A Rule Stops The Whole Build; The Old Site Stays |
| **Clickjacking** | Low | Medium | `frame-ancestors 'none'` In `strictCsp`, `ADS_CSP` And The Panel's `CSP` | `core`: "Security Headers Are Strict"; `admin`: "Odd Addresses, Methods" | Low |
| **Account Takeover Or Phishing Of The Owner** | Medium | High | Written Steps: [First Security Steps](../06-Security/01-shuruaati-suraksha.md) | None Possible In Code | Whether These Are Done Is Not Verified |
| **Hacked Host Serving Other Pages** | Low | High | `checkLive` Asks For Each Page In Four Ways And Compares GitHub With What Was Sent; Started By Hand | `publish`: "Live Check: Same Site Passes", "Live Check: A Page Shown Only To Google" | Ten Random Pages Per Run, Besides Home, Privacy And All Files That Are Not Pages; A Page Added Only At The Host Under A New Address Is Not Found |
| **DDoS, Scraping, Bots** | Medium | Medium | Static Files Only. Protection Is Left To The Planned Host | None | Not Verified. `robots.txt` Is Only A Request |
| **Malicious Upload** | None | - | No Upload Exists. The Photo Tool Works Inside The Browser (`src/assets/photo.js`) | None | - |
| **Malware On The Owner's PC** | Medium | High | Separate User, Updates And Folder Lock Are Owner Steps In [06-Security/01](../06-Security/01-shuruaati-suraksha.md) | None Possible In Code | Updates And Folder Lock Done On 27 December 2026 (V-09); The Separate User Is Not Set Up. Still The Largest Remaining Risk |

### OWASP API Security

The Only API Is The Panel's Local One.

| Risk | State |
|---|---|
| Object, Function And Property Authorization | One Owner Has Every Right. Unknown Fields Are Dropped By `cleanPost` And `cleanVacancy` |
| Resource Consumption | Body Limit 600 KB; 4 MB For A Table, Only After Login (`MAX_BODY`, `MAX_TABLE`); 1,000 Rows In One Step (`MANY`); Request Time Limits In `createAdmin`; Child Programs Stop After 3 Minutes (`run`). No General Rate Limit After Login |
| Inventory | All Routes Are In The Object `api` In `admin/server.mjs`, Except `hello`, `setup-start`, `setup-finish`, `login` And `logout`, Which Are In `handler` |
| Third-Party API | Telegram Only: Fixed Host, No Redirects, 15-second Limit |

## 3. ASVS 5.0

The List Is [06-Security/05-asvs.md](../06-Security/05-asvs.md): Version 5.0.0, Level 1, For The Panel, Chapters V1, V2, V3, V6, V7 And V8. Its Result Is **43 Points: 35 Yes, 4 Partly, 0 No, 4 Not Applicable**; The Table Was Recounted For This File And Matches. Partly Met Are 6.2.4, 6.2.5, 6.2.8 (The Last Two On Purpose) And 3.4.1. **No Level Is Claimed**, Because 15 Level 1 Points In Other Chapters Have Not Been Compared.

V6 After Batch `khep-2`: 6.2.3 Asks For The Old And The New Password, And Here Also For The One-Time Code. 6.2.4 Stays Partly Met: Weak Passwords Are Refused By Rules And By Our Own Word Lists, Not By Comparing With The 3,000 Most Common Ones (V-13). 16.3.1 (Level 2, Outside The Count) Is Met Now: Failed Logins, Tries During A Lock And Wrong Set-Up Codes Are Logged.

What Is Known About The Chapters That List Leaves Out. This Is An Overview, Not A Point-By-Point Comparison:

| Chapter | State | Gap |
|---|---|---|
| V4 API And Web Service | Panel Only. Host, Method And Content Type Checked In `handler`. No GraphQL Or WebSocket | None Known |
| V5 File Handling | No Upload. Fixed File Names, Restore Checks In `checkFiles`; Table Import Takes Text Only | None Known |
| V9, V10 Tokens, OAuth | Not Used | - |
| V11 Cryptography | Standard Node Functions, Secure Random, Constant-Time Compare: `admin/auth.mjs`, `tools/full-copy.mjs`. A Node.js Without Argon2id (Before 24.7) Is Told So Before A Try Is Counted Or A Password Asked (`oldNode`, `needArgon`); There Is No Weaker Second Method For The Full Copy. Proof: `auth`: "A Node.js Without Argon2id", `publish`: "The Full Copy On A Node.js Older Than 24.7"; Both Only Imitate The Old Version | No Crypto Inventory Apart From Section 2 |
| V12 Secure Communication | `build` Requires Https For The Live Address; HSTS Rises In Steps (`HSTS` In `src/lib/headers.mjs`) | TLS Not Verified. The Panel Is Plain HTTP On Loopback |
| V13 Configuration | `build` For Live Refuses Unfinished Settings; Secrets Kept Out Of Git, Checked By `safety`: "No Key, Password File" | Host Settings Not Verified |
| V14 Data Protection | [Data Map](../05-Legal/04-data-ka-naksha.md) Exists; Panel Replies Are Not Stored (`no-store`); Private Tools Are Not Kept Offline (`NEVER` In `src/assets/sw.js`) | V-10 |
| V15 Secure Coding And Architecture | No Packages; Builds And Releases Run One At A Time (`building` In `admin/server.mjs`) | No CI. Node.js Is Not Pinned: `>=24.7` In `package.json`; Each Release Records The Version It Ran On |
| V17 WebRTC | Not Used | - |

Beyond Level 1: Changing The Password Asks For The Old Password And The One-Time Code Or A Recovery Code (`changePassword`), Counts Wrong Tries With Those Of The Login, And Ends All Sessions. Outside Scripts For Ads And Analytics Carry No Integrity Hash (`src/templates/layout.mjs`); Both Are Off.

## 4. Vulnerability Register

Only Items Found In The Code Or Already Written In Our Guides. No CVE Is Recorded: Gitleaks And Semgrep Ran On 27 December 2026 ("Outside Scanners") And Named None, And There Are No Packages That Could Carry One. "Reproduced" Means Shown With A Small Script In A Temporary Folder On 27 December 2026.

**Fix By** Names A Milestone, Not A Date: The Milestones Are Proposals, And The Owner Has Not Set Dates.

| ID | Item | Severity | Evidence | Mitigation Until Fixed | Fix | Fix By | Status |
|---|---|---|---|---|---|---|---|
| V-01 | Four Of Our Own Page Addresses Were Not Reserved; A Post With Such A Slug Stopped Every Build | Low | Reproduced Before The Fix | - | `RESERVED` In `src/lib/content.mjs`. Proof: `safety`: "The First Part Of Every Page Address Of Our Own Is Reserved" | Done | **Fixed** |
| V-02 | Git Settings Planted In `live/` Through `config.worktree`, `pushurl` Or A `.git` That Points Elsewhere Were Not Noticed | Low (Needs Write Access To The Folder, Which Already Allows Changing Our Tools) | Reproduced Before The Fix | - | `plantedIn` In `tools/git.mjs`, Used By `publish` And `checkLive`. Proof: `safety`: "A Second Git Settings File Or Another Push Address" And "A Sending That Fails" | Done | **Fixed**; The List Of Bad Settings Became A List Of Allowed Ones, See V-12 |
| V-03 | Restoring A Backup While The Panel Was Open Broke The Log Chain And Gave A False Tampering Alarm | Low | Reproduced Before The Fix | - | `tools/restore.mjs` Stops If `panelOpen` Finds The Panel. Proof: `safety`: "Restoring Sees An Open Panel" Covers `panelOpen`; That The Command Obeys It Was Only Read | Done | **Fixed** |
| V-04 | If Ads Go Live, Post Pages Get A CSP Without A Script List, So CSP No Longer Limits Scripts There | Medium When Ads Are On; None Today | `ADS_CSP` In `src/lib/headers.mjs`; `ads.mode` Is `off` In `site.config.json` | Pages Without Ads Stay Strict: `headersFor` | None With Ready-Made Pages; Reasons In [Research 06](../01-Research/06-security-research.md) | Decide Before Ads Are Switched On | Accepted In The Design |
| V-05 | The Program Fingerprint Left Out `preview.mjs`, `package.json` And The `.bat` Files | Low | Found By Reading | - | `identity` In `tools/publish.mjs`. `publish`: "Publishing Asks When A Setting" Proves The Question For A File In `src/`; For These Files It Was Only Read | Done | **Fixed** |
| V-06 | The Link Check Opened Private Network Addresses Found In Content | Low (The Owner Writes The Content) | Found By Reading | Read Links Before Publishing | `publicUrl` In `src/lib/util.mjs`. Proof: `safety`: "Addresses Of A Home Network". Public Names That Resolve To A Private Address Are Still Opened | Done | **Fixed**; The Rest Accepted |
| V-07 | Anyone Using The Owner's Windows Session Can Reset The Panel Login Without The Old Password | Medium | `admin/reset-login.mjs` | Screen Lock; A Reset Is Logged And Does Not Open The Sealed Secrets | None Without Losing Recovery | - | Accepted By Design |
| V-08 | Log Gaps: Requests With A Wrong Host Are Not Logged; The Number Of Tries During A Lock Is Lost If The Panel Window Is Closed Before The Lock Ends; Work Done While The Log File Cannot Be Written Leaves No Line, Only A Notice On The Screen; No Alert Is Sent; The Log Is Not In The Daily Backup | Low | `handler` In `admin/server.mjs`, `backup` In `admin/store.mjs` | A Changed Log Is Reported At Login; The Full Copy Holds The Log | Refused Cross-Site And Wrong-CSRF Requests, Tries During A Lock And Wrong Set-Up Codes Are Logged. Since 27 December 2026 Also: A Request Under A Wrong Host, Without The Foreign Name And With 20 Lines An Hour Of Its Own; Tries During A Lock At The 1st, 10th, 100th And So On, So That A Closed Window Loses Little; A Copy Of The Log Beside Every Daily Backup, Also In The Second Folder. Proof: `admin`: "A Request Under A Wrong Name", "Tries During A Lock And Wrong Codes", "Refused Requests Are Written Down". Left: Work Done While The Log File Cannot Be Written Has Only A Notice On The Screen; No Alert Is Sent; Lines After The Last Logged-In Request Can Be Cut Off While The Panel Is Closed | Done | **Fixed** But For The Named Rest, Accepted |
| V-09 | Owner's PC: Missing Windows Updates, And Every Windows Account Can Change The Project Folder | High | Found On 26 December 2026: [06-Security/01](../06-Security/01-shuruaati-suraksha.md), Parts 1 And 3. Rechecked On 27 December 2026: Build 19045.7943 With KB5143583, And Only The Owner's Account, SYSTEM And Administrators Have Rights | Steps In That Guide | Owner | Done | **Closed** On 27 December 2026; Updates Are Looked At Monthly |
| V-10 | Daily Backups Are Plain JSON, Also In The Second Folder On The USB Stick | Low (Content And Settings, Not The Login) | `backup` In `admin/store.mjs` | Keep The Stick Locked Away | The Weekly Full Copy Is Encrypted: Argon2id And AES-256-GCM In `tools/full-copy.mjs`. Proof: `publish`: "The Locked Full Copy". The Plain Daily Copy Is Accepted: It Holds Content That Is Or Will Be Public, Settings And The Activity Log, Never The Login, A Key Or A Token (`admin`: The Copies Are Searched For Them). The Panel No Longer Proposes Google Drive For It, Only A Stick That Is Locked Away | Done | Accepted On 27 December 2026 |
| V-11 | Links In Posts To Plain `http://` Official Pages Are Allowed With A Warning, So The Target Page Can Be Altered On The Way | Low | `checkPost`. No Link, Source Or Vacancy Row In `content/` Uses `http://` Today | Prefer Https; Vacancy Rows Require It (`checkVacancy`) | Owner's Decision Per Link | - | Accepted |
| V-12 | A `[protocol]` Section Or An `ext::` Address In `live/.git/config` Could Make Git Start Another Program, And A Changed Address Was Not Noticed | Low (Same Access As V-02) | Reproduced Before The Fix | - | `GIT_ALLOW_PROTOCOL` In `runGit` Allows Only Https And Local Folders; `plantedIn` Refuses The Section; `publish` Asks When `originOf` Differs From The Last Sending. Proof: `safety`: "Git Speaks Only Https ...", "A Sending That Fails ...". Two Section Names On One Line And A Second `url` Got Past It Until The Final Audit; Now Only The Settings Of Our Own Setup Are Accepted (`audit`: "Only The Settings Of Our Own Setup") | Done | Fixed |
| V-13 | A New Password Is Not Compared With The 3,000 Most Common Passwords (ASVS 6.2.4). Rules And Our Own Lists Stand In: 70 Common Words, About 950 Names, Places, Gods, Slogans And Exam Words In Two Scripts, Rows Of Keys, Also Two Rows Taken In Turn (1a2s3d), Counting In Latin And Hindi Digits, Repeated Pieces And Blocks Of One Sign, And About 390 Well-Known Phrases, Also With Digits Put Between The Words, In Two Scripts ("Correcthorsebatterystaple", "Maytheforcebewithyou", And The First Words Of A Well-Known Hindi Patriotic Song; `PHRASES`). The New Password May Not Be The Old One. No Outside List Of Leaked Passwords Is Used | Low (12 Characters, One-Time Code And Lock Also Apply) | `COMMON`, `PHRASES`, `NAMES`, `NAMES_HI`, `WALKS` And `passwordProblem` In `admin/auth.mjs`; Probe On 27 December 2026. `auth`: "Weak Passwords Are Refused By Kind", "Names, Gods, Slogans", "A Well-Known Phrase Is No Password", "The Old Password Is No New One" | Four Or Five Unrelated Words Of Your Own | Add An Outside List; It Is A File From The Internet, So The Owner Decides | When The Owner Wants It | Partly Fixed |
| V-14 | The Program That Opens The Full Copy Lies Unprotected Beside It On The USB Stick. Someone Who Had The Stick Could Swap It And Learn The Password When It Is Next Used | Low | Found By Reading: `fullCopy` In `tools/full-copy.mjs` Writes `kholne-wala` | Keep The Stick Locked Away. After It Was Out Of Your Hands, Open The Copy With The Program On The PC, Or From Another Trusted Copy | Since 27 December 2026 Every Copy Prints A Fingerprint Of The Opener For The Paper With The Password; A Line Of PowerShell In 06-Security/04 Gives The Same On A New Computer, Before The Password Is Typed. The Next Copy Compares The Opener On The Stick With Our Own Note (`openerMark`, `openerChanged`), Says So When It Was Changed, And Names Strangers In Its Folder. Proof: `publish`: "The Program That Opens The Copy Has A Fingerprint". All Openers We Ever Put On A Stick Are Known, So Two Sticks In Turn Give No False Alarm. On A New Computer The Line Is Needed From The Printed Guide: The Owner Prints It Once And Compares The 20 Signs In Person | Done | **Fixed**; On A New Computer Only With The Printed Page |
| V-15 | A Break In The Activity Log That Is Already There (Cut While The Panel Was Open, Or Half A Line After A Power Cut) Is Warned About Again At Every Login, So A Second Cut Would Look Like The First | Low | Reproduced On A Copy: 1, 2 And 3 Warnings In Three Logins | - | A Break Is Named By The Two Lines It Lies Between; Names Already Told Lie Encrypted In The Login File. A New Break Is Told As New, On The Screen Too, A Known One Only Noted. Tested As New: A Line Taken Out Right Before Or After The Old Break, Far Away From It, A Rewritten Beginning, A Copy Of The Old Break. Proof: `admin`, Tests About The Breaks Of The Log | Done | **Fixed** |

Rule From The Requirement Source: An Open Critical Or High Item That Can Be Exploited Blocks Launch. V-09 Blocked The Launch Until 27 December 2026; It Is Closed. Record A New Item With Evidence, Severity, Mitigation, Milestone And Status; Do Not Delete Closed Ones.

### Outside Scanners

Run On 27 December 2026 On This Computer, After The Owner's Yes To The Downloads. Both Programs Lie Outside The Project; Nothing Was Sent To A Service (Semgrep With `--metrics=off`; Only Its Rules Were Fetched).

| Scanner | On What | Result |
|---|---|---|
| Gitleaks 8.30.1 (Checksum Compared) | All 129 Commits Of All Branches, 8.2 MB | 5 Hints, All False: Twice The Words "Auth.js/managed Auth, S3-compatible" In The Master Prompt, A Made-Up Test Value (`0123456789ab`), Twice A Public Notice Address Of A Kerala Court Whose `token` Is Only The File Name In base64 |
| Semgrep 1.190.0, Rules `javascript`, `nodejs`, `xss`, `security-audit`, `owasp-top-ten`, `secrets` | `src`, `admin`, `tools`, `build.mjs`, `preview.mjs` At `fe305e3`, 65 Files | 6 Hints, All False: Five Times "Starts Another Program" (`spawn` In `admin/server.mjs` And Four Checking Tools: `shell: false`, A List Of Arguments, Programs Named In The Code), Once "Value Next To A Script Tag" (`layout.mjs`: The Name Of The Site, Escaped By `html`) |
| CodeQL On GitHub, 1 January 2027, And Since Then For Every Changed Program And Every Monday | The Whole Repository At `c31adad` | 32 Hints. Those Of The Site, The Panel And The Library Were Read One By One. **Real:** `BARE` In `src/lib/notices.mjs`, A Pattern Whose Time Doubled With Every "11kb" In The Text Of A Foreign Page (Repaired, Test "A Page Made To Keep Us Busy"). **Small, Repaired:** The Order Of Decoding In `src/lib/scan.mjs`. **False:** SHA-256 In `admin/store.mjs` (A Fingerprint Of Files, The Login Uses Argon2id), The Link In `finder.js` (Starts With Our Own Page), The Quotes In `headers.mjs` (Our Own Fixed Text), `check-*.mjs` And `speed.mjs` (They Listen Only To The Browser They Started). Tests And One-Time Scripts Of `08-Khoj/` Are Left Out Of Later Runs; Their Hints Were Not Read One By One. On The Same Day Nine Of The Eleven False Ones Were Made Impossible In The Code Itself (The Answer Of The Browser Is Only Called When It Is A Function, Text Goes Into Addresses And Quotes Escaped). Two Stay: `store.mjs` (The Scanner Takes The Name `passwordProblem` For A Password; That Function Returns Only Fixed Sentences, And Only Those Could Reach The Log) And `speed.mjs` (Our Own Fixed Selectors). Both Were Closed On GitHub As False, With The Reason, After The Yes Of The Owner |

Repeat Both Before A Release That Changes `admin/` Or `src/lib/`.

### Scans Not Done

OWASP ZAP, SSL Labs, SecurityHeaders: No Run Is Recorded In The Repository. ZAP Needs Java And A Download Of Its Own; The Panel Answers Only On 127.0.0.1 And The Site Has No Server Program. SSL Labs And SecurityHeaders Need The Live Site. Dependency And Container Scanners Have Nothing To Scan. The Project's Own Scan (`scanFiles`, `strictFiles`) Checks Finished Pages; It Is Not A Source-Code Scanner. The Test `safety`: "No Key, Password File Or Dangerous Call" Looks For Keys And Dangerous Calls In Tracked Files And For Secret File Names In The Git History; Since 27 December 2026 It Also Searches The Contents Of All Old Versions (142 Commits, 12 MB, 0 Findings) For Private Keys, Tokens Of The Usual Companies, Bot Tokens (Also Inside An Address), Sealed Passwords And One-Time-Code Secrets. The Owner's Own E-Mail Address And Phone Number Are Not In The History (Looked For By Hand On That Day).

## 5. Privacy And Legal

What Is Stored, By Whom, For How Long And How It Is Erased: [Data Map](../05-Legal/04-data-ka-naksha.md). In Short, There Are No Reader Accounts, Comments Or Uploads, And Analytics And Ads Are Off. Controls In The Code:

- What The Site Keeps In The Browser Must Be Named On The Cookie Page. Test `pages`: "What The Site Keeps In The Browser".
- The Search Box Sends Its Words In The Page Address, So The Host Will See Them. Filters On The Vacancy List Stay Behind `#` And Are Not Sent (`src/assets/list.js`).
- Only The Site Name Is Passed On As Referrer: `securityHeaders` In `src/lib/headers.mjs`.
- The Policy Text Follows The Ad And Analytics Settings (`build`). Publishing Stops If The Policy Changed But Its Date Did Not. Test `publish`: "Publishing Stops When The Privacy Policy Changed".
- Consent, Age And Payment Records Are Not Built, Because No Such Data Is Collected.

Legal Steps And Complaints: [Before Launch](../05-Legal/01-launch-se-pehle.md), [Complaints](../05-Legal/02-shikayat-aaye-to.md), [Legal Research](../01-Research/05-kanoon-copyright-privacy.md). Compliance With Indian Privacy Law Has Not Been Confirmed By A Lawyer.

## 6. Backup, Recovery And Monitoring

What Is Copied, How Much Can Be Lost, And How To Restore: [06-Security/04](../06-Security/04-backup-aur-wapsi.md). Routine Checks And How Long Records Are Kept: [06-Security/02](../06-Security/02-niyamit-jaanch.md). For Developers:

- A Backup Is Made When The Panel Starts And At Login If None Exists For That Day (`daily` In `admin/server.mjs`), Before An Import, A Bulk Change, Clearing Old Rows And Every Sending, And By Hand. The Newest 20 And The First Of Each Of The Last 60 Days Are Kept (`backup` In `admin/store.mjs`).
- The Result Of The Last Backup Is Kept In `data/backup-last.json` And Shown On The Page "Today": In Red Words While The Backup Here Or In The Second Folder Failed, Until A New Copy Arrives There. A Second Folder That Is Not Plugged In Is No Fault; A Calm Reminder Comes After More Than 8 Days Without A New Copy (`COPY_DAYS`, `backupTrouble` In `admin/store.mjs`). An Address In The Network Is Never Opened. The Second Folder Must Be A Full Address Outside The Project Folder (`badPlace`), Asked When The Settings Are Saved And Again At Every Backup. A Finished Full Copy Notes Its Day Itself (`fullCopy`), So The Reminder Ends Without The Panel Being Open. Proof: `harden`: "A Network Folder For Backups Is Never Opened"; `admin`: "The Second Place For Backups"; `publish`: "A Finished Full Copy Is Noted At Once". Tried With Folders, Not With A USB Stick.
- The Full Copy Uses The Same Password Rule (`passwordProblem`). It Is Read Back Before It Gets Its Name, And Holds The Log And The List Of Sendings (`collect`, `fullCopy`).
- Trash And Old Versions Stay On The PC Only; They Are In Neither The Daily Backup Nor The Full Copy.
- Restore Is Tested By `publish`: "Restore: Looks Without Touching", `harden`: "Restore Refuses", And `publish`: "The Locked Full Copy". A Timed Rehearsal On A Second Computer Is Not Recorded.
- Uptime Alerts Are An Owner Step In [03-Hosting/05](../03-Hosting/05-email-dns-aur-nigrani.md); Not Set Up, Because The Site Is Not Live.
- Failover To A Second Host: Not Built.

## 7. Evidence For This Review

- Read: Panel, Login, Store, Publishing, Git, Live Check, Link Check, Restore, Full Copy, Headers, Scan, Build And The Cited Tests.
- Run On 27 December 2026 With Node v26.15.1, All Passed: Test File `auth` (10 Tests); In `safety` The Four Tests That Prove V-01, V-02, V-03 And V-06 And The Two About Changed And Untested Programs; In `admin` "Refused Requests Are Written Down".
- Run: The Script For V-12, In A Temporary Folder.
- Run Again On 27 December 2026 For Batch `khep-2`, On Commit `bba29dd`: All 227 Tests Passed.
- Not Run In The First Review: All Other Tests. The Lead Session Reported All 166 As Passed, Before The Uncommitted Change Named At The Top. Run Them With `02-Website/3-sab-test-chalayen.bat`.
- The Admin Server And The Real Publish Command Were Not Started, And `02-Website/data/` Was Not Read.

## 8. Reporting A Weakness

- The [Contact Page Source](../02-Website/content/pages/contact.md) Has A Security Section That Asks For Private Reporting Before Publication.
- `build` Writes `security.txt` Once `securityEmail` In `site.config.json` Is Set. The Address (contact@formdarpan.com) Is Filled In Since 27 December 2026, But The Mailbox Works Only When The Domain Exists, So The Working Way Until Then Is GitHub: Private Vulnerability Reporting Is Switched On In `programsunil/FormDarpan` (Security, "Report A Vulnerability"; Looked At On 1 January 2027). What Stops A Sending Before That Is The Question To The Name Servers (`tools/publish.mjs`).
- No Bug Bounty And No Promised Reply Time For Security Reports. The Owner Should Decide One Before Launch.
- Handling A Report: Record It In Section 4, Reproduce It On A Copy, Fix It, Add A Test That Fails Without The Fix, Publish, Run The Live Check, Then Tell The Reporter.

## 9. Incidents

Follow The Printed Page, In Its Order: **[06-Security/03, "If Hacked"](../06-Security/03-hack-ho-jaye-to.md)**. It Covers The First 15 Minutes, Evidence, Accounts, Reporting To CERT-In, Clean-Up And Fake Sites.

For The Developer Helping The Owner:

1. Do Not Delete Anything. Copy `02-Website/data/` And `02-Website/live/`, Including `live/.git/`, To Separate Media First.
2. Do Not Publish From A PC Under Suspicion. The Fingerprints Are Stored On That PC And May Be Changed Too. Do Not Run Git By Hand Inside A Suspicious `live/`: Its Settings Can Start Programs. Our Own Tools Are Protected (V-12), A Git Window Is Not.
3. From A Clean PC, Compare The Program With Git History And The Last Full Copy, Then Run The Live Check. `data/releases.jsonl` Says What Was Sent And When.
4. "The Log Chain Is Broken": First Ask Whether A Backup Was Restored With The Panel Open By A Version From Before The V-03 Fix. If Not, Treat It As An Incident.
5. Afterwards Write Down The Cause, Add It To Section 4, And Add A Test.

## 10. Update This File When

- The Site Goes Live (Verify TLS, Headers, DNS, `security.txt`);
- Ads Or Analytics Are Switched On;
- Login, Panel Routes, Publishing Or Backups Change; Update [The ASVS List](../06-Security/05-asvs.md) With It;
- A Second User, A Public Form Or Any Package Is Proposed. Each Of These Changes The Threat Model.
