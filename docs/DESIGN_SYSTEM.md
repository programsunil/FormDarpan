# Design system

For the next developer or AI session. Covers requirement sections 04 and 05. Checked on 27 December 2026 against branch `master-prompt`, commit `cf12b7b`. Places are named by file and function or selector, because line numbers move.

All styles are in one file, `02-Website/src/assets/style.css` (called `style.css` below). There is no CSS framework, no web font and no build step for CSS. The panel has its own style and is not covered here.

## 1. Rules that must not change

1. **Yellow means days left to fill in a form.** Nothing else may be yellow (first line of `style.css`). Where the code already breaks this: section 9, defects 2 and 3.
2. **Never colour alone.** Every yellow day cell also says it in words: a number and "days", or "today" / "tomorrow" (`daysCell()` in `02-Website/src/templates/parts.mjs`).
3. **"Not a government site" stays in the header of every page** (`layout()` in `02-Website/src/templates/layout.mjs`). The publishing scan refuses a page without exactly this line (`page()` in `02-Website/src/lib/strict.mjs`), so a new wording has to be changed in both files.
   Next to it stands the **Menu** button (`menu` in the same file, `.menu` in `style.css`): what the five tabs do not show. A new page goes into `MORE` (footer) and, with a few words about it, into one of the four `GROUPS` (menu). The panel opens with `drop` (`--t`), by clipping and not by fading: half-seen text over the page below was hard to read.
4. **No government look:** no emblem, no department logo. The mark is our own drawing (`mark` in `02-Website/src/templates/layout.mjs`).
5. **CSS stays local and plain.** The scan refuses `@import`, `url(`, `image-set`, outside addresses and any backslash (`strictFiles()` in `02-Website/src/lib/strict.mjs`). Write the character itself, not an escape.
6. **No inline style or script:** the content rule allows only our own files (`strictCsp()` in `02-Website/src/lib/headers.mjs`). With ads switched on, posts get a wider rule (`ADS_CSP` in the same file); keep to the strict one all the same.
7. **A new tag, attribute or `id` must be allowed in `TAGS` in `02-Website/src/lib/strict.mjs`**, or publishing stops.
8. **The vacancy row is drawn twice** and both must change together: `row()` in `02-Website/src/templates/parts.mjs` and `row` in `02-Website/src/assets/lookup.js`.

The master prompt suggests another palette (navy, green, amber) and allows adapting it. This project uses plum and yellow instead.

## 2. Colour tokens

Light: `:root` at the top of `style.css`. Dark follows the device setting (`prefers-color-scheme:dark`, just below); there is no switch on the page. A token without a dark value keeps the light one.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--jam` | `#47102f` | `#3a0d27` | Header, hero, page band |
| `--jam2` | `#64193f` | `#5a1a3d` | "All" cell of the day strip |
| `--jam3` | `#8a1f5c` | `#ffa9d3` | Links, active state, focus ring, outlined button |
| `--onjam` | `#fff` | same | Text on `--jam`, `--jam2` |
| `--onjam2` | `#edd6e2` | same | Quieter text on `--jam` |
| `--ink` | `#21101a` | `#f8edf3` | Text |
| `--mute` | `#66535e` | `#c9b3bf` | Quiet text, borders of form fields |
| `--line` | `#e4dae0` | `#45293a` | Separators |
| `--paper` | `#fff` | `#241019` | Page |
| `--ground` | `#f6f1f4` | `#190a12` | Footer, table head, small button, list search field |
| `--press` | `#f3e9ef` | `#341826` | Touched or hovered row |
| `--yel` | `#ffd21f` | same | 7 days or fewer in a row; "last days" label; big day counter; chart bars; focus ring on plum |
| `--yel2` | `#fff0ad` | `#5a4708` | 8 to 21 days |
| `--yink` | `#241a00` | same | Text on `--yel` |
| `--yline` | `#e2b500` | `#c79f00` | Edge of yellow cells |
| `--no` / `--yes` | `#b3261e` / `#0b6338` | `#ff9c92` / `#7ddba3` | Sign and side line of an error / a success message |
| `--btn` / `--onbtn` | `#47102f` / `#fff` | `#ffb3d9` / `#330a21` | Filled buttons |

Error and success messages use `.bad` and `.good`: a sign, a side line and text, so not colour alone.

## 3. Contrast

