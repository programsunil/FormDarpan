# Design system

For the next developer or AI session. Covers requirement sections 04 and 05. Read from the working tree of branch `master-prompt` on 27 December 2026, while the public pages were still being edited: line numbers move, so search for the selector if one does not fit.

All styles are in one file, `02-Website/src/assets/style.css` (called `style.css` below). There is no CSS framework, no web font and no build step for CSS. The panel has its own style and is not covered here.

## 1. Rules that must not change

1. **Yellow means days left to fill in a form.** Nothing else may be yellow (`style.css:1`). Where the code already breaks this: section 9, defects 4 and 5.
2. **Never colour alone.** Every yellow cell also says the number and the word (`02-Website/src/templates/parts.mjs:32-36`).
3. **"Not a government site" stays in the header of every page** (`02-Website/src/templates/layout.mjs:79`). The publishing scan refuses a page without it (`02-Website/src/lib/strict.mjs:72`).
4. **No government look:** no emblem, no department logo. The mark is our own drawing (`02-Website/src/templates/layout.mjs:6`).
5. **CSS stays local and plain.** The scan refuses `@import`, `url(`, `image-set`, outside addresses and any backslash (`02-Website/src/lib/strict.mjs:105`). Write the character itself, not an escape.
6. **No inline style or script:** the content rule allows only our own files (`02-Website/src/lib/headers.mjs:11`).
7. **A new tag, attribute or `id` must be allowed in `02-Website/src/lib/strict.mjs:13-32`**, or publishing stops.
8. **The vacancy row is drawn twice** and both must change together: `02-Website/src/templates/parts.mjs:48` and `02-Website/src/assets/lookup.js:55`.

The master prompt suggests another palette (navy, green, amber) and allows adapting it. This project uses plum and yellow instead.

## 2. Colour tokens

Light: `style.css:2-5`. Dark follows the device setting (`style.css:10`); there is no switch on the page. A token without a dark value keeps the light one.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--jam` | `#47102f` | `#3a0d27` | Header, hero, page band, main button of a post |
| `--jam2` | `#64193f` | `#5a1a3d` | "All" cell of the day strip |
| `--jam3` | `#8a1f5c` | `#ffa9d3` | Links, active state, focus ring, outlined button |
| `--onjam` | `#fff` | same | Text on `--jam`, `--jam2` |
| `--onjam2` | `#edd6e2` | same | Quieter text on `--jam` |
| `--ink` | `#21101a` | `#f8edf3` | Text |
| `--mute` | `#66535e` | `#c9b3bf` | Quiet text, borders of form fields |
| `--line` | `#e4dae0` | `#45293a` | Separators |
| `--paper` | `#fff` | `#241019` | Page |
| `--ground` | `#f6f1f4` | `#190a12` | Footer, table head, small button |
| `--press` | `#f3e9ef` | `#341826` | Touched or hovered row |
| `--yel` | `#ffd21f` | same | 7 days or fewer; big day counter; chart bars |
| `--yel2` | `#fff0ad` | `#5a4708` | 8 to 21 days |
| `--yink` | `#241a00` | same | Text on `--yel` |
| `--yline` | `#e2b500` | `#c79f00` | Edge of yellow cells |
| `--btn` / `--onbtn` | `#47102f` / `#fff` | `#ffb3d9` / `#330a21` | Filled buttons |

There is no separate error or success colour. Messages are text.

## 3. Contrast

Computed on 27 December 2026 from the values above with the WCAG 2.x formula. Limits: 4.5:1 for normal text, 3:1 for large text and for parts of controls. This table was worked out from the pairs seen in `style.css`; it is not a certificate.

### Text

