# Design System

For The Next Developer Or AI Session. Covers Requirement Sections 04 And 05. Checked On 27 December 2026 Against Branch `master-prompt`, Commit `cf12b7b`. Places Are Named By File And Function Or Selector, Because Line Numbers Move.

All Styles Are In One File, `02-Website/src/assets/style.css` (Called `style.css` Below). There Is No CSS Framework, No Web Font And No Build Step For CSS. The Panel Has Its Own Style And Is Not Covered Here.

## 1. Rules That Must Not Change

1. **Yellow Means Days Left To Fill In A Form.** Nothing Else May Be Yellow (First Line Of `style.css`). Where The Code Already Breaks This: Section 9, Defects 2 And 3.
2. **Never Colour Alone.** Every Yellow Day Cell Also Says It In Words: A Number And "Days", Or "Today" / "Tomorrow" (`daysCell()` In `02-Website/src/templates/parts.mjs`).
3. **"Not A Government Site" Stays In The Header Of Every Page** (`layout()` In `02-Website/src/templates/layout.mjs`). The Publishing Scan Refuses A Page Without Exactly This Line (`page()` In `02-Website/src/lib/strict.mjs`), So A New Wording Has To Be Changed In Both Files.
   Next To It Stands The **Menu** Button (`menu` In The Same File, `.menu` In `style.css`): What The Five Tabs Do Not Show. A New Page Goes Into `MORE` (Footer) And, With A Few Words About It, Into One Of The Four `GROUPS` (Menu). The Panel Opens With `drop` (`--t`), By Clipping And Not By Fading: Half-Seen Text Over The Page Below Was Hard To Read.
4. **No Government Look:** No Emblem, No Department Logo. The Mark Is Our Own Drawing (`mark` In `02-Website/src/templates/layout.mjs`).
5. **CSS Stays Local And Plain.** The Scan Refuses `@import`, `url(`, `image-set`, Outside Addresses And Any Backslash (`strictFiles()` In `02-Website/src/lib/strict.mjs`). Write The Character Itself, Not An Escape.
6. **No Inline Style Or Script:** The Content Rule Allows Only Our Own Files (`strictCsp()` In `02-Website/src/lib/headers.mjs`). With Ads Switched On, Posts Get A Wider Rule (`ADS_CSP` In The Same File); Keep To The Strict One All The Same.
7. **A New Tag, Attribute Or `id` Must Be Allowed In `TAGS` In `02-Website/src/lib/strict.mjs`**, Or Publishing Stops.
8. **The Vacancy Row Is Drawn Twice** And Both Must Change Together: `row()` In `02-Website/src/templates/parts.mjs` And `row` In `02-Website/src/assets/lookup.js`.

The Master Prompt Suggests Another Palette (Navy, Green, Amber) And Allows Adapting It. This Project Uses Plum And Yellow Instead.

## 2. Colour Tokens

Light: `:root` At The Top Of `style.css`. Dark Follows The Device Setting (`prefers-color-scheme:dark`, Just Below); There Is No Switch On The Page. A Token Without A Dark Value Keeps The Light One.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--jam` | `#47102f` | `#3a0d27` | Header, Hero, Page Band |
| `--jam2` | `#64193f` | `#5a1a3d` | "All" Cell Of The Day Strip |
| `--jam3` | `#8a1f5c` | `#ffa9d3` | Links, Active State, Focus Ring, Outlined Button |
| `--onjam` | `#fff` | Same | Text On `--jam`, `--jam2` |
| `--onjam2` | `#edd6e2` | Same | Quieter Text On `--jam` |
| `--ink` | `#21101a` | `#f8edf3` | Text |
| `--mute` | `#66535e` | `#c9b3bf` | Quiet Text, Borders Of Form Fields |
| `--line` | `#e4dae0` | `#45293a` | Separators |
| `--paper` | `#fff` | `#241019` | Page |
| `--ground` | `#f6f1f4` | `#190a12` | Footer, Table Head, Small Button, List Search Field |
| `--press` | `#f3e9ef` | `#341826` | Touched Or Hovered Row |
| `--yel` | `#ffd21f` | Same | 7 Days Or Fewer In A Row; "Last Days" Label; Big Day Counter; Chart Bars; Focus Ring On Plum |
| `--yel2` | `#fff0ad` | `#5a4708` | 8 To 21 Days |
| `--yink` | `#241a00` | Same | Text On `--yel` |
| `--yline` | `#e2b500` | `#c79f00` | Edge Of Yellow Cells |
| `--no` / `--yes` | `#b3261e` / `#0b6338` | `#ff9c92` / `#7ddba3` | Sign And Side Line Of An Error / A Success Message |
| `--btn` / `--onbtn` | `#47102f` / `#fff` | `#ffb3d9` / `#330a21` | Filled Buttons |

