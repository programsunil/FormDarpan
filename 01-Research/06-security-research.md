# Security Research: How Such A Website Gets Hacked And How To Make It A Very Hard Target

Date: 26 December 2026. This Report Is Only For Defence. It Does Not Teach How To Attack.

How To Read: Numbers Like [1], [2] Are Linked To The List Under `## Sources` Below. [Check-1] To [Check-7] Are The Tests We Did Ourselves From This Same Computer; Their Details Are There Too. Where "Our Opinion" Is Written, It Is Our Conclusion, Not A Claim Of Any Source.

## The Straight Point

- **The Biggest Decision Is Right: Keep A Static Site.** A Static Site Means Ready-Made HTML Pages, Behind Which There Is No Login Page And No Database On The Internet. In 2025, 11,334 New Weaknesses Were Found In The WordPress World, Of Which 91% Were In Plugins (Parts Added On Top) [1]. We Will Not Have Plugins At All, So This Whole Road Gets Closed.
- **Now The Weakest Link Is Not The Website But The Owner's Computer And Accounts.** In Many Big Campaigns Of 2025 The Attacker Broke Nothing, He Logged In With Real Stolen Passwords [4]. The Most Windows Computers Infected With The Password-Stealing Lumma Malware Were Found In India [11]. **And Windows 10 On This Very PC Is Still Stopped At The May 2026 Update** [Check-7]. This Is The First Thing To Fix Before Launch.
- **Put A Passkey Or Hardware Key On The Domain, Cloudflare, GitHub And Google Accounts.** SMS OTP Is The Weakest Method, And Only A passkey/security Key Properly Stops Phishing (Cheating Through A Fake Page) [14].
- **SEO Spam Is Second Among The Most Common Results Of Being Hacked (35.2%); Malware Is First (41.5%) [4].** SEO Spam Means Pages Like Gambling Hidden In Your Site. In 2025 GoDaddy Found SEO Spam On 328,490 Sites, And Gambling Spam Went Ahead Of Japanese Spam For The First Time [4]. Government Portals Of India Have Also Been Victims Of It [5][6][7].
- **There Is A Real Problem With A Strict CSP Along With AdSense.** CSP Is The Header That Tells The Browser Which Script Will Run. Google Supports Only A Nonce-Based Strict CSP [30], And The Nonce Must Be New Every Time [32], Which Is Not Possible In A Plain Static File. So The Policy Of Pages With Ads And Without Ads Will Be Separate (Full Values Are Below).
- **On A `.in` Domain, A Proxy Service That Hides The Owner's Name Is Not Allowed, And The Registry Can Block The Domain Without Long Notice** [78][81]. Understand This Risk Before Choosing A Name.
- **The First 6 Hours After Being Hacked Are Important.** CERT-In's (The Indian Government's Cyber Security Team) Rule Of Reporting Within 6 Hours Can Apply Even To A Small Earning Site [86][87].
- **Nothing Is 100% Safe.** This Plan Makes Most Common Attacks Useless, But The Risk Of An Infected Computer, Account Theft, Wrong Ads, A Fake Site And A Supplier Shutting Down Remains. The Full List Is Below.

## 1. How Such Sites Actually Get Hacked

### 1.1 Latest Figures Of WordPress

| Report | Main Figures |
|---|---|
| Patchstack, February 2026 (Account Of The Year 2025) [1] | 11,334 New Weaknesses, 42% More Than 2024. 91% In Plugins, 9% In Themes, Only 6 In WordPress's Own Code. For 46% The Cure Had Not Come By The Time They Became Public. |
| Patchstack, Speed Of Attack [1] | For The Heavily Targeted Weaknesses, The Weighted Median Time For The First Big Attack To Come Is 5 Hours. On About Half Of The Serious Weaknesses The Attack Starts Within 24 Hours. |
| Patchstack, Security Of Hosting [1] | The Hosting Companies' Own Security Stopped Only 26% Of Attacks In A Test. |
| Wordfence, Second Quarter Of 2026 [2] | 2,073 New Weaknesses, 18.2 Billion Password-Guess Attacks Stopped, 573,000 Infected Sites (21% More Than The Previous Quarter). |
| Wordfence, Year 2024 [3] | 8,223 Weaknesses, 96% In Plugins, 35% Without A Cure. |
| GoDaddy/Sucuri, June 2026 (Year 2025) [4] | 834,661 Infected Sites: Malware 41.5%, SEO Spam 35.2%, Forced Redirect 21.7%. |

These Companies Sell Security Goods And Each Has A Different Way Of Counting. So It Is Not Right To Add These Figures Together Or Compare Them Directly.

**What It Means For Us:** "Keep WordPress Updated" Is Not Enough, Because An Attack Can Come In 5 Hours And For Many Weaknesses No Update Has Even Come By The Time They Become Public (Patchstack: 46% [1]). For Most Of These The Cure Comes Later: As Per Wordfence, 35% Of The Weaknesses Of 2024 Stayed Without A Cure [3], And 149 Out Of 2,073 At The End Of The Second Quarter Of 2026 [2]. A Man Working Alone Who Puts Up Many Posts A Day Can Lose This Race. Not Keeping WordPress Means Getting Out Of This Race.

### 1.2 Stolen Passwords And Cookies

- An **Infostealer** Is Malware That Steals The Passwords And Cookies Kept In The Browser. A Cookie Is The Small File By Which A Website Remembers That You Are Logged In.
- GoDaddy Saw In Server Logs That The Attacker Logged In With The Correct Password And Switched On A Fake Plugin In About 30 Seconds. Their Estimate Is That The Password Was Stolen From The Admin's Computer By An Infostealer Such As Vidar Or Lumma. Had There Been 2FA (A Second Lock), This Attack Would Have Been Stopped [4].
- According To Microsoft, Between 16 March And 16 May 2025 India Was First Among Windows Computers Infected With Lumma: 44,197 [11].
- **2FA Is Also Not Complete Protection.** If The Cookie Gets Stolen, Neither The Password Nor The OTP Is Needed. Google Says Clearly That Once Malware Is In The Computer, Stopping Cookie Theft By Software Alone Is Not Reliable. For This DBSC Came In Windows Chrome, Which Ties The Session To The Chip Of That Machine [12]. It Works Only When The Website Also Adopts It.
- Fake Pages Saying "Update Your Browser" Or "Press The Windows Key For CAPTCHA" Are A Big Road To This Theft. **Rule: If Any Website Asks You To Press The Windows Key And Paste Something, It Is A Fraud** [4].

### 1.3 SEO Spam: Gambling And Japanese Pages

| Incident | What Happened |
|---|---|
| Government Links, January 2025 [5] | More Than 90 gov.in Links Were Sending People To Betting And Investment-Fraud Sites. |
| CloudSEK, February 2025 [6] | More Than 150 Government Portals Affected. The Redirect Happened Only When A Person Came From A Search On A Mobile. When The Owner Opened It Directly On A Computer, Everything Looked Fine. |
| Infoblox, October 2026 [7] | Gambling Names Were Added In DNS Under maharashtra.gov.in And online.esic.gov.in. DNS Was Used, Not The Server. The Way Of Getting In Was Not Found Out. |
| Japanese Keyword Hack [8] | Thousands Of Fake Japanese Pages Get Made. The Attacker Often Also Makes Himself An Owner In Search Console. |

**Lesson:** If The Site Looks Fine To The Owner, It Does Not Mean It Looks Fine To Everyone. The Check Has To Be Done From A Mobile, Through Google Search, And With A `site:` Search.

### 1.4 Ad And Redirect Malware

- In 2025 Just One Campaign, "AdClick-Injector", Put Into 9,989 Sites A Script That Clicked Ads By Itself And Redirected. It Used Links Of Ad Networks Such As AdsTerra [4].
- Even Google Cannot Fully Stop Bad Ads. In 2025 It Blocked Or Removed 8.3 Billion Ads, More Than 99% Before They Were Shown [90]. In India 483.7 Million Ads Were Removed [91]. That Means A Few Ads Are Caught After Being Shown.
- **An Enemy Can Also Cause Harm By Clicking Your Ads Again And Again.** Under The AdSense Rules The Responsibility Stays With The Publisher, And The Account Can Be Limited Or Closed [17]. Clicking Your Own Ads Or Getting Friends To Do It Is Among The Most Common Reasons For An Account Being Closed [18].

