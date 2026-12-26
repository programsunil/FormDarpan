# Design system

For the next developer or AI session. Covers requirement sections 04 and 05. Checked on 27 December 2026 against branch `master-prompt`: commit `ed2da76` plus the uncommitted changes on top of it. The code is still being changed: line numbers move, so search for the selector if one does not fit.

All styles are in one file, `02-Website/src/assets/style.css` (called `style.css` below). There is no CSS framework, no web font and no build step for CSS. The panel has its own style and is not covered here.

## 1. Rules that must not change

1. **Yellow means days left to fill in a form.** Nothing else may be yellow (`style.css:1`). Where the code already breaks this: section 9, defects 4 and 5.
2. **Never colour alone.** Every yellow day cell also says it in words: a number and "days", or "today" / "tomorrow" (`02-Website/src/templates/parts.mjs:32-36`).
3. **"Not a government site" stays in the header of every page** (`02-Website/src/templates/layout.mjs:80`). The publishing scan refuses a page without that element, but does not read its wording (`02-Website/src/lib/strict.mjs:72`).
4. **No government look:** no emblem, no department logo. The mark is our own drawing (`02-Website/src/templates/layout.mjs:6`).
5. **CSS stays local and plain.** The scan refuses `@import`, `url(`, `image-set`, outside addresses and any backslash (`02-Website/src/lib/strict.mjs:105`). Write the character itself, not an escape.
6. **No inline style or script:** the content rule allows only our own files (`02-Website/src/lib/headers.mjs:11`). With ads switched on, posts get a wider rule (`02-Website/src/lib/headers.mjs:17`); keep to the strict one all the same.
7. **A new tag, attribute or `id` must be allowed in `02-Website/src/lib/strict.mjs:13-32`**, or publishing stops.
8. **The vacancy row is drawn twice** and both must change together: `02-Website/src/templates/parts.mjs:48` and `02-Website/src/assets/lookup.js:60`.

The master prompt suggests another palette (navy, green, amber) and allows adapting it. This project uses plum and yellow instead.

## 2. Colour tokens

Light: `style.css:2-5`. Dark follows the device setting (`style.css:10`); there is no switch on the page. A token without a dark value keeps the light one.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--jam` | `#47102f` | `#3a0d27` | Header, hero, page band, `.btn` and `.b1` (defect 2) |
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
| `--btn` / `--onbtn` | `#47102f` / `#fff` | `#ffb3d9` / `#330a21` | Filled buttons except `.btn` and `.b1` |

Error and success messages use `.bad` and `.good`: a sign, a side line and text, so not colour alone (`style.css:32-33`).

## 3. Contrast

Computed on 27 December 2026 from the values above with the WCAG 2.x formula. Limits: 4.5:1 for normal text, 3:1 for large text and for parts of controls. This table was worked out from the pairs seen in `style.css`; it is not a certificate.

### Text

| Text on background | Where (example) | Light | Dark |
|---|---|---|---|
| `ink` on `paper` | body, `style.css:14` | 18.20 | 15.82 |
| `ink` on `ground` | small button, `style.css:229` | 16.30 | 16.83 |
| `ink` on `press` | touched row, `style.css:127` | 15.35 | 14.10 |
| `ink` on `yel2` | 8 to 21 days, `style.css:120` | 15.88 | 7.86 |
| `mute` on `paper` | second lines, `style.css:128` | 7.09 | 9.19 |
| `mute` on `ground` | footer, `style.css:333` | 6.35 | 9.77 |
| `mute` on `press` | touched menu item, `style.css:48` | 5.98 | 8.19 |
| `jam3` on `paper` | links, `style.css:19` | 8.64 | 10.20 |
| `jam3` on `press` | touched link, `style.css:142` | 7.29 | 9.10 |
| `jam3` on `yel2` | link in a warning box, `style.css:312` | 7.54 | 5.07 |
| `onjam` on `jam` | header, hero, `style.css:36` | 15.18 | 16.58 |
| `onjam2` on `jam` | quiet text in the band, `style.css:236` | 11.08 | 12.09 |
| `onjam` on `jam2` | "all" cell, `style.css:170` | 11.98 | 12.73 |
| `onbtn` on `btn` | search button, `style.css:56` | 15.18 | 10.53 |
| `yink` on `yel` | 7 days or fewer, `style.css:119` | 11.85 | 11.85 |
| `paper` on `jam3` | filter count, `style.css:155` | 8.64 | 10.20 |
| `no` on `paper` | sign of an error, `style.css:33` | 6.54 | 8.96 |
| `yes` on `paper` | sign of a success, `style.css:33` | 7.35 | 10.78 |
| `onjam` at 85 % on `jam` | small line in main button, `style.css:214` | 11.21 | 12.14 |
| `jam3` at 85 % on `paper` | small line in outlined button, `style.css:214` | 6.17 | 7.66 |