Error And Success Messages Use `.bad` And `.good`: A Sign, A Side Line And Text, So Not Colour Alone.

## 3. Contrast

Computed On 27 December 2026 From The Values Above With The WCAG 2.x Formula. Limits: 4.5:1 For Normal Text, 3:1 For Large Text And For Parts Of Controls. This Table Was Worked Out From The Pairs Seen In `style.css`; It Is Not A Certificate. The Test "Colours: Every Pair Of Text And Ground Can Be Read" (`access`) Recomputes Most Text Pairs And Four Shape Pairs From The Style Sheet On Every Run.

### Text

| Text On Background | Where (Example) | Light | Dark |
|---|---|---|---|
| `ink` On `paper` | Body, `body` | 18.20 | 15.82 |
| `ink` On `ground` | Small Button, `.mini` | 16.30 | 16.83 |
| `ink` On `press` | Touched Row, `.rows>li:active` | 15.35 | 14.10 |
| `ink` On `yel2` | 8 To 21 Days, `.warm` | 15.88 | 7.86 |
| `mute` On `paper` | Second Lines, `.o` | 7.09 | 9.19 |
| `mute` On `ground` | Footer, `.foot` | 6.35 | 9.77 |
| `mute` On `press` | Touched Menu Item, `.tabs a:active` | 5.98 | 8.19 |
| `jam3` On `paper` | Links, `a` | 8.64 | 10.20 |
| `jam3` On `press` | Touched Link, `.l a:active` | 7.29 | 9.10 |
| `jam3` On `yel2` | Link In A Warning Box, `.warn a` | 7.54 | 5.07 |
| `onjam` On `jam` | Header, Hero, `.top` | 15.18 | 16.58 |
| `onjam2` On `jam` | Quiet Text In The Band, `.ph p` | 11.08 | 12.09 |
| `onjam` On `jam2` | "All" Cell, `.strip .all` | 11.98 | 12.73 |
| `onbtn` On `btn` | Search Button, `.ask button` | 15.18 | 10.53 |
| `yink` On `yel` | 7 Days Or Fewer, `.hot` | 11.85 | 11.85 |
| `paper` On `jam3` | Filter Count, `.dock .hm[data-n]::after` | 8.64 | 10.20 |
| `no` On `paper` | Sign Of An Error, `.bad, .good` | 6.54 | 8.96 |
| `yes` On `paper` | Sign Of A Success, `.bad, .good` | 7.35 | 10.78 |
| `onbtn` At 85 % On `btn` | Small Line In Main Button, `.btn small` | 11.21 | 7.62 |
| `jam3` At 85 % On `paper` | Small Line In Outlined Button, `.btn small` | 6.17 | 7.66 |

**No Active Text Pair Is Under 4.5:1.** A Disabled Level Button At 45 % Opacity Gives 2.08 Light And 2.83 Dark (`.lv button`); WCAG Exempts Disabled Controls.

### Controls And Shapes

| Pair | Where | Light | Dark | Result |
|---|---|---|---|---|
| Field Border `mute` On `paper` | `select`, `.panel input` | 7.09 | 9.19 | Ok |
| Circle And Focus Ring `jam3` On `paper` | `:focus-visible`, `.omrs input` | 8.64 | 10.20 | Ok |
| Focus Ring `yel` On `jam` | `.top :focus-visible` | 10.48 | 11.44 | Ok; Also The Home Search Field |
| Bar `yink` On Its Track | `.big progress` | 5.59 | 5.59 | Ok; Edge Paints The Track Tint Twice (The Element And Its `-webkit-progress-bar`), With One Coat It Is 8.00 |
| Main Button `btn` On `paper` | `.b1, .btn` | 15.18 | 10.92 | Ok |
| Home Search Field `paper` On `jam` | `.ask` | 15.18 | **1.09** | Defect 1 |
| List Search Field `ground` On `paper` / Its `line` Edge | `.dock .ask` | **1.12 / 1.36** | **1.06 / 1.40** | Defect 1 |
| Small Button `ground` On `paper` | `.mini` | **1.12** | **1.06** | Defect 1 |
| Pressed Small Button `yel2` On `paper` | `.mini[aria-pressed=true]` | **1.15** | **2.01** | Defects 1, 2; The Label Also Changes |
| Waiting Stage `line` On `paper` | `.route li::after` | 1.36 | 1.40 | Decoration; The Text Says The State |
| Separators `line` On `paper` | Many | 1.36 | 1.40 | Decoration |

