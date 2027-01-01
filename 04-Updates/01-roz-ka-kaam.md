# Daily Work: How To Add A New Notice

Opening The Panel For The First Time? Do This First: [Publish The First Post](00-pehli-post-chhapen.md).

45 To 60 Minutes A Day Are Enough. **One Correct Post Is Better Than Ten Hurried Posts.**

## First Of All: The Panel's "Today" Page (2 Minutes)

This Opens As Soon As You Log In. Read From Top To Bottom:

| Box | What To Do |
|---|---|
| **An Unfinished Work Is Saved** | The Power Went Or The Page Closed. Press "Bring Back" |
| **What Readers Do Not See Yet** | The Number Of Changes Pending To Be Sent. **If Written In Red, "Send Live" At Once**: A Removed Post Is Still Showing On The Internet. Here It Is Written When The Site Was Last Sent And What Came Out In The Live Check; If "Still To Be Done" Is Written, **Check Live Site** |
| **New Notices Of The Districts** | Press "See Notices". Open And Read Every Notice; If Useful "Add Job", Otherwise "Of No Use" ([Full Method](05-bharti-suchi.md)) |
| **Trouble With The Backup** | Do The Step Written There And Press "Make A Backup Now". This Warning Stays Until A New Copy Is Made |
| **Time For A New Copy On The USB Stick** | Not A Fault, A Reminder: More Than 8 Days Have Passed. Make The [Full Copy](../06-Security/04-backup-aur-wapsi.md) |
| **Closing Today, Tomorrow, In 7 Days** | Look At The Notice Again; The Date Is Often Extended On The Last Day |
| **Not Checked For 14 Days** | Open The Notice; If All Is The Same, "Checked Today" |
| **Drafts** | Those Stopped Half Way |
| **Broken Links** | Fix The Links. The One Not Fixed Stays In The List |

## Morning: What New Has Come (10 Minutes)

Open The Notice Page Of These Official Sites In This Order:

1. **Bihar:** bpsc.bihar.gov.in, bssc.bihar.gov.in, csbc.bihar.gov.in, bpssc.bihar.gov.in, btsc.bihar.gov.in
2. **Bihar Board:** biharboardonline.com
3. **SSC:** ssc.gov.in
4. **Railway:** rrb.indianrailways.gov.in/patna (The Old rrbpatna.gov.in And rrbcdg.gov.in Will Close Soon)
5. **NTA:** nta.gov.in/notices/
6. **UPSC:** upsc.gov.in, And ibps.in For Banks

All 243 Checked Addresses Are In [official-sources.csv](official-sources.csv); It Will Open In Excel.

**Be Careful Now:** On 26 December 2026 The Security Certificate Of The Sites Of BPSSC, Bihar Udyami Yojana, BOCW And PMS Scholarship Was Found Expired. Write Clearly In Their Post That No Password Or Money Should Be Put On The Site Now. Do Not Tell Anyone To Pass The Warning.

From Other News Sites Only Find Out That **Something Has Come**. Always Take The Information From The Original Notice.

## Making A Post (10-15 Minutes For One Post)

1. Run `1-admin-kholen.bat` And Log In.
2. **Post → New Post**. Choose The Type: Recruitment, Admit Card, Result, Answer Key And So On.
3. Fill The Fields With The Original Notice Open In Front. [How To Read A Notice](02-notice-kaise-padhen.md)
4. Put The Link Of The Official Notice In **Source**. At Least One Source Must Be Of A Government Or Checked Site, Otherwise The Post Will Not Be Published. Fill "Date Printed On The Notice" Only When It Is Written In The Notice; Not By Guess Or From The Day Of Upload.
5. Look At **Automatic Check** Below. If Red, It Must Be Fixed; If Yellow, Read It Once.
6. If "Tentative" Is Written With The Date In The Notice, Tick The Mark Next To That Date. "(Tentative)" Will Be Written On The Page By Itself.
7. Press **Open This Link And Look** Under Every Link And Look At It, Then Put Today's Date In "When Checked With The Official Notice".
8. Press **See How It Will Look**. The Page Will Open In A New Window Just As Readers Will See It, But Only You Can See It.
9. Press **Publish**. In A Published Post, If You Change The Date, The "Tentative" Mark, Fee, Age, Posts, Qualification, Table Or Link, The Panel Will Ask "What Changed"; Write One Line.

Pressing **Also Add This To The Sources** Next To A Link Saves Writing The Same Address Again.

## If 20 Notices Come In A Day

Do Not Make A Full Post Of All:

- **3 To 5 Big Recruitments:** Full Post.
- **The Other 15:** Only A Short Line, In The [Recruitment List](05-bharti-suchi.md). While Adding One By One Press **Add And Fill In The Next** (Department And State Stay The Same), Or All At Once From Excel.