Computed on 27 December 2026 from the values above with the WCAG 2.x formula. Limits: 4.5:1 for normal text, 3:1 for large text and for parts of controls. This table was worked out from the pairs seen in `style.css`; it is not a certificate. The test "colours: every pair of text and ground can be read" (`access`) recomputes most text pairs and four shape pairs from the style sheet on every run.

### Text

| Text on background | Where (example) | Light | Dark |
|---|---|---|---|
| `ink` on `paper` | body, `body` | 18.20 | 15.82 |
| `ink` on `ground` | small button, `.mini` | 16.30 | 16.83 |
| `ink` on `press` | touched row, `.rows>li:active` | 15.35 | 14.10 |
| `ink` on `yel2` | 8 to 21 days, `.warm` | 15.88 | 7.86 |
| `mute` on `paper` | second lines, `.o` | 7.09 | 9.19 |
| `mute` on `ground` | footer, `.foot` | 6.35 | 9.77 |
| `mute` on `press` | touched menu item, `.tabs a:active` | 5.98 | 8.19 |
| `jam3` on `paper` | links, `a` | 8.64 | 10.20 |
| `jam3` on `press` | touched link, `.l a:active` | 7.29 | 9.10 |
| `jam3` on `yel2` | link in a warning box, `.warn a` | 7.54 | 5.07 |
| `onjam` on `jam` | header, hero, `.top` | 15.18 | 16.58 |
| `onjam2` on `jam` | quiet text in the band, `.ph p` | 11.08 | 12.09 |
| `onjam` on `jam2` | "all" cell, `.strip .all` | 11.98 | 12.73 |
| `onbtn` on `btn` | search button, `.ask button` | 15.18 | 10.53 |
| `yink` on `yel` | 7 days or fewer, `.hot` | 11.85 | 11.85 |
| `paper` on `jam3` | filter count, `.dock .hm[data-n]::after` | 8.64 | 10.20 |
| `no` on `paper` | sign of an error, `.bad, .good` | 6.54 | 8.96 |
| `yes` on `paper` | sign of a success, `.bad, .good` | 7.35 | 10.78 |
| `onbtn` at 85 % on `btn` | small line in main button, `.btn small` | 11.21 | 7.62 |
| `jam3` at 85 % on `paper` | small line in outlined button, `.btn small` | 6.17 | 7.66 |

**No active text pair is under 4.5:1.** A disabled level button at 45 % opacity gives 2.08 light and 2.83 dark (`.lv button`); WCAG exempts disabled controls.

### Controls and shapes

| Pair | Where | Light | Dark | Result |
|---|---|---|---|---|
| Field border `mute` on `paper` | `select`, `.panel input` | 7.09 | 9.19 | ok |
| Circle and focus ring `jam3` on `paper` | `:focus-visible`, `.omrs input` | 8.64 | 10.20 | ok |
| Focus ring `yel` on `jam` | `.top :focus-visible` | 10.48 | 11.44 | ok; also the home search field |
| Bar `yink` on its track | `.big progress` | 5.59 | 5.59 | ok; Edge paints the track tint twice (the element and its `-webkit-progress-bar`), with one coat it is 8.00 |
| Main button `btn` on `paper` | `.b1, .btn` | 15.18 | 10.92 | ok |
| Home search field `paper` on `jam` | `.ask` | 15.18 | **1.09** | defect 1 |
| List search field `ground` on `paper` / its `line` edge | `.dock .ask` | **1.12 / 1.36** | **1.06 / 1.40** | defect 1 |
| Small button `ground` on `paper` | `.mini` | **1.12** | **1.06** | defect 1 |
| Pressed small button `yel2` on `paper` | `.mini[aria-pressed=true]` | **1.15** | **2.01** | defects 1, 2; the label also changes |
| Waiting stage `line` on `paper` | `.route li::after` | 1.36 | 1.40 | decoration; the text says the state |
| Separators `line` on `paper` | many | 1.36 | 1.40 | decoration |

## 4. Type, spacing, shape

- **Fonts:** Hindi text `Noto Sans Devanagari`, `Nirmala UI`, `Noto Sans`, then the system font; numbers and English on Windows `Nirmala UI` before `Segoe UI`, on Android `Roboto`, then the system font (`--font`, `--num`). Keep that order: the letters look nearly alike, but with `Segoe UI` first the same page took a second longer to show ([TESTING](TESTING.md)). Nothing is downloaded, so the look differs a little between devices.
- **Body:** 1.0625rem (17px at the default setting), line height 1.6. Sizes are in `rem`, so they follow the reader's browser setting.