## 4. Type, Spacing, Shape

- **Fonts:** One Stack Of System Fonts For Everything: `SF Pro`, `Inter`, `Segoe UI`, `Roboto`, Then The System Font (`--num`; `--font` Points To It). Nothing Is Downloaded, So The Look Differs A Little Between Devices.
- **Body:** 1.0625rem (17px At The Default Setting), Line Height 1.6. Sizes Are In `rem`, So They Follow The Reader's Browser Setting.

| Role | Phone | From 960px | Selector |
|---|---|---|---|
| Page Title | 1.5rem | 2rem | `.ph h1` |
| Home Title | 1.5rem | 1.75rem | `.hero h1` |
| Home Number | 5.25rem | 7.75rem | `.hero h1 b` |
| Days Left On A Post | 5rem | Same | `.big b` |
| `h2` | 1.4rem | Same | `h2` |
| `h3` | 1.0625rem; In An Article 1.125rem | Same | `h3`, `article h3` |
| Days Left In A Row | 2rem | Same | `.d b` |
| Second Lines | 0.9375rem | Same | `.o`, `.n` |
| Menu Label | 0.8125rem | 1rem | `.tabs a` |
| Smallest Text | 0.8125rem | Same | `.strip a`, `.dock .hm[data-n]::after` |

Text Gets Smaller Than That In Two Layouts Only: 0.7rem When The Reader's Letters Are Very Large, Where 1rem Is Itself Bigger, And 0.6875rem For Menu Labels Below 320px.

- **Spacing:** Six Tokens In `:root`, The Values The Style Sheet Already Used Most. Side Padding Is `--s5`, 32px From 960px (`.w`). A New Rule Takes A Token Before It Takes A Number.

  | Token | Value | For |
  |---|---|---|
  | `--s1` | 4px | Between Lines That Belong Together |
  | `--s2` | 8px | Inside A Button, Between Small Things |
  | `--s3` | 10px | Above A List |
  | `--s4` | 12px | Above And Below A Row |
  | `--s5` | 16px | Edge Of The Page, Inside A Box |
  | `--s6` | 28px | Between Two Sections |

  16 And 28px Are Replaced Wherever They Are A Distance (Margin, Padding, Gap); The Indents 14, 28, 42 And 56px Of The Level List Are Steps Of Their Own And Stay Numbers. 4, 8, 10 And 12px Still Stand As Numbers In Older Rules: Putting Tokens There Too Was Measured At 575 Bytes More In The File (60 Compressed) Without Any Change For The Reader. Replace Them When Such A Rule Is Reworked. A Negative Edge Stays `-16px`, Because `calc()` Would Be Longer Than The Number.
- **Container:** 1200px (`.w`); Reading Text 46em (`article section`, `.prose`).
- **Shape:** `--r` 10px, `--r2` 12px; Shadows `--lift` (Bottom Bar) And `--drop` (Day Strip).
- **Touch Height:** `--bar` 64px, Main Buttons 52px (`.btn`), Small Buttons 46px (`.mini`), Links In Lists 44px Or More (`.l a`).
- **Layers (`z-index`):** `--z-row` 1 Links In A Row, `--z-toc` 4 Contents Bar, `--z-strip` 5 Day Strip, `--z-bar` 9 Bottom Bar, `--z-skip` 20 Skip Link. No Number Is Written Anywhere Else. Sheets Are Native `<dialog>` And Need None.
- **Motion:** Sheet `--t` 0.26s, Circles 0.16 To 0.18s, Chart Bars 0.45s Once, Change Of Page 0.14s. A New Movement Takes `--t`. All Of It Is Off When The Device Asks For Less Motion (The Two `prefers-reduced-motion` Blocks).

