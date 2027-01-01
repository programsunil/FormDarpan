# What To Build Next: Research And Decisions (1 January 2027)

Looked At: The Own Descriptions Of India's Job Information Sites And Apps, The Help Of USAJOBS, The Rules Of Phone Notifications (Web Push), And Our Own Site's Code, Links And Accessibility Check. Most Sources Are The Companies' Own Pages, So Their Claims Are Not Firm Figures.

## Made Today

| What | Why |
|---|---|
| **Menu** At The Top (Dropdown) | Pages Like Answer Key, Syllabus, Exam Calendar, Age Calculator Were Only In The Footer. It Opens Without JavaScript Too |
| **Last Time's Filter** | State And Education Stay Only On The Phone; Not Applied By Itself, A Button Shows |
| **Mark Of New Jobs** | Recruitments Added Since The Last Visit; For Two Weeks |
| **Condition Of State** | On 113 Open Recruitments; Can Be Hidden With Filter |

## What Others Have And We Already Have

Filtering By Education And State, Job Finder, My List, Last Date In The Phone Calendar, Share, Reading Without Internet, Print, Dark Colour, Age Calculator, Photo Resize.

## Further Decisions, In This Order

| Order | What | Where | Decision And Reason |
|---|---|---|---|
| 1 | Remembering The Filtering (State And Education, Only On The Phone) | UI | **Made.** USAJOBS Also Lets You Save A Search. With Us It Will Be Without Login, Through `localStorage`. One Line Will Be Added To The Privacy Policy |
| 2 | Mark Of "New Jobs Since Last Time" | UI | **Made.** One Who Comes Daily Should See At Once What Is New. `addedOn` Is Already There |
| 3 | A Field For The Condition ("State Condition") | Data, Panel | **Made.** Earlier It Was Only In A Remark, So It Could Not Be Filtered |
| 4 | Broken Links On The Panel's "Today" Page | Back End | **Already Built.** Bad Links Show On The "Today" Page. From 1 January They Are Also Checked By Themselves In The Nightly Job |
| 5 | RSS By State | Back End | After The Site Opens |
| 6 | Notification On The Phone (Web Push) | Back End | **Not Now.** On iPhone It Works Only When The Site Has Been Added To The Home Screen, And It Needs A Server. First Let Readers Come |
| 7 | Android App | - | **Not Now.** The Site Joins The Phone Like An App |

We Will **Not** Add Login, Database, Popup And Fake "Download" Buttons.

## What Is Working Today, What Is Not

1,132 Government Links Were Opened (1,161 Left For Next Time). 4 Bad Ones Were Found, 13 To Be Looked At Once:

- Kota University, Vice Chancellor: The Notice Has Been Removed (404). **Hidden** From The Recruitment List
- IIT Indore, Support Staff (Ujjain): There Is No Notice (404). The Last Date 31 December 2026 Has Passed
- Gandhi Medical College Bhopal: The Site's Security Certificate Is Bad
- Vizianagaram Judicial Magistrate: The Notice Did Not Open In Time The Second Time Either

Most Of The 13 Government Sites Were Down At That Time (RRC Western Railway, IGNCA, CGBSE, Sikkim PSC). Check Again After Some Hours.
