# Step 3: After The Site Goes Live

## First Day

1. [ ] **Google Search Console** (search.google.com/search-console): Choose The "Domain" Option. Add The TXT Record You Get To Cloudflare's DNS.
2. [ ] In The Same Place Send `sitemap.xml` In **Sitemaps**.
3. [ ] **Bing Webmaster Tools**: Done In Two Minutes With "Import From Google Search Console".
4. [ ] **Email**: Send A Letter To `contact@formdarpan.com` From Another Email And See That It Reached You. This Address Is Printed On The Site.
5. [ ] **Count Of Visitors:** Search Console Is Enough For The Start. If You Want Cloudflare Web Analytics, Put Its Token In The Admin's Settings ([Method](02-site-live-karne-ke-kadam.md), Step 5 Of Part D); Then The Mention Of It Is Added To Our Privacy Policy By Itself. Change The "Date Of The Policy" The Same Day Too, Otherwise The Site Will Not Be Sent.
6. [ ] Set Up The **Site-Down Alarm**. The Method Is Just Below, It Takes 10 Minutes.
7. [ ] Turn On **Cloudflare's Notifications** ([Below](#in-cloudflare-for-security)).
8. [ ] Run The **Two Free Outside Checks** ([Below](#two-free-outside-checks)).

## Site-Down Alarm

If The Site Goes Down On Result Day And You Do Not Know, There Is A Loss Of Hours. So An Outside Service Opens The Site Every Minute And Looks, And If It Does Not Open It Tells You On Telegram And Email.

The Price And Terms Pages Of Two Services Were Read On 27 December 2026. In The Free Plan Of Both:

| | HetrixTools (My Suggestion) | UptimeRobot (Second Way) |
|---|---|---|
| How Often It Looks | Every 1 Minute | Every 5 Minutes |
| How Many Addresses It Can Watch | 15 | 50 |
| Notification On Telegram | Yes | No, Only In The Paid Plan |
| Warning Of Certificate Expiry | Yes | No, Only In The Paid Plan |
| Warning Of Domain Expiry | Yes | No, Only In The Paid Plan |
| Whether A Fixed Word Is In The Page | Yes | Yes |
| Will It Run On An Earning Site? | Not Clear: The Terms Say Neither Yes Nor No. Section 9.2 Calls The Free Service For Trying Out (demo/trial) | Clearly Written: Both Private And Earning Ones |
| What Can Close It | **Login Once In 90 Days Is Necessary.** One Person Has Only One Free Account | Fair Use Rules |
| Pages | [Price](https://hetrixtools.com/pricing/uptime-monitor/), [Terms](https://hetrixtools.com/terms-of-service/) | [Price](https://uptimerobot.com/pricing/), [Terms](https://uptimerobot.com/terms/) |

HetrixTools Because Certificate, Domain And Telegram Notifications Come Free. When Advertisements Start, Read Their Terms Once More Or Ask `support@hetrixtools.com`. Prices And Terms Keep Changing, So Look While Making The Account Too.

**Steps To Set It Up (Make The Account Yourself):**

1. [ ] Open hetrixtools.com By Typing It Yourself And Press **Start Free**. Give The Secret Email And Keep A Separate Long Password.
2. [ ] Make A Private **Group** In Telegram, Like "Site Alarm". In It Should Be You And **One Trusted Second Person**. If You Are Sleeping, That Person Can Phone You.
3. [ ] Add The Bot In That Group. Its Full Name Is Exactly This: `hetrixtools_bot`. Then Write `/start` In The Group. Copy The Number That Comes, Along With The Sign (-).
4. [ ] Open **Contact Lists** In HetrixTools And Change The List Already Made (Default Contact). Press **Add A Channel → Telegram**, Put That Number In **Chat ID** And Press **Save Changes** ([Their Guide](https://docs.hetrixtools.com/telegram-integration-group-notifications/)).
5. [ ] **Uptime Monitors → Add Monitor → Website**. Then Fill These:

| Field | What To Fill |
|---|---|
| Monitor Name | `FormDarpan` |
| Website Link | `https://formdarpan.com/` |
| Keyword | `FormDarpan` |
| Contact List | Default Contact |
| Locations | At Least Four |

6. [ ] **Ring A False Alarm Once And See:** For A Few Minutes Write In Keyword A Word That Is Not On The Site, Like `zzqqxx`. A Notification Should Come On Both Phones. Then Write The Correct Word Back.

"Keyword" Because Sometimes A Page Opens But Is Empty Or Someone Else's. The Alarm Will Ring Even If The Name Is Not Found.

**If The Alarm Rings:** First Open The Site On Your Mobile Data. If It Opens, Wait 5 Minutes. If Not, Look At `cloudflarestatus.com`: If It Is Cloudflare's Own Fault, You Can Only Wait. If The Page Looks Like Someone Else's, See [If Hacked](../06-Security/03-hack-ho-jaye-to.md).

## First Weeks

- [ ] 2 To 5 Correct Posts Daily. Being Correct Is More Important Than The Count.
- [ ] See In Search Console That Pages Are Coming Into Google.
- [ ] Every Week Look At **Security Issues**, **Manual Actions** And **Pages** In Search Console. If Someone Has Added Fake Pages At Entirely New Addresses, They Show Here First.
- [ ] If All Runs Well For A Week, Choose **Step 2** Of "Https Only" In The Settings. After One Month Step 3, After Three Months Step 4.

## AdSense: When And How

**Application:** When There Are 30 To 50 Full Posts. Google Has Not Written Any Count; This Is Our Own Limit. If The Site Has Been Confirmed In Search Console, AdSense Accepts That Itself ([Google](https://support.google.com/adsense/answer/12176698?hl=en)). **Do Not Put Any Google Code In The Site Before Approval.**

**One Job Remains Before Turning On Advertisements:** The Main Consent Rules In India Will Apply From **13 May 2027** ([Data Board's Questions And Answers](https://dpbi.gov.in/faqs/), Question 3). Right Now The Bar That Asks "Advertisements Are Fine / No" **Is Not Built** In Our Site. Whenever Advertisements Are To Be Turned On, And In April 2027 At The Latest, Ask Me To Build This Bar And The "Change Advertisement Choice" Link. Also Ask The Lawyer From When We Need This.

**On The Day Of Approval, In The AdSense Account:**

- [ ] **Ads → Auto Ads: Off.** Vignette, Anchor, Ad Intents And Offerwall Off Too. Our Places Are Already Fixed
- [ ] Make Three **Display Ad Units** And Put Their Numbers In The Admin's Settings: After Date And Fee, After The Table, After Questions And Answers
- [ ] **Privacy & Messaging:** Consent Message For Readers Of Europe, Britain And Switzerland On. Google Asks For It For These Countries
- [ ] **Brand Safety:** Block Get Rich Quick, Dating, Astrology, Download Software And Politics
- [ ] 2-Step Verification On The Account

**The Same Day In The Admin's Settings:** Advertisements "On", The `ca-pub-` Number, And The **Date Of The Policy** Of Today.

**Never Forget These Three Things:**

1. **Never Press On Your Own Advertisement**, Nor Get Anyone To Press It. This Is The Biggest Reason For An Account Being Closed. That Is Why On Your Computer "View Site" Shows Empty Boxes, Not Real Advertisements.
2. 1 Advertisement On A Small Post, 2 On A Medium One And 3 On A Long One Are Placed By Themselves. None On Home And List Pages. Increasing This Does Not Increase Earning, It Increases Risk.
3. Do Not Add A Second Advertisement Network Along With It, Especially One That Opens From Behind (Popunder).

Money: It Comes To The Bank When The Total Is 100 Dollars. At 10 Dollars Google First Sees An Identity Card, Then Sends A PIN By Post ([Google's Guide](https://support.google.com/adsense/answer/1709858?hl=en)). So Write The Name As In The Bank And The Address Where Post Reaches.

## In Cloudflare For Security

- [ ] Turn On **DNS → Settings → DNSSEC**.
- [ ] Turn On **SSL/TLS → Edge Certificates → Certificate Transparency Monitoring**, Then Press **Add Email** And Put The Secret Email. If You Do Not Put An Email, No Notification Comes. If Someone Makes A Certificate In Your Name Outside Cloudflare, An Email Will Come ([Cloudflare's Guide](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/certificate-transparency-monitoring/)).
- [ ] **Keep Bot Fight Mode Off.** It Keeps A Cookie Named `__cf_bm` In The Reader's Phone ([Cloudflare](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/)), And Our Cookie Page Says That We Keep No Cookie.
- [ ] Take One Photo Of The **DNS → Records** Page And Keep It In The Paper File. You Have To Match With It Every Month.

**Notifications:** On The Left **Alerts → Platform Notifications → Create A Notification**. Choose The Six Below, Give Your Secret Email In Each And Press **Create**. According To Cloudflare's [List](https://developers.cloudflare.com/notifications/notification-available/) (27 December 2026) These Are In All Plans, The Free One Too.

| Name In The List | When The Email Will Come | What You Should Do |
|---|---|---|
| **Universal SSL Alert** | A Certificate Was Made, Renewed Or Is Expiring | Only If "Failed" Or "Expired" Is Written, Open **SSL/TLS → Edge Certificates** |
| **HTTP DDoS Attack Alert** | An Artificial Crowd Was Sent To The Site And Cloudflare Stopped It | Nothing. Cloudflare Handles It Itself |
| **Pages → Project Updates** | A New Site Went Up (Deployment Success) Or Did Not (Failed) | **If You Sent Nothing And An Email Came, This Is A Sign Of Attack.** Open [This Paper](../06-Security/03-hack-ho-jaye-to.md) |
| **Security Insights** | Cloudflare Saw A Shortcoming In Your Account Settings | Read It; If You Do Not Understand, Show Me |
| **Abuse Report** | Someone Complained About Your Site | Read It The Same Day And See The [Reply Paper](../05-Legal/02-shikayat-aaye-to.md) |
| **New Blocks** | Cloudflare Blocked Some Part Of The Site | Fix The Reason, Then Press **Request Review** On The **Blocked Content** Page |

These Emails Will Come To The Secret Email. So That Email Should Be Added To Your Phone And Its Notifications Should Be On ([How](../06-Security/01-shuruaati-suraksha.md)).

## Two Free Outside Checks

Our Own Check Is Done By Our Own Program. These Two Checks Are Done By Outsiders. Run Them On The Day The Site Opens And Then Every Three Months:

1. [ ] **Mozilla HTTP Observatory**: Write `formdarpan.com` On `developer.mozilla.org/en-US/observatory`. It Looks At The Security Rules That Go With The Page. Its Old Record Is Visible To Everyone; There Is Nothing In It To Hide.
2. [ ] **SSL Labs**: Write The Same Name On `ssllabs.com/ssltest` And Tick **"Do Not Show The Results On The Boards"**. It Looks At The Certificate And The Lock.

Write Down The Number Or Letter That Comes, With The Date. If It Comes Lower Than Before, Or Something Is Written In Red, Show Me That Page. "Https Only" In The Settings Is Still On Step 1, So At First Marks May Be Cut On That One Point; It Will Be Fine When The Step Is Raised.

A Good Number Does Not Mean The Site Cannot Be Hacked. A Paid Full Check (Audit) Will Be Needed When Reader Login Or Payment Is Added.

## How Much The Cost Will Grow

| Situation | Cost |
|---|---|
| Start | ₹0 Apart From The Domain |
| When Earning Starts | Workers Paid, About ₹465 A Month (5 Dollars). Not Necessary, But Do Not Leave An Earning Site On The Trust Of A Free Plan |
| More Than 20,000 Files | The Same Plan, It Runs 1 Lakh Files. On That Day Our Program's Limit Of 20,000 Will Also Have To Be Raised And `PAGES_WRANGLER_MAJOR_VERSION=4` Put In The Pages Project's Settings |

Even Adding 10 Posts A Day, It Will Take 4-5 Years To Reach 20,000 Files.

Full Comparison And Sources: [Research Report 07](../01-Research/07-technology-aur-hosting.md)