## 5. Breakpoints

| Condition | What Changes |
|---|---|
| Default | Phone Layout, Bar At The Bottom |
| Width Up To 319px | Smaller Menu Labels And Home Number |
| Width Up To 47.99em | Two Links Of One Kind (`.act.twins`) Have Long Names: One Button Leads To The List Of Links Instead |
| Width Up To 22em | Bar Of A Post: 48px Buttons, Side By Side With The Same Width, Without The Web Address |
| Width Up To 374px | Smaller Home Title; "Notice" And "Form" Links Of A Row Go Below |
| Width Up To 959px | Room Kept Above The Bottom Bar. With Ads On, The Bar Stops Floating (`.has-ads`) |
| Width From 480px | Bigger Ad Space |
| Width From 960px | Menu On Top, Two Columns, Filters Beside The List |
| Width Under 20em | Reader Has Made Letters Much Bigger: Things Stack |
| Width Up To 11em | Schooling Circles Of A Form In Two Columns |
| Height Up To 480px, Width Up To 959px | Phone Held Sideways Or Far Zoomed In: Bars No Longer Float |
| `forced-colors` | Chosen Circles And Keys Stay Visible In The System's Own Colours |

There Is No Separate Layout For 768px Or For Very Wide Screens; The Container Stops At 1200px. Print Hides Bars And Menus Only.

## 6. Components

Templates Are In `02-Website/src/templates`, Scripts In `02-Website/src/assets`.

| Component | Made In | Main Selectors |
|---|---|---|
| Page Frame, Header, Menu, Footer | `layout()` In `layout.mjs` | `.top`, `.tabs`, `.foot` |
| Page Band With Breadcrumbs | `band()`, `trail()` In `layout.mjs` | `.ph`, `.crumbs` |
| Icons, Drawn As Inline SVG | `icon()` In `parts.mjs` | `.i` |
| Vacancy Row And Day Cell | `row()`, `daysCell()` In `parts.mjs`; `row` In `lookup.js` | `.rows`, `.d`, `.t`, `.f`, `.l` |
| News Line | `newsItem()` In `parts.mjs`; Its Browser Version In `lookup.js` | `.news` |
| Exam Calendar: Months, Lines, List By State In A `<details>` | `examPage()` In `pages.mjs` | `.cal`, `.by` |
| Stage Label | `chip()` In `parts.mjs`; Recounted By `count()` In `app.js` | `.chip` |
| Chart Of Closing Days | `skyline()` In `home.mjs` | `.sky` |
| First Question Of The Home Page: Ten Buttons With Schooling And Number Of Jobs; Three Steps And The Meaning Of Words (`howTo`) | `homePage()` In `home.mjs` | `.omr`, `.how` |
| Direct Buttons On The First Screen (`QUICK`) | `homePage()` In `home.mjs` | `.quick` |
| Short Line: Name, Posts, Qualification, Last Day; `data-d` Lets `app.js` Take It Away When The Day Is Over | `brief()` In `parts.mjs` | `.news li` |
| Board Of Four Lists; Closed Forms At The End, Muted, No Apply | `homePage()`, `shutPart()`, `closedPage()` | `.board`, `.shut` |
| Mark Of A Moved Last Date, Read From The Remark | `isMoved()` In `parts.mjs`, Same Words In `lookup.js` | `.k.moved` |
| Schooling As Buttons / As Circles In A Form | `homePage()` In `home.mjs` / `filters()` In `vacancies.mjs`, `finderPage()` In `pages.mjs` | `.omr` / `.omrs` |
| Search Field | `homePage()`, `vacancyPages()`, `searchPage()` | `.ask`, `.dock`, `.big-ask` |
| Day Strip, Level Buttons | `dayStrip()`, `vacancyPages()` In `vacancies.mjs` | `.strip`, `.lv` |
| Filter Sheet | `filters()` In `vacancies.mjs` | `#sift`, `.keys` |
| Vacancy Sheet | `open()` In `app.js` | `#one` |
| Big Day Counter With Bar | `clock()` In `post.mjs` | `.big`, `.til`, `.ends` |
| Action Bar, Contents Bar Of A Post. The Bar Is One Line High On A Phone (Section 5) | `postPage()` In `post.mjs` | `.act`, `.act.twins`, `.toc` |
| Stages Of A Recruitment | `route()` In `post.mjs` | `.route` |
| Practice Questions With The Answer Folded Away | `postPage()` In `post.mjs` | `.quiz` |
| Tables, Scroll Inside Their Own Box | `table()` In `post.mjs`, `md()` In `../lib/markdown.mjs` | `.tw`, `.num`, `.wide` |
| Buttons | Several | `.btn`, `.btn.alt`, `.b1`, `.b2`, `.more`, `.mini` |
| Forms Of The Tools And The Real-Site Check | `finderPage()`, `agePage()`, `photoPage()`, `realSitePage()` In `pages.mjs` | `.panel`, `.answer` |
| Page Numbers | `listPages()`, `vacancyPages()` | `.pages` |
| Ad Space, Preview Box | `adSlot()` In `layout.mjs` | `.ad`, `.ad-demo` |