| Role | Phone | From 960px | Selector |
|---|---|---|---|
| Page title | 1.5rem | 2rem | `.ph h1` |
| Home title | 1.5rem | 1.75rem | `.hero h1` |
| Home number | 5.25rem | 7.75rem | `.hero h1 b` |
| Days left on a post | 5rem | same | `.big b` |
| `h2` | 1.4rem | same | `h2` |
| `h3` | 1.0625rem; in an article 1.125rem | same | `h3`, `article h3` |
| Days left in a row | 2rem | same | `.d b` |
| Second lines | 0.9375rem | same | `.o`, `.n` |
| Menu label | 0.8125rem | 1rem | `.tabs a` |
| Smallest text | 0.8125rem | same | `.strip a`, `.dock .hm[data-n]::after` |

Text gets smaller than that in two layouts only: 0.7rem when the reader's letters are very large, where 1rem is itself bigger, and 0.6875rem for menu labels below 320px.

- **Spacing:** six tokens in `:root`, the values the style sheet already used most. Side padding is `--s5`, 32px from 960px (`.w`). A new rule takes a token before it takes a number.

  | Token | Value | For |
  |---|---|---|
  | `--s1` | 4px | between lines that belong together |
  | `--s2` | 8px | inside a button, between small things |
  | `--s3` | 10px | above a list |
  | `--s4` | 12px | above and below a row |
  | `--s5` | 16px | edge of the page, inside a box |
  | `--s6` | 28px | between two sections |

  16 and 28px are replaced wherever they are a distance (margin, padding, gap); the indents 14, 28, 42 and 56px of the level list are steps of their own and stay numbers. 4, 8, 10 and 12px still stand as numbers in older rules: putting tokens there too was measured at 575 bytes more in the file (60 compressed) without any change for the reader. Replace them when such a rule is reworked. A negative edge stays `-16px`, because `calc()` would be longer than the number.
- **Container:** 1200px (`.w`); reading text 46em (`article section`, `.prose`).
- **Shape:** `--r` 10px, `--r2` 12px; shadows `--lift` (bottom bar) and `--drop` (day strip).
- **Touch height:** `--bar` 64px, main buttons 52px (`.btn`), small buttons 46px (`.mini`), links in lists 44px or more (`.l a`).
- **Layers (`z-index`):** `--z-row` 1 links in a row, `--z-toc` 4 contents bar, `--z-strip` 5 day strip, `--z-bar` 9 bottom bar, `--z-skip` 20 skip link. No number is written anywhere else. Sheets are native `<dialog>` and need none.
- **Motion:** sheet `--t` 0.26s, circles 0.16 to 0.18s, chart bars 0.45s once, change of page 0.14s. A new movement takes `--t`. All of it is off when the device asks for less motion (the two `prefers-reduced-motion` blocks).

## 5. Breakpoints

| Condition | What changes |
|---|---|
| default | Phone layout, bar at the bottom |
| width up to 319px | Smaller menu labels and home number |
| width up to 47.99em | Two links of one kind (`.act.twins`) have long names: one button leads to the list of links instead |
| width up to 22em | Bar of a post: 48px buttons, side by side with the same width, without the web address |
| width up to 374px | Smaller home title; "notice" and "form" links of a row go below |
| width up to 959px | Room kept above the bottom bar. With ads on, the bar stops floating (`.has-ads`) |
| width from 480px | Bigger ad space |
| width from 960px | Menu on top, two columns, filters beside the list |
| width under 20em | Reader has made letters much bigger: things stack |
| width up to 11em | Schooling circles of a form in two columns |
| height up to 480px, width up to 959px | Phone held sideways or far zoomed in: bars no longer float |
| `forced-colors` | Chosen circles and keys stay visible in the system's own colours |

There is no separate layout for 768px or for very wide screens; the container stops at 1200px. Print hides bars and menus only.

## 6. Components

Templates are in `02-Website/src/templates`, scripts in `02-Website/src/assets`.