### 1.5 Domain, DNS And Fake Site

- **Domain Hijack:** If The Account At The Registrar (Where The Domain Was Bought) Is Stolen, The Whole Site, Email And Identity With Google Pass Into Someone Else's Hands. We Did Not Get A Reliable Figure Of Its Total Number.
- **DNS Takeover:** DNS Is The Phone Diary That Links A Name To A Server. If An Old Record Keeps Pointing To A Closed Service, Another Person Can Take That Same Place And Run A Site In Your Name. Protection: Remove Useless Records At Once, Watch For New NS/CNAME/wildcard Records, Keep A Strong Login On The DNS Account [7].
- **Fake Recruitment Sites Are A Real Problem In India.** In June 2025 A Fake HSSC (Haryana Staff Selection Commission) Site Was Caught Collecting Fees Through A QR Code; Six People Were Taken Into Custody [9]. In December 2025 Delhi Police Caught Two People In The Case Of Making A Fake Recruitment Site Of ASI (Archaeological Survey) [10].
- We Did Not Find A Confirmed Police Case Of The Copying Of A Private Site Like Sarkari-Result. Still, Copying Is Possible Once The Name Becomes Popular.

### 1.6 Scraping And DDoS

- **Scraping** Means Copying All Your Posts With A Bot. According To Verizon, The Traffic Of AI Bots Is Growing 21% Month On Month, That Of Humans 0.3% [13]. Copying Of A Public Page Cannot Be Fully Stopped. Following `robots.txt` Is Up To The Bot; Cloudflare Has The Option To Block AI Bots Separately By Search, Agent And Training [93].
- **DDoS** Means Bringing A Site Down With A Flood Of Fake Traffic. In The Third Quarter Of 2026 Cloudflare Counted 18.2 Million Network-Layer Attacks, 208% More Than The Previous Year. 96% Of Attacks Lasted Less Than 10 Minutes [15]. Cloudflare's DDoS Protection Is Unmetered (No Limit On Amount) Even In The Free Plan [16].

### 1.7 Poison In Npm And Developer Tools

Npm Is The Shop From Which Ready-Made Parts (Packages) Of Node.js Are Got For Free. In 2025-2026 This Very Shop Became A Big Road:

| When | What Happened |
|---|---|
| September 2025 [19] | The "Shai-Hulud" Worm Spread Into More Than 500 Packages And Stole GitHub And Cloud Keys. |
| 31 March 2026 [21] | Two Poisoned Versions Of Axios (More Than 100 Million Downloads A Week) Stayed For About 2-3 Hours. They Put Remote-Control Malware On All Three Of Windows, Mac And Linux. |
| April To July 2026 [20] | Several More Waves, Which Included Fake Packages Of Bitwarden CLI, Red Hat And AsyncAPI. |
| 18 May 2026 [24] | A VS Code Extension Named Nx Console (More Than 2.2 Million Installs) Stayed Poisoned For About 11 Minutes. GitHub Said The Next Day That An Employee's Machine Was Broken Into Through A Poisoned VS Code Extension And About 3,800 Internal Repositories Were Stolen. |
| 29 October 2026 [23] | An Adulterated Version Of The Claude Code Extension Was Found In Cursor's Shop. Right Name, Right Publisher, Still Fake. Anthropic's Own Channel And Microsoft's Shop Were Not Reported As Affected. |

**Lesson:** Our Policy Of "No Third-Party Package" Is Not An Old-Fashioned Idea But A Direct Protection. Apply This Same Rule To Editor Extensions Too. Npm Announced That In v12 It Will Switch Off The Install Script Of Packages By Default [22], But This Closes Only One Road.

### 1.8 Attacks By AI: What The Real Evidence Says

| Evidence | How Solid |
|---|---|
| Google (May 2026): The First Zero-Day Exploit (A Weakness For Which A Cure Has Not Come Yet) That Google Believes Was Made With The Help Of AI [25] | Google's Own Estimate, Direct Proof Is Not Public |
| Google (17 November 2026): AI Agents Working On Their Own Were Seen In Real Break-Ins. The Methods Are The Old Ones (Stolen Passwords, Systems Without Updates), Only The Speed And Number Went Up [26] | Google's Direct Investigation |
| Anthropic (November 2025): A Group Got AI To Do 80-90% Of The Work Of Attacks On About 30 Organisations; There Was Success In Only A Handful Of Places. AI Also Reported False Success Many Times [27] | The Company's Own Report |
| CERT-In (25 May 2026): AI Is Cutting The Time From Finding A Weakness To Attacking. Advice To Close A Weakness That Is Open To The Internet And Being Used Within 12 Hours Where Possible; Other Serious External Weaknesses In 1 Day [28] | Government Advice |

**Conclusion (Our Opinion):** AI Has Not Made New Magic, It Has Made Old Attacks Cheaper And Faster. The Best Answer Is To Keep Very Little On The Internet That Can Be Attacked. Phishing Can Now Come In Clean Hindi Too, So The Rule "If The Language Is Bad, It Is A Cheat" Does Not Work Any More.

## 2. Comparison Of Three Ways (Attack Surface)

Attack Surface Means All The Places From Where An Attack Can Happen. This Table Is Our Opinion, Based On The Evidence Above.

| Road Of Attack | WordPress | Online Custom Admin | Static + Admin Only On Own PC (Our Plan) |
|---|---|---|---|
| Weakness Of plugin/theme | Very High | No | No |
| Guessing The Password On The Login Page | Yes, From All Over The World | Yes, From All Over The World | No; There Is No Login On The Internet At All |
| SQL Injection / Database Theft | Possible | Possible | No; No Database |
| Putting A Malware File On The Server | Possible | Possible | Not Without Breaking Into The Host Account |
| Script Through A Post (Stored XSS) | Possible | Possible | Possible, If The Generator Does Not Clean |
| Server/PHP/OS Not Updated | On The Owner Or The Host | On The Owner | On The host/CDN Company |
| DDoS | Weak; The Server Makes Every Page | Medium | Strong; Static Files From The CDN |
| Malware On The Owner's PC | Very Serious | Very Serious | **Very Serious, This Is The Biggest Remaining Risk** |
| Theft Of domain/host/Google Account | Very Serious | Very Serious | **Very Serious, Equal** |
| npm/supply Chain | From Plugins | High, If There Are Packages | Very Low, If Packages Stay Zero |
| Bad Ads | Equal | Equal | Equal |
| Going Back To A Clean Version | Hard | Hard | Easy; Switch The Old Version Back On Or Rebuild From The PC |
| Posting From Any Place | Easy | Easy | Drawback: That Same PC Is Needed |

On The Main Page Of Both Reference Sites We Did Not Find The HSTS, X-Content-Type-Options, X-Frame-Options And Permissions-Policy Headers. rojgarbihar.com Also Shows Its PHP Version To Everyone [Check-6]. This Is Not Proof Of Being Hacked, But We Can Easily Be Better Than This.

## 3. OWASP Top 10:2025 And Our Answer

OWASP Is A Non-Profit Body That Makes The List Of The 10 Biggest Weaknesses Of The Web. The Current List Is Of 2025 [29].

| # | Weakness | What We Will Do |
|---|---|---|
| A01 | Broken Access Control (Access Without The Right) | Admin Only On `127.0.0.1`. Session Check On Every Request, Except Only The Login Page. Path Traversal Check. |
| A02 | Security Misconfiguration (Wrong Setting) | Headers In One Single File, Tested At Build Time. Preview URL Switched Off. No Inside Information In Errors. |
| A03 | Software Supply Chain Failures | Zero Npm Packages. LTS Version Of Node. Editor Extensions As Few As Possible. |
| A04 | Cryptographic Failures | HTTPS + HSTS, argon2id, DPAPI, Random Only From `node:crypto`. |
| A05 | Injection (XSS Is Also In This) | Escape Every Field According To Its Place. Raw HTML Not Allowed In Posts. CSP. |
| A06 | Insecure Design | Do Not Keep Login And Database On The Internet At All. Show The Changes Before Publishing. |
| A07 | Authentication Failures | Long Password + TOTP + Growing Delay. Passkey On Outside Accounts. |
| A08 | Software Or Data Integrity Failures | Hash List Of The Build, Matching With The Live Site, Every Change In Git. |
| A09 | Logging & Alerting Failures | Tamper-Catching Audit Log, Daily Check, Email Alert. |
| A10 | Mishandling Of Exceptional Conditions (Wrong Behaviour When Something Goes Wrong) | If Any Check Fails, The Work Stops (Fail Closed). A Half Build Is Never Published. |

