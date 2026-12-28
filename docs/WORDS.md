# Words of the site

How readers' pages speak: Hindi and English beside each other; in the Hindi sentences the everyday job words stand in English letters. The owner asked for the mix on 27 December 2026 and for both languages on 29 December 2026. It holds for templates, browser scripts and page titles. Since 28 December 2026 it also holds for the texts of posts and the remarks of vacancies (`08-Khoj/nayi-post/shabd-milao.py` changed the words and nothing else: every number, date and address was compared). योग्यता stays Hindi where it means aptitude (सामान्य योग्यता, मानसिक योग्यता: subjects of an exam) or a certificate of competency (योग्यता प्रमाणपत्र). Words between quotation marks that name a button of a government site stay as the site writes them. Policy pages follow the same words since that day; their first line is `# English name | Hindi name`. The sentence that we are no government site stays as it is.

**Since 29 December 2026 every page speaks both languages** ("इंग्लिश और हिंदी बाइलिंगुअल लैंग्वेज होना चाहिए, ओनली हिंदी ही नहीं"). The rules below stay for the Hindi text; beside it stands English:

| Page | English |
|---|---|
| Post | `en` in the post: a lead below the Hindi one and the part "In English" (`english()` in `src/templates/post.mjs`). Days, posts, age, qualification and state are printed from the same fields as in Hindi |
| List, tool, search, 404 | one line under the heading: `introEn`, the second half of `sub`, `band(…, en)` |
| A line of news whose name has Hindi in it | the English title of the post below it (`newsItem()`, `n` in the search index) |
| Messages: nothing found, the list did not load, website check, Job Finder, empty lists | Hindi first, below it the same in English (`Lookup.tell()`, `<i lang="en">`). A warning never stands in one language only |
| Sheet of a vacancy | state and office in both languages; below the Hindi remark the same in English (`noteEn`), or, where it is missing, the sentence that the conditions are in Hindi and can say who may apply |
| Text pages | a part "In English" at the end, name and town from `ownerNameEn` and `cityEn` |

The English of a post is written from the Hindi post, never from memory and never from the notice alone, and read by a second reader. `enFaults()` in `src/lib/content.mjs` stops any number, day or month that the Hindi post does not have, in every usual way of writing it, a last date that is none of the post's days (it was moved, the sentence was not), Hindi letters and an empty lead. When a day of a stored post is changed in the panel, `oldDays()` asks for the new day in every heading and short text of both languages. Numbers written as words ("two posts") are not checked, the second reader has to; a published post without English is a warning. Plain words, days as "18 January 2027", no long dashes, no advertising. The remark of a vacancy says who may apply, so its English follows stricter words: सिर्फ = only, ज़रूरी = required, चाहिए = needed, या and और never exchanged, days as "18 January"; it is compared by a second reader too. In the row itself only the Hindi remark stands, the English one comes with the sheet.

## Rules

1. The sentence of the Hindi text is Hindi: verbs, warnings, help, errors, names of months and days. English sentences stand apart, marked `lang="en"`. In a cell, a chart, the day strip and the sheet the month is short and in English letters, "18 Jan", because both kinds of readers know it from every form (`shortDay()`).
2. The words in the table are written in English letters, always the same way.
3. A heading of a section has both halves in one form, English first: `duo('Important Dates', 'ज़रूरी तारीखें')` in `src/templates/parts.mjs`. The Hindi half explains, it need not translate.
4. A button or label is one short mixed phrase, never two languages side by side: "Notice पढ़ें".
5. A state is written in both: `stateText('bihar')` gives "Bihar बिहार".
6. A row of a vacancy has the English name as heading and the Hindi name below it (`rowNames()`). The state stands in both, "Tamil Nadu तमिलनाडु"; only in English where the Hindi line above or the office behind it has the Hindi name already. The office stays Hindi in the row; the sheet adds it in English.
7. "निजी वेबसाइट, सरकारी नहीं" and every other warning that we are no government site stay in Hindi as they are; the English "Private, not government" stands below it at the top of every page, and the publishing scan asks for both.
8. A page title for search engines begins with the English search words, has the Hindi ones behind them and stays near 65 characters.

## Words

| We write | Not |
|---|---|
| Home, Jobs, Result, Admit Card, Answer Key, Syllabus, Admission | होम, भर्तियाँ (as a menu word), रिजल्ट, एडमिट कार्ड |
| Form, Form शुरू, Form बंद | फॉर्म, आवेदन |
| Apply Online, in a row only Apply | ऑनलाइन आवेदन, फॉर्म भरें |
| Last Date, 4 दिन बाकी; in the yellow cell of a row "4 दिन days", "आज तक ही Last Day", "Open", "Soon" | आखिरी तारीख, 4 days left |
| Notice, Official Notice | नोटिस, अधिसूचना, Notification |
| Official Website, Website, Link, Page | सरकारी साइट, लिंक, पेज |
| Total Posts, in a row "935 Posts" | कुल पद, Vacancies |
| Qualification; 8th, 10th, 12th, ITI, Diploma, Graduate, B.Tech, B.Ed, Medical, PG | योग्यता, 10वीं, ग्रेजुएट |
| Age Limit, Age Calculator | उम्र सीमा (alone) |
| Fee, Application Fee | फीस, शुल्क |
| Exam, Exam Date | परीक्षा (alone) |
| Selection Process, Documents, Important Links, FAQ, Source | चयन प्रक्रिया, दस्तावेज़ |
| Contract, Apprentice, Walk-in, Direct Interview, Permanent (पक्की), Online, Offline | संविदा (alone), वॉक-इन, सीधे Interview |
| Panchayat, Nagar Nigam, District, State Govt, Central Govt | Village level, Urban body |
| Search, Filter, Share, Save, Download, Resize, Update, List | खोजें, छाँटें, सूची, Bookmark |
| मेरी List, मेरे लिए Jobs, सभी Jobs; at the foot with the English name before it: "Job Finder, मेरे लिए Jobs" | My saved items, Recommended |
| Photo, Signature, Size, Pixel | हस्ताक्षर, पिक्सेल |

Hindi letters stay for: फोन, कंप्यूटर, इंटरनेट, ब्राउज़र, मोबाइल नंबर, ईमेल, विज्ञापन, विभाग, जिला, आँगनवाड़ी, कोतवाल, संभावित, जारी, रद्द, छूट, सरकारी.

Not used, because candidates do not say them every day: Verified, Criteria, Eligibility, Deadline, Submit, Bookmark, Dashboard.

## Where the words live

| What | Place |
|---|---|
| Kinds of post, states in English, schooling, links, dates | `TYPES.name`, `STATES_EN`, `QUAL_NAME`, `qualFull()`, `LINK_KINDS`, `DATE_FIELDS` in `src/lib/taxonomy.mjs` |
| Levels, kinds of job, fields of work | `LEVEL_NAME`, `KIND_NAME`, `WORK` in `src/templates/vacancies.mjs` |
| Titles, headings and descriptions of the lists | `KIND_WORDS`, `stateTitle()` in `build.mjs` |
| The same words again for rows drawn in the browser | `QUAL`, `KIND` in `src/assets/lookup.js` |

`QUALS.hi`, `QUAL_SHORT` and the names in `src/lib/vacancies.mjs` stay Hindi: the panel, its Excel table and old remarks are read by them.

A Hindi word that leaves the pages must still be found by the search: add the pair to `SAME` in `lookup.js`.