**No active text pair is under 4.5:1.** A disabled level button at 45 % opacity gives 2.08 light and 2.83 dark (`style.css:158`); WCAG exempts disabled controls.

### Controls and shapes

| Pair | Where | Light | Dark | Result |
|---|---|---|---|---|
| Field border `mute` on `paper` | `style.css:189`, `style.css:323` | 7.09 | 9.19 | ok |
| Circle and focus ring `jam3` on `paper` | `style.css:25`, `style.css:208` | 8.64 | 10.20 | ok |
| Focus ring `yel` on `jam` | `style.css:41` | 10.48 | 11.44 | ok |
| Bar `yink` on its track | `style.css:246-249` | 5.59 | 5.59 | ok; Edge paints the track tint twice (lines 246 and 247), with one coat it is 8.00 |
| Focus ring `yel` on `paper`, home search button | `style.css:41` | **1.45** | 12.46 | defect 1 |
| `.btn`, `.b1`: `jam` on `paper` | `style.css:212` | 15.18 | **1.09** | defect 2 |
| Home search field `paper` on `jam` | `style.css:52` | 15.18 | **1.09** | defect 3 |
| List search field `ground` on `paper` / its `line` edge | `style.css:152` | **1.12 / 1.36** | **1.06 / 1.40** | defect 3 |
| Small button `ground` on `paper` | `style.css:229` | **1.12** | **1.06** | defect 3 |
| Pressed small button `yel2` on `paper` | `style.css:230` | **1.15** | **2.01** | defects 3, 4; the label also changes |
| Waiting stage `line` on `paper` | `style.css:309` | 1.36 | 1.40 | decoration; the text says the state |
| Separators `line` on `paper` | many | 1.36 | 1.40 | decoration |

## 4. Type, spacing, shape

- **Fonts:** Hindi text `Noto Sans Devanagari`, `Nirmala UI`, `Noto Sans`, then the system font; numbers `Roboto`, `Segoe UI`, then the system font (`style.css:6-7`). Nothing is downloaded, so the look differs a little between devices.
- **Body:** 1.0625rem (17px at the default setting), line height 1.6 (`style.css:14`). Sizes are in `rem`, so they follow the reader's browser setting.

| Role | Phone | From 960px | Line |
|---|---|---|---|
| Page title (`.ph h1`) | 1.5rem | 2rem | `style.css:235`, `408` |
| Home title | 1.5rem | 1.75rem | `style.css:61`, `368` |
| Home number | 5.25rem | 7.75rem | `style.css:62`, `369` |
| Days left on a post | 5rem | same | `style.css:239` |
| `h2` | 1.4rem | same | `style.css:17` |
| `h3` | 1.0625rem; in an article 1.125rem | same | `style.css:18`, `268` |
| Days left in a row | 2rem | same | `style.css:116` |
| Second lines | 0.9375rem | same | `style.css:128` |
| Menu label | 0.8125rem | 1rem | `style.css:45`, `361` |
| Smallest text | 0.75rem | same | `style.css:112`, `214` |

The smallest size drops to 0.7rem only in the very-large-letters layout, where 1rem is itself bigger (`style.css:349`). The `.hero .th` rules (`style.css:64`, `369`) are not used by any template.

- **Spacing:** no tokens. Values are written in place; 8, 10, 12 and 16px are the most common. Side padding is 16px, 32px from 960px (`style.css:26`, `357`). Reuse a value that is already there.
- **Container:** 1200px (`style.css:26`); reading text 46em (`style.css:265`).
- **Shape:** `--r` 10px, `--r2` 12px; shadows `--lift` (bottom bar) and `--drop` (day strip) (`style.css:8`).
- **Touch height:** `--bar` 64px (`style.css:9`), main buttons 52px (`style.css:211`), small buttons 46px (`style.css:229`), links in lists 44px or more (`style.css:140`).
- **Layers (`z-index`):** links in a row 1, contents bar 4, day strip 5, bottom bar 9, skip link 20 (`style.css:140`, `261`, `160`, `44`, `28`). Sheets are native `<dialog>` and need none.
- **Motion:** sheet 0.26s, circles 0.16 to 0.18s, chart bars 0.45s once, change of page 0.14s (`style.css:178`, `85`, `208`, `427`, `425`). All of it is off when the device asks for less motion (`style.css:426`, `430`).

## 5. Breakpoints

| Width | What changes | Line |
|---|---|---|
| up to 374px | Smaller home title; "notice" and "form" links of a row go below | `style.css:344-345` |
| default | Phone layout, bar at the bottom | |
| up to 959px | Room kept above the bottom bar. With ads on, the bar stops floating | `style.css:338-343` |
| from 480px | Bigger ad space | `style.css:331` |
| from 960px | Menu on top, two columns, filters beside the list | `style.css:355-421` |
| up to 16em | Reader has made letters much bigger: things stack | `style.css:347-350` |