**A Choice: Text In A List Row Cannot Be Selected.** The Link Of A Vacancy Row And Of A News Line Covers The Whole Row (`.t h3 a::after`, `.news li a::after`), So A Thumb May Land Anywhere. The Text Lies Under It And Cannot Be Marked With The Mouse. Lifting The Second Lines Above The Link Was Considered And Refused: Those Lines Would Then Be Dead Places In The Middle Of The Row, Where A Click Opens Nothing, With Or Without JavaScript, And A Row Is Opened Far More Often Than Copied From. Whoever Wants To Copy Opens The Row: The Sheet (`#one`) And The Page Of A Post Show The Full Text And It Can Be Selected. The Lines Of The Exam Calendar Take No Click As A Whole, So Their Text Can Be Selected In Place.

**One Language.** Every Section Heading Has One Form, `duo()` In `parts.mjs`: The Name Bold (`b`), A Few Smaller Words Behind It Where They Help (`small`), A Number Last (`i`). A Vacancy Row Shows The Name Of The Job As Heading (Two Lines At Most), Then The State, The Kind And The Office. A Qualification That Does Not Fit Beside The Number Of Posts Goes To A Line Of Its Own (`.f` Wraps); It Is Never Cut Off. Which Word Is Written How: [WORDS.md](WORDS.md).

## 7. States

| State | How |
|---|---|
| Hover | Rows And Links: Background, From 960px Only. Schooling Buttons: From 960px, Touched Ones At Any Width |
| Touched | `--press` Background Or Slight Shrink |
| Focus | 3px Ring, Shown For Keyboard Use (`:focus-visible`) |
| Chosen | `aria-current`, `aria-pressed` Or `:checked`, With An Underline, Tick, Filled Circle Or Icon, Or Another Label Besides Colour |
| Disabled | Level Button Without Entries (`run()` In `list.js`) |
| Page Opened On A Later Day | Rows And Days That Are Over Go. Totals Of The List Are Counted Down From The Day Strip (`late()` In `list.js`, `data-n` Holds The Posts Of A Day), The Number Of A Level From Its Rows In Sight (In A Section Marked `cut` It Is The Number Of The Whole State, Less The Rows That Went), The Total In The Sentence Of A State (`.ph .count`) By The Rows That Went (`count()` In `app.js`); Without A Row Left That Sentence Goes. A Section That Carries Only The First Of Its Forms Has The Class `cut`: When They Are Over It Says That More Open Ones Stand In The Full List. Numbers That Need The Whole List (Schooling, State, Level) Go Until The List Is Loaded; The Big Number Of The Home Page Names Its Day. The Calendar Button Goes With The Last Date |
| Clock Of The Phone Behind The Page | Days Are Counted From The Day The Page Was Made. Every Page That Counts Days Names That Day In Its Foot (`.foot time`, Set In `layout()`); `app.js` And `lookup.js` Read It There |
| Loading | "List Is Coming" After 350ms (`run()` In `list.js`) |
| Failed Or Offline | Reason And "Try Again" Button, Choices Kept (`failed` In `lookup.js`); `/offline/` Page (`offlinePage()`) |
| Nothing Found | Message On The List, A Button That Clears The Filters, One-Letter Spelling Help (`guess` In `lookup.js`) |
| Form Is Over | The Box Of A Post Turns Grey And Says "Closed", The Form Button Goes (`clock()`, `over()` In `post.mjs`; `count()` In `app.js` For Older Builds). Test `access`: "A Form That Is Over Does Not Invite Any More" |
| Wrong Input | Message With `.bad`. The Finder Also Moves The Focus To The First Choice (`finder.js`); The Age Tool Does Not (`age.js`). Empty Required Fields: The Browser's Own Bubble With A Sentence Of Our Own In The Age Tool |
| Confirmation | Hidden Status Line For Screen Readers And A Changed Button Label (`say()` In `app.js`). No Toasts |
| No JavaScript | Plain Pages And Lists Work; Tools Say What They Need (`noscript` In `pages.mjs`) |
| Not Found | `notFoundPage()` In `pages.mjs` |