## Sending Live (3 Minutes)

1. Go To **Build And Send The Site**, **Build Site**, Then **Open Built Site**.
2. **Send Live**. If It Asks Something By Showing The Name Of A New Site, A Changed Setting Or A Changed Program, Read It. Go Ahead Only If The Change Is Your Own.
3. Two Minutes Later **Check Live Site**.
4. Open The Post, Press **More Work → Share Message And Poster**, Copy The Message And Put It On The Telegram Or WhatsApp Channel. The Poster Will Also Download From There.

## If A Wrong Post Got Published

1. Open The Post, Press **Take Off The Site, Make It A Draft**.
2. At The Same Time Open The **Sending Page** And Press **Send Live**. Until You Do This, The Wrong Post Stays Showing On The Internet.
3. Correct It And Publish Again. If Fully Removed, It Comes Back From The Tab Named **Deleted**.

## Crowd Day Of Result Or Admit Card

1. Keep The Page Ready And Live **In Advance**: "Result Still To Come".
2. When The Result Comes, Put The Link In **That Same Page**. Do Not Make A New Page Or A New Address.
3. If The Government Site Is Slow, Put A Second Government Link Too (Like DigiLocker Or The Board's Other Site).
4. Do Not Change The Look Or Settings Of The Site That Day.
5. If Sending Fails, Do Not Worry: The Old Site Keeps Running. Send Again.

## When A New Post, When A Change In The Old One

| Situation | What To Do |
|---|---|
| Last Date Extended, Posts Changed, Information Corrected | Change The **Old Post** And Write In "What Changed". Only Then The "Update" Date Will Change |
| Only A Spelling Corrected | Change The Old Post, Leave "What Changed" **Empty**. The Date Will Not Change; Making The Date New Without A Real Change Looks Bad To Google |
| Admit Card Or Result Has Come | Open The Old Post, Press **More Actions** On The Right And Choose **Make Its Admit Card / Result**. Both Will Be Linked By Themselves (The Old Post Should Have "Exam Code" Filled; If Empty The Panel Will Tell). As Soon As There Are Two Notices Of One Exam, Its Fixed Page (Like `/pariksha/ssc-gd/`) Is Also Made |
| An Entirely New Recruitment | New Post |
| The Form Can Be Filled Later Too With Late Fee | Fill **"Last Date Of The Form With Late Fee"**. Even After The Ordinary Last Date The Post, Button And List Line Stay Until That Day And "With Late Fee" Is Written |
| There Is No Written Exam (Apprentice, Interview Recruitment) | Tick **"This Recruitment Has No Written Exam"**, Otherwise Readers Will Wait For The Admit Card |
| Some Sentence Will Become Old Later ("The Form Will Open From 1 January") | Fill **"The Day To Read The Article Again"** At The Very Bottom. On That Day The Post Will Show On The "Today" Page |
| Recruitment Cancelled | Tick **"This Recruitment Has Been Cancelled"** In The Old Post, Add The Cancellation Notice To "Sources", Write In "What Changed" And Publish. Do Not Remove The Page. It Will Leave The Running Lists By Itself, And The Apply Button Too |

## Evening: Catching Changes (10 Minutes)

- Open Again The Notice Page Of The Recruitments Whose Last Date Is In The Next Three Days. The Date Is Often Extended On The Last Day.
- Deal With Mistakes Reported By Readers The Same Day.

## Split The Days Of The Week

| Day | What Else To Look At |
|---|---|
| Monday | Bank And Insurance |
| Tuesday | Army, CRPF, BSF, CISF |
| Wednesday | Uttar Pradesh And Jharkhand |
| Thursday | Madhya Pradesh, Rajasthan, Delhi |
| Friday | Government Companies, ISRO, AIIMS |
| Saturday | Bihar's Schemes And Universities |
| Sunday | **Check All Links** In The Admin |

## Once A Week (20 Minutes)

- [ ] Look Again At The Notice Of Every Recruitment In "Forms About To Be Missed" To See Whether The Date Has Been Extended
- [ ] See In Search Console What People Search For When They Come. Write The Next Post Or Questions And Answers On That
- [ ] [Weekly Security Check](../06-Security/02-niyamit-jaanch.md)

## If You Want My Help In This

Give Me The PDF Of The Notice Or Its Link And Say **"Make A Post Of This"**. I Will Read The Original Notice And Make A Draft. You Check It Once Before Publishing.

The List Of The 21 Drafts Made On 26 December 2026 And The Order Of Publishing: [Ready Drafts](03-taiyar-draft.md).
