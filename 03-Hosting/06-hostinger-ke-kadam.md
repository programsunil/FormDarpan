# Steps To Bring The Site Onto Hostinger

**Status:** 29 December 2026. The Plan Has Not Been Bought Yet, And This Path Has Not Been Tried On The Real Hostinger. The Rules Were Read The Same Day From Hostinger's Own Pages, And A Second Reader Checked Them Again. The Names Of Buttons May Be A Little Different.

The Free Path [Step 2](02-site-live-karne-ke-kadam.md) (Cloudflare) Is The Same As Before. **Only One Of The Two Has To Be Chosen.**

## Before Buying

| Look At | Why |
|---|---|
| The Total Price Should Be In **₹** | If The Account Is Made On The International Site, The Price Comes In $. The Same Plan Costs About ₹2,150 More, UPI Does Not Work, And The Account Currency Cannot Be Changed Later. |
| Period **12 Months** | The Page Shows 48 Months By Itself, That Is Four Years' Money At Once. |
| Premium, 12 Months: **₹3,101** (With Tax, Price Of 29 December) | It Becomes About ₹6,360 The Next Year. |
| Remove Hostinger Reach And The Other Added Things | They Cost Separate Money. |
| **Do Not Fill** The Domain Name Yet | First The Old Cloudflare Order Should Be Cleared. The Free Name Can Be Taken Any Time Within 12 Months, But After Taking It Cannot Be Changed. |

Money Can Be Asked Back Within 30 Days. If The Free Domain Has Been Taken, Its Price May Be Cut.

## Steps, In This Order

**"You"** Means The Password, Code, Money And Yes Are Yours. **"Claude"** Means I Will Do It.

1. **You:** Buy The Plan And Save The Bill.
2. **You:** Turn On Two-Step Login: *Profile → Security → Two-Factor Authentication → Authentication App*. Write The Backup Codes On Paper, They Show Only Once.
3. **You:** If An Identity (KYC) Letter Comes, Complete It The Same Day. If Not Done In 7 Days, The Account Is Stopped. The Account Name Should Be The One On The Identity Card.
4. **You:** Settle The Old Cloudflare Domain Order And The Trademark Search ([Step 1](01-naam-aur-domain.md)).
5. **You:** Take The Free `.com`: *Home → Claim*. Press Only When Today's Price On The Confirmation Page Is **0**. Check The Spelling Twice. Fill The Name, Address And Phone Real And Correct The First Time; On Changing Later The Domain Cannot Go Elsewhere For 60 Days.
6. **You:** If An Email From The Domain Company Comes, Press Its Link **The Same Day**. In India There Is A 7 Day Limit, After Which Both The Site And Mail Stop. The Contact Email Should Not Be Of This Same Domain.
7. **You:** Check In *Domain Portfolio → Manage → Privacy Settings* That Your Address And Phone Are Hidden.
8. **You:** The Server Location Should Be **India**: *Plan Details → Server Details*. Look At This Before Making The Site.
9. **You:** Make The `contact@` Mailbox, And Check By Sending A Letter From Another Email And Replying. This Should Be **Before** Connecting The Domain To The Site, Otherwise Readers' Letters Will Be Lost.
10. **Claude:** Writing About Hostinger, Its Records And Mail In The Privacy Page, Making The "Send The Previous Version Back" Method, Changing The "If Hacked" Guide, All Tests And The USB Copy.
11. **You:** Make An Empty **Private** Place Named `site-live` On GitHub ([Step 2, Part B](02-site-live-karne-ke-kadam.md)). Then **Send Live** From The Panel, And After Reading Every Line Give The Final Yes.
12. **You:** Make An Empty Site In Hostinger: *Set Up Manually → Create A New Site → Upload Your PHP Or HTML → Use Temporary Domain → Start Empty*. Do Not Choose AI Builder, WordPress Or Node.js.
13. **You:** *Advanced → Git → Connect With GitHub*. If GitHub Asks, Give **Only Select Repositories** And Only `site-live`, Because This App Asks For Very Big Rights. Branch `main`, Source `./`, Folder `public_html`.
14. **Claude:** Full Check Of The Test Address (`...hostingersite.com`), And One Practice Of Bringing Back The Previous Version.
15. **You:** Automatic Cache Off In *Advanced → Cache Manager*. If **Opt Out Of Automatic CDN** Shows In *Performance → CDN*, Choose Your Site In It Too And Press **Save Changes**; If It Does Not Show, Go Ahead.
16. **You:** Connect The Real Domain: *Websites → Site → Domains → Connect Domain*. As Soon As It Connects, Press **Disable** Next To `formdarpan.com` In *Performance → CDN*. Each Address Has Its Own Button, And Hostinger Turns On The CDN By Itself. The CDN Can Show The Reader A "Checking Your Browser" Page And Keep A Cookie, While Our Site Says That It Keeps No Cookie.
17. **Wait** Until In *Security → SSL* Both The Main Address And `www` Show Active. This Can Take One Or Two Days. Until Then Do Not Tell The Address To Anyone.
18. **You:** Open *Performance → CDN* Again; CDN Should Show Off Next To `formdarpan.com`. **Claude:** Check That The GitHub Link Is Still There, Then A Full Check Of The Real Address. Only When All Comes Fine Should The Site Be Considered "Live".
19. **You:** Read The Home Page And One Post On Mobile Data. Only After That Google Search Console And Channels.
20. **You:** In The Mail Part Open The Domain's *Domain Settings*: MX, SPF, DKIM And DMARC, All Four Should Show Fine. Then Set Up The [Site-Down Alarm](03-live-hone-ke-baad.md). Why DMARC Is Needed: [Email Security](05-email-dns-aur-nigrani.md).

