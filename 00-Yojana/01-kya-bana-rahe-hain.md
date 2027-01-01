# What We Are Building (Written Plan)

**Version:** 2, 27 December 2026. Look At This Page Before Adding Any New Feature. If A Decision Changes, Change It Here First, Then In The Code. Which Page Is Where And Which Fields A Post Has Is On The [Structure Page](04-dhaancha.md).

## In One Sentence

**FormDarpan** Tells Which Government Form Is Open Now, On Which Day It Will Close And Where The Original Notice Is. From Panchayat To The Central Government, All In One Place.

## For Whom

| | |
|---|---|
| Who | Job Seekers From Class 10 To Post Graduate, Mostly 18 To 35 Years Old |
| Language | Plain, Simple English. Names Of Posts And Organisations Stay As They Are In The Notice |
| On What | A Cheap Android Phone, A 360 Pixel Wide Screen, Slow 4G. Computer Later |
| From Where | First Bihar, Then UP, Jharkhand And All Of India |

## Which Problems We Solve

1. **The Date Passes.** So Everywhere The Biggest Letters Are "How Many Days Left", And The List Is In That Order.
2. **False And Old Information.** So Every Recruitment Has The Original Government Notice And The Date Of Checking.
3. **"Is This For Me Or Not" Is Hard To Understand.** So Filtering By Education, State, Age And Level.
4. **Small Village And District Recruitments Are Not Found Anywhere.** So Anganwadi, Kotwal, Panchayat And Municipal Bodies Too.
5. **Fake Download Buttons And Popups.** We Do Not Have Them.

## What The Reader Will Do

Home → Choose Your Education Or State → Open The Recruitment Slip → Read The Notice → Fill The Form On The Government Site.
Any Recruitment Should Be Reachable In Three Taps.

## Three Lists

### 1. Without These The Site Will Not Open

- [X] Information Pages, List Of Recruitments, Search, Filtering, 404 Page
- [X] Admin Panel: Draft, Preview, Publish, Correct, Remove, Backup
- [X] 11 Policy And Information Pages
- [X] Security Scan Before Publishing
- [X] **All Windows Updates And The Folder Lock** (Done On 27 December 2026, [Steps](../06-Security/01-shuruaati-suraksha.md))
- [ ] **Secret Email**, With Two-Step Login (Your Job, [Steps](../06-Security/01-shuruaati-suraksha.md))
- [ ] **Trademark Check Of The Name** (Your Job, [Steps](../03-Hosting/01-naam-aur-domain.md))
- [ ] **Domain Becoming Active** (Your Job, [Steps](../03-Hosting/01-naam-aur-domain.md))
- [X] **Your Name, City And Email** In The Settings (27 December 2026)
- [X] **Panel Login** With Mobile Code (Made On 27 December 2026, [Steps](../04-Updates/00-pehli-post-chhapen.md))
- [ ] **First Full Copy On USB** (Your Job, [Steps](../06-Security/04-backup-aur-wapsi.md))
- [ ] **Talk To A Lawyer Once** ([List](../05-Legal/01-launch-se-pehle.md))

### 2. After The Site Opens, Soon

- [ ] Add A Service That Sends An Alert To The Phone When The Site Is Down, On The Very First Day ([Steps](../03-Hosting/03-live-hone-ke-baad.md))
- [ ] Turn On The Six Cloudflare Notifications, On The Very First Day ([Same Page](../03-Hosting/03-live-hone-ke-baad.md))
- [ ] Google Search Console
- [X] Telegram, WhatsApp, YouTube, Instagram, X And LinkedIn Channels (Made On 27 December 2026, Linked At The Bottom Of Every Page; First Message After The Site Opens)
- [X] "Identify The Real Government Site" And "Exam Calendar" Pages
- [X] Find New District Notices Every Day Automatically And Show Them In The Panel ([Method](../04-Updates/05-bharti-suchi.md))
- [ ] Our Own Practice Questions With Big Posts

### 3. In Future, Only When Readers Ask