| Component | Made in | Main selectors |
|---|---|---|
| Page frame, header, menu, footer | `layout()` in `layout.mjs` | `.top`, `.tabs`, `.foot` |
| Page band with breadcrumbs | `band()`, `trail()` in `layout.mjs` | `.ph`, `.crumbs` |
| Icons, drawn as inline SVG | `icon()` in `parts.mjs` | `.i` |
| Vacancy row and day cell | `row()`, `daysCell()` in `parts.mjs`; `row` in `lookup.js` | `.rows`, `.d`, `.t`, `.f`, `.l` |
| News line | `newsItem()` in `parts.mjs`; its browser version in `lookup.js` | `.news` |
| Exam calendar: months, lines, list by state in a `<details>` | `examPage()` in `pages.mjs` | `.cal`, `.by` |
| Stage label | `chip()` in `parts.mjs`; recounted by `count()` in `app.js` | `.chip` |
| Chart of closing days | `skyline()` in `home.mjs` | `.sky` |
| First question of the home page: ten buttons with schooling and number of jobs; three steps and the meaning of words (`howTo`) | `homePage()` in `home.mjs` | `.omr`, `.how` |
| Direct buttons on the first screen (`QUICK`) | `homePage()` in `home.mjs` | `.quick` |
| Short line: name, posts, qualification, last day; `data-d` lets `app.js` take it away when the day is over | `brief()` in `parts.mjs` | `.news li` |
| Board of four lists; closed forms at the end, muted, no Apply | `homePage()`, `shutPart()`, `closedPage()` | `.board`, `.shut` |
| Mark of a moved last date, read from the remark | `isMoved()` in `parts.mjs`, same words in `lookup.js` | `.k.moved` |
| Schooling as buttons / as circles in a form | `homePage()` in `home.mjs` / `filters()` in `vacancies.mjs`, `finderPage()` in `pages.mjs` | `.omr` / `.omrs` |
| Search field | `homePage()`, `vacancyPages()`, `searchPage()` | `.ask`, `.dock`, `.big-ask` |
| Day strip, level buttons | `dayStrip()`, `vacancyPages()` in `vacancies.mjs` | `.strip`, `.lv` |
| Filter sheet | `filters()` in `vacancies.mjs` | `#sift`, `.keys` |
| Vacancy sheet | `open()` in `app.js` | `#one` |
| Big day counter with bar | `clock()` in `post.mjs` | `.big`, `.til`, `.ends` |
| Action bar, contents bar of a post. The bar is one line high on a phone (section 5) | `postPage()` in `post.mjs` | `.act`, `.act.twins`, `.toc` |
| Stages of a recruitment | `route()` in `post.mjs` | `.route` |
| Practice questions with the answer folded away | `postPage()` in `post.mjs` | `.quiz` |
| Tables, scroll inside their own box | `table()` in `post.mjs`, `md()` in `../lib/markdown.mjs` | `.tw`, `.num`, `.wide` |
| Buttons | several | `.btn`, `.btn.alt`, `.b1`, `.b2`, `.more`, `.mini` |
| Forms of the tools and the real-site check | `finderPage()`, `agePage()`, `photoPage()`, `realSitePage()` in `pages.mjs` | `.panel`, `.answer` |
| Page numbers | `listPages()`, `vacancyPages()` | `.pages` |
| Ad space, preview box | `adSlot()` in `layout.mjs` | `.ad`, `.ad-demo` |

**A choice: text in a list row cannot be selected.** The link of a vacancy row and of a news line covers the whole row (`.t h3 a::after`, `.news li a::after`), so a thumb may land anywhere. The text lies under it and cannot be marked with the mouse. Lifting the second lines above the link was considered and refused: those lines would then be dead places in the middle of the row, where a click opens nothing, with or without JavaScript, and a row is opened far more often than copied from. Whoever wants to copy opens the row: the sheet (`#one`) and the page of a post show the full text and it can be selected. The lines of the exam calendar take no click as a whole, so their text can be selected in place.

**Both languages.** Every section heading has one form, `duo()` in `parts.mjs`: the English half bold (`b[lang=en]`), the Hindi half smaller behind it (`small`), a number last (`i`). A vacancy row shows the English name as heading (two lines at most), the Hindi name below it (`.hi`; two lines when the English one is short), then the state in both languages, the kind and the body in Hindi. A qualification that does not fit beside the number of posts goes to a line of its own (`.f` wraps); it is never cut off. Which word is written how: [WORDS.md](WORDS.md).