A Language Switch And A "Server Error" Page Are Not Built: The Site Has One Language And No Server Program.

## 8. Accessibility

Goal: WCAG 2.2 AA. The Public Text Is `02-Website/content/pages/accessibility.md`; It States The Goal, What Is Missing And How To Report A Problem. No Certification Is Claimed.

In The Code: Skip Link (`layout()`); One `h1` And One `main` Per Page, Enforced By The Scan (`page()` In `02-Website/src/lib/strict.mjs`); Labels On Fields; Native `<dialog>`, Which Brings Escape And Focus Handling; `<html lang="en">` On Every Page; Tables With Column Headers In A Scroll Box That The Keyboard Can Reach (`table()` In `post.mjs`); The Page Moves When A Fixed Bar Would Cover The Focused Item (The `focusin` Listener In `app.js`).

Tests In `access`: "Colours: Every Pair Of Text And Ground Can Be Read", "Every Page: Language, One Heading, No Level Left Out" And "The Bar At The Foot Of A Post Is One Line High On A Phone". Tests In `pages` Open Finished Pages On Another Day In A Small Stand-In For A Browser: "Opened Three Days After It Was Made", "Carries Only The First 100 Forms", "Every Page, Opened One Day Later" (The Whole Of `app.js` Runs On Each), "A Phone Whose Clock Is Behind", "The Calendar Button Goes When The Last Date Is Over".

The Bar Of A Post, Measured In Edge On 27 December 2026 On All 29 Posts Of The Build (Highest Bar; Buttons Never Under 48px):

| Screen | Before | Now |
|---|---|---|
| 320 X 568 | 184px, 32 % | 57px, 10 % |
| 360 X 640 | 136px, 21 % | 65px, 10 % |
| 360 X 640, Letters 1.25 Times | 224px, 35 % | 79px, 12 % |
| 390 X 844 | 136px, 16 % | 65px, 8 % |

**Not Verified:** NVDA, TalkBack Or VoiceOver; Real Phones; Axe Or Lighthouse; Firefox And Safari. Official PDFs Are Not Ours And Many Are Scans.

## 9. Defects

Open On 27 December 2026:

1. **Weak Edges Of Controls.** Home Search Field In Dark (`.ask`), List Search Field (`.dock .ask`) And Small Buttons (`.mini`) Are Under 3:1. Icon, Placeholder Or Label Still Name Them, So Whether This Fails WCAG 1.4.11 Is A Judgement; The Edge Is Weak Either Way. The Colour Test In `access` Does Not Contain These Pairs.
2. **Yellow Used For Other Things:** Squares Beside The Levels On The Home Page (`.steps5 a::before`), Next Stage Of A Recruitment, Which May Be An Exam (`.route .now`), Pressed "Keep" Button Of The Vacancy Sheet (`.mini[aria-pressed=true]`), Warnings (`.warn`) And The Age Note (`.edge`). The Logo And The Focus Ring On Plum Are Yellow As Well.
3. **Big Yellow Box For A Form That Has Not Opened** Shows The Opening Day, Not Days Left (`clock()` In `post.mjs`, Class `big soon`).
4. **Numbers In Tables Stand Right, Their Headings Left** (`.num`; `table()` In `post.mjs` Gives Headings No Such Class). 19 Of The 27 Posts In The Build Have Number Cells.
5. **"Last Days" Starts At Two Different Points:** Cells Turn Yellow At 7 Days (`daysCell()` In `parts.mjs`), The Label On A Post At 5 (`stage()` In `02-Website/src/lib/content.mjs`; `count()` In `app.js`).