After The Domain Is Connected, **Every "Send Live" Shows To Everyone At Once**; There Is No Test In Between.

## If The Site Has To Be Shut At Once

1. Turn Off Auto-Deployment In *Advanced → Git*.
2. *Websites → Three Dots Of The Site → Change Domain → Use Temporary Domain*. The Site Is Removed From The Real Address, The Mailboxes Stay.
3. Then Open [If Hacked](../06-Security/03-hack-ho-jaye-to.md).

## Three Separate Money Dates

In *Billing → Subscriptions* There Are **Three Separate Lines** For Hosting, Domain And Mail. The Free Mail Becomes Paid By Itself After One Year. Decide Separately For All Three Whether To Continue, And Set A Reminder In The Phone Calendar One Month Before. The Domain Money Can Be Cut 27 Days Before And The Hosting Money 14 Days Before.

## What Is Ready On Our Side

| Thing | Status |
|---|---|
| Server File `.htaccess`: Https, `www` To Main Address, Security Headers, Hidden Files And PHP Off | Ready, Test: `tests/hosting.test.mjs`; Seeing On The Real Server Remains |
| Live Check On Hostinger's Test Address | Ready: `node tools/check-live.mjs --base https://some-name.hostingersite.com` |
| Privacy Page, "If Hacked", Sending The Previous Version Back | In Step 10, After Buying The Plan |

**Written For Step 10** (`content/pages/privacy-policy.md`): The Hosting Company Keeps, For Every Page Opened, The Time, IP Address, Country, Browser And Address For 7 Days; We Can See That List And Look At It Only To Check A Problem Or Attack. Letters Stay In Hostinger's Mailbox, Whose Servers Are In France And Germany. Policy Link: `https://www.hostinger.com/in/legal/privacy-policy`. Along With It, Change The English Summary, `05-Legal/04-data-ka-naksha.md` And The Policy Date.

## Sources

Hostinger Pages, Read On 29 December 2026: [Git](https://docs.hostinger.com/websites/git.md), [Currency](https://www.hostinger.com/support/why-cant-i-change-my-account-currency/), [Free Domain](https://www.hostinger.com/support/1583407-how-to-register-a-domain-for-free-at-hostinger/), [Email Confirmation](https://www.hostinger.com/support/1583442-how-to-fix-a-domain-suspended-due-to-pending-icann-verification-at-hostinger/), [CDN](https://docs.hostinger.com/websites/cdn.md), [Free Year Of Mail](https://www.hostinger.com/support/how-the-hostinger-mail-trial-works/), [First Setup](https://www.hostinger.com/support/6926920-how-to-set-up-a-hosting-plan-in-hostinger/), [Server Location](https://www.hostinger.com/support/5577027), [Refund](https://www.hostinger.com/support/9088216-what-is-hostinger-refund-policy/), [How Many Days Records Are Kept](https://www.hostinger.com/support/how-long-hostinger-keeps-website-access-logs/), [Limits](https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/).