| Text on background | Where (example) | Light | Dark |
|---|---|---|---|
| `ink` on `paper` | body, `style.css:14` | 18.20 | 15.82 |
| `ink` on `ground` | small button, `style.css:227` | 16.30 | 16.83 |
| `ink` on `press` | touched row, `style.css:125` | 15.35 | 14.10 |
| `ink` on `yel2` | 8 to 21 days, `style.css:118` | 15.88 | 7.86 |
| `mute` on `paper` | second lines, `style.css:126` | 7.09 | 9.19 |
| `mute` on `ground` | footer, `style.css:331` | 6.35 | 9.77 |
| `mute` on `press` | touched menu item, `style.css:46` | 5.98 | 8.19 |
| `jam3` on `paper` | links, `style.css:19` | 8.64 | 10.20 |
| `jam3` on `press` | touched link, `style.css:140` | 7.29 | 9.10 |
| `jam3` on `yel2` | link in a warning box, `style.css:310` | 7.54 | 5.07 |
| `onjam` on `jam` | header, hero, `style.css:34` | 15.18 | 16.58 |
| `onjam2` on `jam` | quiet text in the band, `style.css:234` | 11.08 | 12.09 |
| `onjam` on `jam2` | "all" cell, `style.css:168` | 11.98 | 12.73 |
| `onbtn` on `btn` | search button, `style.css:54` | 15.18 | 10.53 |
| `yink` on `yel` | 7 days or fewer, `style.css:117` | 11.85 | 11.85 |
| `paper` on `jam3` | filter count, `style.css:153` | 8.64 | 10.20 |
| `onjam` at 85 % on `jam` | small line in main button, `style.css:212` | 11.21 | 12.14 |
| `jam3` at 85 % on `paper` | small line in outlined button, `style.css:212` | 6.17 | 7.66 |

**No active text pair is under 4.5:1.** A disabled level button at 45 % opacity gives 2.08 light and 2.83 dark (`style.css:156`); WCAG exempts disabled controls.

### Controls and shapes

| Pair | Where | Light | Dark | Result |
|---|---|---|---|---|
| Field border `mute` on `paper` | `style.css:187`, `style.css:321` | 7.09 | 9.19 | ok |
| Circle and focus ring `jam3` on `paper` | `style.css:25`, `style.css:206` | 8.64 | 10.20 | ok |
| Focus ring `yel` on `jam` | `style.css:39` | 10.48 | 11.44 | ok |
| Bar `yink` on its track | `style.css:244-247` | 8.00 | 8.00 | ok |
| Focus ring `yel` on `paper`, home search button | `style.css:39` | **1.45** | 12.46 | defect 1 |
| Main button `jam` on `paper` | `style.css:210` | 15.18 | **1.09** | defect 2 |
| Home search field `paper` on `jam` | `style.css:50` | 15.18 | **1.09** | defect 3 |
| List search field `ground` on `paper` / its `line` edge | `style.css:150` | **1.12 / 1.36** | **1.06 / 1.40** | defect 3 |
| Small button `ground` on `paper` | `style.css:227` | **1.12** | **1.06** | defect 3 |
| Pressed small button `yel2` on `paper` | `style.css:228` | **1.15** | **2.01** | defects 3, 4; the label also changes |
| Waiting stage `line` on `paper` | `style.css:307` | 1.36 | 1.40 | decoration; the text says the state |
| Separators `line` on `paper` | many | 1.36 | 1.40 | decoration |

## 4. Type, spacing, shape

- **Fonts:** Hindi text `Noto Sans Devanagari`, `Nirmala UI`, `Noto Sans`, then the system font; numbers `Roboto`, `Segoe UI`, then the system font (`style.css:6-7`). Nothing is downloaded, so the look differs a little between devices.
- **Body:** 1.0625rem (17px at the default setting), line height 1.6 (`style.css:14`). Sizes are in `rem`, so they follow the reader's browser setting.

| Role | Phone | From 960px | Line |
|---|---|---|---|
| Page title (`.ph h1`) | 1.5rem | 2rem | `style.css:233`, `406` |
| Home title | 1.5rem | 1.75rem | `style.css:59`, `366` |
| Home number | 5.25rem | 7.75rem | `style.css:60`, `367` |
| Days left on a post | 5rem | same | `style.css:237` |
| `h2` | 1.4rem | same | `style.css:17` |
| `h3` | 1.0625rem; in an article 1.125rem | same | `style.css:18`, `266` |
| Days left in a row | 2rem | same | `style.css:114` |
| Second lines | 0.9375rem | same | `style.css:126` |
| Menu label | 0.8125rem | 1rem | `style.css:43`, `359` |
| Smallest text | 0.75rem | same | `style.css:110`, `212` |

The smallest size drops to 0.7rem only in the very-large-letters layout, where 1rem is itself bigger (`style.css:347`). The `.hero .th` rules (`style.css:62`, `367`) are not used by any template.

