# Technology, Domain And Hosting: What To Choose, How Much It Costs, How To Switch It On

Date: 26 December 2026. All Prices And Limits Were Opened And Seen On This Day. Prices Keep Changing, So Before Paying, Open The Same Page Again And Check.

How To Read: Numbers Like [1], [2] Link To The `## Sources` List At The Bottom. Where It Says "Our Calculation" Or "Our Opinion", We Worked It Out On 26 December 2026; It Is Not The Claim Of Any Company.

To Change Into Rupees, 1 Dollar = ₹92.95 Has Been Taken (Rate Of 25 December 2026 [94]). In The Prices Of Indian Shops, GST Has Been Added Taking It As 18%. **Cloudflare Too Has Been Registered For GST In India Since October 2023 And Says That An Extra Charge May Apply If No GST ID Is Given [95].** So Its Prices Are Also Written With GST Where Needed. Your Real Bill May Come A Little Different.

> **Final Decision (After The Reports):** We Have Chosen **Cloudflare Pages + A Private GitHub Repository**, And The Main Address **`.com`** (With `.in` Also Sent To It). Reason: In This No Cloudflare Key (Token) Has To Be Kept On The Computer, The History Of Every Change Stays On GitHub, And The Registry Can Also Block `.in`. Cloudflare Advises Workers For A New Site; The Same `live` Folder Will Run There Too Later. Steps: [03-Hosting](../03-Hosting/02-site-live-karne-ke-kadam.md)

## The Plain Answer

