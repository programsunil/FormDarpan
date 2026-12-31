---
name: aaj-ka-update
description: FormDarpan का रोज़ का पूरा अपडेट एक ही बात पर - नई भर्तियाँ खोजना, सरकारी नोटिस से मिलाना, दोनों भाषाओं में जोड़ना, साइट बनाना, जाँचना, GitHub पर भेजना। Use when the owner says "आज का अपडेट कर दो", "आज का अपडेट", "रोज़ का अपडेट", "aaj ka update", "update kar do" or "आज का अपडेट देखो".
---

The owner says one sentence and wants everything done. Do all of it, without asking in between; ask only what nobody but the owner can decide.

1. **State:** `git status`, `git fetch`, last lines of `02-Website/data/aaj-ka-update.log`. Did last night's round stop? Then repair that first. Has somebody opened a pull request? Read it, run its tests in a copy, tell the owner; never merge it yourself.
2. **What is new:** `node tools/find-notices.mjs` in the background (district sites), and beside it the usual job sites as leads only. New rows are those not yet in `content/vacancies.json`: search it for the address of the notice, not only for the name, which has more than one spelling (Anantapur, Ananthapuramu).
3. **Match with the official notice:** fetch only with `08-Khoj/hol.mjs` and `08-Khoj/render.mjs`; a refusal, a captcha or a certificate error is the end of that lead. Read last date, posts, qualification and conditions on the page itself, to the end of the numbered part. Rows found by a helper are read a second time by you. A new address needs an opened government page as proof.
4. **Corrections:** look for extended or shortened last dates and cancelled notices of rows that close within a week. A wrong date is worse than a missing vacancy.
5. **Add** in Hindi and English (`note`, `noteEn`, `proof`, `addedOn`, `local`), checked with `checkVacancy()`; numbers in `README.md`, lines in `CHANGELOG.md`.
6. **Send:** `node tools/aaj-ka-update.mjs --jaldi` builds, checks the real list and sends the content to GitHub. If the program was changed too: all tests, a commit, then push. The website itself goes online only through `live-bhejo`.
7. **Tell the owner** in simple Hindi: how many were added, the largest with their last date, what was corrected, what could not be read and why, what is in his hand. Update the status page if there is one.