## 7. States

| State | How |
|---|---|
| Hover | Rows and links: background, from 960px only. Schooling buttons: from 960px, touched ones at any width |
| Touched | `--press` background or slight shrink |
| Focus | 3px ring, shown for keyboard use (`:focus-visible`) |
| Chosen | `aria-current`, `aria-pressed` or `:checked`, with an underline, tick, filled circle or icon, or another label besides colour |
| Disabled | Level button without entries (`run()` in `list.js`) |
| Page opened on a later day | Rows and days that are over go. Totals of the list are counted down from the day strip (`late()` in `list.js`, `data-n` holds the posts of a day), the number of a level from its rows in sight (in a section marked `cut` it is the number of the whole state, less the rows that went), the total in the sentence of a state (`.ph .count`) by the rows that went (`count()` in `app.js`); without a row left that sentence goes. A section that carries only the first of its forms has the class `cut`: when they are over it says that more open ones stand in the full list. Numbers that need the whole list (schooling, state, level) go until the list is loaded; the big number of the home page names its day. The calendar button goes with the last date |
| Clock of the phone behind the page | Days are counted from the day the page was made. Every page that counts days names that day in its foot (`.foot time`, set in `layout()`); `app.js` and `lookup.js` read it there |
| Loading | "List is coming" after 350ms (`run()` in `list.js`) |
| Failed or offline | Reason and "try again" button, choices kept (`failed` in `lookup.js`); `/offline/` page (`offlinePage()`) |
| Nothing found | Message on the list, a button that clears the filters, one-letter spelling help (`guess` in `lookup.js`) |
| Form is over | The box of a post turns grey and says "closed", the form button goes (`clock()`, `over()` in `post.mjs`; `count()` in `app.js` for older builds). Test `access`: "a form that is over does not invite any more" |
| Wrong input | Message with `.bad`. The finder also moves the focus to the first choice (`finder.js`); the age tool does not (`age.js`). Empty required fields: the browser's own bubble, in Hindi in the age tool |
| Confirmation | Hidden status line for screen readers and a changed button label (`say()` in `app.js`). No toasts |
| No JavaScript | Plain pages and lists work; tools say what they need (`noscript` in `pages.mjs`) |
| Not found | `notFoundPage()` in `pages.mjs` |

A language switch and a "server error" page are not built: the site has one language and no server program.

## 8. Accessibility

Goal: WCAG 2.2 AA. The public text is `02-Website/content/pages/accessibility.md`; it states the goal, what is missing and how to report a problem. No certification is claimed.

In the code: skip link (`layout()`); one `h1` and one `main` per page, enforced by the scan (`page()` in `02-Website/src/lib/strict.mjs`); labels on fields; native `<dialog>`, which brings Escape and focus handling; `lang="en"` on titles without Hindi letters (`langOf()` in `02-Website/src/lib/util.mjs`); tables with column headers in a scroll box that the keyboard can reach (`table()` in `post.mjs`); the page moves when a fixed bar would cover the focused item (the `focusin` listener in `app.js`).

Tests in `access`: "colours: every pair of text and ground can be read", "every page: language, one heading, no level left out" and "the bar at the foot of a post is one line high on a phone". Tests in `pages` open finished pages on another day in a small stand-in for a browser: "opened three days after it was made", "carries only the first 100 forms", "every page, opened one day later" (the whole of `app.js` runs on each), "a phone whose clock is behind", "the calendar button goes when the last date is over".

The bar of a post, measured in Edge on 27 December 2026 on all 29 posts of the build (highest bar; buttons never under 48px):

| Screen | Before | Now |
|---|---|---|
| 320 x 568 | 184px, 32 % | 57px, 10 % |
| 360 x 640 | 136px, 21 % | 65px, 10 % |
| 360 x 640, letters 1.25 times | 224px, 35 % | 79px, 12 % |
| 390 x 844 | 136px, 16 % | 65px, 8 % |

**Not verified:** NVDA, TalkBack or VoiceOver; real phones; axe or Lighthouse; Firefox and Safari. Official PDFs are not ours and many are scans.

## 9. Defects

Open on 27 December 2026:

