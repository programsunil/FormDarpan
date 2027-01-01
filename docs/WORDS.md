# Words Of The Site

**FormDarpan Speaks One Language: English.** The Owner Ordered This On 2 January 2027. It Holds For Everything: Pages, Posts, Vacancies, The Panel, Messages Of The Programs, Comments In The Code, Documents And Commit Messages. Before That Day The Site Was Bilingual; Old Commit Messages Stay As They Were Written.

## Rules

1. Short Sentences And Everyday Words. Many Readers Are Not Strong In English. If A Class 8 Student Would Not Know A Word, Use Another One.
2. No Letters Of An Indian Script Anywhere In The Repository. Names Of Places, Offices, Schemes And People Are Written In Their Usual English Spelling. `tests/one-language.test.mjs` Checks Every Tracked File And The Built Site.
3. Where A Program Has To Recognise Indian Words On A Government Page (`src/lib/notices.mjs`, A Few Scripts In `08-Khoj`), The Letters Are Written As Codes Such As `\u092d`, With A Comment In English. The Program Reads Notices In Every Language; It Writes Only English.
4. An Official Notice In Hindi Or Another Language Is Translated By Its Meaning, Complete And Exact: "Only", "Required", "Preferred", "Or" And "And" Stay As Strong As They Were. Numbers, Dates And Amounts Are Copied, Never Rounded. Unsure Of A Word: Say "See The Notice", Never Guess.
5. Days Are Written "18 January 2027"; In A Cell, A Chart Or The Day Strip "18 Jan" (`shortDay()`).
6. A Heading May Have A Few Smaller Words Behind It That Explain It: `duo('Important Dates', 'dates to know')` In `src/templates/parts.mjs`. Leave Them Out When They Only Say The Heading Again.
7. A Button Is One Short Phrase That Begins With What It Does: "Read The Notice", "Apply Online".
8. "Private Website, **Not Government**" Stands At The Top Of Every Page And Is Never Weakened. The Publishing Scan Asks For It.
9. A Page Title For Search Engines Begins With The Words People Search For And Stays Near 65 Characters.
10. No Long Dashes, No Advertising Words.
11. **Every Word That People See Begins With A Capital Letter** (Order Of The Owner Of 2 January 2027). On The Site And In The Panel The Style Sheet Does It (`text-transform` In `style.css` And `admin.css`), So Write Texts In The Code As Normal Sentences. Addresses, File Names And Codes Keep Their Small Letters: `.lc`, `keepAddresses()` And `eachWord()` In `src/lib/util.mjs`. Documents On GitHub And Commit Titles Are Written This Way By Hand.

## Words

| We Write | Not |
|---|---|
| Home, Jobs, Result, Admit Card, Answer Key, Syllabus, Admission | Vacancies (As A Menu Word), Call Letter |
| Form, Form Starts, Form Closed | Application Form, Registration |
| Apply Online, In A Row Only Apply | Submit Application |
| Last Date, 4 Days Left, 1 Day Left; On The Day Itself "Today, Last Day"; "Open", "Soon" | Deadline, Closing Date |
| Notice, Official Notice | Advertisement, Notification |
| Official Website, Website, Link, Page | Portal |
| Total Posts, In A Row "935 Posts" | Vacancies |
| Qualification; 8th, 10th, 12th, ITI, Diploma, Graduate, B.Tech, B.Ed, Medical, PG | Eligibility, Matriculation |
| Age Limit, Age Calculator | Age Criteria |
| Fee, Application Fee, Late Fee | Charges |
| Exam, Exam Date | Examination |
| Selection Process, Documents, Important Links, FAQ, Source | Verified |
| Contract, Apprentice, Walk-In, Direct Interview, Permanent, Online, Offline | Engagement |
| Panchayat, City, District, State Govt, Central Govt | Urban Local Body |
| Search, Filter, Share, Save, Download, Resize, Update, List | Bookmark, Dashboard |
| My List, Jobs For Me, All Jobs | My Saved Items, Recommended |
| (Expected) | Tentative |
| State Condition | Domicile |

## Where The Words Live

| What | Place |
|---|---|
| Kinds Of Post, States, Schooling, Links, Dates | `TYPES`, `STATES`, `QUAL_NAME`, `qualFull()`, `LINK_KINDS`, `DATE_FIELDS` In `src/lib/taxonomy.mjs` |
| Levels, Kinds Of Job, Fields Of Work | `LEVEL_NAME`, `KIND_NAME`, `WORK` In `src/templates/vacancies.mjs` |
| Titles, Headings And Descriptions Of The Lists | `KIND_WORDS`, `stateTitle()` In `build.mjs` |
| The Same Words Again For Rows Drawn In The Browser | `STATE`, `QUAL`, `KIND` In `src/assets/lookup.js` |
| Words That Mean The Same In The Search | `SAME` And `PHRASE` In `src/assets/lookup.js`: A Reader May Type "Sipahi" Or "Constable" |