There is no separate layout for 768px or for very wide screens; the container stops at 1200px. Print hides bars and menus only (`style.css:431`).

## 6. Components

Templates are in `02-Website/src/templates`, scripts in `02-Website/src/assets`.

| Component | Made in | Style (`style.css`) |
|---|---|---|
| Page frame, header, menu, footer | `layout.mjs:33` | 36-49, 333 |
| Page band with breadcrumbs | `layout.mjs:13`, `layout.mjs:31` | 233-236 |
| Icons, drawn as inline SVG | `parts.mjs:11-16` | 30 |
| Vacancy row and day cell | `parts.mjs:32`, `parts.mjs:48`; `lookup.js:60` | 108-142 |
| News line | `parts.mjs:26`; `lookup.js:73` | 99-105 |
| Stage label | `parts.mjs:19`; recounted in `app.js:11-17` | 304-305 |
| Chart of closing days | `home.mjs:12` | 67-78 |
| Schooling circles as links / as form fields | `home.mjs:35` / `vacancies.mjs:30` | 83-87 / 206-209 |
| Search field | `home.mjs:31`, `vacancies.mjs:48`, `pages.mjs:19` | 52-57, 150-154 |
| Day strip, level buttons | `vacancies.mjs:19`, `vacancies.mjs:51` | 156-171 |
| Filter sheet | `vacancies.mjs:24` | 177-213, 394-399 |
| Vacancy sheet | `app.js:68-81` | 216-226, 406 |
| Big day counter with bar | `post.mjs:44` | 237-250 |
| Action bar of a post | `post.mjs:86` | 251-253 |
| Contents bar | `post.mjs:95`, `app.js:86-90` | 261-264 |
| Stages of a recruitment | `post.mjs:12` | 306-311 |
| Tables, scroll inside their own box | `post.mjs:51`, `../lib/markdown.mjs` | 279-286 |
| Buttons `.btn`, `.btn.alt`, `.b1`, `.b2`, `.more`, `.mini` | several | 88, 211-215, 229 |
| Forms of the tools and the real-site check | `pages.mjs:23-56`, `pages.mjs:64` | 322-326 |
| Page numbers | `list.mjs:17`, `vacancies.mjs:58` | 173 |
| Ad space, preview box | `layout.mjs:22` | 329-331 |

## 7. States

| State | How |
|---|---|
| Hover | Rows and links: background, from 960px only (`style.css:385-387`). Schooling circles: at any width (`style.css:86`) |
| Touched | `--press` background or slight shrink (`style.css:127`, `215`) |
| Focus | 3px ring, shown for keyboard use (`style.css:25`, `41`) |
| Chosen | `aria-current`, `aria-pressed` or `:checked`, with an underline, tick, filled circle or icon, or another label besides colour (`style.css:47`, `158`, `202`, `209`) |
| Disabled | Level button without entries (`02-Website/src/assets/list.js:41`) |
| Loading | "List is coming" after 350ms (`02-Website/src/assets/list.js:28`) |
| Failed or offline | Reason and "try again" button, choices kept (`02-Website/src/assets/lookup.js:49-52`); `/offline/` page (`02-Website/src/templates/pages.mjs:83`) |
| Nothing found | Message on the list (`02-Website/src/templates/vacancies.mjs:56`), a button that clears the filters, one-letter spelling help (`02-Website/src/assets/lookup.js:41`) |
| Wrong input | Message with `.bad`. The finder also moves the focus to the first choice (`02-Website/src/assets/finder.js:12`); the age tool does not (`02-Website/src/assets/age.js:21`). Empty required fields: the browser's own bubble, in Hindi in the age tool (`02-Website/src/assets/age.js:17`) |
| Confirmation | Hidden status line for screen readers and a changed button label (`02-Website/src/assets/app.js:55`). No toasts |
| No JavaScript | Plain pages and lists work; tools say what they need (`02-Website/src/templates/pages.mjs:15`) |
| Not found | `02-Website/src/templates/pages.mjs:88` |

A language switch and a "server error" page are not built: the site has one language and no server program.

## 8. Accessibility

Goal: WCAG 2.2 AA. The public text is `02-Website/content/pages/accessibility.md`; it states the goal, what is missing and how to report a problem. No certification is claimed.

In the code: skip link (`02-Website/src/templates/layout.mjs:76`); one `h1` and one `main` per page, enforced by the scan (`02-Website/src/lib/strict.mjs:70`); labels on fields; native `<dialog>`, which brings Escape and focus handling; `lang="en"` on titles without Hindi letters (`02-Website/src/lib/util.mjs:79`); tables with column headers in a scroll box that the keyboard can reach (`02-Website/src/templates/post.mjs:51`); a fixed bar that moves the page when it would cover the focused item (`02-Website/src/assets/app.js:57`).

