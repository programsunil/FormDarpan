# Changelog

Newest first. Posts have their own history on their pages; this file is about the program and the documents.

## 2026-12-29, both languages, 18 more vacancies

- **Hindi and English on every page**, as the owner asked. Each post has a new field `en`: an English lead stands below the Hindi one, and a part "In English" gives the organisation, posts, days, age and qualification from the same fields as the Hindi page, then the conditions in words. Lists and tools have one English line, all eleven text pages an English part (policy date changed). The panel has a step for it. A number or a day in the English text that the Hindi post does not have stops the post (`tests/english.test.mjs`). All 64 posts were written, each read by a second reader against the Hindi text (about 280 corrections, no wrong number or day). The line "Private, not government" stands at the top of every page beside the Hindi one.
- **Doubts of the translators** about 18 places of the Hindi posts were compared with the official notices, and every change read by a second reader: 14 posts corrected or made clearer in both languages, among them the condition for the 32 percent at BPSC District Art and Culture Officer, the experience rule for Associate Professor, no diploma for Technical Officer at IIT Delhi, the sum to pay when a railway apprentice breaks the contract. Ten published posts name the change at their foot. Two doubts about railway boards stay open: their site refuses programs.
- **Long posts open faster:** a cheap phone draws only the parts of a post near the screen. The heaviest post shows after 2.0 instead of 2.7 seconds (3.1 with the English part and without this). Place and size of every element of all 49 posts are the same as before, on phone and computer.
- **A reader of the screens** found that four pages (Graduate, B.Tech, PG, Law) moved 66 px sideways on every ordinary phone and lost the menu at the foot, because of one long date label; older than this day, seen by no check because no such page was on its list. Repaired, and the screen check now opens every page of the site at two sizes. Also: the last date is no longer smaller for readers with big letters, the first page holds still between 313 and 318 px, and half of a new test that stood behind a comment sign runs now.
- **A reader of the Hostinger work**, each finding tried to be refuted by a second one: the live check called everything fine when `www` or the plain http address led to a stranger's site; a changed page that held the words "Checking your browser" was called no hack; a host that only asked for patience ended at the guide for a hacked site. All three repaired with tests. In the guide the CDN is switched off after the domain is joined, where that is possible, and looked at once more; mail protection and the alarm for a dead site are step 20.
- **Hostinger as a second way** ([steps](03-Hosting/06-hostinger-ke-kadam.md)), from its own pages, read twice. The file `.htaccess` was read against them and repaired: www goes to the main address, the year-long cache hangs on the file name and not on a condition a server might not know, pages are sent with `no-cache`, `evil.php/x` and similar names are refused too, `_headers` is not given out, the certificate company still gets in over http. The live check takes trial addresses of Hostinger, knows a harmless second rule from a foreign one, and names pages kept too long, a ban for Google, a missing www and a host that only asks for patience. Not tried on a real server.
- **A reader of the last seven repairs** found four things, all repaired with tests: the forced exit added to the test program let a test that fails late count as passed (taken out; no test file of today was affected); a file without any test counted as passed; with letters one and a half times as big a long word in the State Wise list of the Exam Calendar moved the page sideways; a second sentence about a tentative Last Date stayed beside the certain day of the late fee. The screen check now opens folded lists, looks at the Exam Calendar and has one more size of letters. That size showed at once that the first page (up to 55 px) and the bar with the Apply button (15 px) stuck out with letters one and a third to one and a half times as big: the layout for big letters begins earlier now; nine pages at 35 combinations of width and letters, nothing moves.
- **List:** 18 new rows, each read twice (11 in Bihar, among them seven of IIT Patna; Damoh medical college 52 posts; NIT Arunachal, APCRDA, Daman, SGPGI, NPC, IIT Ropar), now 2,344 rows with 79,077 posts. 68 vacancies that closed on 28 and 29 December were looked at again: OCAC Software Engineer extended to 4 January, ILBS walk-in next on 7 January, six sites could not be read. New official addresses: iitp.ac.in, nalandauniv.edu.in (both in the government's list igod.gov.in).

## 2026-12-28, second independent reading, words in posts

- **Words:** posts and the remarks of 1,641 vacancies use the everyday job words in English letters too (Form, Fee, Notice, Last Date). No number, date or address changed. Search takes both spellings of 13 more words (fee and फीस, interview and इंटरव्यू, last date and आखिरी तारीख).
- **Exam Calendar:** the page says the day of the oldest comparison with the notices instead of the day it was built. An exam whose last day is not known says "से शुरू" and stays until its month is over; before, it was gone after the first day. New rows: UP Board practical (11 to 28 January), second possible day of the GPSC General Studies paper. A remark without Hindi letters is not shown, and the build names it.
- **Old addresses:** a later decision of the owner counts more than what the panel remembers; a damaged draft or a wrong name in that memory stops nothing; a restored backup sets the memory aside. A published post without its day can be taken down properly. Publishing stops when the list of old addresses has disappeared and asks when somebody else emptied it.
- **A third reader** read these changes the same night and found 11 more things, all repaired with tests: "सामान्य योग्यता" (aptitude) had become "Qualification" in five posts and a certificate of competency in three remarks; seven Hindi words that left the pages found nothing any more; an old backup without the list of old addresses sent the owner in a circle; the loss of that list could be covered up by the next work in the panel; a row of two months with a post was shown too long.
- **Five new full posts** published on the owner's computer at his word: Western Railway and Eastern Railway apprentices, ASRB T-3/T-4, UIIC Assistant, NSC Trainee. Each written from the notice, read by a second reader, and a third compared more than 200 facts with the saved notices: all right. The notices were fetched again just before: byte for byte the same. NLC stays a draft, its site refuses programs.
- **A fourth reading** (two readers, each finding tried to be refuted) found nine things and the refuting reader a tenth, all repaired: four published BPSC posts lost the end of their age rules after 600 signs without a word (limit now 1,000, and the build stops when a published post would be cut); a backup from before today could no longer be built; a list of old addresses lost before its first sending went unnoticed (one rule now, `movesKnown()` in `tools/mark.mjs`); "बिहार बोर्ड", "bpsc 72", "एसएससी जीडी" and "बीएसएससी" found nothing; a post and its short row with and without `www.` stood in the list twice. Yesterday's backup was put into today's program and builds.
- **A fifth reading** of those repairs found ten more things, repaired with tests: a vacancy with a full post was no longer found by its other names ("technical assistant", "सहायक शिक्षा विकास पदाधिकारी"); "12th pass" counted every vacancy with an interview (640, now 199); the NSC post named no highest age, so the finder offered it to people of 45; the panel opened a text that is too long already cut, and saving made the loss final (it now opens whole and refuses to save); a list of old addresses written once more with the same words was taken for the older one; names nobody knows in a hand-written post or row are said aloud; "12 वीं" and "72 वीं" with a space are understood; the keyboard check saw a covered table as visible; a backup from before the calendar existed keeps the checked sites the calendar needs.
- **Six more full posts** published on the owner's computer at his word: MPPSC State Service, Navy SSC Officer, Navy 10+2 B.Tech, IGIMS and AIIMS Patna Senior Resident, DLSA Banka volunteers. Eight were written from the notices and read by second readers (about 1,690 facts, 64 corrections); two stay drafts; the site of AIIMS Patna refuses programs, so the owner opened it himself. The NCS form has to be opened by a person, the full notice of UP HJS is not out.
- **Last date with a late fee** (`lateEnd`, in posts and in rows of the list): after the usual last date the post keeps its button, the row stays in every list, in the search and in the finder, all with the later day and the words "Late Fee के साथ"; a page opened days later does the same. Until now MPPSC State Service and State Forest Service would have been called closed from 9 to 12 January although the form is open.
- **A day for looking at a post again** (`reviseOn`): from that day the build and the page "आज" of the panel name the post. Set on ten posts; five of them were reworded so that no sentence speaks of a day that is over as if it were still to come.
- **A sixth reading** (one reader for the program, one for texts and papers) found 21 things, all repaired, each of the program with a test: a post without an upper age limit was said to have one; the panel dropped unknown names in a draft without a word; a text that is too long was still cut on its way through the trash and the older forms; putting back an old backup stopped half way when a list of today was damaged; the mark "no written exam" now asks for a line to the readers, and an apprentice post without it is asked about; "3 ST" and initials like वी.ओ.सी. are found again.
- **A third look in the night of 29 December** at the last repairs found seven things, all repaired with tests: the Exam Calendar said the JKSSB Constable advertisement was still to come although its three notices are out; on the poster a long label ran under the date; the program that runs all tests still waited for ever when a server or an endless loop kept a test alive, and called zero tests a pass; plain dates of the calendar broke in two on small phones; a post now takes the place of the short row whose id is its code, also when one address carries several notices.
- **Letters twice as big:** a long word in a question and a date with "(संभावित)" could push a page a few pixels sideways (JKSSB, SEBI, Exam Calendar). They break now; all 49 posts and eight other pages were measured at 375 px with letters of 32 px: no sideways movement.
- **Two more posts** published on the owner's computer at his word: NPCIL Kalpakkam and JKSSB Sub-Inspector. NTPC Assistant Officer stays a draft until the full advertisement is out. 575 facts compared by second readers, 47 corrections.
- **Three more vacancies the same night**: JKSSB Constable, notices 15, 16 and 17 of 2026 (2,644 posts), only for people with a domicile of Jammu and Kashmir. JKSSB Junior Engineer (Civil) runs until 8 January instead of 29 December.
- **48 new vacancies** (35 of central bodies, 13 out of the states), each read by a second reader from a freshly fetched notice; 498 posts, the largest JKSSB Sub-Inspector (274) and NPCIL Kalpakkam (68). The last dates of the 138 vacancies that close until 1 January were compared again: 124 unchanged, four changed (BHEL Medical Officer to 15 January, a lower age limit at Tata Memorial), ten sites could not be read. Two offices stay out because no government page prints their address (TISS Mumbai, PGICH Noida). New district notices of the day: none that was a vacancy.
- **A second look the same morning** at the late fee and these repairs found twelve more things, all repaired with tests: share text and poster named the usual day although it was over; the totals of the list stayed two too high after the last day with late fee; a later day that is only a guess looked certain; the panel called the form closed; a wrong year in the later day was accepted.
- **Link check**: the links of the posts are opened in every run; links left out because two minutes were over are no longer blamed on their sites; an expired certificate is named as such; `node tools/check-links.mjs --sab` opens all of them.
- **Third batch, seven posts** published on the owner's computer at his word: BARC OCES/DGFS, IIT Delhi non-academic posts, SEBI Grade A (advance notice), GRID India apprentices, IOCL Mathura apprentices, SECR sports quota, RPCAU Pusa. Eight were written and read by second readers (about 1,400 facts, 67 corrections). One stays a draft: the site of NABARD does not open from here. The one of IOCL refuses programs, so the owner looked at it himself. Four form hosts are proved by the official pages or notices that name them.
- **New field `noExam`** ("इस भर्ती में लिखित परीक्षा नहीं है"), with a box in the panel: such a post shows no "Admit Card" and "Exam" still to come, and the last step is called Merit List. Set on eight posts, among them two BPSC ones that had shown it wrongly. A day of an exam beside the mark is refused.
- **Guards:** a file hidden by `.gitignore` and a changed `.bat` can no longer be left out of a commit unnoticed. The documents name what the guard does not see (rebase, `git am`).
- **Looked at by eye:** 30 kinds of pages on phone and computer and ten states. Headings no longer break inside the name, the chosen icon keeps its shape, long button names stand one above the other on a computer, the list says that it also holds jobs whose form begins later, text pages have an English and a Hindi name and the everyday words in English letters, and a word without a vowel no longer finds something by sound.
- The list of the next 90 days is made from the finished calendar, so exams that are running and exams known only from a post stand in it.
- Two independent readers found 18 things in the repairs of 27 December, a second pair tried to refute each: all 18 were real, all are repaired with tests.

## 2026-12-27, Hindi and English together, Exam Calendar, the last gaps

- **Words:** all pages of the site mix Hindi and English now, as the owner asked: job words in English letters (Last Date, Apply Online, Admit Card), sentences in Hindi, headings in both. A vacancy shows its English name first and the Hindi one below. Rules and glossary: docs/WORDS.md. Search finds both.
- **Exam Calendar 2027:** `content/exams.json` holds 324 coming exams from 118 official notices, each read by two readers; exams of our own posts join them. Months in order, a list by state, "संभावित" where the notice says so. A wrong row stops the build and is named; a past exam goes by itself. Nine more sites are proved, three more want to be asked first (16 exams stay off the live site until then). Not in it: AFCAT and the Gujarat board, whose sites no government page names, and Bihar Board 2027, whose programme is not out on its site.
- **Panel:** deleting a published post or setting it back to draft offers a page where old links shall lead. The log notes requests under a wrong name and tries during a lock at 1, 10, 100; it lies beside every daily backup. A break in the log is told once, a new one as new. The hint about Google Drive is gone. New check of the panel itself: `tools/check-panel.mjs`; buttons on a phone, focus of date fields and a too wide editor were repaired.
- **Copies:** every full copy prints a fingerprint of the program that opens it, and the next copy says whether that program was changed on the stick. The calendar is in backup, restore, publishing questions and the link check.
- **Form of the programs:** laid out at 140 signs a line; the finished site is the same byte for byte.
- **Guards:** git keeps a changed program on `main` only after all tests have passed for it. A test searches the contents of all old versions for keys. Another finds idle imports. The checking tools remove their browser folders (some 800 had been left behind).
- **Outside scanners:** Gitleaks and Semgrep ran once; 11 hints, none real (docs/SECURITY.md).
- Posts: the day printed on 45 notices stands beside its source. A day we do not know is left out; before, four answer key posts said "आना बाकी" though the key was out.

## 2026-12-27, small repairs

- Short list: a changed number of posts, schooling, last date, form address or notice is said in the row itself, unless the owner wrote something else there. The owner's note is never cut: before, a moved date trimmed the end of 294 long notes. The Excel check shows the note as it will be.
- Passwords of the panel: about 390 well-known phrases in two scripts are refused, among them "correct horse battery staple", also with digits between the words.
- State pages show the true number of each level, also when only the first 100 forms stand on the page; a line says where the rest is. Below a post a button leads to all open forms of the state.
- All 29 published posts were compared with their notices again; 13 were corrected. The largest: BPSC TRE 4.0 has 33,320 posts since the corrigendum of 29 September, not 32,388.
- 95 vacancies from sites that were shut at night and from 52 new district notices; 27 sites proved by a government page or by the body itself. Eleven more addresses that now belong to strangers, or carry betting links, can no longer be linked, and the page "asli-site" warns of them. Accounts on YouTube, Instagram, X and LinkedIn; the Facebook address is empty until a page exists.

## 2026-12-27, new notices of the district sites

- New tab "नए नोटिस" in the panel, and a box on the page "आज". Once a day `tools/find-notices.mjs` reads the notice lists of about 780 district and zila parishad sites and shows what was not there before. "भर्ती बनाएँ" opens the form with state, district and address filled in, never with a last date. Nothing is published or added by itself.
- `district-sites.json`: the sites with Hindi names. Four districts had carried the address of a namesake in another state; sites of about 40 districts that were thought to have none were found.
- The program says its true name, obeys robots.txt, asks six sites at a time and one question at a time, and leaves alone what refuses it or has a faulty certificate. Sites that were not read are named with the reason.

## 2026-12-27, owner's data and the first login

- Name, city, site address and contact address are filled in. Nothing can be sent while the domain is not registered: publishing asks the name server system.
- The panel makes a strong password by button, fills the set-up code in by itself, does not send the same wrong code twice, and ends the setup with a page that says the login is made.
- Importing a table shows the site of both addresses of every new line. A draft that was thrown away is really gone. The draft look checks that port 4702 is our own. `ask-first.json` is in the daily backup.
- Addresses for five channels are chosen and filled in, though the accounts do not exist yet; before a sending each new channel is asked about by itself. Guide: 03-Hosting/05.
- Vacancies: 448 notes about where the form is were compared with the notices, 24 rows got a direct link.

## 2026-12-27, search data in columns

- The file that search and filters load holds one column per field now: 357 KB instead of 477 KB for 2,180 vacancies, with the same facts. A test on the real list compares the rows the browser gets with the rows the scan checked, and stops above 450 KB.
- The attack test of this file looked only at the fingerprint in the file name, which refuses every change. It now demands that the content itself is refused, also for columns of unequal length and unknown columns.

## 2026-12-27, second batch: panel, source rule, checks

- Password: weak ones are refused by kind (names, slogans, counting, rows of keys, in both scripts). Changing it asks for the phone code, and for the new password twice. The full copy on USB follows the same rule.
- Login: a full disk or an old Node.js no longer counts as a wrong try, and the message says what to do. Tries during a lock and wrong set-up codes are in the log.
- Page "आज": when the site was last sent, what the last live check said, a failed backup until it works, and a calm reminder after more than 8 days without a new copy on the stick.
- Checked sites can be taken out in the settings, unless a published post or an open vacancy needs them. More endings that anybody can buy are refused. Name, owner and city cannot be emptied.
- Posts: at least one source must be on an official or checked site. The date printed on the notice can be written beside a source and is shown to readers.
- Changing other dates, "tentative" marks or tables of a published post needs a line for the readers. Before a published post goes to the trash, the panel warns about its old links.
- Post page: the share button appears only when it works; the sentence above the practice questions is clearer.
- Calendar file: long lines and line breaks follow the format.
- Full copy: read back before it gets its name, holds the list of sendings; an old Node.js is told so in words.
- New check `tools/check-photo.mjs` and tests for the photo tool and the calendar file. `tools/check-access.mjs` no longer calls a page good that did not open.

## 2026-12-27, final audit

- Three points that would have stopped the launch: tests pass with the real address filled in; the tools work in a second Windows account; the rehearsal ends with the newest version online.
- The form "मेरे लिए भर्ती" sends nothing when its script has not run yet.
- With large letters a computer shows the phone layout; long button labels and fees break into lines. The checking tool now notices names squeezed to nothing.
- Before publishing: only our own git settings are accepted; a foreign Telegram or WhatsApp channel is asked about; a post says so when it names a taken-over address; the USB copy follows no links and never deletes the copy just made.
- The list page says "open and soon opening" where it counts both. The correction page says what is not logged.

## 2026-12-27, multi-agent guide, audited revision

- Added from the newer guide: who is lead and who is helper, how a branch is joined, what the usual npm commands mean here, what to do when something is stuck, questions the owner can ask.
- Claude Code asks before more commands: throwing away changes, making or merging on GitHub, other hosting tools. Private Claude files are ignored by git.
- The command for sending stops on unsaved changes and no longer runs `publish.mjs` without `--send`.

## 2026-12-27, master prompt

- New page `/asli-site/`: paste an address and see whether it is the government's; 27 moved addresses, the checked sites outside .gov.in. Runs in the browser only.
- New page `/exam-calendar/`: coming exams from our posts. Kept out of search engines while it has fewer than three.
- New page `/accessibility/`: what works, what is not checked yet, where to report.
- Breadcrumb on the list of vacancies, also as structured data.
- Fixed: the arrow after outside links was written with a backslash in the CSS, which the publishing scan refuses. Publishing would have stopped.
- Sending: compared is what was really sent, so a sending that failed no longer looks like a hacked site; every release is written into `data/releases.jsonl`; a changed program is asked about until its tests have run (`3-sab-test-chalayen.bat`); planted git settings, an empty owner name or city stop it.
- Restoring refuses to run while the panel is open.
- Posts say which facts were not confirmed. English line "not a government website" on every page.
- Search engines: own description per page, shortened at a word, true dates in the site map, thin lists kept out, links to every page, old addresses can lead on (`content/pages/redirects.json`), trial addresses of the host kept out.
- Accessibility: twice as big letters, 320px, keyboard under the bottom bar, dark main button, offline page, one-letter mistakes in the search. New check `tools/check-access.mjs`.
- From the parallel session, merged: trash restore, Excel, bulk edit, draft preview, Argon2id, locked full copy, data version, practice questions, new incident guide.
- Documents: master prompt, requirement ledger, architecture, data and panel routes, security, design, SEO, deployment, growth and money, licences.

## 2026-12-26

- First complete version: site, panel, 27 posts, list of vacancies, guides.