- **Spacing:** no tokens. Values are written in place; 8, 10, 12 and 16px are the most common. Side padding is 16px, 32px from 960px (`style.css:26`, `355`). Reuse a value that is already there.
- **Container:** 1200px (`style.css:26`); reading text 46em (`style.css:263`).
- **Shape:** `--r` 10px, `--r2` 12px; shadows `--lift` (bottom bar) and `--drop` (day strip) (`style.css:8`).
- **Touch height:** `--bar` 64px (`style.css:9`), main buttons 52px (`style.css:209`), small buttons 46px (`style.css:227`), links in lists 44px or more (`style.css:138`).
- **Layers (`z-index`):** links in a row 1, contents bar 4, day strip 5, bottom bar 9, skip link 20 (`style.css:138`, `259`, `158`, `42`, `28`). Sheets are native `<dialog>` and need none.
- **Motion:** sheet 0.26s, circles 0.16 to 0.18s, chart bars 0.45s once (`style.css:176`, `83`, `206`, `425`). All of it is off when the device asks for less motion (`style.css:428`).

## 5. Breakpoints

| Width | What changes | Line |
|---|---|---|
| up to 374px | Smaller home title; row actions go below | `style.css:342-343` |
| default | Phone layout, bar at the bottom | |
| up to 959px | Room kept above the bottom bar. With ads on, the bar stops floating | `style.css:336-341` |
| from 480px | Bigger ad space | `style.css:329` |
| from 960px | Menu on top, two columns, filters beside the list | `style.css:353-419` |
| up to 16em | Reader has made letters much bigger: things stack | `style.css:345-348` |

There is no separate layout for 768px or for very wide screens; the container stops at 1200px. Print hides bars and menus only (`style.css:429`).

## 6. Components

Templates are in `02-Website/src/templates`, scripts in `02-Website/src/assets`.

| Component | Made in | Style (`style.css`) |
|---|---|---|
| Page frame, header, menu, footer | `layout.mjs:32` | 34-47, 331 |
| Page band with breadcrumbs | `layout.mjs:29-30` | 231-234 |
| Icons, drawn as inline SVG | `parts.mjs:11-16` | 30 |
| Vacancy row and day cell | `parts.mjs:32`, `parts.mjs:48`; `lookup.js:55` | 106-140 |
| News line | `parts.mjs:26`; `lookup.js:68` | 97-103 |
| Stage label | `parts.mjs:19`; recounted in `app.js:11-17` | 302-303 |
| Chart of closing days | `home.mjs:12` | 65-76 |
| Schooling circles as links / as form fields | `home.mjs:34` / `vacancies.mjs:28` | 81-85 / 204-207 |
| Search field | `home.mjs:30`, `vacancies.mjs:45`, `pages.mjs:19` | 50-55, 148-152 |
| Day strip, level buttons | `vacancies.mjs:17`, `vacancies.mjs:48` | 154-169 |
| Filter sheet | `vacancies.mjs:22` | 175-211, 392-397 |
| Vacancy sheet | `app.js:69-82` | 214-224, 404 |
| Big day counter with bar | `post.mjs:44` | 235-248 |
| Action bar of a post | `post.mjs:81` | 249-251 |
| Contents bar | `post.mjs:89`, `app.js:87-91` | 259-262 |
| Stages of a recruitment | `post.mjs:12` | 304-309 |
| Tables, scroll inside their own box | `post.mjs:51`, `../lib/markdown.mjs` | 277-284 |
| Buttons `.btn`, `.btn.alt`, `.b1`, `.b2`, `.more`, `.mini` | several | 86, 209-213, 227 |
| Forms of the tools | `pages.mjs:23-56` | 320-324 |
| Page numbers | `list.mjs:17`, `vacancies.mjs:55` | 171 |
| Ad space, preview box | `layout.mjs:19` | 327-329 |

## 7. States

| State | How |
|---|---|
| Hover | From 960px only, row or link background (`style.css:383-385`) |
| Touched | `--press` background or slight shrink (`style.css:125`, `213`) |
| Focus | 3px ring, shown for keyboard use (`style.css:25`, `39`) |
| Chosen | `aria-current`, `aria-pressed` or `:checked`, with an underline or tick besides colour (`style.css:156`, `200`) |
| Disabled | Level button without entries (`02-Website/src/assets/list.js:40`) |
| Loading | "List is coming" after 350ms (`02-Website/src/assets/list.js:28`) |
| Failed or offline | Reason and "try again" button, choices kept (`02-Website/src/assets/lookup.js:44-47`); `/offline/` page (`02-Website/src/templates/pages.mjs:82`) |
| Nothing found | Message on the list (`02-Website/src/templates/vacancies.mjs:53`), one-letter spelling help (`02-Website/src/assets/lookup.js:36`) |
| Confirmation | Hidden status line for screen readers and a changed button label (`02-Website/src/assets/app.js:56`). No toasts |
| No JavaScript | Plain pages and lists work; tools say what they need (`02-Website/src/templates/pages.mjs:15`) |
| Not found | `02-Website/src/templates/pages.mjs:87` |

