# List Of All Recruitments: From Panchayat To Centre

The **"Jobs"** Page Of The Site Shows All Open Government Recruitments Of The Country In One Place. Every Recruitment Is A Short Line: How Many Days Left, Posts, Department, Place, Education, Government Notice And Link Of The Form. The One Closing First Stays At The Top.

## What Happens By Itself

- **As Soon As The Last Date Passes** The Recruitment Is Removed From The Site By Itself. "How Many Days Left" Is Counted Fresh On The Reader's Phone Every Time.
- For A Recruitment Whose **Full Post** You Have Published, The Link Of That Post Opens In The List. It Does Not Show Twice.
- A Wrong Line (Without A Notice, Wrong Date, Link Of An Unknown Site) **Does Not Go** On The Site At All. In The Panel You Find Its Mistake Written.

## The List In The Panel

Run `1-admin-kholen.bat`, Log In And Open **"Job List"**.

| Job | How |
|---|---|
| Finding A Recruitment | Write The Department, Post Or State At The Top. Choose From The List Beside It: "Added Today", "Not Looked At By Me", "Not Checked For 14 Days", "With Mistakes" |
| Adding A New One | Press "Add Job". Fill Name, Department, State, Qualification, Last Date And Address Of The Notice. If There Are Many To Fill, **Add And Fill In The Next** |
| The Date Was Extended | "Change", Put The New Last Date, Then "Checked Today" And Save |
| Not Showing For Some Days | "Hide" |
| Changing Many Together | Tick The Marks Before The Lines, Choose Below What To Change (Like The Last Date). The Panel First Shows Both Old And New. While Removing You Have To Confirm By Writing The Count |
| Changed By Mistake | At That Moment Press **Make As Before** That Came Below. A Removed Recruitment Is Found In The **Deleted** Tab |
| Removing Old Ones | "Remove All …" In The Box At The Top. A Backup Is Made By Itself First |

In **"Of Which Level"** Choose Where The Job Came From: Panchayat-Ward-Anganwadi, Municipal Corporation, District, State Or Central. In **"Place"** Write The Name Of The District, City Or Block.

### Adding And Changing Through Excel

1. Press **Export For Excel**. The Names Of The Fields Will Be Found Already Written In The File.
2. In Excel Fill New Lines Or Change Old Ones. **Do Not Touch The First Line And The "ID (Id)" Column.**
3. While Saving Choose The Type **CSV UTF-8**, Or Select All In Excel And Copy.
4. Choose The File In The Panel Or Paste It And Press **Check**. Next To Every Line Will Be Written: New, Change, Already There, Or Mistake (Which One). Under A New Line The Names Of The Notice And Application Sites Will Also Show; A Site Written In Red Is Neither Government Nor Checked.
5. If It Looks Right, Add. A Line With A Mistake Is Left Out By Itself; A Backup Is Made Before That.

### "Note"

It Is One Field, Written In English. The Reader Sees It On Opening The Recruitment.

### What "By Computer" Means

Most Recruitments In The List Were Filled By Me (AI) After Reading The Notice. On The Site, **"By Computer"** Is Written With The Checking Date Of Such A Recruitment, So That The Reader Knows The Truth. When You See The Notice Yourself And Press **Checked Today**, This Word Is Removed. Start With The Big Recruitments: Choose "Not Looked At By Me" In The List.

## Three Firm Rules

1. **The Date Only From The Original Notice.** The "End Date" Written On A District Site Is The Day The Notice Is Removed, Not The Last Date Of The Form. Always Open The PDF And Look.
2. **The Link Only Of A Government Site.** Do Not Put A Google Form, A Shortened Link Or A Private Portal Address. If The Form Is At Such A Place, Leave The Address Empty And Write In "Note": The Form Address Is In The Notice.
3. **If In Doubt, Do Not Add.** One Wrong Recruitment Breaks The Trust Of Ten Right Ones.

## New District Notices, By Themselves

There Is A **"New Notices"** Tab In The Panel. The First Time The Panel Is Opened In A Day, The Computer Reads The Notice List Of About 780 District And Zilla Parishad Sites And Shows What Was Not There Last Time. This Takes About 15 Minutes. Do Other Work Until Then, Just Keep The Black Window Open. If It Closes In Between, What Was Read Stays; Pressing "Search Now" Reads The Remaining Sites.

1. **Open The Notice** And Read It Fully.
2. If Useful, **Add Job**. State, District And Address Of The Notice Will Be Found Filled. **Read The Last Date, Posts And Qualification From The Notice And Fill Them Yourself.** The Day "Goes Off The Site" Written There Is Not The Last Date Of Application.
3. If Not Useful, **Of No Use**. If Pressed By Mistake, Bring It Back From "Removed By You".

- **Nothing Is Published By Itself.** This List Only Tells You.
- Notices Of Result, Merit List And Exams Are In A Separate Box. Sometimes A New Recruitment Also Goes There, So Look At That Too Once A Week.
- Open **"Which Sites Could Not Be Read"** And See. Those Districts May Have A New Notice That Will Not Show Here.
- For Sites Like Assam's Whose List Has No Date, Only The First Page Is Read; A New Notice Comes At The Top There.
- A Site That Refuses The Program Or Has A Bad Security Certificate Is Not Read By The Computer. This Is On Purpose.
- If You Do Not Want Daily Automatic Searching, Remove The Tick On That Same Page.

## Where Else New Recruitments Will Be Found

- **Districts, If You Want To Look Yourself:** `district-name.nic.in/notice_category/recruitment/` (Like patna.nic.in). Recruitments Of NHM, Anganwadi, Panchayat And Collector's Office Come Here.
- **District Court:** `district-name.dcourts.gov.in/notice-category/recruitments/`
- **State And Central:** The 243 Sites In [official-sources.csv](official-sources.csv).
- **Government List Of Government Sites:** igod.gov.in. See Here Whether A Site Is Real Or Not.

## How Often

- **10 Minutes Daily:** See The "Closing In 7 Days" Recruitments In The Panel. The Date Of Big Recruitments Is Often Extended.
- **Once A Week:** `7-link-janchen.bat`. It Also Opens And Checks All The Links Of The List.
- The Panel Shows Separately The Recruitments **"Not Checked For 14 Days"**. Open The Notice; If All Is The Same, Press "Checked Today".
