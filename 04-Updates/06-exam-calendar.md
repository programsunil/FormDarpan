# Exam Calendar: Adding, Changing, Removing A Date

The [Exam Calendar](../02-Website/src/templates/pages.mjs) Page `/exam-calendar/` Of The Site Is Made From Two Places:

1. Your Published Posts In Which The **Exam** Date Is Filled. These Come By Themselves.
2. One File: `02-Website\content\exams.json`. It Has The Other Exams, Each With The Link Of The Government Notice.

A Past Exam Is Removed By Itself. Nothing Has To Be Done.

## Some Date Changed

Easiest: Give Me The Link Of The Notice And Write "Change This Date In The Exam Calendar". I Will Check It Against The Notice And Change It.

If You Want To Change It Yourself:

1. [ ] Right Click `exams.json`, **Open With → Notepad**.
2. [ ] Search The Exam Name With **Ctrl+F**.
3. [ ] Change Only The Date Of `"from"` (First Day) And `"to"` (Last Day). The Way To Write Is `2027-02-10`, That Is Year-Month-Day. If Only The Month Is Known, `2027-02`. If The Exam Will Run Many Days But The Last Day Has Not Come Yet, Write The First Day In `"from"` And Only The Month In `"to"`: `"to": "2027-03"`. Then "Starts" Is Written In The Calendar And The Line Stays Till The End Of That Month.
4. [ ] Write The Address Of The New Notice In `"notice"` And Today's Date In `"checkedOn"`.
5. [ ] Save And Press **Build Site** In The Panel.

## "Wrong Lines In exams.json" Came, The Site Is Not Being Made

A Wrong Date Can Make A Reader Miss The Exam, So The Site Stops On Even One Wrong Line. The Message Has The Name Of The Exam And The Mistake.

- **"Not A Government Address Or Not In The Checked List":** You Removed That Site From The Panel's "Checked Sites" List, Or Put Back An Old Backup. Add The Site Back To The List.
- **Something Else:** Erase That Whole Line From `{` To `},`, Or Put Back Yesterday's Backup With `5-backup-wapas-layen.bat`.
- If You Do Not Understand, Send Me A Picture Of The Message.
