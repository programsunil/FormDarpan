# 08-Khoj: Tools To Find Recruitments, And Raw Data

This Folder Is For The Work Of Claude. The Site Does Not Run From It And Nothing In It Goes Online. Deleting It Does Not Affect The Site, But The Next Search Would Have To Start From The Beginning.

- `zila/crawl2.mjs`: Reads The Official Sites Of All 789 Districts In Every Language And Picks Out New Notices.
- `render.mjs`: Reads Like A Browser Those Official Sites That Look Empty To A Simple Program. It Stops At A Captcha, A Block Or A Bad Security Certificate.
- `bharti/RULES.md`, `bharti/RULES-LOW.md`: Rules For Writing And Checking A Recruitment.
- `bharti/<group>/found.json`: The Recruitments Found By Each Team. `bharti/p/`: Batches Of The Second Check And Their Records.
- `bharti/final.mjs`: Makes The List For The Site From The Recruitments That Passed Both Checks.
- `bharti/hosts/proved.json`: Which Site Belongs To Which Government Body, With Proof.
- `kabza.mjs`: Opens The First Page Of The Sites We Link To And Sees That No Site Has Gone Into Someone Else's Hands. Run It Once A Month.
- `ijazat.mjs`: Reads The Link Rules Of Every Site And Tells Whom To Ask First. Run It When A New Site Is Added.
- `bharti/pata.py`, `bharti/pata-png.py`, `bharti/pata2.py`: For A Recruitment Whose Note Says That The Form Address Is In The Notice, They Match It With The Notice. Scanned Pages Are Read By The Text Reader Of Windows (`bharti/ocr-command.txt`). Look By Eye At The Ones That Are Not Clear.