1. **Weak edges of controls.** Home search field in dark (`.ask`), list search field (`.dock .ask`) and small buttons (`.mini`) are under 3:1. Icon, placeholder or label still name them, so whether this fails WCAG 1.4.11 is a judgement; the edge is weak either way. The colour test in `access` does not contain these pairs.
2. **Yellow used for other things:** squares beside the levels on the home page (`.steps5 a::before`), next stage of a recruitment, which may be an exam (`.route .now`), pressed "keep" button of the vacancy sheet (`.mini[aria-pressed=true]`), warnings (`.warn`) and the age note (`.edge`). The logo and the focus ring on plum are yellow as well.
3. **Big yellow box for a form that has not opened** shows the opening day, not days left (`clock()` in `post.mjs`, class `big soon`).
4. **Numbers in tables stand right, their headings left** (`.num`; `table()` in `post.mjs` gives headings no such class). 19 of the 27 posts in the build have number cells.
5. **"Last days" starts at two different points:** cells turn yellow at 7 days (`daysCell()` in `parts.mjs`), the label on a post at 5 (`stage()` in `02-Website/src/lib/content.mjs`; `count()` in `app.js`).

Fixed since the first version of this page. None of the three has a test of its own:

| Defect | Now | Proof |
|---|---|---|
| Weak keyboard ring on the home search field in light mode | The field gets the yellow ring, 10.48:1 on plum; only the button keeps `--jam3` (`.hero .ask button:focus-visible`) | Read in `style.css`, ratio from section 3. The colour test in `access` covers yellow on plum, not which ring is used |
| Long table cells got page padding | Their class is `wide` and no longer matches the container `.w` | Read in `table()` and `style.css`; 6 posts of the build have such cells |
| Old number on the home button when the page was built earlier | `count()` in `app.js` takes the number off every `a.more` of an older page | Test `pages`: "home and state page, opened three days later" |

## 10. How to check

Run in `02-Website`. Both tools need Edge or Chrome and look at finished pages. Times: [TESTING](TESTING.md).

```
node build.mjs --out <scratch folder>
node tools/check-screen.mjs <scratch folder> [page/ ...]
node tools/check-access.mjs <scratch folder> [--shots <folder>] [page/ ...]
```

- `tools/check-screen.mjs`: at 360, 768 and 1280px, tries links and buttons: covered, off screen, too low for a thumb (phone only), page moving sideways, script errors. On long pages it takes a sample. Without page names it opens every page. At the end it opens the five heaviest posts with `#h-links`, `#h-en` and `#h-faq` in the address and measures whether they open at that part; in the heaviest one it also taps the entries of the small menu: parts far from the screen are not drawn (`content-visibility`), and without `:not(:has(:target))` the browser landed up to ten screens away.
- `tools/check-access.mjs`: 10 views (`VIEWS`): 320, 375, 768 and 1920px, landscape phone, letters one and a half times (390px) and twice as big (375 and 1280px), dark. All 10 test for sideways movement, with folded lists opened. Without page names on the command line every page of the site is also opened at 320px, at 360px and at 390px with bigger letters (`EVERY`), only for that. Heading order, names and text contrast are tested only at 375px, light and dark; the keyboard only at 375px light, first 45 stops. It sees a missing focus ring but not a weak one, and no edges of controls, so it does not report defect 1. It asks the browser for less motion, so growing chart bars no longer give a false alarm.
- Name pages without a slash in front: Git Bash turns `/` into a Windows path. For the home page in `check-screen` give an empty name, `""`.

Run for this document on 27 December 2026, on a scratch build of the code that became commit `fc7e9d4`. Not repeated for `cf12b7b`, which changed the height of the chart, buttons without JavaScript and language marks:

| Tool | Pages | Result |
|---|---|---|
| `check-screen` | home, all vacancies, one post, Maharashtra, real-site check, my list; 3 widths | no problem, 1853 links and buttons touched |
| `check-access` | its own list of 10 pages, 7 views each | no problem |

Still open from section 04: 2560px, a real slow connection, and a review of every page by eye. Screenshots are not stored in the project; `--shots` makes them.

## 11. Brand

For everything that carries the name: site, channels, pictures, videos. Colours and contrast are in sections 2 and 3.

### Name

| Where | Write |
|---|---|
| Hindi, always first | फॉर्म दर्पण (two words, nukta-free, no hyphen) |
| English | FormDarpan (one word, capital F and D) |
| Address | formdarpan.com, small letters, without `www` and without `https://` in a picture |
| Handle | @formdarpan |