Fixed Since The First Version Of This Page. None Of The Three Has A Test Of Its Own:

| Defect | Now | Proof |
|---|---|---|
| Weak Keyboard Ring On The Home Search Field In Light Mode | The Field Gets The Yellow Ring, 10.48:1 On Plum; Only The Button Keeps `--jam3` (`.hero .ask button:focus-visible`) | Read In `style.css`, Ratio From Section 3. The Colour Test In `access` Covers Yellow On Plum, Not Which Ring Is Used |
| Long Table Cells Got Page Padding | Their Class Is `wide` And No Longer Matches The Container `.w` | Read In `table()` And `style.css`; 6 Posts Of The Build Have Such Cells |
| Old Number On The Home Button When The Page Was Built Earlier | `count()` In `app.js` Takes The Number Off Every `a.more` Of An Older Page | Test `pages`: "Home And State Page, Opened Three Days Later" |

## 10. How To Check

Run In `02-Website`. Both Tools Need Edge Or Chrome And Look At Finished Pages. Times: [TESTING](TESTING.md).

```
node build.mjs --out <scratch folder>
node tools/check-screen.mjs <scratch folder> [page/ ...]
node tools/check-access.mjs <scratch folder> [--shots <folder>] [page/ ...]
```

- `tools/check-screen.mjs`: At 360, 768 And 1280px, Tries Links And Buttons: Covered, Off Screen, Too Low For A Thumb (Phone Only), Page Moving Sideways, Script Errors. On Long Pages It Takes A Sample. Without Page Names It Opens Every Page. At The End It Opens The Five Heaviest Posts With `#h-links`, `#h-en` And `#h-faq` In The Address And Measures Whether They Open At That Part; In The Heaviest One It Also Taps The Entries Of The Small Menu: Parts Far From The Screen Are Not Drawn (`content-visibility`), And Without `:not(:has(:target))` The Browser Landed Up To Ten Screens Away.
- `tools/check-access.mjs`: 10 Views (`VIEWS`): 320, 375, 768 And 1920px, Landscape Phone, Letters One And A Half Times (390px) And Twice As Big (375 And 1280px), Dark. All 10 Test For Sideways Movement, With Folded Lists Opened. Without Page Names On The Command Line Every Page Of The Site Is Also Opened At 320px, At 360px And At 390px With Bigger Letters (`EVERY`), Only For That. Heading Order, Names And Text Contrast Are Tested Only At 375px, Light And Dark; The Keyboard Only At 375px Light, First 45 Stops. It Sees A Missing Focus Ring But Not A Weak One, And No Edges Of Controls, So It Does Not Report Defect 1. It Asks The Browser For Less Motion, So Growing Chart Bars No Longer Give A False Alarm.
- Name Pages Without A Slash In Front: Git Bash Turns `/` Into A Windows Path. For The Home Page In `check-screen` Give An Empty Name, `""`.

Run For This Document On 27 December 2026, On A Scratch Build Of The Code That Became Commit `fc7e9d4`. Not Repeated For `cf12b7b`, Which Changed The Height Of The Chart, Buttons Without JavaScript And Language Marks:

| Tool | Pages | Result |
|---|---|---|
| `check-screen` | Home, All Vacancies, One Post, Maharashtra, Real-Site Check, My List; 3 Widths | No Problem, 1853 Links And Buttons Touched |
| `check-access` | Its Own List Of 10 Pages, 7 Views Each | No Problem |

Still Open From Section 04: 2560px, A Real Slow Connection, And A Review Of Every Page By Eye. Screenshots Are Not Stored In The Project; `--shots` Makes Them.

## 11. Brand

For Everything That Carries The Name: Site, Channels, Pictures, Videos. Colours And Contrast Are In Sections 2 And 3.

### Name

| Where | Write |
|---|---|
| English | FormDarpan (One Word, Capital F And D) |
| Address | formdarpan.com, Small Letters, Without `www` And Without `https://` In A Picture |
| Handle | @formdarpan |

Not: Form Darpan, FORMDARPAN, Formdarpan, FD. Nothing Is Added To The Name That Sounds Like An Office: No "Official", "Sarkari", "Bharat", "Seva Kendra". Reasons For The Name: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md).

### Mark