A language switch and a "server error" page are not built: the site has one language and no server program.

## 8. Accessibility

Goal: WCAG 2.2 AA. The public text is `02-Website/content/pages/accessibility.md`; it states the goal, what is missing and how to report a problem. No certification is claimed.

In the code: skip link (`02-Website/src/templates/layout.mjs:75`); one `h1` and one `main` per page, enforced by the scan (`02-Website/src/lib/strict.mjs:70`); labels on fields; native `<dialog>`, which brings Escape and focus handling; `lang="en"` on titles without Hindi letters (`02-Website/src/lib/util.mjs:79`); tables with column headers in a scroll box that the keyboard can reach (`02-Website/src/templates/post.mjs:51`); a fixed bar that moves the page when it would cover the focused item (`02-Website/src/assets/app.js:58`).

**Not verified:** NVDA, TalkBack or VoiceOver; real phones; axe or Lighthouse; Firefox and Safari. Official PDFs are not ours and many are scans.

## 9. Defects open on 27 December 2026

None is fixed here.

1. **Search button on the home page has a nearly invisible keyboard ring in light mode.** `style.css:39` makes every ring in `.hero` yellow, but this button stands on the white field: 1.45:1.
2. **Main button of a post disappears in dark mode.** `style.css:210` uses `--jam` instead of `--btn`: 1.09:1 against the page. "Fill the form" then looks like plain text beside the outlined second button. Seen on a dark screenshot too.
3. **Weak edges of controls.** Home search field in dark (`style.css:50`), list search field (`style.css:150`) and small buttons (`style.css:227`) are under 3:1. Icon, placeholder or label still name them, so whether this fails WCAG 1.4.11 is a judgement; the edge is weak either way.
4. **Yellow used for other things:** squares beside the levels on the home page (`style.css:92`), next stage of a recruitment, which may be an exam (`style.css:309`), pressed "keep" button (`style.css:228`), warnings (`style.css:310`) and the age note (`style.css:326`). The logo and the focus ring on plum are yellow as well.
5. **Big yellow box for a form that has not opened** shows the opening day, not days left (`02-Website/src/templates/post.mjs:47`).
6. **Long table cells get page padding.** `td` with class `w` (`02-Website/src/templates/post.mjs:51`) also matches the container `.w` (`style.css:26`, `355`): 16px or 32px at the sides instead of 10px, so text does not line up with its heading. Found by reading, not on a screenshot.
7. **"Last days" starts at two different points:** cells turn yellow at 7 days (`02-Website/src/templates/parts.mjs:35`), the label on a post at 5 (`02-Website/src/lib/content.mjs`, function `stage`; `02-Website/src/assets/app.js:15`).

## 10. How to check

Run in `02-Website`. Both tools need Edge or Chrome and look at finished pages.

```
node build.mjs --out <scratch folder>
node tools/check-screen.mjs <scratch folder> [page/ ...]
node tools/check-access.mjs <scratch folder> [--shots <folder>] [page/ ...]
```

- `tools/check-screen.mjs`: at 375 and 1280px, tries links and buttons: covered, off screen, too low for a thumb, page moving sideways, script errors (`02-Website/tools/check-screen.mjs:14-30`). On long pages it takes a sample.
- `tools/check-access.mjs`: 320, 375, 768 and 1920px, landscape phone, double letters and dark; heading order, names, text contrast, keyboard (`02-Website/tools/check-access.mjs:15`). It does not measure focus rings or edges of controls, which is why it does not report defects 1 to 3.
- In Git Bash, `/` as a page is turned into a Windows path. Set `MSYS_NO_PATHCONV=1` or use PowerShell. `check-access` does not notice that it then looks at the 404 page.

Run for this document, on a scratch build:

| Tool | Pages | Result |
|---|---|---|
| `check-screen` | home, all vacancies, one post, Maharashtra, real-site check, my list | no problem |
| `check-access` | home, all vacancies, one post, 7 views each | no problem |

Still open from section 04: 2560px, a real slow connection, and a review of every page by eye. Screenshots are not stored in the project; `--shots` makes them.