## 4. Headers Of The Public Site: Fixed Values

A Header Is The Hidden Instruction That The Server Sends To The Browser With Every Page.

### 4.1 For All Pages

| Header | Value | Why |
|---|---|---|
| `Strict-Transport-Security` | `max-age=300` At The Start, See 4.3 For Later | Browser Opens Only Through HTTPS |
| `X-Content-Type-Options` | `nosniff` | Browser Does Not Change A File's Type By Guessing [36] |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | The Full Address Does Not Go To Another Site [36] |
| `X-Frame-Options` | `DENY` | For Old Browsers; The New Way Is CSP's `frame-ancestors` [36] |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Unneeded Powers Switched Off. Not Supported In Every Browser [41] |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | Another Site Cannot Tamper With Our Window, Ad Popups Work [38] |
| `Cross-Origin-Embedder-Policy` | **Do Not Send** | Google's GPT Ads Are Not Supported On Pages With COEP [37] |
| `Cross-Origin-Resource-Policy` | Do Not Put It On HTML And Images | The Picture Shared On WhatsApp/another Site May Break (Our Opinion) |
| `X-XSS-Protection` | Do Not Send, Or `0` | An Old And Harmful Method [36] |
| `Server`, `X-Powered-By` | Remove Where Possible | Do Not Give Version Information [36] |

Caution: Do Not Switch Off Things Like Autoplay, Fullscreen Or Attribution In `Permissions-Policy` Without Testing, Ad Earnings Can Be Affected. We Did Not Find Google Having Written Anywhere What Effect COOP Has On AdSense; So See With Real Ads Before Going Live.

### 4.2 CSP: What Is Right With AdSense

**What Google Says** [30][31]:

- CSP Is Not Necessary For AdSense.
- If You Put A CSP, Only A Strict (Nonce-Based) CSP Is Supported, Because The Domains Of Ads Keep Changing. A CSP With A List Of Domains Can Break At Any Time Without Notice.
- Parts Of The Policy Given By Google: `object-src 'none'; base-uri 'none'; script-src 'nonce-{new every time}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:`
- First Test With `Content-Security-Policy-Report-Only`.

Meaning Of The Words:

- **Nonce:** A New Random Code Made On Every Page View. Only The Script That Carries This Code Runs. Writing It Into The HTML For Ever Is Useless, Because The Attacker Will Read It Too [32].
- **Hash:** A Fingerprint Of The Script. For Static Pages web.dev Tells This Same Method [32]. If One Space In The Script Changes, The Hash Changes, So The Build Program Itself Should Work It Out.
- **'strict-Dynamic':** A Trusted Script Can Bring Further Scripts. With It, A New Browser Ignores The List Of Domains, `'self'` And `'unsafe-inline'` [33].

**We Have Three Roads:**

| Road | Benefit | Drawback | Advice |
|---|---|---|---|
| A. No Script Restriction On Pages With Ads, The Other Restrictions On | Ads Will Not Break, No Server Code | No Second Layer Against XSS | **Start With This One** |
| B. A New Nonce On Every View Through A Cloudflare Pages Function | The Road Written By Google | Code Comes Onto The Edge; The Free Plan Has A Limit Of 100,000 Requests A Day [45] | Later, After Seeing Traffic And Need |
| C. Hash + 'strict-Dynamic' Loader | Fully Static | Google Has Not Documented This For AdSense | Test Only In Report-Only |

We Did A Small Test Of Road "C": In Chrome 156 A Small Script With A Hash Loaded AdSense's `adsbygoogle.js` Without Any CSP Complaint [Check-3]. **Real Ads Were Not Shown In It**, So This Does Not Prove That Auto Ads Or The Cover-Screen Ad (Offerwall) Will Also Work.

**Policy A: Pages Without Ads** (Privacy, Contact, About, 404)

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'; upgrade-insecure-requests
```

For This There Should Be No Inline Script And No Inline Style At All. If An Inline Script Must Be Kept, Add Its `'sha256-...'` Along With `'self'` At Build Time.

**Policy B: Pages With Ads, From The First Day**

```
Content-Security-Policy: object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

**Policy C: Pages With Ads, When Road "B" Is Put In** (`{N}` New On Every View, At Least 128 Bit Random, The Same On Every `<script>` Tag)

