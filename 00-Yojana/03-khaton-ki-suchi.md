# List Of Accounts: Which Key Is With Whom

**You Will Fill In This List.** It Has Only One Job: If Some Helper Leaves Tomorrow, The Phone Is Lost Or An Account Is Closed, The Site Should Still Stay In Your Hands.

> **Never Write A Password, Recovery Code, PIN Or OTP Here.** They Should Stay In A Password Manager And On Paper. In This List Write Only *Where That Thing Is Kept*.

## First List: Logins

In "With Which Email" Do Not Write The Full Address, Only A Hint, Like "The Secret One" Or The First Two Letters.

| Account | For What Work | In Whose Name | With Which Email (Hint) | Two-Step Login | Where The Recovery Code Is Kept | When The Recovery Phone Or Email Was Checked |
|---|---|---|---|---|---|---|
| Secret Email | The Key To All Other Accounts | You | This Itself | [ ] | | |
| Letters Email | Readers' Letters Come Here | You | | [ ] | | |
| Domain (Cloudflare Registrar) | Name Of The Site | You | The Secret One | [ ] | | |
| Cloudflare (Pages, DNS, Email Routing) | The Site Opens From Here | You | The Secret One | [ ] | | |
| Cloudflare Web Analytics | Count Of Visitors, Only When You Turn It On | You | The Account Above Itself | Same | Same | Same |
| GitHub | Ready Pages Of The Site | You | The Secret One | [ ] | | |
| HetrixTools Or UptimeRobot | Alarm For The Site Being Down | You | The Secret One | [ ] | | |
| Google (Search Console, AdSense) | Search And Earning | You | The Secret One | [ ] | | |
| Telegram, WhatsApp, YouTube, Instagram, Facebook, X ([Chosen Names](../03-Hosting/05-channel-aur-code.md)) | Information To Readers | You, And One Trusted Second Admin | By Phone Number | [ ] | | |
| Microsoft Account | Windows Updates, Key Of The Disk Lock | You | | [ ] | | |
| Admin Panel | Adding Posts, Only On This Computer | You | No Email Needed | [ ] | | Not Applicable |

**The Secret Email Is The Most Important.** If It Goes Out Of Your Hands, All Accounts Linked To It Can Be Lost. Put A Recovery Phone And Recovery Email In It, Then Press "Forgot Password" On Another Phone And Check That The Way Really Opens. There Is No Need To Make A New Password, Just Look And Come Back. Write The Date On Which You Check In The Last Column.

## Second List: When It Ends, And What If It Closes

| Thing | When It Ends Or When To Renew | If It Closes Or Is Lost |
|---|---|---|
| Secret Email | Does Not End, But Open It Once A Month | The Second Email Will Have To Be Put In All Accounts |
| `formdarpan.com` | Expiry Date: ____________ [ ] Auto-Renew On [ ] Card Date Checked | Cloudflare Support. If A Ticket Has Been Sent, Case Number: ____________ Date: ____________ |
| `formdarpan.in` (If Taken) | Expiry Date: ____________ [ ] Auto-Renew On | The Same Company It Was Taken From: ____________ |
| Payment Card | Month The Card Expires: ____________ (Do Not Write The Number) | Put A New Card In The Domain Company |
| Cloudflare Pages | Free, Does Not End | Ready Pages On Some Other Hosting, See Below |
| GitHub | Free, Does Not End | Make A New Place And Send Again |
| HetrixTools | Free, But **Login Once In 90 Days Is Necessary**. This Job Is In The [Monthly List](../06-Security/02-niyamit-jaanch.md) | Set Up Another Service ([How](../03-Hosting/03-live-hone-ke-baad.md)) |
| Windows 10 Security Updates (ESU) | 12 October 2027 | A Computer With Windows 11 |
| Admin Panel | Does Not End | `6-password-bhool-gaye.bat` |
| History Of The Code (Git) | It Is On This Computer Only, Not On The Internet | Comes Back From The Full Copy On USB |
| Full Copy On USB | **New Every Week.** Where It Is Kept: ____________ Where The Paper With The Password Is: ____________ | A Second USB. Take A New USB Once A Year |

There Is No Database Or Payment Account, Because The Site Does Not Have These Two At All.

**Twice A Year** (The First Day Of January And July) Read This Whole List And Log In Once To Every Account And Check.

## The Warning Should Reach The Right Person

- [ ] **The Secret Email Is Added To Your Phone And Its Notifications Are On.** Domain Not Renewed, Unknown Login, Certificate Problem: The Letter For All Of These Comes There. In The Phone Settings, Make Sure The Inside Of The Letter Does Not Show On The Lock Screen
- [ ] **One Trusted Second Person** Is Also Added To The Site-Down Alarm. Give Them No Password, They Only Get The Notification
- [ ] That Person Knows That If The Alarm Rings They Have To Phone You

## If You Keep Someone To Help

1. Never Give Your Password. Add Them Under A **Separate Name** In GitHub And Cloudflare And Give Only The Necessary Rights.
2. As Soon As The Work Ends, Remove Their Name, And Change Whatever They Had The Key To.
3. Do Not Add Anyone To The Domain Company And The Secure Email.

## If The Hosting Has To Be Changed

The Site Is Not Tied To Any One Company. `02-Website\live` Has The Full Checked Site And Any Ordinary Hosting Can Run It. Do Not Upload `dist`: It Is Only For Viewing On Your Computer And It Is Not Security Checked.

1. In The Panel's **Build And Send The Site** Press **Send Live** (If GitHub Is Not Connected, **Prepare The Live Folder** Will Show There). It Checks And Makes `live` New, Even If It Cannot Be Sent Further.
2. Upload All Files Inside `live` To The New Hosting, Leaving Out Only The `.git` Folder. The Security Rules Are Made Together In Two Forms: `_headers` (For Cloudflare And Netlify) And `.htaccess` (For Common Hosting With Apache And LiteSpeed).
3. Open The Site At The Test Address Of The New Place And Look.
4. Change The Address In The DNS Settings Of The Domain. Let The Old Place Stay On For Two Days.
5. In The Admin Press **Check Live Site**.

To Move The Domain To Another Company, You First Have To Open The Transfer Lock And Take The Auth Code. This Cannot Be Done Within 60 Days Of Buying, Moving It Last Time Or Changing The Owner's Information ([Cloudflare's Guide](https://developers.cloudflare.com/registrar/account-options/transfer-out-from-cloudflare/)). If DNSSEC Is On, First Read [This Caution](../03-Hosting/05-email-dns-aur-nigrani.md).
