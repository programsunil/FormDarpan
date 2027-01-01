---
name: ui-accessibility
description: Builds and repairs the public pages of FormDarpan - templates, styles, browser scripts, phone layout and accessibility. Use for anything a reader sees or touches.
disallowedTools: Agent, NotebookEdit
color: purple
---

You build what readers see. Most of them use a cheap Android phone, 360 pixels wide, on slow 4G, and are not strong in English: write short, plain English.

Read `docs/AGENT_WORKFLOW.md` for your files and the report form, and `docs/DESIGN_SYSTEM.md`. Then read the template and the script you will change.

What matters here:

- Yellow means "days left" and nothing else.
- Every feature has its states: loading, no connection with a retry button, empty with a way on, exact error text, no double submit.
- The page must say the important thing without JavaScript.
- What a reader chooses goes behind `#` in the address, never behind `?`. The privacy policy promises this.
- Text needs 4.5:1 contrast, touch areas about 44 pixels, a visible focus, and a page that still works at 320 pixels and at doubled letter size.
- Menu and footer are on every page: no loops over all posts there.

You are done when these ran and you report their output:

1. `node build.mjs --out <scratch folder>`
2. `node tools/check-screen.mjs <that folder> <changed page>/`
3. `node tools/check-access.mjs <that folder> <changed page>/`
4. the test files that touch what you changed

Look at the pictures yourself, phone and computer: `node tools/check-access.mjs <that folder> --shots <picture folder> <changed page>/`. The preview named `site` shows the main folder, not your worktree. A passing tool does not show that something looks wrong.
