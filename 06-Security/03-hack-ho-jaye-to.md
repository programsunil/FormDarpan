# If Hacked: Print This Page And Keep It

**Important Numbers**
- CERT-In: **incident@cert-in.org.in**, Phone **1800-11-4949**
- If Money Has Gone In Cyber Cheating: **1930**, cybercrime.gov.in

The Buttons Below Are Of Cloudflare. If The Site Is On Hostinger, The Way To Shut It At Once: [Hostinger's Steps](../03-Hosting/06-hostinger-ke-kadam.md), Part "If The Site Has To Be Shut At Once".

**My Information (Fill By Hand, Do Not Write Passwords)**
- Domain Company: ______________ Support Address: ______________
- Lawyer: ______________ Phone: ______________
- Where The Backup Code Paper Is: ______________
- Second Person Of The "Site Alarm": ______________ Phone: ______________

---

## First 15 Minutes

1. Do Not Erase Anything In Panic. Take A Photo Of The Screen And Write The Time.
2. Stop Working On The Suspect Computer. Go On From Another Clean Phone Or Computer.
3. Open **Cloudflare → Workers & Pages → Project → Deployments**. Note The Address (`….pages.dev`) And Time Of The Top Line, That Is The **Bad** One. Then **Three Dots (…)** Of The Last Correct Line → **Rollback To This Deployment** → Confirm. The Site Will Become Clean.
4. **If The Clean Site Does Not Come Back, Or Your Name Is Opening Someone Else's Site**, Cut The Name From The Site. A Closed Site Is Better Than An Attacker's Page:
   - Take A Photo Of **DNS → Records**.
   - **Edit → Delete** On The Lines Of `formdarpan.com` And `www`.
   - In **Workers & Pages → Project → Custom Domains**, Three Dots Of `formdarpan.com` → **Remove Domain**.
   - Write On The Channel: "Our Site Is Closed For Some Time. Meanwhile Do Not Fill Anything On Any Link That Comes In Our Name."
   - The Way To Add It Back Later: Step 2 Of Part D Of The [03-Hosting Guide](../03-Hosting/02-site-live-karne-ke-kadam.md), And Step 7 For `www`.

**If The Cloudflare Account Itself Does Not Open**, A Ticket Will Not Open Either, Because It Opens From Inside The Account. First Save The Secret Email With Step 6 Below, Then Open `dash.cloudflare.com/account-recovery`. If No Letter Comes On The Email Either, `dash.cloudflare.com/login-help` ([Their Guide](https://developers.cloudflare.com/fundamentals/user-profiles/account-recovery/)). If The Account Opens, Also Put A [Ticket](../03-Hosting/04-cloudflare-ticket.md) In **Support**.

## Save The Proof, Before Cleaning (10 Minutes)

As Soon As You Press "Log Out Everywhere", The List Of Who Was Inside Is Erased. So Photo First. **If The Attacker Is Changing Something Right In Front Of You, Leave This And Go To Step 6.**

5. Take Photos Of These Pages:
   - **Cloudflare → Manage Account → Audit Logs**: Who Changed What When. If A **Download** Button Shows, That File Too
   - **Cloudflare → DNS → Records**, And The **Deployments** List Of Pages
   - **GitHub → Settings → Sessions**, And **Settings → Security Log**
   - **Search Console → Settings → Users And Permissions**

   Then Copy The Whole `D:\Research Website` Folder, With `data`, Into An **Empty USB**. The Record Diary (`data\audit.jsonl`) And The Changed Files Are In It. Write "Proof, Do Not Open" And The Date On The USB. Do Not Bring Any File From It Back Into Use.

GitHub Keeps This Record Only 90 Days. Cloudflare Keeps It 18 Months, But Shows Only The Last 90 Days On The Page. So Take The Photo The Same Day ([GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log), [Cloudflare](https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/)).

## First 1 Hour: Change The Keys

6. In This Order Change The Password Of Every Account And "Log Out Everywhere":
   **Email → Domain → Cloudflare → GitHub → Google → Telegram**
   In Cloudflare Logout Is In **My Profile → Sessions → Revoke**, In GitHub In **Settings → Sessions → Revoke Session**.
7. In Every Account Remove Unknown Passkeys, Phone Numbers, Emails Or Members. In Email Also Look At "Forwarding" And "Filter": A Thief Often Leaves A Rule To Get Letters Sent To Themselves.
8. Cancel All Tokens Of GitHub And Cloudflare. A Token Is A Key With Which A Program Works In Your Account Without A Password.
   - GitHub: **Settings → Applications → Authorized OAuth Apps → Revoke All**. Then **Delete** Whatever Is In **Settings → Developer Settings → Personal Access Tokens**.
   - Cloudflare: **My Profile → API Tokens**. Erase Unknown Tokens. Three Dots Of Tokens You Made → **Roll**, This Makes The Old One Useless.
9. **Change Telegram's Bot Token.** Whoever Has The Token Can Write Anything On Your Channel, And Only Erasing It From The Panel Does Not Stop It.
   - If In A Hurry, First Remove The Bot From The Channel's **Administrators**.
   - Open **@BotFather** In Telegram, Send `/token`, Choose Your Bot And Make A New Token. If `/revoke` Shows In The List, Choose That ([Telegram's Guide](https://core.telegram.org/bots/features#generating-an-authentication-token)).
   - Put The New Token In The Panel's **Settings** Only When The Computer Is Clean (After Step 10).
10. **Make The Panel Login New**, On A Clean Computer And After The Proof USB Is Made: Close The Panel's Black Window, Run `6-password-bhool-gaye.bat` And Write `RESET`, Then With `1-admin-kholen.bat` A New Password, New QR And New Recovery Codes. Do Not Keep The Old Password Again. At The End Erase From `02-Website\data` The File Starting With `admin.old-`; It Has The Old Login.
11. Look At DNS, Nameservers, Search Console's Users And `formdarpan.com/ads.txt`. ads.txt Should Have Only Your Line. In The "Site Alarm" Service Too See That The Notification Is Going Only To Your Number.
12. If You Suspect A Virus In The Computer, Turn Off Its Internet. Later Install Windows Fresh, **But Only After Making The Proof USB**, Otherwise All Will Be Erased.

## Within 6 Hours: CERT-In

**Whom Does This Rule Apply To?** According To CERT-In's [Directions](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) And [Questions And Answers](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf) (Questions 7 And 25) An Ordinary Citizen Does Not Come Under It, But A Sole Owner Doing Business Does. So:

| Situation | What To Do |
|---|---|
| No Earning Yet | Giving Information Is Your Own Choice. Still Send It |
| The First Advertisement Has Been Placed | Take It That The Rule Applies To Us: Send **Within 6 Hours Of Finding Out** |

This Is My Understanding; The Final Word [Will Be Asked Of A Lawyer](../05-Legal/01-launch-se-pehle.md). In The Middle Of An Attack Do Not Sit To Decide This, Send It.

13. Email CERT-In. If You Do Not Know The Whole Thing, Send Only As Much As You Know; The Rest Can Be Sent Later (Question 30). Filling Their [Form](https://www.cert-in.org.in/PDF/certinirform.pdf) Is Not Necessary, A Plain Email Works:

> Subject: Cyber Incident Report: [Website Address]
> 1. My Name, Phone And Website
> 2. When It Happened And When It Was Found Out (Date, Time)
> 3. What Happened (Pages Changed / Account Stolen / Virus / Data Leak)
> 4. What Is The Effect Now
> 5. What Has Been Done So Far
> 6. Photos Are Attached

If They Ask For Records, Give A Copy Of The Proof USB. The Directions Say To Keep Records For 180 Days ([What We Keep](02-niyamit-jaanch.md)).

## If Readers' Letters Have Been Opened

This Is When Someone Else Has Seen The **Letters Email** Or The Complaint Records. There Is No Other Reader Data On The Site ([Data Map](../05-Legal/04-data-ka-naksha.md)).

14. Make A List Of The People Whose Letters Were In It. Write To **Every One Without Delay, Separately**. Do Not Put Everyone's Address In One Letter.

> Hello,
> You Emailed Us On [Date]. On [Date, Time] Someone Opened Our Email Account. It Had Your Name, Email Address And Your Letter.
> This Can Happen Because Of It: Someone Sends You A Fake Email In Our Name.
> We Have Changed The Password, Logged Out Everywhere And [What Else Was Done].
> You Should Do This: Do Not Reply To Any Email In Our Name Asking For Money, OTP Or Aadhaar. If Any Password Was Written In The Letter, Change It.
> If You Have A Question, Write Here: [Email]
> [Your Name], [Site Name]

15. **From 13 May 2027** This Part Of The Data Law (DPDP) Will Apply. Then The Data Protection Board Also Has To Be Told: **First Information At Once, Full Report Within 72 Hours Of Finding Out** ([Rule 7](https://dpbi.gov.in/wp-content/uploads/2026/11/53450e6e5dc0bfa85ebd78686cadad39.pdf), [Date, Question 3](https://dpbi.gov.in/faqs/)). Write These In The Report:
    - What Happened, How Much, When And Where, And What The Effect Can Be (Only This In The First Information)
    - What Was The Reason
    - What Was Done To Reduce The Harm
    - Who Did It, If Known
    - What Was Done So That It Does Not Happen Again
    - When And How The People Were Told

    Look The Same Day On The [Board's Page](https://dpbi.gov.in/reporting-data-breach/) For Where To Send. On 27 December 2026 There Were Only General Things There, No Form Or Email.

Tell People Even Before May 2027: This Promise Is Already Written In Our Privacy Policy.

## The Next Day

16. After The Computer Is Clean, Make The Site From The [Backup](04-backup-aur-wapsi.md) And Send It. If Windows Was Installed Fresh, Or There Is Someone Else's Change On GitHub, Follow The **"If You Have To Take A New Computer"** Steps Of That Same Guide.
17. Look At Search Console → **Security Issues**. Press Request Review Only After **Everything** Is Fine.
18. Put A Small And True Notice On The Site: What Happened, When, What Readers Should Do.
19. Write By Which Path The Hacker Came And Close That Path.

## If A Fake Site Of Your Name Is Seen

1. Take A Photo And Write Its Address.
2. Report On `safebrowsing.google.com/safebrowsing/report_phish/`.
3. Email CERT-In.
4. Put A Warning On Your Site And Channel: "Our Real Address Is Only This. We Never Ask For A Fee Or OTP."

---

The Numbers, Addresses And Rules Were Checked Against Government Pages On 27 December 2026. Check Again Once A Year And Take A New Print.