A Form With Its Box Ticked. It Is Our Own Drawing And Must Stay Alike Wherever It Is Drawn: `mark` In `02-Website/src/templates/layout.mjs` (Header), `favicon.svg` In `02-Website/build.mjs` (A Plum Tile With Round Corners, Without The Shade Of The Folded Corner), `emblem()` In `02-Website/src/lib/png.mjs` (PNG Icons). The Pictures For The Channels Have A Drawing Of Their Own In `03-Hosting/brand/src/banao.mjs`.

Rendered In Edge At One Device Pixel Per Pixel On 27 December 2026 And Looked At Enlarged, On Plum, White And Dark Grey:

| Width | What Can Be Seen |
|---|---|
| 12px | A White Sheet With A Yellow Spot; The Tick Is Lost |
| 16px | Sheet, Box And Tick Are Recognised, The Two Lines Run Into Grey |
| 20px | Tick Clear, Lines Still Soft |
| 24px | Every Part Stands For Itself |
| 32, 48px | Clean |

- **Smallest Size: 24px.** 16px Only Where The Browser Sets It (Tab Icon). The Header Of The Site Uses 30px.
- **Free Space:** A Quarter Of The Width Of The Mark On Every Side. In The Header Of The Site The Name Stands Closer (9px Beside 30px); That Pair Is Fixed And Is Not Taken Apart.
- **Ground:** Plum `--jam`. On Any Other Ground Use The Tile, Never The Bare White Sheet.
- **Channel Photo:** `logo-1024.png` As It Is. The Mark Sits In The Middle, So A Round Crop Cuts Nothing Off.

### Colours

| Part | Token | Rule |
|---|---|---|
| Ground | `--jam` `#47102f` | Plum Fills The Ground, Also In Dark Mode Of An App |
| Name | `--onjam` `#fff` | White On Plum, 15.18:1 |
| Second Line | `--onjam2` `#edd6e2` | Quiet Text On Plum, 11.08:1 |
| Tick Box, One Line Of A Picture | `--yel` `#ffd21f` | On Plum Only. **On A Page Of The Site Yellow Means Days Left And Nothing Else** (Section 1); The Mark Is Allowed, What Else Breaks The Rule Today Is Defect 2 In Section 9 |

### Never

- No Emblem, No Ashoka Lions Or Wheel, No Flag And No Saffron-White-Green, No Map Of India As A Sign, No Logo Of A Commission, Board Or Bank.
- No Word "Official", "Authorised" Or "Government Website" About Ourselves. Every Profile And Picture Says That We Are Private: "Private Website, Not Government".
- Nothing That Looks Like A Government Page: No Seal, No Ribbon With Ministries, No "Digital India" Sign.
- The Mark Is Not Turned, Stretched, Outlined, Given A Shadow Or Drawn In Other Colours.

### Voice

1. Speak Politely And Plainly, As To A Grown-Up Person Who Has Little Time.
2. Simple English With The Job Words Everybody Knows: Exam Date, Notice, Admit Card, Last Date, Apply Online.
3. Date And Source First: "BPSC AEDO: Last Date 31 December, Link To The Notice Below." Everything Else After That.
4. One Thought In A Sentence, About 15 Words. The Plain Word Before The Office Word.
5. Say What Is Not Known: "The Notice Does Not Say", "Expected". Never Fill A Gap With A Guess.
6. No Promises: Not A Job, Not A Selection, Not "100 %". We Tell What The Notice Says.
7. No Exclamation Marks, No Capitals For Loudness, No Emoji In The Text Of The Site.
8. No Fear And No Hurry: "3 Days Left" Is A Fact, "Hurry, Do Not Miss This Chance" Is Pressure.

### Pictures

They Lie In `03-Hosting/brand/` And Are Drawn By `src/banao.mjs` There, From The Same Mark.

| File | For |
|---|---|
| `logo-1024.png` | Photo Of Every Channel |
| `youtube-banner-2560x1440.png` | YouTube |
| `facebook-cover-1640x624.png` | Facebook Page |
| `x-header-1500x500.png` | X |
| `linkedin-cover-2256x382.png` | LinkedIn Page |
| `parichay.md` | Texts About Us, Keywords And Links For Each Channel |

The Picture For Shared Links Of The Site Is `02-Website/src/og-FormDarpan.png`.