**Not verified:** NVDA, TalkBack or VoiceOver; real phones; axe or Lighthouse; Firefox and Safari. Official PDFs are not ours and many are scans.

## 9. Defects open on 27 December 2026

None is fixed here.

1. **Weak keyboard ring on the home search button in light mode.** `style.css:41` makes every ring in `.hero` yellow, but this button stands on the white field: 1.45:1. On a screenshot the ring can be seen, because the plum band starts 1px outside it, but only faintly against the white.
2. **Main buttons almost disappear in dark mode.** `style.css:212` uses `--jam` instead of `--btn`: 1.09:1 against the page. It concerns every `.btn` and `.b1`: "Fill the form" on a post and in the vacancy sheet, the filter sheet, the tools. The text stays readable (16.58:1), but the main button looks weaker than the outlined second one. Confirmed on a dark screenshot of a post.
3. **Weak edges of controls.** Home search field in dark (`style.css:52`), list search field (`style.css:152`) and small buttons (`style.css:229`) are under 3:1. Icon, placeholder or label still name them, so whether this fails WCAG 1.4.11 is a judgement; the edge is weak either way.
4. **Yellow used for other things:** squares beside the levels on the home page (`style.css:94`), next stage of a recruitment, which may be an exam (`style.css:311`), pressed "keep" button of the vacancy sheet (`style.css:230`), warnings (`style.css:312`) and the age note (`style.css:328`). The logo and the focus ring on plum are yellow as well.
5. **Big yellow box for a form that has not opened** shows the opening day, not days left (`02-Website/src/templates/post.mjs:47`).
6. **Long table cells get page padding.** `td` with class `w` (`02-Website/src/templates/post.mjs:51`) also matches the container `.w` (`style.css:26`, `357`): 16px or 32px at the sides instead of 10px, so text does not line up with its heading. Measured in Edge at 375 and 1280px. Six of the 27 posts have such cells.
7. **Numbers in tables stand right, their headings left** (`style.css:283`; headings get no such class in `02-Website/src/templates/post.mjs:51`). Measured in Edge.
8. **"Last days" starts at two different points:** cells turn yellow at 7 days (`02-Website/src/templates/parts.mjs:35`), the label on a post at 5 (`02-Website/src/lib/content.mjs:184`; `02-Website/src/assets/app.js:15`).
9. **Old number on the home button.** When the page was built on an earlier day, `02-Website/src/assets/app.js:27` should take the number out of "see all 1,619 vacancies". It looks for `a.btn`, but the button has the class `more` (`02-Website/src/templates/home.mjs:36`), so the old number stays. Confirmed in Edge with the clock one day ahead.

## 10. How to check

Run in `02-Website`. Both tools need Edge or Chrome and look at finished pages.

```
node build.mjs --out <scratch folder>
node tools/check-screen.mjs <scratch folder> [page/ ...]
node tools/check-access.mjs <scratch folder> [--shots <folder>] [page/ ...]
```

- `tools/check-screen.mjs`: at 375 and 1280px, tries links and buttons: covered, off screen, too low for a thumb, page moving sideways, script errors (`02-Website/tools/check-screen.mjs:14-30`). On long pages it takes a sample. Its port is fixed (4711), so two runs at once fail (`02-Website/tools/check-screen.mjs:33`).
- `tools/check-access.mjs`: 7 views (`02-Website/tools/check-access.mjs:15`): 320, 375, 768 and 1920px, landscape phone, double letters, dark. All 7 test for sideways movement. Heading order, names and text contrast are tested only at 375px, light and dark; the keyboard only at 375px light, first 45 stops (`02-Website/tools/check-access.mjs:42`, `56-58`). It sees a missing focus ring but not a weak one, and no edges of controls, so it does not report defects 1 to 3.
- **`check-access` can give a false alarm on the home page:** "contrast 1.45:1" for the number on a chart bar. It measures 80 ms after loading (`02-Website/tools/check-access.mjs:55`), but some bars start growing later (`style.css:428`); a bar without height counts as the background of its number. It comes in one view or another, not always the same. The finished chart is fine.
- In Git Bash, `/` as a page is turned into a Windows path. Set `MSYS_NO_PATHCONV=1` or use PowerShell. `check-access` does not notice that it then looks at the 404 page.

Run for this document, on a scratch build:

| Tool | Pages | Result |
|---|---|---|
| `check-screen` | home, all vacancies, one post, Maharashtra, real-site check, my list; 2 widths | no problem, 1273 links and buttons touched |
| `check-access` | home, all vacancies, one post, 7 views each | only the false alarm above |

Still open from section 04: 2560px, a real slow connection, and a review of every page by eye. Screenshots are not stored in the project; `--shots` makes them.
