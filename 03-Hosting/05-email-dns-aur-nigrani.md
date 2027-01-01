# Step 4: Email Security, DNS And Monitoring

This Is Work For After [Step 2](02-site-live-karne-ke-kadam.md) Is Complete. About 40 Minutes, Cost ₹0. All These Are In Your Accounts, So Only You Will Do It.

**If The Site Is On Hostinger:** The Cloudflare Buttons Below, The Points About Email Routing And The "We Send Nothing From It" Point Do Not Apply To You, Because You Will Reply From That Same Mailbox. There, In The Mail Part, Open The Domain's *Domain Settings* And Check That MX, SPF, DKIM And DMARC All Four Show Fine ([Hostinger's Steps](06-hostinger-ke-kadam.md), Step 20). Do Not Write `p=reject` In DMARC Before DKIM Shows Fine, Otherwise Your Own Replies Can Be Blocked.

## 1. Nobody Should Send Fake Email In Your Name

If You Do Not Do This, Anyone Can Pose As `contact@formdarpan.com` And Ask People For Money. Open Cloudflare's DNS And Look At Three Things:

| Name | Where | What Should Be There |
|---|---|---|
| SPF | Type `TXT`, Name `@` | **Only One** Line Starting With `v=spf1`. Email Routing Puts It Itself. Never Make A Second |
| DKIM | `_domainkey` In Name | Email Routing Puts This Too By Itself |
| DMARC | Type `TXT`, Name `_dmarc` | You Have To Put This, See Below |

**DMARC In Three Stages:**

1. On The First Day Put `v=DMARC1; p=none; rua=mailto:contact@formdarpan.com`. This Blocks Nothing, Only A Report Comes. (If You Turn On **Email → DMARC Management** In Cloudflare, It Shows The Report In A Readable Form And Gives The Rua Address Itself.)
2. After Four Weeks, If No Sender Of Your Own Has Been Left Out In The Report, Make It `p=quarantine`. A Fake Letter Will Go To Spam.
3. After Four More Weeks Make It `p=reject`. A Fake Letter Will Not Arrive At All.

We Do Not Send Anything **From** `contact@formdarpan.com`, We Only Receive. So Putting A Strict Rule Stops Nothing Of Ours. If You Start A Newsletter Later, First Add Its Company To SPF And DKIM.

**If A Letter Does Not Arrive:** Look In Email Routing's **Activity Log** Whether It Came Or Not, Then In Your Spam Folder. **If Someone Complains That A Cheating Letter Came In Your Name:** Ask Them For The Full Headers Of The Letter (That Is, Details Of The Route The Letter Came By; In Gmail On A Computer **Three Dots → Show Original**, [Google's Guide](https://support.google.com/mail/answer/29436?hl=en)), Tell The Company From Whose Server It Was Sent, And Put A Notice On The Site.

## 2. Before Changing DNS

- Press **DNS → Records → Import And Export → Export** And Keep The File On A USB. Again Before Every Change. If There Is A Mistake, This Same File Has To Be Put Back.
- Make Only One Change At A Time And Open The Site And Look.
- If **DNSSEC** Is On And The Domain Has To Be Moved To Another Company, **First Turn DNSSEC Off And Wait Two Days**. Cloudflare Says 24 To 48 Hours For Most Domains ([Guide](https://developers.cloudflare.com/dns/dnssec/)). Otherwise The Site Can Be Down For Many People.

## 3. Notification On The Phone If The Site Is Down

The Full Method Is Here: [Site-Down Alarm](03-live-hone-ke-baad.md). Set It Up This Same Day.

## 4. How Long It Should Stay Up, And What To Do When

| What | Target |
|---|---|
| Site Up In A Month | 99.5% (Down Time Less Than 3 Hours 40 Minutes) |
| Problems In "Check Live Site" | Zero |
| Home Page Showing On A Phone | Within 3 Seconds |

| How Long The Site Has Been Down | What To Do |
|---|---|
| 5 Minutes | Open It Yourself With Mobile Data, Look At cloudflarestatus.com |
| 30 Minutes | If You Sent Something Recently, Bring Back The Old Version |
| 2 Hours | Tell On The Channel, And Give There The Government Links Of Recruitments Closing Today |
| Something Unknown Shows On The Page | Do Not Look At The Time, At Once The [Hack Steps](../06-Security/03-hack-ho-jaye-to.md) |

## 5. Reminders For Domain And Money

- [ ] Reminders In The Phone Calendar **60, 30 And 7 Days Before** The Last Date Of The Domain. Do Not Trust Cloudflare's Email Alone
- [ ] Auto-Renew On, And The Card's Last Date In The Calendar Too
- [ ] If You Take Any Paid Plan In Cloudflare, That Same Day Turn On The **Usage Based Billing** Notification In **Alerts → Platform Notifications**, And Set A Monthly Limit On The Card
