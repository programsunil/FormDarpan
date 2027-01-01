# Data Map: Whose What, Where, Till When

**Version:** 1, 27 December 2026. This Page Does Two Jobs: If A Reader Asks "What All Of Mine Do You Have", The Answer Is Here, And The Privacy Policy Is Matched Against This.

**Only One Person Is Responsible: The Owner Of The Site, That Is You.** Cloudflare And The Email Company Work For You, But You Have To Answer.

## Readers' Data That Goes Out Of The Phone

| What | Why | Who It Goes To | Till When | How To Erase | Who Does It |
|---|---|---|---|---|---|
| IP Address, Time, Type Of Browser, Address Of The Page Opened. The Address Of A Link On Which A Finger Or Mouse Stops Can Also Go. Words Written In The Search Field Also Go In This Address | To Send The Page, Stop Attacks | Cloudflare | We Do Not Keep It. Cloudflare Has Not Written A Number Of Days, Only "As Long As Necessary For The Work" ([Policy, Section 11](https://www.cloudflare.com/privacypolicy/)) | It Is Not In Our Hands. Tell The Person Asking Exactly This Truth And Give The Link Of Their Policy | Cloudflare |
| A Letter Written To You: Email Address, Name, What They Wrote | To Reply, Solve The Complaint | First Cloudflare Email Routing, Then The Letters Email Company: ____________ (Write The Name Here) | With Cloudflare The Sender's Address, Subject And Time **31 Days** ([Their Guide](https://developers.cloudflare.com/email-service/observability/metrics-analytics/)). In The Email Account Until You Erase It. Our Promise: Erase **12 Months** After The Work Is Complete | [Steps To Erase](02-shikayat-aaye-to.md) | You |
| Record Of Complaints (Excel Or Notebook): Name, Email, Complaint, Result | To Be Able To Show That We Replied In Time | No One | Name And Email 12 Months, Then Only Date, Number And Result | The Same Steps. Do Not Forget The USB Copy | You |
| Name And Link Of The Post On Pressing "Share On WhatsApp" | The Reader Is Sending It To Someone Themselves | WhatsApp | According To Their Policy | The Reader From Their WhatsApp | Reader |
| Members Of The Channel (Telegram, WhatsApp) | To Deliver Notices | Those Companies. We Do Not Take Down Any List Of Members To Keep With Us | Until The Member Leaves The Channel | The Reader Leaves The Channel | Reader |

## Data Terms Of These Companies

Every Address Was Opened And Seen On 27 December 2026. The Terms Apply By Themselves On Making An Account Or Accepting The Terms; Nothing Has To Be Filled Separately. Look Again Once A Year.

| Company | For What Work | Their Terms | From When |
|---|---|---|---|
| Cloudflare | Sending Pages, Forwarding Email, Domain | [Data Terms (DPA)](https://www.cloudflare.com/cloudflare-customer-dpa/), Version 6.4, From 3 April 2026; Applies To An Ordinary Account Too. [Their Helper Companies](https://www.cloudflare.com/gdpr/subprocessors/) | From The Day Of Buying The Domain: ____ |
| Telegram | Channel | [Privacy Policy](https://telegram.org/privacy). What Is Written On A Channel Is Visible To Everyone. Does Not Give Separate Data Terms | 27 December 2026 |
| WhatsApp | Channel | [Channel Policy](https://www.whatsapp.com/legal/channels-privacy-policy) | 27 December 2026 |
| UptimeRobot Or HetrixTools | Site-Down Alarm. No Data Of The Reader, Only Your Email | [UptimeRobot's Terms](https://uptimerobot.com/dpa/), [HetrixTools's Policy](https://hetrixtools.com/privacy-policy/) | Not On |
| Google (Advertisements) | Off | [Advertisement Terms](https://business.safety.google/adscontrollerterms/) | Not On |
| Letters Email Company | Reader's Letters | Write Here When The Name Is Decided | ____ |

## What Is Off Now: Change Both This Page And The Policy Before Turning It On

| What | Why | Who It Will Go To | Till When | Status |
|---|---|---|---|---|
| Count Of Visitors (Cloudflare Web Analytics) | Which Page Is Read | Cloudflare. They [Write](https://developers.cloudflare.com/web-analytics/about/) That No Private Data Of The Reader Is Taken In It | The Count Stays, Not The Identity Of The Person | **Off** |
| Advertisements (Google AdSense): Cookie, IP Address, Page Address | To Show And Count Advertisements | Google And Its Partners | [Google's Page](https://policies.google.com/technologies/cookies?hl=en-US): `_gads` 13 Months. `IDE` And `id` 24 Months In India | **Off.** First The Consent Bar Will Be Made ([Why](../03-Hosting/03-live-hone-ke-baad.md)) |

## Readers' Data That Stays Only On Their Own Phone

It Does Not Come To Us At All. The Names Are The Ones In The Program (Seen On 27 December 2026 In `02-Website/src/assets`).

| Name In The Program | What It Is | Why | Till When | How To Erase |
|---|---|---|---|---|
| `fd-list` | Recruitments Kept In "My List", At Most 500 | To Look Later | Until The Reader Removes Them | **"Erase My List And Seen Pages From This Phone"** At The Bottom Of The "My List" Page |
| `saved` | Posts Kept In "My List", At Most 200 | Same | Same | Same Button |
| `pages-v5` | Pages Seen, At Most 60 | Reading Without Internet | New Pages Take The Place Of Old Ones | Same Button |
| `help-v1` | Our One "No Internet" Page And Its Decoration. No Information Of The Reader | So That An Understandable Page Shows When The Internet Is Off | Until The Reader Removes It | Erase The Site's Data In The Browser |
| (Not Kept) | Date Of Birth And Education Of "Jobs For Me" And Age Calculator | The Working Is Done At That Time | Ends As Soon As The Page Is Closed | Nothing To Do |
| (Not Kept) | Photo Of The Photo Resize Tool | Same | Same | Nothing To Do |
| (Not Kept) | Address Put In "Website Check" | The Check Is Done On The Phone Itself | Ends As Soon As The Page Is Closed | Nothing To Do |
| (In The Address, After `#`) | Education And State Chosen In The Recruitment List | So That The Same Filtering Is Found On Opening The Link Again | As Long As The Browser History | Erase The Browser History. What Is After `#` Does Not Go To The Server |

The Date Of Birth, Photo And Search Pages Are **Not** Kept In The Without-Internet Place (`pages-v5`).

## Your Own Data

| What | Where | Who Can See | Till When |
|---|---|---|---|
| Your Name, City And The Site's Email | On The "About Us" And "Contact" Pages Of The Site | Everyone. Without This The Program Does Not Make The Live Site At All | As Long As The Site Exists |
| Panel Login | `02-Website\data\admin.json`. The Password Is Not There In Readable Form; The Phone Code And Telegram Token Are Locked | Only This Computer | Until A New Login Is Made |
| Key Of The Telegram Bot For The Daily Message | `02-Website\data\telegram.key`, Locked By Windows For The Owner's User | Only This Computer; Telegram When The Message Goes Out | Until It Is Deleted |
| Work Record: When Logged In, What Was Changed | `02-Website\data\audit.jsonl`, Its Copy Beside The Daily Backup, And The USB (The Daily Copy Without A Lock) | You, And Whoever Gets That USB | Never Erased ([Why](../06-Security/02-niyamit-jaanch.md)). It Has No Reader's Name |
| Earning And Expense Diary | `02-Website\data` And USB | You, And A Copy Of It To The CA | As Many Years As The CA Says |
| List Of New District Notices: Names And Addresses Printed On The Government Site | `02-Website\data\notices.json`. While Reading Notices The Government Sites See Your Internet's IP Address, As When You Open A Site Yourself; Your Name Or The Site's Name Is Not Sent | You | Removed By Itself 30 Days After Being Removed From The Site, Or In 60 Days If There Is No Date |
| Account Of The Site-Down Alarm | HetrixTools Or UptimeRobot | That Company: Your Email, Telegram Group Number, Site Address | As Long As The Account Exists |
| Purchase Information: Name, Address, Phone, Card | Cloudflare And The `.in` Company | Those Companies | According To Their Policy |

## When To Change This Page

If Any Of The Below Happens, **The Same Day** Change All Three: This Page, The Privacy Policy And The "Date Of The Policy":

- [ ] A New Service Was Added (Counting, Advertisement, New Channel, Another Email Company)
- [ ] The Site Started Keeping Some New Thing On The Reader's Phone
- [ ] A New Field That Asks The Reader Something Was Made
- [ ] The Hosting Company Changed

Twice A Year (January And July) Read It Side By Side With The Privacy Policy. **From 13 May 2027** The Main Responsibilities Of The Data Law (DPDP) Will Apply ([Board's Questions And Answers](https://dpbi.gov.in/faqs/), Question 3), So Show This Same Page To A Lawyer In April 2027.
