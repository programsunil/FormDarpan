# Channels, Bot And Codes: What Has Been Filled, What You Will Make

**Status: 27 December 2026, 8:55 In The Morning.** The Telegram Channel, Telegram Bot, WhatsApp Channel, YouTube, Instagram, X And LinkedIn Page **Have Been Made**: With The Same Name, Logo, Banner And Introduction. The Facebook Page Followed On 2 January 2027. Logo, Banners And The Introduction For Every Place: [brand/parichay.md](brand/parichay.md).

## 1. Names And Status

| Where | Name (That Will Show) | Address | Status |
|---|---|---|---|
| Telegram Channel | FormDarpan | `t.me/formdarpan` | Made |
| Telegram Bot | FormDarpan Bot | `@formdarpan_post_bot` | Made, With Logo And Introduction; Has Only The Right To Send Posts In The Channel |
| WhatsApp Channel | FormDarpan | `whatsapp.com/channel/0029VbEQjUrId7nGnzPKyq3V` | Made |
| YouTube | FormDarpan | `@formdarpan` | Made; Links Of All Other Channels And GitHub Are Put |
| Instagram | FormDarpan \| Government Jobs | `formdarpan` | Made, Business Account. On 2 January 2027 Instagram Closed The Account And Opened It Again After The Appeal Of The Owner. Post There Only By Hand From The Phone: After A Second Time There Is No Appeal. The Clickable Link Can Be Added Only From The Phone App |
| Facebook Page | FormDarpan | `facebook.com/profile.php?id=61598195678043` | Made; The Short Address `formdarpan` Is Free, Facebook Asks The Owner For The Password To Take It |
| X | FormDarpan \| Government Jobs | `formdarpan` | Made (The Owner's Old Account Was Changed); 8 Old Personal Posts Still Show |
| LinkedIn Page | FormDarpan | `linkedin.com/company/formdarpan` | Made; Linked At The Bottom Of Every Page Of The Site |

**The Introduction For Every Place** Is In [brand/parichay.md](brand/parichay.md). One Thing Is Written Everywhere: This Is A Private Service, Not Government.

Photos: `brand/logo-1024.png` And The Banners In The Same Folder. Never The Symbol Of Any Government Department.

## 2. Giving The Bot Its Key (One Copy, Only You)

1. [ ] Start **12-telegram-key.bat** In `02-Website`. It Waits For One Hour.
2. [ ] Telegram → **BotFather** (The One With The Blue Tick): Right Click On The Newest Message With The Key → **Copy Text**. The Window Does The Rest.
3. [ ] **This Is A Key: Do Not Send It To Anyone, Not Even Me, And Do Not Take A Picture.** Whoever Has It Can Put Posts On Your Channel.

If Someone Sees The Key: Send `/revoke` To BotFather, Name `@formdarpan_post_bot`, And Do The Steps Again. In This Telegram A Message Goes Out With The Arrow, Not With Enter.

## 3. What Goes Out By Itself

| Where | How | What You Do |
|---|---|---|
| Telegram | The Evening Update Sends One Message A Day: Up To 5 New Jobs And 5 That Close Soon, Each With Its Official Notice (`tools/telegram-daily.mjs`) | Once: Start **12-telegram-key.bat**, Then In BotFather Right Click The Message With The Key And Choose **Copy Text**. The Window Checks The Key With Telegram, Locks It And Sends The First Message |
| WhatsApp Channel | We Know Of No Official Door For Programs To Write In A Channel | Panel → Channels → **Copy And Open WhatsApp Channel**, Open The Channel, Paste |
| YouTube Community, X, Facebook, LinkedIn | Their Own **Schedule** Holds Posts For The Coming Days. 3 To 10 January 2027 Were Put There On 2 January: YouTube 9:15 PM, X 9:30 PM, Facebook 9:45 PM, LinkedIn 10:00 PM. YouTube Takes Only Some Posts A Day | Say "Make The Community Post" Once A Week |
| Instagram, WhatsApp | First Posts Went Out On 2 January 2027. WhatsApp Channels Were Posted To By Hand In The App | Say "Make The Community Post", Or The Panel Button |

**One Command For All:** `node tools/day-post.mjs <folder> [day ...]` Writes The Text, The Short Text For X And A Square Picture With Our Mark. The Page "Channels" Of The Panel Has One Button For All Channels And One For Each, And Links To The Lists Of Scheduled Posts. On Top Stand Picture And Text Of Today For Instagram And WhatsApp. The Skill `community-post` Puts Them On Every Channel When You Ask.

We Do Not Let A Program Press Buttons On These Sites Unattended Every Day: The Account Could Be Closed. The Channels' Own Schedule Is Allowed.

- Until The Website Is Online The Message Names Only The Official Notices. After That It Also Links To Our List, By Itself.
- The WhatsApp Channel Says That Its Mark Must Be Put On Things Made With AI. Read That Notice While Putting Up A Post.
- Keep Two-Step Login (Two-Step Verification) On In Both Telegram And WhatsApp.
- **Without The Key** The Messages Of Some Days Ahead Can Wait In Telegram Itself (Right Click On The Arrow → Schedule Message). 3 To 10 January 2027 Were Put There On 2 January; `planned` In `data/telegram-daily.json` Names Those Days, So That None Goes Out Twice.
- To Stop The Daily Message: Delete `02-Website\data\telegram.key`.

## 4. These Fields Will Stay Empty For Now

The Company Gives Their Code. A Code Written From Your Own Head Does Not Work And Can Create A Wrong Identity Of The Site.

| Field | Where The Code Will Come From | When |
|---|---|---|
| Google Search Console Code | search.google.com/search-console | After The Site Is Online |
| Bing Code | bing.com/webmasters | After The Site Is Online |
| Cloudflare Analytics Token | Cloudflare → Web Analytics | After The Site Is Online, If You Wish |
| AdSense Number And Three Ad Slots | google.com/adsense, After Approval | When There Are 30 To 50 Full Posts |
| Advertisements | Keep **Off** | Until Approval Is Received |
| Second Backup Place | A Folder On Your Pen Drive, Like `E:\backup` | On Plugging In The Pen Drive |
| Forcing The Browser To Https Only | Keep It At The First Step | After The Site Has Run Well For A Week |