- **The Best Way:** Our Own Small Node.js Program That Produces Ready-Made HTML Pages (This Is Called A Static Site), And Putting Them On **Cloudflare Workers Static Assets**. Cloudflare Itself Now Says To Start A New Static Site With Workers Instead Of Pages [1][2].
- **Hosting Can Start From ₹0.** Requests For Static Files Are Free With No Counted Limit [5], And There Is No Separate Money For Bandwidth (How Much Data Went) [6]. In The Crowd Of A Result Day This Is The Biggest Benefit.
- **Do Not Take The Free Plan Of GitHub Pages Or Vercel.** Vercel's Hobby Plan Is Only For Non-Commercial Use [42]. GitHub Pages Forbids Running An Online Business [39][40]; For An Information Site With Only Ads The Rule Is Not Clear, So Do Not Take The Risk. The Free Plans Of Netlify And Firebase Will Fill Up Quickly On A Crowded Day (Calculation Below).
- **The Free Plan Has A Limit Of 20,000 Files** [4]. 5,000 Posts Will Fit Comfortably. At 20,000 Posts The $5 A Month Plan Will Be Needed, Which Has 1,00,000 Files [4][6].
- **The Lowest Cost Of The First Year Is About ₹650** (Just One `.in` Name). Our Suggestion Is About ₹3,200 To ₹3,350 (`.in` For Three Years And `.com` With It; The Higher Figure Is With Cloudflare's GST).
- **The Rules Of `.in` Are Strict.** A Real Name And Address And KYC Are Needed, And A Service That Hides The Owner's Name Is Forbidden [68][69][70]. Do Not Put Words Such As India, Bharat, Bihar, Sansad, Gov, National In The Name.
- **This PC Has Windows 10, While Cloudflare's Old Command Tool Wrangler Supports Only Windows 11 On Windows** [13]. So It Is Better To Have Our Own "Publish" Button In The Admin Panel, Which Talks Directly To Cloudflare's API.
- **In The Beginning, Update Only From Your Own PC.** Add Updating From The Phone And Web Push (Browser Notification) In The Second Stage. A Telegram Channel Can Run Free From The First Day.

## 1. Which Technology

### 1.1 Which Is How Fast On Real Mobiles (India, November 2026)

HTTP Archive Adds Up Data Of Real Chrome Users Every Month. Below Is The Share Of Sites Of Each Technology That Came Out "Good" In All Three Of Google's Speed Checks (Core Web Vitals) [49]. The Three Checks Are: The Main Content Shows In 2.5 Seconds, A Response Comes Within 200 Milliseconds Of A Touch, And The Page Does Not Jump (0.1 Or Less) [59].

| Technology | India, Mobile: "Good" Sites | How Many Sites Were Checked |
|---|---|---|
| Hugo (Static) | 66% | 745 |
| Astro (Static) | 55% | 6,994 |
| All Sites With PHP | 37% | 2,60,076 |
| Django | 36% | 2,418 |
| WordPress | 34% | 1,66,959 |
| Next.js | 28% | 67,727 |
| Blogger | 7% | 16,196 |

Keep In Mind: This Only Shows A Match, It Does Not Prove A Cause. That People Who Make Good Sites Often Choose Static May Also Be One Reason. Eleventy Had Only 13 Sites In India, So Its Percentage Is Not Given Here. Our Real Speed Will Depend Most On The Ads.

Which Phones Our Readers Are On: 94.75% Of Mobiles In India Are Android [51]. Within Android, The Share Of Version 16 Is 38.03%, Of 15 Is 19.14% And Of 11 Is 6.12% [50]. Among Mobile Browsers 90.71% Is Chrome [52]. This Means There Are Old Phones Too, So It Is Necessary To Keep Little JavaScript (Code That Runs In The Browser) On The Page.

### 1.2 Comparison

The Opinion Below Is Ours; Where There Is A Number, It Is A Fact.

| Option | Safety | Speed On A Cheap Phone | 5,000 To 20,000 Posts | Ads |
|---|---|---|---|---|
| **Our Own Node.js Generator (Without Packages)** | Strongest: No Login, No Database And No One Else's Code On The Internet | The Lightest Page Possible | Fine; The File Limit Has To Be Watched | Full Freedom |
| Hugo | Strong; A Single Program | Very Good | Hugo Claims To Build Big Sites In Seconds [57] | Full Freedom |
| Eleventy | Good, But Npm Packages (Pieces Of Others' Code) Come In; Node.js Needed [58] | Very Good | Fine | Full Freedom |
| Astro | Good, But Npm Packages Come In | Good | Fine | Full Freedom |
| Next.js | In December 2025 A Fault Was Found In React Server Components That Let Code Run On The Server Without Login (Severity 10 Out Of 10); Next.js Was Also Affected [54] | Heavy JavaScript | Fine | Full Freedom |
| WordPress | 11,334 New Weaknesses In 2025, 91% In Plugins [53] | Depends On Theme And Plugins | Comfortably | Easy Plugins |
| PHP + MySQL (Our Own) | You Have To Protect The Server, Database And Login Yourself | Can Be Good | Comfortably | Full Freedom |
| Python/Django | You Have To Manage The Server Yourself | Can Be Good | Comfortably | Full Freedom |
| Blogger | Google Manages It | Weakest Result In India (See Above) | No Official Limit Of Posts Found | You Can Add Your Own ads.txt [56] |

| Option | Cost | For A Non-Programmer | Update From Phone |
|---|---|---|---|
| **Our Own Node.js Generator** | Hosting From ₹0 | Easy Once The Admin Panel Is Made; But If A Fault Comes In The Code, You Will Have To Get It Fixed | Not In The First Stage |
| Hugo, Eleventy, Astro | Hosting From ₹0 | You Will Have To Learn Files And Commands | By Way Of Git |
| Next.js | ₹0 If Output Is Static | Hard | By Way Of Git |
| WordPress | Hosting Every Year; PHP 8.3+ And MySQL 8.4+/MariaDB 10.11+ Needed [55] | Easiest To Write, Hardest To Keep Safe | Easiest |
| PHP Or Django | Cost Of The Server | Hard | You Have To Build It Yourself |
| Blogger | ₹0 | Easiest | Easy |

**Why Not Blogger:** The Name Runs Only On `www` Or Some Subdomain, Not Directly On The Bare `yourname.in`; From There It Only Redirects [56]. There Is No Full Control Over The Design And Headers. The Site Stays Tied To A Google Account. You Said "Only With Coding", And That Too Is Not Met By This.

**Why Not Hugo Or Astro:** Both Are Good. Hugo Is Our Second Option. But We Need An Admin With Forms, Date Checking And SEO Data, Which Would Have To Be Written Ourselves Anyway. The Danger Of Npm Packages Is Real: In September 2025 A Self-Spreading Worm Got Into More Than 500 Npm Packages And Searched For Cloud And GitHub Keys [60]. With Zero Packages This Road Stays Closed.

**The Honest Shortcoming:** There Is No Community Behind Our Own Generator. So The Code Must Be Small, Clean And With Automatic Tests, And Posts Should Stay In Plain JSON Files (A Simple Format For Keeping Data), So That They Can Be Taken To Hugo Or WordPress At Some Time.

## 2. Comparison Of Hosting

### 2.1 Cloudflare: Pages Or Workers

| Point | Workers Static Assets (Suggestion) | Pages |
|---|---|---|
| What Cloudflare Says Now | Start A New Site From Here [1][2] | Working, Documentation Also Exists [1] |
| Files, Free Plan | 20,000 In Every Version [4] | 20,000 [3] |
| Files, Paid Plan | 1,00,000 [4] | 1,00,000 [3] |
| Largest Size Of One File | 25 MiB [4] | 25 MiB [3] |
| Static Requests | Free, Without Limit [5] | Not Checked Separately |
| Bandwidth | No Separate Charge [6] | Not Checked Separately |
| Build From Git | 3,000 Build Minutes A Month, 1 At A Time [12] | 500 Builds A Month, 1 At A Time [3] |
| Dragging And Dropping Files In The Dashboard | No Documentation Found For This | Yes, But At Most 1,000 Files [2] |
| `_headers` (File Of Security Headers) | 100 Rules, Each Line 2,000 Characters [7] | Same [3] |
| `_redirects` (Sending An Old Link To A New One) | 2,000 Direct + 100 With Patterns [8] | Same [3] |
| Your Own Domain | The Domain's DNS Must Be On Cloudflare [9] | Needed For The Main Domain [3] |
| Going Back To An Old Version | From Among The Last 100 Versions [10] | From Old Deployments |

**Two Settings Never To Switch On:**

1. `run_worker_first`: With This, Code Runs Every Time A Page Is Opened And The Free Plan's Limit Of 1,00,000 Requests A Day Applies. As Soon As The Limit Is Crossed, The Reader Will See An Error [4][5].
2. "Workers Caching": When It Is On, Static Requests Are Also Counted For Money [6].

### 2.2 Can Ads Be Put On Cloudflare's Free Plan?

- We Found No Ban In Their Terms On Ads Or An Earning Site. The Bans Are On Things Like Taking Card Information, Dodging The Limit And Putting A Very Heavy Load [21].
- New Terms Will Apply From 15 January 2027. We Checked Those Too; They Also Have No Ban On Ads [22].
- **But There Are Two Warnings.** The Plans Page Says Free Is For Personal And Hobby Projects [23]. And Cloudflare Can Stop A Free Service At Its Own Will [21]. There Is Also No Uptime Guarantee On Free And Pro [23].
- Serving Video Or Very Large Files Through Their CDN (Servers Spread Around The World) Is Forbidden Unless You Take Their Paid Product For It [24]. So Always Link PDFs And Videos On The Government Site Only.

**Our Opinion:** Starting With Free Is Fine. As Soon As Earnings Begin, Take Workers Paid At $5 A Month. It Is Cheap And Also Raises The File Limit.

### 2.3 Other Hosts

| Host | What Is In The Free Plan | Earning Site | Our Decision |
|---|---|---|---|
| GitHub Pages | Site Up To 1 GB, About 100 GB A Month (Soft Limit) [39] | Use As Free Hosting To Run An Online Business Is Forbidden [39][40] | No |
| Netlify Free | 300 Credits A Month. Every Publish 15 Credits, Every GB 20 Credits, Every 10,000 Requests 2 Credits [41] | No Clear Rule Found | No |
| Vercel Hobby | 100 GB A Month [43] | Only Personal, Non-Commercial [42] | No |
| Firebase Hosting (Spark) | 10 GB Space, 360 MB Transfer A Day [44] | No Ban Seen | No; On Crossing The Limit The Site Can Be Closed Until The Next Month [45] |
| AWS CloudFront Free Plan | 10 Lakh Requests And 100 GB A Month, No Extra Bill [46][47] | No Ban Seen | Can Be Considered For Backup; Setup Is Hard |
| AWS CloudFront Pro | $15 A Month: 1 Crore Requests, 50 TB [46] | Yes | When It Grows Very Big |
| Hostinger Premium (India) | Not Free. ₹149 A Month, But ₹7,152 For 48 Months At Once; Then ₹449 A Month; GST Separate [48] | Yes | Only If WordPress Is Needed |
| Hostinger Unlimited (India) | ₹249 A Month, ₹11,952 For 48 Months At Once; Then ₹649 A Month; GST Separate [48] | Yes | Same |

Hostinger's Cheap Price Is For Paying 4 Years' Money In Advance. The Renewal (Taking Again) Price Is Two And A Half To Three Times, So Do Not Decide By Looking At The Advertised Price.

### 2.4 What Will Happen On Result Day

Suppose One Page Of Ours Is 100 KB And Asks For 5 Files When Opened For The First Time. This Is A Figure We Have Assumed; We Will Measure The Real One When The Site Is Made. Ad Files Come From Google's Server, Not From Ours.

| Host | How Many Pages Will Open On That Basis | On Crossing The Limit |
|---|---|---|
| Firebase Free | About 3,600 A Day | The Site Can Close [45] |
| Netlify Free | About 1,00,000 A Month (Counting The Credits Of Both Data And Requests), And That Too If You Do Not Publish Even Once | The Free Limit Is Fixed, It Does Not Go Further [41] |
| Netlify Free, Counting Only Publishing | The Credits Are Over In Just 20 Publishes In A Month | Same |
| AWS CloudFront Free | About 2,00,000 A Month (The Request Limit Comes First) | No Extra Bill. The First Time, A Crowd Up To 3 Times The Limit Has No Effect; On Crossing It Again And Again Or By Very Much, Speed Can Drop [47] |
| **Cloudflare Workers Static** | No Announced Limit On Requests [5] | - |

Cloudflare Gives Unmetered Protection From Floods Of Fake Traffic (DDoS) On Every Plan, On Free Too [26].

**Preparation For A Crowded Day:**

1. Make The Result's Page Before The Result Comes, Writing "Not Yet Out". As Soon As The Result Comes, Change Only The Link And The Status. The Address Of The Page Stays The Same.
2. Do Not Publish Any Change Of Design Or Code That Day.
3. The Names Of The CSS And JS Files Should Carry Their Identity, And The Files Of The Previous Version Should Stay Too. For A Few Seconds Of A Publish, New HTML And Old CSS Can Clash [11].
4. The Government Site Itself May Go Down. Also Write On Our Page A Second Government Link, Or A Way Such As SMS Or DigiLocker, If The Government Has Given One.
5. Do Not Panic If A Publish Fails. Cloudflare's Own Status Page Records A Small Problem In Making Workers With Static Assets On 24 December 2026 And In Uploads On 9 December 2026 [25]. The Admin Should Try Again By Itself After A While. The Old Site Should Still Keep Running Then.

**Distance From India:** When Checked From This PC On 26 December 2026, The Replies Of Cloudflare Sites Came From Cities In India Itself (Mumbai, Delhi, Hyderabad, Nagpur, Patna). This Is A One-Time Result Of One Internet Connection. When Our Site Is Live, Open `https://yourname.in/cdn-cgi/trace` And Look At The `colo=` Line From Both Jio And Airtel.

## 3. Steps To Switch The Site On (Windows)

Your Chosen Name Will Come In Place Of "Yourname". You Yourself Will Always Create Accounts, Enter Passwords, Accept Terms And Pay.

### 3.1 Once First: Account And Lock

1. Make A Separate Email For The Site's Work. This Email Must Not Depend On Your Domain, Otherwise If The Domain Is Blocked The Email Will Go Too.
2. Make A Free Cloudflare Account And Switch On 2FA (A Second Lock) At Once. Keep At Least Two Methods And Backup Codes. Windows Hello And The Phone's Fingerprint Also Work [20].
3. Keep Only This Site In This Cloudflare Account. If A Key Is Stolen, The Damage Stays Limited To This.

### 3.2 Way A: Without Code, From The Dashboard (Pages)

This Is The Easiest, But **At Most 1,000 Files** Go In This [2]. It Is Fine For A First Test Or An Emergency.

1. Have Our Program Make The `dist` Folder (The Ready Site Is In This).
2. Open **Workers & Pages** In The Cloudflare Dashboard, Then **Create Application**, Then The **Get Started** Of Pages.
3. Choose **Drag And Drop Your Files**, Write The Project Name, And Drag And Drop The `dist` Folder Or Its Zip.
4. Press **Deploy Site**. You Will Get A `pages.dev` Address.
5. Next Time Choose **Create A New Deployment** And **Production** In The Same Project.

Caution: A Project Made This Way Cannot Later Be Changed To The Git Way; A New Project Will Have To Be Made [2].

### 3.3 Way B: The "Publish" Button Of The Admin Panel (Our Suggestion)

Cloudflare Has A Direct Upload API (A Way To Send Files Straight From A Program). It Has Three Steps: Send The List Of Files, Send Only The Changed Files, Then Switch On The New Version [17]. This Can Be Done With Node.js's Own Parts (`fetch` And `crypto`), No Npm Package Is Needed. Cloudflare Calls This An Advanced Way And Advises Wrangler To Most People [17], So It Will Have To Be Tested Well.

**Making An API Token (A Limited Key For The Program)** [20]:

1. In The Dashboard, Profile Icon, Then **Settings**, Then **Account Settings**, Then **Access Management**, Then **Account API Tokens**, Then **Create Token**.
2. Choose **Start From Scratch** And Take The Account Policy.
3. Give Only The Workers Permission, Nothing Else. Never Give DNS, Email, Domain Or Billing Permission.
4. Choose **90 Days** In **Token Expiration**. Otherwise The Token Never Expires.
5. The Token Is Shown Only Once. Put It In The Admin Panel, Which Keeps It Encrypted (Locked) Outside The Website Folder. Never Keep It In WhatsApp, Email Or Notepad.

Name Of The Permission: Cloudflare Has Now Made New Roles. The **Workers Editor** Role Can Be Limited To A Single Worker And Can Update A Site Already Made. **Workers Admin** Is Needed To Make A New Worker [19]. But The Page Of The Upload API At Present Writes Only **Workers Admin** Or The Old **Workers Scripts Write** [18]. So First Try "Editor, Only On This Worker". If It Does Not Work, "Workers Scripts Write", Only On This Account.

### 3.4 Way C: By Command

| Task | New Tool `cf` | Old Tool Wrangler |
|---|---|---|
| Install | `npm install --global cf` | `npm i -D wrangler@latest` |
| Login | `cf auth login` | `npx wrangler login` |
| Send | `cf deploy` | `npx wrangler deploy` |
| Test Without Sending | `cf deploy --dry-run` | - |
| Go Back To The Old One | From The Dashboard | `npx wrangler rollback` |

- Cloudflare Now Advises `cf` For Both New And Old Projects [14]. It Came In Beta On 28 September 2026 [15].
- But For A Plain Static Folder `cf` Still Rests Internally On The Wrangler Setting [16].
- Wrangler Is Officially Supported On macOS 13.5+, Windows 11 And New Linux [13]. **This PC Has Windows 10.** It May Run, But We Have Not Tested It And There Will Be No Support.
- Both Are Npm Packages, Which Means The Zero-Package Policy Breaks. So Keep This Only For Emergencies.

The Smallest Setting File `wrangler.jsonc` For Wrangler:

```json
{
  "name": "my-site",
  "compatibility_date": "2026-12-25",
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

After Your Domain Is Connected, Also Add `"workers_dev": false` In It. If You Add It Earlier, There Will Be No Address At All To Open The Site.

### 3.5 Way D: Automatically From Git

Git Is A Tool That Keeps The History Of Every Change. If You Connect A Private GitHub Repository (A Closed Folder) To Cloudflare, The Site Publishes Itself On Every Change. In The Dashboard: **Workers & Pages**, **Create Application**, **GitHub**, Choose The Repository, **Save And Deploy** [12]. Keep In Mind: By Default Cloudflare Runs Wrangler On Its Own Computer To Publish [12]; Nothing Is Installed On Your PC.

The Security Report (`06-security-research.md`) Prefers This Way, Because History And Backup Come Together. In Way B You Have One Account Fewer To Manage, And Publishing Works Even If GitHub Is Down. **Our Opinion:** Daily Publishing By Way B, And A Copy Of Every Day In A Private GitHub As Backup. If You Want The Phone Work Later, Way D Will Be Ready.

### 3.6 Connecting Your Own Domain

1. In The Cloudflare Dashboard, **Domains**, Then **Onboard A Domain**, Write Your Name, Choose The **Free** Plan [27].
2. Cloudflare Will Give Two Nameservers (Servers That Tell The Domain's Direction). On The Website Of The Registrar (Where You Bought The Domain), Remove The Old Ones And Put In These Two [27].
3. Wait For The Domain To Become "Active".
4. **Workers & Pages**, Your Worker, **Settings**, **Domains & Routes**, **Add**, **Custom Domain**. Write `yourname.in`. Cloudflare Itself Makes The DNS Record And The HTTPS Certificate [9].
5. Make A Redirect Rule To Send `www` To The Main Name: From `http*://www.*` To `https://${2}`, Code 301 [28].
6. Switch On **SSL/TLS**, **Edge Certificates**, **Always Use HTTPS** [29].
7. Close The `workers.dev` Address, So That Google Does Not See The Site In Two Places.

### 3.7 contact@yourname.in (Free Email Forwarding)

1. **Compute**, **Email Service**, **Email Routing**, **Onboard Domain**, **Done** [30].
2. Add Your Email In **Destination Addresses** And Verify It.
3. **Routing Rules**, **Create Routing Rule**, `contact`, "Send To An Email", **Save**.
4. Send A Test From Some Other Email.

The Free Plan Has No Limit On Incoming Mail [31]. **Keep In Mind:** This Is Only A Way For Mail To Come In. If You Reply, Your Real Gmail Address Will Show. So Use Only The Separate Email Of 3.1. To Send Mail To Anyone Outside, Workers Paid Is Needed [31].

### 3.8 Analytics Without Cookies

Cloudflare Web Analytics Is Free And Cloudflare Says That It Does Not Collect Visitors' Private Information [32]. To Switch On: **Web Analytics**, **Add A Site**, Your Domain, **Done** [33]. If The Page Has `Cache-Control: no-transform`, It Is Not Added Automatically [33]. Ad-Blockers Stop It [33], So Real Readers Will Be More Than The Number Shown.

The AdSense Cookies That Come With Ads Are A Separate Matter; Their Consent And The Privacy Policy Are In Another Report.

### 3.9 Adding The Site To Google And Bing

1. **Google Search Console:** Choose The "Domain" Property. This Shows Http, Https And All Subdomains Together, And Is Verified Only By A DNS Record [88]. Put The TXT Record Google Gives Into Cloudflare's DNS.
2. **Sitemap:** In The Sitemaps Report, Put `https://yourname.in/sitemap.xml` And Press **Submit** [89].
3. **Bing Webmaster Tools:** **My Sites**, **Import**, And Bring The Site From Search Console. No Separate Verification Is Needed [90].
4. **IndexNow** (A Way To Tell Search Engines Such As Bing As Soon As A New Page Is Made): Keep A Key File At The Root Of The Site And Send The Changed Addresses After Publishing. Up To 10,000 Addresses At A Time [91].
5. **Google Indexing API** Is Only For Pages That Have JobPosting (The Special Data For Jobs) Or Live Video [92]. Do Not Use It For Results, Admit Cards And Answer Keys.

## 4. Domain: `.in` Or `.com`

### 4.1 Prices (26 December 2026)

| Registrar | `.in` First Time | `.in` Renewal | `.com` First Time | `.com` Renewal |
|---|---|---|---|---|
| BigRock [63][66] | 1 Year ₹549; Or 3 Years ₹1,799 | ₹899 | 1 Year ₹749 | ₹1,479 |
| Hostinger [61][65] | 3 Years ₹1,799 (First Year ₹1) | ₹899 | 3 Years ₹2,999 (First Year ₹1) | ₹1,499 |
| GoDaddy [62][64] | First Year ₹1, But On Taking 3 Years | ₹899 Every Additional Year | First Year ₹1, But On Taking 3 Years | ₹1,699 Every Additional Year |
| Namecheap [67] | $9.98 (About ₹928) | $11.98 (About ₹1,114) | - | - |
| Cloudflare [71][72] | Does Not Sell | - | $11.17 (About ₹1,038) | Same Price |

- **The Truth About "Domain For ₹1":** This Is Only On Taking 3 Years At Once. The Real Bill Is ₹1,799.
- GST Is Added Separately To Hostinger's Price [61].
- Cloudflare's `.com` Price Is From The Tracker Of Another Website [72]; Cloudflare Only Says That It Sells At Cost Price. Check It While Buying.
- Choose The Registrar On These Points More Than On Price: 2FA Available, Transfer Lock Present, Auto-Renew Present, And It Lets You Change The Nameserver.

### 4.2 Rules Of `.in`

| Rule | Meaning |
|---|---|
| Correct Name, Address, Phone And Email Are Required [68] | On Wrong Information The Domain Can Be Blocked Or Cancelled At Once |
| A proxy/privacy Service That Hides The Name Is Forbidden [68][70] | If You Hide It, You Will Not Be Treated As The Owner |
| KYC (Identity Check) Required [69] | The Name Must Match The ID Card Exactly [75] |
| The Registry Can Block Or Cancel A Domain At Its Own Judgement [68] | No Guarantee Of A Long Notice |
| Hoarding Domains To Sell Them At A High Price Is Forbidden [70] | Take Only A Name For Your Own Use |

- According To A Law Firm, From 2026 KYC Must Be Completed Within 7 Days Of Registration Or Renewal [76]. Hostinger Gets Phone And Email Verified; If The Email Is Not Verified In 7 Days The Domain Can Be Blocked [74].
- **Will Everyone See My Address?** We Looked At The Public Record Of `google.in`: Name, Email, Phone, Street And City Were Hidden; The Organisation's Name, State And Country Were Showing [79]. This Means An Ordinary Person Does Not See Everything, But The Registry And The Law Have The Full Information. Think Before Writing In The "Organisation" Box; It Can Be Seen.

### 4.3 The Biggest Risk In Choosing A Name

- Hostinger Says That The Registry Checks By Hand `.in` Names With Words Such As Fin, Tax, Digital, India, National, And This List Can Grow [74].
- **A Real Example:** In July 2026 `chalosansad.in` Was Blocked 3 Days After It Was Made. First A Fault In WHOIS (Owner Information) Was Given, Then "Critical Keyword", And In September The Law On The National Emblem And Names Was Cited [77][96]. This Is From The Organisation That Is Helping The Owner; The Other Side Sees It As Following The Rule And Says That The `.com` Address Kept Running [78].
- The Government Has Taken Back Names Such As `mygov.in`, `newindia.in` And `govts.in` Under This Same Rule [73].
- The Registry's Old Reserved List (2004-05) Has Names Such As Gov, India And Bihar. Sarkari, Rojgar, Naukri And Result Were Not Found In It [80]. But This Is No Guarantee, Because No Public List Of "Critical Keywords" Was Found.

**Suggestion:** Take A New Brand Name That You Have Made Up Yourself. It Should Not Have India, Bharat, Bihar, Gov, Sansad, Ministry, National, Board Or The Name Of Any Commission. Do Not Take A Name Similar To "Sarkari Result" Or "Rojgar Bihar" Either. Keep `.in` As The Main One And Buy The Same Name In `.com` Too. If `.in` Is Blocked, The Site Can Be Started On `.com` In A Few Minutes.

### 4.4 Check Yourself Whether The Name Is Free Or Not

RDAP Is The Way To Search The Registry's Official Record. Open These Addresses In The Browser:

- For `.in`: `https://rdap.nixiregistry.in/rdap/domain/yourname.in` [79]
- For `.com`: `https://rdap.verisign.com/com/v1/domain/yourname.com` [81]

If A Record Opens, The Name Is Sold. If "404" Or "Not Found" Comes, It Is Probably Free. We Tested Today With Both Kinds Of Names And It Worked Correctly. A Reserved Name Can Show As Free Here, So The Final Confirmation Will Be At The Registrar. Do Not Search Your Favourite Name On Some Unfamiliar "Domain Checker" Site.

## 5. Cost Of The First Year

| Item | Lowest | Suggestion | On Growing |
|---|---|---|---|
| `.in` Domain | 1 Year ₹549 + GST = About ₹648 | 3 Years ₹1,799 + GST = About ₹2,123 | Same |
| `.com` Domain | - | About ₹1,038 (Cloudflare, $11.17) | Same |
| Hosting | ₹0 | ₹0 | Workers Paid $60 A Year = About ₹5,577 |
| HTTPS, DDoS Protection | ₹0 | ₹0 | ₹0 |
| contact@ Email Forwarding | ₹0 | ₹0 | ₹0 |
| Analytics | ₹0 | ₹0 | ₹0 |
| Telegram Channel And Bot | ₹0 | ₹0 | ₹0 |
| **Total (Our Calculation), If GST Is Not Charged On Cloudflare** | **About ₹650** | **About ₹3,200** | **About ₹8,700** |
| **Total, If 18% GST Is Charged On Cloudflare Too [95]** | **About ₹650** | **About ₹3,350** | **About ₹9,950** |

The GST Rate Is Not Written On Cloudflare's Page; 18% Is Our Estimate. Before Paying, Look At The "Tax" Line In The Bill.

**Separately, If Needed:**

- Cloudflare Pro (More Firewall Rules): $20 A Month If Taken Yearly, Which Is About ₹22,300 A Year (About ₹26,300 If 18% GST Applies) [23][95]. $25 If Taken Month By Month. Not Needed At The Start.
- Web Push Service: See Section 7 Below.
- In The Second Year Only The Domain Renewal: `.in` ₹899 + GST = About ₹1,061, If The 1-year One Had Been Taken.

For Comparison: Hostinger Premium With WordPress Asks ₹7,152 + GST = About ₹8,439 At Once For 48 Months [48].

On Payment In Dollars The Bank May Add Its Own Fee Or Tax; We Have Not Added That.

## 6. How To Update From The Phone Later

| Method | How It Works | Benefit | Drawback |
|---|---|---|---|
| **1. Only PC** (Start) | Admin Opens Only Inside Your Own Computer | Safest; No Login Page On The Internet | No Update If You Are Outside |
| **2. From GitHub** | Change A File Of The Private Repository From The Phone's Browser, Cloudflare Publishes By Itself | Works Even When The PC Is Off; Full History | The File Format Can Get Spoiled; No Form; The GitHub Account Becomes A New Key |
| **3. Cloudflare Tunnel + Access** | Open The Admin Address From The Phone, Cloudflare Checks Identity First, Then The PC's Admin Opens | The Same Full Form; No Port (Door) Opens In The Router [35] | The PC And Internet Must Stay On; The Way To The Admin Gets Connected To The Internet |
| **4. Admin In The Cloud** | Admin Itself Runs On Cloudflare, Behind Access | No Need For The PC | The Most New Code And The Biggest Danger |

- **Access** Is Cloudflare's Watchman. By Default It Stops Everyone; Only An Email On Your List Gets In [34]. On Top, You Can Also Add A Check Of The Phone's Fingerprint Or An Authenticator App [36].
- It Is Free For Up To 50 People [23]. But Even On Choosing The Free Plan, Payment Information Is Asked During Setup [37]. You Will Fill It In Yourself.

**Suggestion:** Method 1 For The First 2-3 Months. Then, If Needed, Method 3, With These Conditions:

1. Only Your One Email In Access, And passkey/fingerprint Required.
2. Our Admin's Own Password And TOTP (A 6-digit Code) Should Also Remain. Two Separate Locks.
3. Session Of 30 Minutes To 1 Hour.
4. From The Phone Route Only Writing And Publishing Posts. Seeing The Token, Changing Settings And Downloading Backup Only On The PC.

## 7. Notices To Readers: Web Push And Telegram

### 7.1 Web Push

Web Push Means A Notification That Comes In The Browser Even When The Site Is Closed.

| Option | Price | Effort | Privacy |
|---|---|---|---|
| **Our Own (VAPID)** | Can Start Within Cloudflare's Free Limit | The Most: Encryption, Database And Queue Will Have To Be Built Ourselves | The Best; Data Stays With Us |
| **Firebase Cloud Messaging** | No Money For Sending; Default Limit 6,00,000 Messages Per Minute [85] | Medium | Google's Script Gets Added |
| **OneSignal** | Free Up To 10,000 People At A Time; Growth $19 A Month + $0.004 Per Web Push Subscriber [82] | Little | Data Is With An Outside Company |
| **Webpushr** | Free Up To 10,000; $29 A Month Up To 50,000; $49 A Month Up To 1,00,000 [84] | Little | Data Is With An Outside Company |
| **LaraPush** (This Is What Is On sarkariresult.com) | $499 Or $799 Once, Tax Separate [83] | Medium | The Company Claims Unlimited Subscribers |

- VAPID Is The Standard By Which The Push Server Recognises That The Notification Was Sent By The Real Site. Every Notification Has To Be Encrypted And The Signature Cannot Last More Than 24 Hours [86].
- Free Limits For Building Our Own Push: Writing 1,00,000 Rows A Day In The D1 Database [38], And Limited Outside Requests From A Worker At A Time [4]. So Thousands Of People Will Have To Be Sent To In Pieces.
- Web Push Works On iPhone Only When The Reader Adds The Site To The Home Screen [87]. iPhones Are Only 5.2% Of Mobiles In India [51], So This Is Not A Big Problem.

**Suggestion:** Do Not Add Push On The First Day. It Would Be The Site's First Online Database, Which Means A New Safety Burden. Build Your Own VAPID One When Daily Readers Are Firm. Do Not Ask For Permission As Soon As The Page Opens; Ask Only When The "Want Notices Of This Recruitment" Button Is Pressed.

### 7.2 Telegram

A Telegram Channel Is Free And Can Be Connected To A Bot (An Account That Posts Automatically). The Official Limits Of A Bot [93]:

- Do Not Send More Than 1 Message In 1 Second In One Chat.
- Not More Than 20 In 1 Minute In A Group.
- In All, About 30 Per Second To Different People (This Limit Rises On Paying; We Do Not Need It).
- On Crossing The Limit, Error 429 Comes And The Waiting Time Is Told.

In A Channel One Post Goes To All Members, So These Limits Are Plenty For Us. The Bot's Token Is Also A Key; Keep It As Safe As The Cloudflare Token, And Give The Bot Only The Right To Post In The Channel.

## Suggestions For Our Website

**Now (Before The Site Is Live):**

1. Our Own Node.js Generator, Zero Npm Packages. Output Only In The `dist` Folder.
2. Hosting: Cloudflare Workers Static Assets, Free Plan.
3. A "Publish" Button In Admin: First Check, Then Backup, Then Upload, Then Open The Live Site And Match.
4. A Meter Of Files Shows In Admin: Warning At 18,000, Stop At 20,000. With 10 New Posts A Day About 3,650 Pages Will Be Made In A Year (Our Estimate), So It May Take 4-5 Years For The Limit To Come.
5. Keep Only One Page For Every Recruitment And Keep Adding The Admit Card, Result And Answer Key To It. This Keeps The Files Fewer And The Reader Remembers Just One Address.
6. Keep The Weight Of Your HTML, CSS And JS Below 100 KB (Without Ads). The Checked Pages Of The Two Big Sites Were About 1,053 KB And 1,809 KB (`00-dono-website-ki-seedhi-jaanch.md`).
7. Choose A Name, Check It With RDAP, Then Take `.in` For 3 Years + `.com` For 1 Year. Auto-Renew And Transfer Lock On Both.
8. Switch On Email Forwarding, Web Analytics, Search Console, Bing And The Telegram Channel. All Free.

**When Earnings Begin:**

9. Take Workers Paid ($5 A Month).
10. Practise Putting The Ready Copy Of The Site On Another Host, So That The Site Comes Back Even If The Cloudflare Account Is Closed.

**Later (3-6 Months):**

11. Update From The Phone: Tunnel + Access.
12. Our Own Web Push, Asking Permission Only When A Button Is Pressed.

**Do Not:** The WordPress Plugin Way, A Site With Ads On GitHub Pages Or Vercel Hobby, Paying For 48 Months Of Hosting At Once, A Domain That Looks Like A Government One, And Sending The Token In Chat.

## What Could Not Be Found Out

- Whether Wrangler Or `cf` Really Runs On This Windows 10 PC. We Have Not Installed It.
- Whether An "Editor" Token Limited To A Single Worker Works Fully On The Direct Upload API. Two Pages Of Cloudflare Say Different Things [18][19]. It Will Have To Be Tested On A Real Account.
- The Full List Of "Critical Keyword" `.in` Words. No Public List Was Found.
- From Which Date `.in` KYC Applied To Every Registrar. Sources Gave Different Dates.
- Cloudflare Has Not Clearly Written Anywhere That Ads Will Run On The Free Plan. We Only Saw That There Is No Ban.
- The Rule On Earnings Of Netlify's Free Plan.
- Cloudflare Registrar's `.com` Price From Its Own Page. The Price Is Taken From Another Site's Tracker [72].
- Whether The Traffic Of Cloudflare's Free Plan Always Comes From India On Jio And Airtel. A Complaint Of April 2026 In The Cloudflare Community Showed In Search That Free Plan Traffic Was Coming From Europe, But That Page Did Not Open. It Will Have To Be Checked When Live.
- How Much Time Our Program Will Take To Make And Upload 5,000 Or 20,000 Pages. We Will Measure When The Program Is Made.
- The Official Limit Of The Number Of Posts In Blogger.

## Sources

All Opened On 26 December 2026.

### Cloudflare

1. https://developers.cloudflare.com/pages/ : Advice Of Workers For A New Site
2. https://developers.cloudflare.com/pages/get-started/direct-upload/ : Dragging And Dropping Files In Pages, Limit Of 1,000 Files
3. https://developers.cloudflare.com/pages/platform/limits/ : Limits Of Pages
4. https://developers.cloudflare.com/workers/platform/limits/ : Limits Of Workers
5. https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ : Static Requests Free
6. https://developers.cloudflare.com/workers/platform/pricing/ : $5 Plan, No Charge For Bandwidth, Note On Caching
7. https://developers.cloudflare.com/workers/static-assets/headers/ : `_headers`
8. https://developers.cloudflare.com/workers/static-assets/redirects/ : `_redirects`
9. https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ : Your Own Domain
10. https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ : Going Back To An Old Version
11. https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/ : Clash Of New And Old Files At Publish Time
12. https://developers.cloudflare.com/workers/ci-cd/builds/ And https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/ : Publishing From Git And Its Limit
13. https://developers.cloudflare.com/workers/wrangler/install-and-update/ : On Which Systems Wrangler Is Supported
14. https://developers.cloudflare.com/cf/get-started/ : The New `cf` Tool And Commands
15. https://blog.cloudflare.com/cloudflare-cf-cli-launch/ : Announcement Of `cf`
16. https://developers.cloudflare.com/cf/projects/ : Static Folder And Wrangler Setting
17. https://developers.cloudflare.com/workers/static-assets/direct-upload/ : The Three-Step Upload API
18. https://developers.cloudflare.com/api/workers/assets/upload/methods/create-session/ : Which Permissions The Upload API Accepts
19. https://developers.cloudflare.com/workers/authorization/workers/ : Workers Editor And Admin Roles
20. https://developers.cloudflare.com/fundamentals/api/get-started/create-token/ And https://developers.cloudflare.com/fundamentals/user-profiles/2fa/ : Making A Token And 2FA
21. https://www.cloudflare.com/terms/ : Current Terms
22. https://www.cloudflare.com/terms-update/ : Terms In Force From 15 January 2027
23. https://www.cloudflare.com/plans/ : Prices Of Free, Pro And Zero Trust
24. https://www.cloudflare.com/service-specific-terms-application-services/ : Rule On Video And Large Files
25. https://www.cloudflarestatus.com/api/v2/incidents.json : Recorded Problems Of December 2026
26. https://developers.cloudflare.com/ddos-protection/ : DDoS Protection On Every Plan
27. https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/ : Bringing A Domain To Cloudflare
28. https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/ : Redirect Of Www
29. https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/ : Always HTTPS
30. https://developers.cloudflare.com/email-service/get-started/route-emails/ : Steps Of Email Forwarding
31. https://developers.cloudflare.com/email-service/platform/pricing/ : Email Prices
32. https://developers.cloudflare.com/web-analytics/about/ : Web Analytics And Privacy
33. https://developers.cloudflare.com/web-analytics/get-started/ And https://developers.cloudflare.com/web-analytics/faq/ : Switching On And Shortcomings
34. https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/ : Access
35. https://developers.cloudflare.com/tunnel/ : Tunnel
36. https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/independent-mfa/ : Second Lock In Access
37. https://developers.cloudflare.com/cloudflare-one/setup/ : Payment Information Even On The Free Plan
38. https://developers.cloudflare.com/d1/platform/pricing/ : Free Limit Of D1

### Other Hosts

39. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits : Limits Of GitHub Pages
40. https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features : Rule On Earning Sites
41. https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ : Netlify Credits
42. https://vercel.com/legal/terms : Hobby Only For Non-Commercial
43. https://vercel.com/docs/limits/fair-use-guidelines : Vercel's Limit
44. https://firebase.google.com/pricing : Firebase Prices
45. https://firebase.google.com/docs/hosting/usage-quotas-pricing : What Happens On Crossing The Limit
46. https://aws.amazon.com/cloudfront/pricing/ : CloudFront Plans
47. https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html : What Happens On Crossing The Limit
48. https://www.hostinger.com/in/pricing : Hostinger India Prices

### Technology, Speed And Safety

49. https://cdn.httparchive.org/v1/cwv?technology=WordPress&geo=India&rank=ALL&start=latest : HTTP Archive Data, 1 November 2026; The Others Were Seen By Changing `technology=`
50. https://gs.statcounter.com/android-version-market-share/mobile/india : Android Versions, November 2026
51. https://gs.statcounter.com/os-market-share/mobile/india : Share Of Android And iPhone, November 2026
52. https://gs.statcounter.com/browser-market-share/mobile/india : Mobile Browser, November 2026
53. https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/ : WordPress Weaknesses, Year 2025
54. https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components : Fault Of React/Next.js
55. https://wordpress.org/about/requirements/ : Requirements Of WordPress
56. https://support.google.com/blogger/answer/9691230?hl=en : Blogger's Domain And ads.txt
57. https://gohugo.io/about/introduction/ : Hugo
58. https://www.11ty.dev/docs/ : Eleventy Needs Node.js
59. https://web.dev/articles/vitals : Limits Of Core Web Vitals
60. https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem : The Npm Worm

### Domain

61. https://www.hostinger.com/in/tld/in-domain : Hostinger `.in`
62. https://www.godaddy.com/en-in/tlds/in-domain : GoDaddy `.in`
63. https://www.bigrock.in/tld/in-domain : BigRock `.in`
64. https://www.godaddy.com/en-in/tlds/com-domain : GoDaddy `.com`
65. https://www.hostinger.com/in/tld/com-domain : Hostinger `.com`
66. https://www.bigrock.in/tld/com-domain : BigRock `.com`
67. https://www.namecheap.com/domains/registration/cctld/in/ : Namecheap `.in`
68. https://www.registry.in/system/files/Terms_and_Conditions_for_Registrants.pdf : Terms Of `.in`
69. https://www.registry.in/kyc-mandatory : KYC Required
70. https://www.registry.in/advisories : Ban On Privacy Service And Hoarding Names
71. https://www.cloudflare.com/tld-policies/ : Which Names Cloudflare Sells (Not `.in`)
72. https://cfdomainpricing.com/ : Outside Tracker Of Cloudflare's `.com` Price, Of 25 December 2026
73. https://www.registry.in/system/files/acquisitions-of-domain-name-for-govt-04-08-2025.pdf : Names The Government Took
74. https://www.hostinger.com/support/requirements-to-register-in-domains-at-hostinger/ : `.in` Checks And Words That Get Blocked
75. https://domainindia.com/support/kb/mandatory-kyc-for-in-domains : How KYC Is Done
76. https://hlc.com/en/publications/nixi-nixes-domain-investing : The 7-day KYC Rule
77. https://internetfreedom.in/nixi-drops-its-critical-keyword-reaches-for-the-emblems-act-instead/ : The `chalosansad.in` Case, The Owner's Side
78. https://www.techpolicylaw.org/posts/chalosansad-in-suspension-by-nixi-censorship-story-or-compliance-story-registration-dispute : Another Opinion On The Same Case
79. https://rdap.nixiregistry.in/rdap/domain/google.in : Public Record Of `.in`
80. https://www.registry.in/system/files/Reserved_Names_0.pdf : Old List Of Reserved Names
81. https://data.iana.org/rdap/dns.json : Official RDAP Servers Of `.com` And `.in`

### Sending Notices

82. https://onesignal.com/pricing : OneSignal
83. https://larapush.com/pricing/ : LaraPush
84. https://www.webpushr.com/pricing : Webpushr
85. https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas : Limit Of FCM
86. https://web.dev/articles/push-notifications-web-push-protocol : VAPID And Encryption
87. https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ : Web Push On iPhone

### Search Engines, Telegram And Rates

88. https://support.google.com/webmasters/answer/9008080 : Proving Ownership In Search Console
89. https://support.google.com/webmasters/answer/7451001 : Submitting A Sitemap
90. https://blogs.bing.com/webmaster/2019/9/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools/ : Import In Bing, Updated In June 2025
91. https://www.indexnow.org/documentation : IndexNow
92. https://developers.google.com/search/apis/indexing-api/v3/using-api : Which Pages The Indexing API Is For
93. https://core.telegram.org/bots/faq : Limits Of Telegram Bots
94. https://open.er-api.com/v6/latest/USD : Dollar Rate, 25 December 2026

### Sources Added In The Fact Check

95. https://developers.cloudflare.com/billing/understand/sales-tax/ : Cloudflare And India's GST
96. https://internetfreedom.in/first-invalid-whois-then-a-critical-keyword-iff-gives-legal-assistance-over-nixis-suspension-of-chalosansad-in/ : First Article On `chalosansad.in`, With Dates

## Fact Check (26 December 2026)

This Check Was Done By Another Person (An Independent Fact-Checker) By Opening Every Source Again Himself. Prices And Limits Are Of That Same Day.

| Claim | Result | Source |
|---|---|---|
| Cloudflare Advises Workers For A New Static Site | Correct | [1] |
| Free 20,000 And Paid 1,00,000 Files; One File 25 MiB | Correct | [3][4] |
| Static Requests Free, Without Limit; No Money For Bandwidth; Paid Plan $5 A Month | Correct | [5][6] |
| Cost Or Limit Applying From `run_worker_first` And Workers Caching | Correct | [5][6] |
| 1,000 Files By Dragging In Pages; Cannot Be Changed To Git Later | Correct | [2] |
| `_headers` 100 Rules / 2,000 Characters; `_redirects` 2,000 + 100; Rollback 100 Versions | Correct | [7][8][10] |
| Wrangler Supports Only Windows 11 On Windows | Correct | [13] |
| Upload API In Three Steps; Two Pages Write The Permission Differently | Correct | [17][18][19] |
| Cloudflare's Terms: No Ban On Ads Found; Service Can Be Stopped Without Notice; New Terms From 15-01-2027 | Correct; Also Did Not Find It Clearly Written That "Ads Will Run" | [21][22][23] |
| Upload Problems Of 9 And 24 December 2026 | Correct | [25] |
| Limits Of GitHub Pages, Vercel Hobby, Firebase, CloudFront | Correct; Added "No Effect In The First Crowd" For CloudFront | [39]-[47] |
| 1,50,000 Pages A Month On Netlify Free | Turned Out Wrong: The Credits Of Requests Were Not Counted; The Correct Figure Is About 1,00,000 | [41] |
| Hostinger India Prices (₹149 / ₹249; 48 Months; GST Separate) | Correct | [48] |
| Speed Table (India, November 2026) | Correct; All Seven Percentages Worked Out Again | [49] |
| Android 94.75%, iPhone 5.2%, Chrome 90.71% | Correct | [50][51][52] |
| Domain Prices Of BigRock, Hostinger, GoDaddy, Namecheap | Correct; Pages Opened And Seen In A Browser | [61]-[67] |
| `.com` On Cloudflare $11.17 | Could Not Be Confirmed: Found Only On The Outside Tracker, Not On Cloudflare's Own Page | [72] |
| GST Had Not Been Added To Cloudflare's Price | Corrected: Added A Second Total With GST | [95] |
| `.in`: Correct Information, Proxy Forbidden, KYC Required | Correct | [68][69][70] |
| KYC Within 7 Days | Correct That The Law Firm Writes This; 7 Days Not Found Written On The Registry's Own Page | [69][76] |
| `chalosansad.in` Was Blocked After 3 Days In July 2026 | Correct; Completed The Order Of The Reasons | [77][96] |
| Checking A Name By RDAP; 404 If Not Found | Correct; Tried On Both | [79][81] |
| Prices And Limits Of OneSignal, Webpushr, LaraPush, FCM | Correct | [82]-[85] |
| IndexNow 10,000 Addresses; Indexing API Only For JobPosting And Live Video | Correct | [91][92] |
| Limits Of Telegram Bots | Correct | [93] |
| Dollar ₹92.95 And The Sums In The Report | Correct | [94] |
