# FormDarpan (फॉर्म दर्पण) — AI & New Computer Handoff (30 December 2026)

## 1. Repository & Latest Proven Commit
- **Project path:** `d:\Research Website\Research Website`
- **Branch:** `main`
- **Latest commit:** `main` (HEAD after `e1125b6`: NLC Apprentice 2026-27 verified from official PDF `L&DC/05/2026`; **403 / 403 PASS**)
- **Working tree:** Clean (all changes committed).
- **Full test suite (`node tools/run-tests.mjs`):** **403 / 403 PASS** across all **30/30** test files (`02-Website/data/tests.json` updated).

## 2. What Was Completed on 30 December 2026
1. **100% Bilingual Data & Ordering:**
   - `02-Website/content/vacancies.json`: Added English `noteEn` to all 995 remaining rows (**2,451 / 2,451** rows with notes now have `noteEn`, 0 `noteFaults()` errors). Sorted so running & newest rows (`addedOn`) appear first and expired rows (`applyEnd < 2026-12-30`) sit at the bottom.
   - `02-Website/content/posts/ntpc-assistant-officer-2026.json` & `04-Updates/03-taiyar-draft.md`: Updated from official Advt. No. 20/26 PDF on `careers.ntpc.co.in` (still `status: "draft"` for owner review).
   - `nlc-apprentice-2026-27.json`: Official PDF `L&DC/05/2026` verified (`200 OK`).
2. **Admin Panel & Login UI (`02-Website/admin/ui/admin.css`, `admin.js`):**
   - Two-pane login with animated FormDarpan aurora backdrop, inline `Show`, and `Forgot password?` / `Lost phone?` recovery screen.
   - Dark-gold topbar with centered bilingual tabs, aligned `.g` form grids, colorful card accents across all 8 tabs, and animated count-up numbers on `Today`.
3. **Public Site (`02-Website/src/assets/style.css`, `app.js`):**
   - Separate Hindi (`Kohinoor Devanagari`, `Noto Sans Devanagari`, `Nirmala UI`) and English (`SF Pro`, `Inter`, `Segoe UI`, `Roboto`) font stacks, `320px` responsive `.omr`, and `IntersectionObserver` count-up animation for all positive numbers (`> 0`).
4. **Antigravity & Docs:**
   - Workspace rules: `d:\Research Website\AGENTS.md`
   - Workflow skills: `d:\Research Website\.agents\skills\{kaam-shuru,batch-jaanch,phir-shuru,antim-jaanch,live-taiyari,live-bhejo}\SKILL.md`
   - Research roadmap: `Research Website/07-Suggestions/02-ux-and-admin-research.md`
   - Updated: `Research Website/docs/PROJECT_STATUS.md` and `Research Website/CHANGELOG.md`.

## 3. Moving to a New Computer
- **Copy the entire `d:\Research Website` folder** (or run `Research Website\02-Website\8-poori-copy-USB.bat` for an encrypted USB backup — `02-Website/data/`, `08-Khoj/`, and `09-Niji/` are gitignored and NOT in git).
- On the new computer, install **Node.js >= 24.7** (tested on `v26.15.0`) and **Git**. No `npm install` is needed (0 packages).
## 4. Dec 31, 2026 Vacancy Research (For Next Session / New Computer)
- **Already in `vacancies.json`:** `nmdc-junior-engineer-2026` (last date `2027-01-25`) and `upsc-veterinary-officer-delhi-2027` (Advt. `16/2026`, last date `2027-02-03`).
- **New leads to match against official PDFs before adding (per strict `CLAUDE.md` rule):**
  1. **UKPSC AE (198) & JE (289):** `psc.uk.gov.in` (30 Dec 2026 – 19 Jan 2027; `.gov.in` allowed, SPA site — open notice PDF in browser).
  2. **OICL Administrative Officer Scale I (596):** `orientalinsurance.org.in` (29 Dec 2026 – 12 Jan 2027; add `orientalinsurance.org.in` to `official-domains.json` via panel after verifying official notice).
- **Ngrok scripts ready:** `d:\Research Website\start-ngrok-preview.bat` & `stop-ngrok-preview.bat` (`ngrok v3.3.1` installed; add real authtoken on new/current PC via `ngrok config add-authtoken <TOKEN>`).

