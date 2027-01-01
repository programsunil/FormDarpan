# Security: What To Look At When

| When | What | Time |
|---|---|---|
| Every Time Before Sending | The Scan Happens By Itself. If It Asks "These Sites Are In Our Pages For The First Time", Open And See Each One; Do Not Go Ahead Without Seeing | 1 Minute |
| 2 Minutes After Sending | **Check Live Site** In The Admin | 1 Minute |
| Daily | The Panel's **Today** Page: Broken Links, Date Of The Last Backup, Result Of The Last Live Check. If "Trouble With The Backup" Is Written, Do The Step Written There The Same Day. Then The Secret Email, Search Console's Email, And If There Are Advertisements A Sudden Jump Of Clicks In AdSense | 3 Minutes |
| Once A Week | Search `site:formdarpan.com casino` And `site:formdarpan.com satta` On Google. Nothing Should Come | 2 Minutes |
| Once A Week | **Check All Links** In The Admin (Or `7-link-janchen.bat`). Government Sites Change Addresses And The Old Name Sometimes Falls Into Someone Else's Hands | 3 Minutes |
| Once A Week, If Advertisements Are On | AdSense's **Ad Review Center** And **Policy Center**. Then Open `formdarpan.com/ads.txt`: There Should Be Only One Line | 5 Minutes |
| Once A Week | Plug In The USB, Run **`8-poori-copy-USB.bat`**, And When "Read Again And Checked" Is Written, **Take The USB Out** ([Why](04-backup-aur-wapsi.md)) | 5 Minutes |
| **First Day Of The Month** | The List Below | 40 Minutes |
| Once In 3 Months | Open The Backup In A Separate Folder And See. Ring One False Alarm In The "Site Alarm" Service. Run The [Two Free Outside Checks](../03-Hosting/03-live-hone-ke-baad.md) Again | 20 Minutes |
| Once A Year | Domain Date, Backup Code Papers, Policy Pages, A New Print Of The [Hack Paper](03-hack-ho-jaye-to.md), [ASVS List](05-asvs.md) | 45 Minutes |

## List Of The First Day Of The Month

**Accounts:**

- [ ] **Cloudflare → Manage Account → Audit Logs:** Who Changed What Last Month. A Line That Does Not Match Your Work Is A Sign Of Danger
- [ ] **Cloudflare → DNS → Records:** Match Line By Line With The Photo Taken On The First Day. Then See In **Manage Account → Members** That There Is No Unknown Name
- [ ] **GitHub:** **Sessions**, **Applications** And **Security Log** In Settings. GitHub Keeps This Record Only 90 Days
- [ ] **Search Console:** **Users And Permissions** In Settings
- [ ] **"Site Alarm" (HetrixTools):** Log In Once. If There Is No Login For 90 Days They Can Stop The Free Account, So Do Not Wait Three Months

**Computer:**

- [ ] **Windows Update**
- [ ] **New Version Of Node.js:** Write `node --version` In The Black Window Or PowerShell And See The Number Written Next To **LTS** On [nodejs.org](https://nodejs.org/en/about/previous-releases). If Different, Install The LTS Installer From There. Do Not Take "Current" Or "Alpha". If Node.js Is Very Old, The Panel And The USB Copy Tell By Themselves
- [ ] **New Version Of Git For Windows:** Write `git --version` And Match With The Number Written On [gitforwindows.org](https://gitforwindows.org/)
- [ ] If You Installed Anything New Of The Two, Run **`3-sab-test-chalayen.bat`**. Even If Not, Run It Once A Month. `all is fine` Should Come At The End. If It Does Not Run, A New Program Does Not Go Online

On 27 December 2026 This Computer Had Node.js 26.15.1 And Git 2.56.1.2, And On That Day These Were The Newest On Both Sites.

**Readers' Data And Records:**

- [ ] **Erase Things Closed 12 Months Ago** From The Letters Email And The Complaint Records ([Method](../05-Legal/02-shikayat-aaye-to.md)). This Promise Is Written In The Privacy Policy
- [ ] Fill The Month's Lines In The **Earning And Expense Diary** ([How](../05-Legal/01-launch-se-pehle.md))

## How Many Days To Keep Records

CERT-In's Directions Say To Keep Records For 180 Days ([Page 3](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf)). With Us:

| Record | Where | How Many Days |
|---|---|---|
| Who Did What When In The Panel | `02-Website\data\audit.jsonl` | The Program Never Erases It. A Copy Of It Is Made With The Daily Backup Too (`audit-….jsonl`), Also In The Second Place, **Without A Lock**; It Has No Password Or Code. `8-poori-copy-USB.bat` Keeps It Under Lock. **Do Not Erase It By Hand** |
| What Changed In Cloudflare | Audit Logs | 18 Months, But Only The Last 90 Days Show On The Page There ([Guide](https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/)). After Advertisements Are On, Take The File With **Download CSV** Every Two Months And Keep It In `02-Website\data` |
| What Happened In GitHub | Security Log | Only 90 Days. After Advertisements Are On, **Export** From That Page Every Two Months (Three Months Become Longer Than 90 Days) And Keep In `02-Website\data` |

If "Locked, Still A Try" Or "Wrong Setup Code" Shows In The Record And It Was Not You, Then Someone Else Was Sitting At The Computer: Change The Windows Password And See [If Hacked](03-hack-ho-jaye-to.md).

## If "The Chain Of The Record Is Broken" Shows In The Admin

This Means That Someone Changed The `data/audit.jsonl` File From Outside The Panel. If You Did Not Change It Yourself, Take It Seriously And Follow The Steps Of [If Hacked](03-hack-ho-jaye-to.md).
