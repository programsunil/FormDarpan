---
name: site-sudhar
description: Make the pages of FormDarpan better, learn by using other sites but do not copy them, add a new feature, check fully and send to GitHub. Use when the owner says "make the website better", "fix the UI", "look at sites like sarkari result", "add new features", "landing page".
---

The owner wants a site that is easier than the large ones. Learn what people look for there, build it in our own way, prove it.

1. **Look first:** read `07-Suggestions/06-badi-sites-se-tulna.md` and the older files beside it: what was seen and refused need not be found again. Then use a few sites like a reader: first screen, a list, one full notice, a phone-sized window. Write down what helps and what annoys. Say how many were really seen; the inside of another site cannot be seen from outside.
2. **Take the need, not the work:** never their text, pictures, colours, names or layout. Never an ad in front of the content, a false button, moving lines, or a question for e-mail or phone number.
3. **Look at our own page beside it:** build, `node preview.mjs` in `02-Website`, both colour schemes, wide and phone. Choose few changes that a first-time reader notices.
4. **Build small:** use what is there (`brief()`, `rows()`, `duo()` in `02-Website/src/templates/parts.mjs`). A line of a list is drawn twice, by `02-Website/src/templates/parts.mjs` and by `02-Website/src/assets/lookup.js`: change both. Order of every list: the nearest last date first, closed forms at the very end in a quiet colour. Yellow means days left and nothing else.
5. **Known stops:** the strict scan knows every attribute; use one it knows (`data-d` for a day) and never widen it to get past it. The first part of a new address belongs to the reserved names in `02-Website/src/lib/content.mjs`. Git Bash changes `/page/` into a Windows path: `export MSYS_NO_PATHCONV=1`.
6. **Prove:** a test for the new part; then all tests, `node tools/check-screen.mjs dist /page/` and `node tools/check-access.mjs dist /page/`, and click through it once.
7. **Write down and send:** the comparison file, `CHANGELOG.md`, `docs/DESIGN_SYSTEM.md` when a part is new. A commit on `main` goes to GitHub by itself; the website goes online only through `live-bhejo`.