Not: Form Darpan, FORMDARPAN, Formdarpan, FD, फार्म दर्पण, फ़ॉर्म दर्पण. Nothing is added to the name that sounds like an office: no "official", "sarkari", "bharat", "seva kendra". Reasons for the name: [03-Hosting/01](../03-Hosting/01-naam-aur-domain.md).

### Mark

A form with its box ticked. It is our own drawing and must stay alike wherever it is drawn: `mark` in `02-Website/src/templates/layout.mjs` (header), `favicon.svg` in `02-Website/build.mjs` (a plum tile with round corners, without the shade of the folded corner), `emblem()` in `02-Website/src/lib/png.mjs` (PNG icons). The pictures for the channels have a drawing of their own in `03-Hosting/brand/src/banao.mjs`.

Rendered in Edge at one device pixel per pixel on 27 December 2026 and looked at enlarged, on plum, white and dark grey:

| Width | What can be seen |
|---|---|
| 12px | A white sheet with a yellow spot; the tick is lost |
| 16px | Sheet, box and tick are recognised, the two lines run into grey |
| 20px | Tick clear, lines still soft |
| 24px | Every part stands for itself |
| 32, 48px | Clean |

- **Smallest size: 24px.** 16px only where the browser sets it (tab icon). The header of the site uses 30px.
- **Free space:** a quarter of the width of the mark on every side. In the header of the site the name stands closer (9px beside 30px); that pair is fixed and is not taken apart.
- **Ground:** plum `--jam`. On any other ground use the tile, never the bare white sheet.
- **Channel photo:** `logo-1024.png` as it is. The mark sits in the middle, so a round crop cuts nothing off.

### Colours

| Part | Token | Rule |
|---|---|---|
| Ground | `--jam` `#47102f` | Plum fills the ground, also in dark mode of an app |
| Name | `--onjam` `#fff` | White on plum, 15.18:1 |
| Second line | `--onjam2` `#edd6e2` | Quiet text on plum, 11.08:1 |
| Tick box, one line of a picture | `--yel` `#ffd21f` | On plum only. **On a page of the site yellow means days left and nothing else** (section 1); the mark is allowed, what else breaks the rule today is defect 2 in section 9 |

### Never

- No emblem, no Ashoka lions or wheel, no flag and no saffron-white-green, no map of India as a sign, no logo of a commission, board or bank.
- No word "official", "authorised" or "सरकारी वेबसाइट" about ourselves. Every profile and picture says that we are private: "निजी वेबसाइट, सरकारी नहीं".
- Nothing that looks like a government page: no seal, no ribbon with ministries, no "Digital India" sign.
- The mark is not turned, stretched, outlined, given a shadow or drawn in other colours.

### Voice

1. Say आप, as to a grown-up person who has little time.
2. Hindi sentences with the everyday job words in English letters: Exam Date, Notice, Admit Card, Last Date, Apply Online. Headings carry both: "Exam Calendar 2027 (परीक्षा कैलेंडर)". Names of exams stand in English first, the Hindi name smaller below.
3. Date and source first: "BPSC AEDO: Last Date 31 दिसंबर, Notice का link नीचे।" Everything else after that.
4. One thought in a sentence, about 15 words. The plain word before the office word.
5. Say what is not known: "Notice में नहीं लिखा है", "संभावित". Never fill a gap with a guess.
6. No promises: not a job, not a selection, not "100 %". We tell what the notice says.
7. No exclamation marks, no capitals for loudness, no emoji in the text of the site.
8. No fear and no hurry: "3 दिन बाकी" is a fact, "जल्दी करें, मौका न चूकें" is pressure.

### Pictures

They lie in `03-Hosting/brand/` and are drawn by `src/banao.mjs` there, from the same mark.

| File | For |
|---|---|
| `logo-1024.png` | Photo of every channel |
| `youtube-banner-2560x1440.png` | YouTube |
| `facebook-cover-1640x624.png` | Facebook page |
| `x-header-1500x500.png` | X |
| `linkedin-cover-2256x382.png` | LinkedIn page |
| `parichay.md` | Texts about us, keywords and links for each channel |

The picture for shared links of the site is `02-Website/src/og-FormDarpan.png`.