```
Content-Security-Policy: script-src 'nonce-{N}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

Things To Keep In Mind:

- `frame-ancestors` Does Not Work In The HTML `<meta>` Tag, It Needs A Header [34].
- **Trusted Types** (The Browser's Block On Putting Text Directly Into A Dangerous Place) Is In All Big Browsers Since February 2026 [35]. In Our Test It Blocked The Ordinary AdSense Loader [Check-3], So Do Not Put It On Pages With Ads. Put It On The Admin And On Pages Without Ads.
- CSP Is A Second Layer, Not The Real Cure [32]. In A Static Site The Real Protection Is Correct Escaping By The Generator.
- If AdSense's Own Preview Does Not Open With `frame-ancestors 'none'`, This May Be The Reason. We Did Not Test This.

### 4.3 HSTS: Increase Slowly, Do Not Preload

HSTS Reminds The Browser That This Site Will Open Only Through HTTPS.

| Stage | Value | When |
|---|---|---|
| 1 | `max-age=300` | First Day |
| 2 | `max-age=604800` | If All Is Fine, From The Next Day For One Week |
| 3 | `max-age=2592000; includeSubDomains` | The Next One Month |
| 4 | `max-age=63072000; includeSubDomains` | Then For Ever (2 Years) |

This Ladder Is Made On The Advice Of hstspreload.org. The Only Difference Is That There `includeSubDomains` Is There From The First Stage; For Caution We Have Kept It From The Third Stage (Our Opinion). That Same Site Says To Put HSTS, But **Does Not Recommend Preload**, And It Takes Months To Remove A Name From The List [39][40]. Put `includeSubDomains` Only When Every Subdomain Is On HTTPS.

### 4.4 `_headers` File (Cloudflare Pages)

```
/*
  Strict-Transport-Security: max-age=300
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Content-Security-Policy: object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests

/privacy-policy/*
  ! Content-Security-Policy
  Content-Security-Policy: <Policy A>
```

- Limit: 100 Rules And 2,000 Characters Per Line. If The Same Header Comes From Two Rules, Both Are Joined With A Comma, So It Has To Be Removed First With `!` [42].
- This File Does Not Apply To Replies Of Pages Functions [42]. If Road "B" Is Taken, The Headers Will Have To Be Sent From Code Itself.
- On Any Other Host (Such As Apache) These Same Values Will Go Into `.htaccess` Through `Header always set ...`.

## 5. Admin Panel (Only On Your Own PC): Fixed Settings

### 5.1 Localhost Is Also Not Safe By Itself

**DNS Rebinding:** A Bad Website Changes The Address Of Its Name To `127.0.0.1`. Then The Browser Lets It Talk To The Server Inside Your PC. In January 2025 This Same Weakness Was Found In The Well-Known Tool Vite: Because The Host Header Was Not Checked, Any Website Could Read From The Local Server [59].

Protection, In This Order, On Every Request:

1. The Server Should Listen Only On `127.0.0.1`, Never On `0.0.0.0`.
2. The `Host` Header Must Be Exactly `127.0.0.1:PORT` Or `localhost:PORT`, Otherwise `421`. In Our Test The Right Host Got 200 And A Fake Host Got 421 [Check-2].
3. In Every Request Other Than GET And HEAD, The Value Of `Sec-Fetch-Site` Must Be `same-origin`. If This Header Is Not There, `Origin` Must Be Exactly Our Own. If Neither Is There, Block It [58].
4. Also Check A CSRF Token Tied To The Session. CSRF Means Another Site Getting Work Done By Taking Advantage Of Your Login. Never Make Any Change Through GET [58].
5. Do Not Send Any `Access-Control-Allow-Origin` Header.

From Chrome 142 It Asks Permission When A Public Site Touches The Local Network [60]. This Is A Good Extra Layer, But It Does Not Take The Place Of Our Check.

### 5.2 Password

| Thing | Value |
|---|---|
| Method | argon2id, Node's Built-In `crypto.argon2()` (From v24.7.0) [49] |
| OWASP's Minimum | `m=19456` (KiB), `t=2`, `p=1` [48] |
| **Our Value** | `m=65536, t=3, p=1`, 16 Byte Random Salt, 32 Byte Result; About 170 Ms On This PC [Check-1] |
| Alternative | Scrypt `N=131072 (2^17), r=8, p=1` [48], Along With `maxmem: 268435456` |
| Length | At Least 15 Characters, Accept Up To 128 [48][52] |
| Comparison | Only `crypto.timingSafeEqual` |

**Warning For The Developer:** OWASP's Value Of Scrypt Gives An Error On Node's Default Setting, Because `maxmem` Is Only 32 MiB. We Saw This In A Test; On Raising `maxmem` It Ran And Took 366 Ms [Check-1].

### 5.3 TOTP (The 6-digit Code Of A Mobile App)

| Setting | Value |
|---|---|
| Algorithm | HMAC-SHA-1, 6 Digits, 30 Seconds (For Common Authenticator Apps) |
| Secret | 20 Byte (160 Bit) Random; The RFC Minimum Is 128 Bit, Recommended 160 [54] |
| Clock Difference | Only One Step forward/back |
| **Replay Block** | Write The Time-Step Of A Successful Code In A File; Never Accept That Same Step Or An Older One Again. In RFC 6238 This Is Mandatory [53] |
| Backup | 10 One-Time Recovery Codes, Keep Only The Hash, Print On Paper |

The QR Code Should Be Made Only On Your Own PC. Never Put The Secret Into Any Online QR Website.

### 5.4 Delay On Wrong Attempts

- The First 3 Mistakes Are Normal. After That 1, 2, 4, 8 Seconds, A Delay That Keeps Doubling Like This, At Most 15 Minutes. OWASP Tells The Method Of Doubling Delay [52]; The Numbers 3 And 15 Are Our Opinion.
- The Count Should Be For The Account, Not The Session [52]. Keep The Count In A File, So That Running The Program Again Does Not Make It Zero.
- After Checking Both Password And TOTP, Give One Same Message: "Login Failed". Do Not Tell Which One Was Wrong.

### 5.5 Session Cookie

```
Set-Cookie: __Host-sid=<32 byte random, base64url>; Path=/; Secure; HttpOnly; SameSite=Strict
```

- We Checked: A `__Host-` Cookie Works On `http://127.0.0.1` In Chrome 156 [Check-2]. MDN Also Says Localhost Is Exempt From The HTTPS Rule Of `Secure` [56]. Testing In Other Browsers Remains.
- Keep Only The SHA-256 Of The Token On The Server [55].
- Logout After 15 Minutes Idle And After 8 Hours In Total. Both Are Within The Limits Told By OWASP [55].
- Give A New Token After Login. On Changing The Password, Close All Sessions.
- **A Cookie Does Not Look At The Port Separately** [57]. A Program Running On Another Port Of `127.0.0.1` On That Same PC Can Also Get This Cookie. So Do Not Run Other Unknown Local Servers While The Admin Is Running.

### 5.6 Headers Of The Admin

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: same-origin
Cache-Control: no-store
```

`Referrer-Policy` In The Admin Is `same-origin`, Not `no-referrer`, Because With `no-referrer` The Browser Can Send `Origin: null` On Some POSTs And Our Check Will Break (Our Opinion, Test It). Never Ads Or Any Outside Script In The Admin.

### 5.7 Danger Coming From Inside A Post (Stored XSS)

A Hidden Script Can Come In Text Copied From An Official PDF Or Another Site.

- Raw HTML Not Allowed. Only Plain Text Or A Small Fixed Markup (Heading, List, Table, Link, Bold).
- Escape Every Value According To Its Place: HTML Text, Attribute, URL And JSON-LD Separately [61]. In JSON-LD Write `<` As `\u003c`.
- In Links Only `https:`, `http:`, `mailto:`, `tel:`. Break It With `new URL()` And Match `protocol`. Refuse `javascript:`, `data:`, `vbscript:` And Control Characters.
- `rel="noopener"` On An Outside Link. `rel="sponsored noopener"` On A Paid Link.
- Show The Domain Of The "Apply Online" Link To The Admin In Capital Letters, And Give A Warning If It Is Not gov.in / nic.in / A Recognised Commission. Putting A Wrong Link Is Also A Security Mistake.

### 5.8 File Upload And Path

- Only JPG, PNG, WebP. Match Both The Extension And The First Bytes Of The File [62]. Size Limit 2 MB (Our Opinion).
- **SVG Upload Not Allowed.** There Can Be A Script Inside An SVG. Keep Logo And Icons Only In The Developer Code.
- Do Not Keep PDFs On Your Own Site, Give The Official Link. A PDF Can Also Have Active Content [62], And The Copyright Trouble Is Also Avoided.
- We Make The Random Names Ourselves. Names With A Colon (`:`) Or A Double Extension Are Not Allowed [62].
- **Path Traversal** Means Reaching Another Folder Through `../` [63]. Slug Only `^[a-z0-9]+(-[a-z0-9]+)*$`, At Most 80 Characters. The Reserved Names Of Windows (`con`, `nul`, `aux`, `prn`, `com1`, `lpt1`) Not Allowed. After `path.resolve()` Check That The Path Is Inside The Fixed Folder. Do Not Accept Symlinks.

### 5.9 Secrets, Logs And The Limit Of The Program

- **DPAPI** Is Windows' Own Safe. A Thing Locked With It Generally Opens Only For The Same Windows User On The Same Computer [64]. Take `CurrentUser` Scope, Never `LocalMachine`, Because Then Every User Of The PC Can Open It [64].
- From Node This Works Without A Package: Call `ProtectedData` Of Windows PowerShell And Give The Secret Through Stdin, Never On The Command Line. In Our Test Encrypt-Decrypt Was Correct And Tampered Data Did Not Open [Check-5].
- Limit: Malware Running In The Name Of That Same User Can Also Open DPAPI. If The Windows Profile Is Lost, The Secret Is Also Gone, So Keep The Recovery Codes On Paper.
- **Audit Log:** Login, Wrong Login, Every creating/changing/removing Of A Post, Publish And Changing A Setting. Every Line Should Have The SHA-256 Of The Previous Line, So That Deleting From The Middle Gets Caught. Never A Password, Token Or OTP In The Log [65].
- With Node's Permission Feature (`--permission --allow-fs-read=... --allow-fs-write=...`) Give The Program Only The Project Folder. Node Itself Says That This Protects From Mistakes, Not From Bad Code Written On Purpose [51].
- Keep An LTS Version Of Node; On 26 December 2026, 22, 24 And 26 Are In LTS, 20 And 25 Have Ended [50].

## 6. Accounts And Domain: The Real Keys Are Here

### 6.1 What On Which Account

| Account | Necessary Setting |
|---|---|
| **Email (First Of All)** | A Separate Email Only For Admin Work, Which Is Not Printed Anywhere On The Site. Google's Advanced Protection Program Is Free And Makes A Passkey Or Security Key Compulsory [72]. |
| **Registrar** | Passkey/security Key, At Least App-Based 2FA. Transfer, Update And Delete Lock. Auto-Renew. If Possible, A 3-year Renewal. |
| **Cloudflare** | Two Security Keys Or Passkeys, Backup Codes On Paper. A Security Key Protects From Phishing And Windows Hello Also Works [66]. |
| **GitHub** | Passkey. Private Repository. Fine-Grained Token For Only One Repository [69]. No SMS 2FA [70]. Push Protection On, So That A Token Is Not Uploaded By Mistake [71]. |
| **AdSense / Search Console** | The Same Secured Google Account. See The List Of Owners In Search Console Every Month, Because An Attacker Can Add Himself [8]. |
| **WhatsApp / Telegram Channel** | Two-Step PIN, A Trusted Second Admin. The Channel Being Stolen And Fake Fees Being Asked Is Also A Real Danger. |

Why Two Keys: If One Is Lost, The Account Can Be Opened With The Other. Google Also Advises One Main And At Least One Backup Key [72].

### 6.2 The Safest Way To Publish

| Method | Which Key Stays On The PC | Opinion |
|---|---|---|
| Dragging And Dropping The Folder In The Dashboard | No Permanent Token | Cleanest Against Theft, But Tiring To Do Many Times A Day |
| **Automatic Publish From A Private GitHub Repo** | A Token For Only One Repo | **Suggested.** History Of Every Change, Backup And Rollback Come With It |
| Wrangler (Cloudflare's Tool) | Cloudflare API Token | Wrangler Is Itself An Npm Package, Which Breaks Our Zero-Package Policy |

- **Please Note:** This Report Is Written Assuming Cloudflare **Pages**. Cloudflare Now Says To Start New Static Sites With **Workers Static Assets** [100]. `_headers`, Rollback And Free Static Requests Are There Too, But The Token Permission And The Menu Names Are Different; They Are Written In `07-technology-aur-hosting.md`. Fix One Of The Two Before Building.
- A Project Made By Direct Upload Cannot Be Connected To Git Later [46]. So Decide On The First Day Itself.
- If You Must Make A Cloudflare Token, Then Only "Cloudflare Pages: Edit", Only One Account, 90-day Expiry [67][68]. There Is No Expiry By Default [67], So Choose It Yourself. Never The "Global API Key".
- Keep Cloudflare's Build Command Empty. If The Build Is Done On Your Own PC And Only The Ready HTML Goes, No Package Will Be Installed In The Cloud.
- Redirect The `*.pages.dev` Address To The Real Domain And Keep The Preview Switched Off Or Behind A Login [47].

### 6.3 DNS Settings

| Thing | What To Do |
|---|---|
| **DNSSEC** (A Digital Seal On DNS Replies) | Switch It On In Cloudflare And Put The DS Record In The Registrar. Switch It Off Before Changing Nameservers, Otherwise The Site Can Disappear [75]. |
| **CAA** (Which Company Can Give An HTTPS Certificate For Your Name) | Allow `letsencrypt.org`, `pki.goog`, `ssl.com`. On Adding CAA, Cloudflare Adds Its Partners' Records Itself [73]. Pages Needs These For A Custom Domain [47]. |
| **Certificate Alert** | Switch On Cloudflare's Certificate Transparency Monitoring; It Is Off By Default And Does Not Catch Look-Alike Names [74]. |
| **Cleanliness** | No Wildcard (`*`) Record. Remove A Useless CNAME The Same Day. See The Whole DNS List Every Month. |
| **If You Do Not Send Email** | `v=spf1 -all` And DMARC `p=reject`, So That Fake Mail In Your Name Becomes Hard (Our Opinion). |

### 6.4 The Truth About The `.in` Domain

- **Privacy Proxy Is Not Allowed.** The Registry's Rules Say To Give The Correct Information Of The Real Owner, And A proxy/privacy Service Is Not Permitted [78]. KYC (Identity Check) Is Also Compulsory [80].
- **But Not Everything Is Shown To The Public.** We Saw The `.in` Names Of Two Big Companies In The Registry's Public Record. Email And The Person's Name Were Hidden; **Organisation, State And Country Were Visible** [Check-4][83]. So Write In Organisation What You Have No Problem Showing To The World, But Never Give False Information.
- **Registry Lock:** This Is The Registry's Own Lock, Above The Registrar Lock. If The Status Says "Client", The Lock Is The Registrar's; If "Server", It Is The Registry's [79]. We Did Not Find Such A Service For `.in` That An Ordinary Person Can Buy. Of 11 Well-Known `.in` Names, A Registry-Level Lock Showed Only On The Registry's Own Site nixi.in; Even The `.in` Names Of Google, Microsoft, Facebook And Amazon Had Only The Three Registrar Locks: Transfer, Update, Delete [Check-4]. **So Ask The Registrar For These Same Three.** A Transfer Lock Alone Does Not Stop Nameservers Being Changed; For That An Update Lock Is Needed. The Registry's FAQ Also Says To Get Both Transfer And Update Locks Put [79].
- **DNSSEC Works On `.in`, But Not Every Registrar Gives It.** It Is On For The Registry's Own Site [Check-4], While Amazon Route 53 Does Not Show It As Supported For `.in` [77]. Before Buying, Ask The Registrar Whether You Can Put A DS Record Or Not.
- **Risk Of Blocking:** The Registry Can Put A Domain On Hold At Any Time [78]. A Notice Of May 2026 Talks Of A Hold Without Notice On Auction Or Speculative Sale Of `.in` [81]. In July 2026 The `.in` Name Of A Civic Site Was Blocked 3 Days After It Was Made (22 July); First A WHOIS Mistake Was Given, Then A "Critical Keyword" In The Name, And In September The Registry Relied On The Law On National Emblems And Names (Emblems Act). This Is The Statement Of One Side (IFF) [82][96]. If Our Name Has Words Like "Sarkari", "India" Or "Bihar", This Risk Is Worth Thinking About.
- Cloudflare Registrar Sells `.com`, `.net`, `.org`, Not `.in` [76].

**Our Opinion:** Keep The Main Name `.com` And Buy The `.in` Of The Same Name For Protection And Redirect It To `.com`. Then Even If `.in` Is Blocked, The Site Will Not Stop. Keeping Everything In One Account Makes That Account The Only Weak Point; So Either Keep A Separate Registrar, Or If You Keep One, Put Two Hardware Keys.

### 6.5 The Owner's Computer

1. A Separate Windows User For Admin (Standard, Not Administrator), And In It A Separate Browser Profile, Without Extensions.
2. In That User Absolutely No Cracked Software, Game Mods, Unknown APK/EXE Or Needless Browsing.
3. **Fix The Windows Of This PC (Most Important).** The State Below Was Seen On 26 December 2026 Only By Reading, Nothing Was Changed [Check-7]:
   - Windows 10 Home 22H2, Build 19045.7291. This Is The Update Of 12 May 2026, While The Newest Is 19045.7943 Of 10 December 2026 [95]. That Means Security Updates Of About 7 Months Have Not Been Applied.
   - Normal Support Of Windows 10 Ended On 14 October 2025. Microsoft's Consumer ESU (Programme Of Extra Security Updates) Will Run Till 12 October 2027 [94].
   - **This PC Does Not Appear To Be In ESU, And That Is The Most Likely Reason The Updates Stopped.** In September 2026 KB5126256 Was Installed On It. Microsoft Writes That This Package Is Only For PCs That Are Not In ESU, And That It By Itself Neither Enrols Nor Applies Any Security Update [97]. The Value Of The ESU Status In The PC's Registry Is 2, Which Has Been Described On Microsoft's Question-Answer Forum As "Eligible" (Eligible, But Not Enrolled) [98].
   - What To Do: Open Settings > Update & Security > Windows Update. If The PC Is Eligible, Go To Windows 11, Otherwise Enrol In ESU Right There And Apply All Updates. According To Microsoft, ESU Costs No Extra Money If You Sync The PC's Settings; Otherwise 1,000 Rewards Points Or A One-Time $30 [99].
   - Defender Was On And Its Virus List Was Of 25 December, Which Is A Good Thing.
4. BitLocker Or Device Encryption, Screen Lock 5 Minutes.
5. A Different Password Everywhere Through A Password Manager. Do Not Save Passwords In The Browser.
6. Log Out Of Cloudflare, GitHub And The Registrar As Soon As The Work Is Over. It Shortens The Life Of A Stolen Cookie [4].
7. As Few Extensions In The Editor As Possible And Auto-Update Off, So That A Poisoned Version Does Not Arrive The Same Hour.

## 7. Privacy: Less Data, Less Danger

Data That We Do Not Take At All Cannot Be Stolen. So In The First Version There Is No Login, Comment, Resume, Aadhaar Or Mobile Number Form. Only One Email Address For Contact. In A Filter Like "Which Recruitment Is For Me", Age And Qualification Stay Inside The Browser And Do Not Go To The Server. Full Details Of Cookie Consent, DPDP Law And Privacy Policy Are The Subject Of The Legal Research Report.

**security.txt** Is A Small File That Tells Good People Whom To Write To If They Find A Weakness. Address: `/.well-known/security.txt`. `Contact` And `Expires` Are Necessary; `Expires` Should Be Less Than One Year Ahead [84].

```
Contact: mailto:security@OUR-DOMAIN
Expires: 2027-11-30T00:00:00.000Z
Preferred-Languages: hi, en
Canonical: https://OUR-DOMAIN/.well-known/security.txt
```

The Build Program Should Give A Warning When Less Than 30 Days Are Left.

## 8. Watching And Backup

### 8.1 What To See, And When

| When | Check |
|---|---|
| Before Every Publish (Automatic) | Unknown `<script>`, `<iframe>`, `on...=` Or A New Outside Domain In The HTML. Gambling Words And Japanese Characters. A Strange Jump In The Number Of Pages. Even If One Is Found, The Publish Stops. |
| After Every Publish (Automatic) | Match The Live Page With The Local File. Once In The Normal Way And Once As A Mobile + Google Referrer, Because A Hidden Redirect Shows Only To These [6]. |
| Daily | Uptime, Mails Of Search Console, A Jump In Clicks In AdSense. |
| Weekly | `site:our-domain` Search, Along With "Casino", "Satta", "Rummy" [89]. |
| Monthly | Search Console Owners, DNS Records, Tokens And Sessions Of Cloudflare And GitHub, The Chain Of The Audit Log. |
| Every 3 Months | Rebuild The Site From Backup And See, Check The Place Of The Recovery Codes. |

For The Live Matching, Keep Off Those Cloudflare Features That Change The HTML (Such As Email Hiding Or Script Changing), Otherwise A False Warning Will Come Every Time. Match `ads.txt` Too; It Should Have Only Our Own Line.

### 8.2 Backup: 3-2-1

Three Copies, Two Different Kinds Of Media, One Outside The House [85]. For Us:

1. Project Folder On The PC (With Git).
2. Private GitHub Repository.
3. A Weekly Encrypted Copy On An External USB Drive, Which **Stays Unplugged** The Rest Of The Time. Ransomware (Malware That Locks Files And Asks For Money) Also Locks A Connected Drive.

Cloudflare Pages Can Go Back To An Old Version At Once [44], But Old Deployments Do Not Stay For Ever: Those Of 30 Days, And The Newest 100 [43]. So This Is Not A Backup.

## 9. If Hacked: A Plan Worth Printing On Paper

**First 15 Minutes**

1. Do Not Delete Anything In Panic. Take Screenshots, Write The Time.
2. Work From Another Clean Device (Such As An Updated Phone), Not From The Suspect PC.
3. Roll Back To The Last Clean Version In Cloudflare Pages [44].

**First 1 Hour**

4. In This Order: Email, Registrar, Cloudflare, GitHub, Google. Everywhere Close All Sessions, New Password, Remove Unknown passkey/email/phone.
5. Revoke All API Tokens And Make New Ones.
6. See DNS, Nameservers, Search Console Owners And `ads.txt`.
7. If Malware Is Suspected On The PC, Remove It From The Network, And Later Install Windows Afresh.

**Within 6 Hours: CERT-In**

- Email `incident@cert-in.org.in`, Phone `1800-11-4949` [86].
- The Rule Is On Service Providers, Intermediaries, Data Centres, Body Corporate And Government Bodies [86]. CERT-In's FAQ Says An Individual Person Does Not Come Under It, But "Body Corporate" Also Includes A Sole Proprietorship Doing Commercial Work [87]. **So The Rule Can Apply To An Earning Site.** This Is Our Understanding, Not A Lawyer's Opinion.
- Break-In Into A Website, Defacement (Spoiling A Page), Malicious Code, Phishing, Data Leak And Theft Of Social Media Accounts Are In The List [86]. If You Do Not Have Full Information, Whatever You Have Can Be Sent First [87].
- The Rule Also Talks Of Keeping Logs For 180 Days [86]. Keep The Admin Audit Log For At Least 180 Days.
- If There Has Been Money Fraud, The Victim Should Call 1930.

**Next Day**

8. See The Security Issues Page Of Search Console. Press "Request Review" Only After Fixing **All** The Bad Pages And Write Three Things: What The Problem Was, What Was Done, What The Result Is. A Security Review Takes From A Few Days To A Few Weeks; Do Not Send Again In Between [88].
9. Do Not Open A Bad Page Directly In The Browser, See It Through URL Inspection [88].
10. Put A Short, Truthful Notice On The Site: What Happened, At What Time, What Readers Should Do.
11. Write What The Road Was And Add A Test To Close It.

**If A Fake Site Is Found:** Screenshot, Abuse Complaint To Its Registrar And Host, Phishing Report To Google, Mail To CERT-In, And A Warning On Your Own Site And Channel.

## 10. Honestly: What Risk Will Remain

| Remaining Risk | Why It Does Not Fully Go Away | Way To Reduce The Effect |
|---|---|---|
| Malware On The Owner's PC | It Will Work As The Owner Itself; TOTP And DPAPI Are Also Right There | Separate Windows User, No Packages, Short-Life Tokens, Rollback |
| Theft Of The Registrar Or Cloudflare Account | Possible Even By Cheating A Support Employee Or Through A Stolen Session | Two Security Keys, All Three Locks, Alerts |
| A Bad Ad Showing | Ads Are In The Hands Of Google And The Advertiser | Only AdSense, Block Bad Categories And Advertisers, An Email For Readers' Complaints |
| An Enemy Clicking The Ads | An Outsider Can Do It | See CTR Daily, On A Strange Jump Stop The Ads And Tell Google |
| The `.in` Name Being Blocked | It Is The Registry's Right | Main Name `.com` |
| Fake Site And Copying | A Public Thing Can Be Copied | Real Addresses On The About Page, "We Never Ask For A Fee Or OTP" |
| Cloudflare Going Down | On 18 November 2025 There Was Trouble All Over The World Due To Their Own Mistake [92] | Being Ready To Put The Whole Site On Another Static Host |
| A New, Unknown Weakness | No One Knows When It Will Be Found | Less Code, Fewer Parts, Quick Updates |
| The Owner's Own Mistake | Wrong Link Or Wrong Date | A List Of Changes And Warnings Before Publishing |

**If Anyone Tells You A Site Is "100% Unhackable", They Are Not Telling The Truth.** The Right Goal Is: The Attack Should Be Costly, The Damage Small, And A Clean Version Should Be Back Within An Hour.

## Suggestions For Our Website

**P0: Before Buying The Domain And Launching**

1. Fix This PC's Windows Update Or Take Windows 11 (Section 6.5). Without This All The Other Locks Are Weak.
2. A Separate Admin Email And Two Security Keys (Or Passkeys On Two Devices). All Accounts From This.
3. Main Name `.com`; Ask The Registrar: Passkey, transfer/update/delete Lock, DS Record.
4. The Static Site + Local Admin Plan Is Fixed. No Admin Page, API Or Database On The Internet.
5. Zero Npm Packages. `dependencies` Empty In `package.json`; The Build Should Check This And Stop If It Finds Something.
6. All The Values Of Section 5 In The Admin: Host Check, Sec-Fetch-Site/Origin, CSRF Token, argon2id, TOTP Replay Block, Delay, `__Host-` Cookie, CSP, No-Store.
7. The Values Of Section 4 In `_headers`; For CSP Policy B, And Policy A On Pages Without Ads.
8. Escaping In The Generator, URL Allow-List, SVG Not Allowed, Checking Of Slug And Path.
9. Publish From A Private Git Repository, Only The Ready HTML.

**P1: In The First Month**

10. DNSSEC, CAA, Certificate Alert, `security.txt`.
11. The Scan Before Publishing And The Live Matching After It.
12. HSTS Up To 2 Years Step By Step, Without Preload.
13. USB Backup And One Full Restore To Try It.
14. Keep The Plan Of Section 9 Printed.

**P2: When Traffic Comes**

15. Try The Nonce-Based CSP (Road "B") In Report-Only.
16. A Ready Copy On Another Static Host.
17. A Security Check Once A Year By An Outside Expert.

**Do Not Do These:** WordPress, Nulled Theme (A Free Stolen Theme), Online Admin Panel, Ad Networks With popups/redirects, Opening A `localhost` Server To The Internet Through A Tunnel, Global API Key, Fixed Nonce, HSTS Preload, SVG Upload, Clicking Your Own Ads.

## What Could Not Be Found Out

- We Did Not Find Any Written Statement By Google On A Hash-Based CSP, Trusted Types Or COOP With AdSense. We Did Not Test The Effect Of CSP On Auto Ads And Offerwall.
- No Purchasable Registry-Lock Service For `.in` Was Found. Registrars' Notices Do Not Agree With Each Other On The Exact Start Date And Time Limit Of `.in` E-KYC, And No Clearly Written Figure Of The Registry Was Found.
- No Sure List Was Found Of Which Indian Registrar Gives Passkeys. It Will Have To Be Asked Before Buying.
- The Total Number Of Registrar Accounts Stolen, The Number Of Hacks Of Job-Portal Sites Only, And Separate Figures Of DDoS On Such Sites Of India Were Not Found.
- Wordfence's Full Annual Report For The Year 2025 Was Not Found; So The Second Quarter Of 2026 And The Annual Report Of 2024 Were Taken. In Place Of A Separate 2025 Report Of Sucuri, The Report Of Its Owner Company GoDaddy Was Found.
- Even Infoblox Did Not Find Out The Way Of Getting Into Maharashtra's Government DNS.
- No Police-Confirmed Case Of A Fake Clone Of A Private Site Like Sarkari-Result Was Found.
- Whether This PC Is Eligible For Windows 11 Was Not Checked. The Most Likely Reason The Update Stopped At May 2026 Is Not Being Enrolled In ESU (Section 6.5), But We Did Not Prove This By Changing Anything.
- How The `__Host-` Cookie Works On `http://127.0.0.1` In Firefox And Safari Was Not Tested.

## Sources

All Opened On 26 December 2026, Unless Written Otherwise.

### Our Own Checks (26 December 2026)

- **[Check-1]** Password Hash Time On This Same PC In Node v26.15.1: argon2id `m=65536,t=3,p=1` About 170 Ms, OWASP Minimum About 34 Ms; Scrypt `N=2^17` Gives `ERR_CRYPTO_INVALID_SCRYPT_PARAMS` On The Default `maxmem`, 366 Ms On 256 MiB.
- **[Check-2]** Temporary Local Server: 200 On The Right Host, 421 On A Fake Host; The `__Host-` Cookie Was Made And Came Back In Chrome 156 On `http://127.0.0.1`.
- **[Check-3]** Same Server: With `script-src 'sha256-…' 'strict-dynamic'`, `adsbygoogle.js` Loaded Without A CSP Violation; On Adding `require-trusted-types-for 'script'` The Loader Stopped. No Ad Account Or Real Ads Were Used.
- **[Check-4]** Check Of Public DNS And `.in` Registry RDAP: DNSSEC Present On `.in`, registry.in, nixi.in And sbi.bank.in. Looked At 11 Names For Locks: zoho.in, amazon.in, google.in, google.co.in, microsoft.in, icicibank.co.in, facebook.in, paytm.in, sbi.bank.in, hdfc.bank.in, nixi.in; `server ... prohibited` Only On nixi.in. Not All Had The Three Locks (For Example zoho.in And icicibank.co.in Had Only Transfer). Which Information Of The Owner Is Visible Was Seen On zoho.in And amazon.in.
- **[Check-5]** Windows PowerShell `ProtectedData` (CurrentUser) From Node: Encrypt-Decrypt Of Random Data Correct, Tampered Data Rejected.
- **[Check-6]** Saw Once Each The Public Response Headers Of The Main Page Of sarkariresult.com And rojgarbihar.com.
- **[Check-7]** Only Read The Windows Version, Update History And Defender State Of This PC: Build 19045.7291; In September 2026 Only The ESU Preparation Package Was Installed, And No Monthly Update After That.

### WordPress, Spam And Theft

1. https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/ : WordPress Weaknesses Of 2025, Speed Of Attack, Test Of Hosting Protection
2. https://www.wordfence.com/blog/2026/09/quarterly-wordpress-threat-intelligence-report-q2-2026/ : Second Quarter Of 2026
3. https://www.wordfence.com/wp-content/uploads/2025/04/2024-Annual-WordPress-Security-Report-by-Wordfence.pdf : Year 2024
4. https://www.godaddy.com/resources/news/godaddy-annual-cybersecurity-report : Infected Sites Of 2025, SEO Spam, Stolen Passwords, AdClick-Injector
5. https://techcrunch.com/2025/01/07/indian-government-websites-are-still-redirecting-users-to-scam-sites/ : gov.in Redirect
6. https://www.cloudsek.com/blog/the-faux-seo-spiderweb-exploring-how-black-hat-seo-has-riddled-the-indian-internet-space : 150+ Portals, Mobile-Only Redirect
7. https://www.infoblox.com/blog/threat-intelligence/2026/10/borrowed-reputation-domain-shadowing-and-gambling-seo : Misuse Of DNS On A Government Domain
8. https://web.dev/articles/fix-the-japanese-keyword-hack : Japanese Keyword Hack And Search Console Owner
9. https://newsonair.gov.in/haryana-police-crack-down-cybercrime-racket-targeting-job-aspirants/ : Fake HSSC Site
10. https://www.devdiscourse.com/article/law-order/3736988-fake-recruitment-racket-exposed-delhi-police-nabs-scammers-in-asi-hoax : Fake ASI Recruitment (Full Page Opened In The Fact Check)
11. https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/msc/documents/presentations/CSR/Microsoft-Digital-Defense-Report-2025.pdf : India's Place In Lumma, MFA
12. https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/ : Cookie Theft And DBSC
13. https://www.verizon.com/about/news/breach-industry-wide-dbir-finds : DBIR 2026, Bot Traffic
14. https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf : Order Of Strength Of MFA
15. https://blog.cloudflare.com/ddos-threat-report-2026-q3/ : DDoS Figures
16. https://developers.cloudflare.com/ddos-protection/about/ : Protection In The Free Plan
17. https://support.google.com/adsense/answer/16737?hl=en : Responsibility For Invalid Traffic
18. https://support.google.com/adsense/answer/2660562?hl=en : Common Reasons For An Account Being Closed

### Supply Chain And AI

19. https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem : Shai-Hulud
20. https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/ : Npm Waves Of 2026
21. https://www.sans.org/blog/axios-npm-supply-chain-compromise-malicious-packages-remote-access-trojan : Axios
22. https://github.blog/changelog/2026-06-24-upcoming-breaking-changes-for-npm-v12/ : Defaults Of Npm v12
23. https://labs.cloudsecurityalliance.org/research/csa-research-note-cursor-marketplace-claude-code-extension-t/ : Adulterated Editor Extension
24. https://www.stepsecurity.io/blog/nx-console-vs-code-extension-compromised : The Nx Console And GitHub Incident
25. https://cloud.google.com/blog/topics/threat-intelligence/ai-vulnerability-exploitation-initial-access : Exploit Made By AI (Google's Estimate)
26. https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold : Attacks By AI Agents
27. https://assets.anthropic.com/m/ec212e6566a0d47/original/Disrupting-the-first-reported-AI-orchestrated-cyber-espionage-campaign.pdf : Campaign Run By AI
28. https://it.delhi.gov.in/sites/default/files/IT/generic_multiple_files/blueprint_defendingai_assisted_exploitataion.pdf : CERT-In's Advice, Time Limits For The Cure

### Browser Headers And CSP

29. https://owasp.org/Top10/2025/0x00_2025-Introduction/ : OWASP Top 10:2025
30. https://support.google.com/adsense/answer/16283098?hl=en : AdSense And CSP
31. https://developers.google.com/publisher-tag/guides/content-security-policy : Google Publisher Tag And CSP
32. https://web.dev/articles/strict-csp : When Nonce And When Hash
33. https://www.w3.org/TR/CSP3/ : Behaviour Of 'strict-Dynamic'
34. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors : Does Not Work In The Meta Tag
35. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/require-trusted-types-for : Support Of Trusted Types
36. https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html : The Other Headers
37. https://developers.google.com/publisher-tag/guides/cross-origin-embedder-policy : Ads Not Supported With COEP
38. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy : Values Of COOP
39. https://hstspreload.org/ : The HSTS Ladder And Advice On Preload
40. https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html : HSTS
41. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy : Limited Support

### Hosting

42. https://developers.cloudflare.com/pages/configuration/headers/ : Rules Of `_headers`
43. https://developers.cloudflare.com/pages/platform/limits/ : Limits, How Many Days Deployments Stay
44. https://developers.cloudflare.com/pages/configuration/rollbacks/ : Rollback
45. https://developers.cloudflare.com/pages/functions/pricing/ : Free Limit Of Functions
46. https://developers.cloudflare.com/pages/get-started/direct-upload/ : Restriction Of Direct Upload
47. https://developers.cloudflare.com/pages/configuration/custom-domains/ : pages.dev Redirect, CAA

### Admin, Password And Session

48. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html : argon2id/scrypt Values
49. https://nodejs.org/api/crypto.html : argon2, Scrypt `maxmem`
50. https://nodejs.org/en/about/previous-releases : Node LTS
51. https://nodejs.org/api/permissions.html : Limit Of The Permission Model
52. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html : Length, Lockout
53. https://www.rfc-editor.org/rfc/rfc6238 : TOTP, Replay Block
54. https://www.rfc-editor.org/rfc/rfc4226 : Length Of The Secret, Delay
55. https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html : Session Times And Cookie
56. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie : `Secure`, `__Host-`, Localhost
57. https://www.rfc-editor.org/rfc/rfc6265 : A Cookie Is Not Separated By Port
58. https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html : Sec-Fetch-Site, Origin, Token
59. https://github.com/vitejs/vite/security/advisories/GHSA-vg6x-rcgg-rjx6 : A Real Example Of A Localhost Server
60. https://developer.chrome.com/blog/local-network-access : Chrome's Permission
61. https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html : XSS
62. https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html : Upload
63. https://community.owasp.org/attacks/Path_Traversal : Path Traversal
64. https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata : Limits Of DPAPI
65. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html : What Not To Keep In Logs, Catching Tampering

### Accounts, Domain And DNS

66. https://developers.cloudflare.com/fundamentals/user-profiles/2fa/ : Cloudflare 2FA
67. https://developers.cloudflare.com/fundamentals/api/get-started/create-token/ : Making A Token
68. https://developers.cloudflare.com/fundamentals/api/how-to/restrict-tokens/ : Limits Of IP And Time
69. https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens : Fine-Grained Token
70. https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication : GitHub 2FA
71. https://docs.github.com/en/code-security/concepts/secret-security/push-protection : Push Protection
72. https://support.google.com/accounts/answer/7539956?hl=en : Advanced Protection
73. https://developers.cloudflare.com/ssl/edge-certificates/caa-records/ : CAA
74. https://developers.cloudflare.com/ssl/edge-certificates/additional-options/certificate-transparency-monitoring/ : Certificate Alert
75. https://developers.cloudflare.com/dns/dnssec/ : DNSSEC
76. https://www.cloudflare.com/tld-policies/ : Which Names Cloudflare Sells
77. https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/in.html : Features Of `.in` In Route 53
78. https://www.registry.in/system/files/Terms_and_Conditions_for_Registrants.pdf : Rules Of `.in`
79. https://www.registry.in/faqs : Meaning Of client/server Locks
80. https://www.registry.in/kyc-mandatory : KYC
81. https://www.registry.in/registry-advisory-2026-05-11 : Auction And Hold
82. https://internetfreedom.in/first-invalid-whois-then-a-critical-keyword-iff-gives-legal-assistance-over-nixis-suspension-of-chalosansad-in/ : The Case Of A Blocked `.in` (One Side)
83. https://rdap.nixiregistry.in/rdap/domain/amazon.in : Public Record Of `.in`

### Law, Backup And Incidents

84. https://www.rfc-editor.org/rfc/rfc9116 : security.txt
85. https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf : 3-2-1
86. https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf : 6 Hours, 180 Days, Contact
87. https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf : Whom It Applies To
88. https://support.google.com/webmasters/answer/9044101?hl=en : Security Issues And Review
89. https://developers.google.com/search/docs/monitor-debug/security/prevent-malware : Advice On Watching
90. https://services.google.com/fh/files/blogs/global_2025_adssafetyreport.pdf : Bad Ads Around The World
91. https://services.google.com/fh/files/blogs/india_2025_adssafetyreport.pdf : Figures Of India
92. https://blog.cloudflare.com/18-november-2025-outage/ : Cloudflare's Failure
93. https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/ : AI Bots Policy
94. https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025 : Windows 10 Support And The ESU Date
95. https://support.microsoft.com/en-us/topic/windows-10-update-history-8127c2c6-6edf-4fdf-8b9f-0f7be1ef3562 : Windows 10 Builds And Dates

### Sources Added In The Fact Check

96. https://internetfreedom.in/nixi-drops-its-critical-keyword-reaches-for-the-emblems-act-instead/ : The September 2026 Reply On `chalosansad.in` (One Side)
97. https://support.microsoft.com/en-us/help/5126256 : KB5126256, Which PCs The ESU Preparation Package Is For
98. https://learn.microsoft.com/en-us/answers/questions/5612661/how-can-i-verify-my-esu-enrollment : Meaning Of The ESU Registry Values (Microsoft's Question-Answer Forum, Not An Official Document)
99. https://www.microsoft.com/en-us/windows/extended-security-updates : Ways And Price Of Joining ESU
100. https://developers.cloudflare.com/pages/ : Advice Of Workers For A New Site

## Fact Check (26 December 2026)

This Check Was Done By A Second Person (Independent Fact-Checker) Who Opened Every Source Again Himself. Our Own Checks [Check-1] To [Check-6] Were Not Run Again; [Check-7] Was Seen Again.

| Claim | Result | Source |
|---|---|---|
| Patchstack: 11,334 Weaknesses, 91% Plugins, 46% Without A Cure, 5 Hours, 26% | Correct | [1] |
| "About Half Of The Weaknesses Never Get An Update" | Corrected: 46% Is Only The Figure As On The Day Of Becoming Public | [1][2][3] |
| Wordfence Second Quarter Of 2026: 2,073 / 18.2 Billion / 573,000 / +21% | Correct | [2] |
| "SEO Spam Is The Most Common Result Of A Hack" | Corrected: Malware Is First At 41.5%, SEO Spam 35.2% | [4] |
| GoDaddy: Fake Plugin In 30 Seconds, 2FA Would Have Stopped It | Correct | [4] |
| India First In PCs Infected With Lumma: 44,197 | Correct | [11] |
| Gambling Spam On Government Portals: 90+ Links, 150+ Portals, The DNS Case | Correct | [5][6][7] |
| Fake HSSC Site; Fake ASI Site | Correct; The ASI News Has Now Been Opened And Seen In Full | [9][10] |
| Cloudflare DDoS: 18.2 Million, +208%, 96% Under Ten Minutes; Protection In The Free Plan Too | Correct | [15][16] |
| The Npm, Axios, Nx Console And Cursor Incidents | Correct | [19]-[24] |
| The AI Evidence Of Google, Anthropic And CERT-In | Correct; Added That CERT-In's 12-hour Advice Comes With "Where Possible" | [25]-[28] |
| The OWASP Top 10:2025 List | Correct | [29] |
| AdSense Supports Only A Nonce-Based Strict CSP; CSP Is Not Necessary | Correct | [30][31] |
| 'strict-Dynamic' Ignores The Domain List, `'self'` And `'unsafe-inline'` | Correct | [33] |
| Put HSTS, Do Not Preload | Correct; Wrote The Difference Between The Ladder And The Actual Advice | [39] |
| Password: argon2id 19 MiB/2/1, Scrypt 2^17/8/1, Node v24.7.0, Maxmem 32 MiB | Correct | [48][49] |
| Accepting A TOTP Again Is Not Allowed; Secret 128 Bit Minimum, 160 Recommended | Correct | [53][54] |
| Session: 15 Minutes And 8 Hours Within OWASP's Limits | Correct | [55] |
| The DNS Rebinding Weakness Of Vite; Chrome 142's Permission | Correct | [59][60] |
| Node 22, 24, 26 In LTS; 20 And 25 Ended | Correct | [50] |
| `.in`: Proxy Not Allowed, Registry Can Block, Hold Without Notice On Auction | Correct | [78][81] |
| `chalosansad.in` Was Blocked In August 2026 | Turned Out Wrong: It Was Blocked On 22 July 2026; The Article Is Of August. Corrected | [82][96] |
| Bad Ads: 8.3 Billion In The World, 483.7 Million In India | Correct | [90][91] |
| CERT-In: 6 Hours, 180 Days, Sole Proprietorship Included | Correct | [86][87] |
| End Of Windows 10 On 14-10-2025; ESU Till 12-10-2027; Dates Of Builds | Correct | [94][95] |
| Whether This PC Is In ESU Or Not | Corrected: Got Strong Evidence That It Is Not Enrolled | [97][98] |