- [ ] Exam Information On The Phone (Web Push), Only To Those Who Ask
- [ ] Our Own Mock Test Or Notes, For A Fee
- [ ] Android App

## What We Deliberately Did Not Build

| Thing | Why Not |
|---|---|
| Login For Readers | No Account Is Needed To Read Information. If There Is No Account, There Is Also No Data Worth Stealing |
| Payment | Nothing To Sell Yet. If We Add It, Then Through A Trusted Gateway, Card Details Never With Us |
| Chatbot, Comments | Daily Watching And The Risk Of Wrong Information |
| Separate Database Server | All Pages Are Built In Advance. There Is No Database, So It Cannot Be Attacked And There Is No Rent |
| Next.js, Tailwind, Outside Packages | Plain Code Is Doing The Job. Not A Single Outside Package, So Their Weaknesses Do Not Come Here |

## Your Daily Work

**Keep 45 To 60 Minutes A Day.** The Split:

- **5 Minutes:** The **Today** Page Of The Panel. What Closes Today And Tomorrow, Which Drafts Are Saved, Which Link Is Broken, When The Site Was Last Sent And Whether The Backup Was Made Properly, All Show There
- **30 To 45 Minutes:** Draft Of A New Notice, Checking Against The Notice, Publishing ([Method](../04-Updates/01-roz-ka-kaam.md))
- **10 Minutes:** The List Of Recruitments: Open Again The Notice Of Those Closing Soon, Add New Recruitments ([Method](../04-Updates/05-bharti-suchi.md))

**Once A Week:** Check Of All Links And A Full Copy On USB (`8-poori-copy-USB.bat`).

## Whose Things Are These

Everything Will Be In Your Account: Domain, GitHub, Cloudflare, Google And Email. Which Account Is For What, When To Renew It And What To Do If Access Is Blocked Is In The [List Of Accounts](03-khaton-ki-suchi.md).

**Even If I Or Some Other Helper Is Not There Tomorrow, The Site Will Keep Running.** The Full Code And All Material Are In This Folder, And The Ready Pages Can Be Put On Any Ordinary Hosting.

## How Much Loss Is Acceptable If Something Goes Wrong

| | Target |
|---|---|
| If Something Is Deleted By Mistake Or Hacked, How Much Work Will Be Lost | At Most 1 Day (On The Day The Panel Is Opened, That Day's Backup Is Made Automatically) |
| If The Computer's Disk Fails Or Is Stolen, How Much Work Will Be Lost | At Most 7 Days, **Only If A Full Copy Is Made On USB Every Week**. C: And D: Are Two Parts Of The Same Disk, So Both Will Go Together |
| In How Much Time The Site Should Come Back | 2 Hours For A Hosting Problem, 1 Day If A New Computer Has To Be Bought |

How Long It Should Stay Up And What To Do When: [Targets](../03-Hosting/05-email-dns-aur-nigrani.md).

## How To Know It Is Working Well

Look At These, Not Only The Count Of Visits:

1. Complaints Of Wrong Dates: **Zero**
2. How Many People Came From Google And What They Searched For (Search Console)
3. What Readers Ask For By Email That They Do Not Find With Us
4. How Many People Come By Typing The Name Of The Site In Google (Search Console)

We Do **Not** Count Which Button Was Pressed By How Many People. We Do Not Follow The Reader, So Such A Count Cannot Even Come.

## Rules That Will Not Change

- Date, Posts And Qualification Only From The Original Notice
- No Claim Of Government Identity, No Government Symbol
- Take From The Reader Only As Much Information As Is Necessary For The Work. Right Now: Nothing
- A New Feature Only When It Solves One Of The Five Problems Above
- The Site Should Stay Readable For Everyone. The Target Is W3C's **[WCAG 2.2](https://www.w3.org/TR/WCAG22/), Level AA**: Clear Difference Between Letter Colour And Background Colour, Everything Works Without A Mouse, Nothing Gets Cut When Letters Are Made Bigger, Every Field Has A Name. Test A New Page Against This
- If Login Or Payment For Readers Is Ever Added, First Get A Full Security Check (Audit) From An Outsider
