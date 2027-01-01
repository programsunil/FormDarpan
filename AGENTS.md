# FormDarpan — Antigravity Workspace Rules

This workspace (`d:\Research Website`) contains the **FormDarpan** project repository inside `Research Website/` (`d:\Research Website\Research Website`).

## Project Overview
- **What it is**: English static government vacancy & exam portal (**FormDarpan**) with a local-only admin panel. Not online yet.
- **Tech stack**: Plain Node.js (`>= 24.7`, tested on `v26.15.0`), **zero npm packages**, zero CDN dependencies, zero reader login/database/trackers.
- **Key directories** (under `Research Website/`):
  - `00-Yojana/`: Product plan (`01-kya-bana-rahe-hain.md`), 21-point checklist, all-India vacancy report, accounts list.
  - `01-Research/`: Market, SEO, legal, security, hosting research.
  - `02-Website/`: Static site generator (`build.mjs`), local preview (`preview.mjs`, port 4701), local admin panel (`admin/server.mjs`, port 4700), tests (`tests/`), and CLI tools (`tools/`).
  - `03-Hosting/`, `04-Updates/`, `05-Legal/`, `06-Security/`, `07-Suggestions/`: Owner guides & checklists.
  - `08-Khoj/`: Vacancy discovery/crawling scripts & raw data (gitignored except `README.md`).
  - `09-Niji/`: Private account notes (gitignored — do not read or expose).
  - `docs/`: Technical specs (`PROJECT_STATUS.md`, `REQUIREMENTS_TRACEABILITY.md`, `AGENT_WORKFLOW.md`, `ARCHITECTURE.md`, `DATA_AND_API.md`, `SECURITY.md`, `DESIGN_SYSTEM.md`, `SEO.md`, `DEPLOYMENT.md`, `TESTING.md`, `WORDS.md`).
  - `.claude/agents/` & `.claude/skills/`: Original Claude Code agent role definitions and workflow skills (mirrored to `.agents/skills/`).

## Mandatory Rules (from `CLAUDE.md`)
1. **Read first on any task**: `Research Website/docs/PROJECT_STATUS.md`, `Research Website/00-Yojana/01-kya-bana-rahe-hain.md`, and the relevant `docs/*.md` file.
2. **Never**:
   - Add an npm package, CDN file, tracker, or reader login.
   - Run `publish:send`, `git push`, buy anything, or send external messages without the owner's explicit yes. `02-Website/tools/github-daily.mjs`, started by Windows every evening and by the git hook after a commit on `main`, is allowed by the owner for the source repository only.
   - Publish any fact not matched with the official government notice.
   - Read, print, or commit anything from `02-Website/data/` (contains login, keys, backups) or `09-Niji/`.
   - Weaken a test, scan rule, or security header (`src/lib/strict.mjs`).
   - Put a backslash escape in CSS (the strict scan rejects it).
   - Send reader filter choices to a server (must stay behind `#` or in browser).
   - Do per-page work that iterates over all posts (`tests/load.test.mjs` benchmarks 5,000 posts).
3. **Always**:
   - Every text of the project is in English only since 2 January 2027, by order of the owner. Only the chat with the owner stays in Hindi. Write plain, simple English. Every word that people see begins with a capital letter (docs/WORDS.md, rule 11).
   - Run `node tools/run-tests.mjs` inside `Research Website/02-Website/` before merging to `main` (use `node` directly instead of `npm` if PowerShell blocks `npm.ps1`).
   - Update `docs/PROJECT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, and `CHANGELOG.md` when completing a batch or changing behavior (also update privacy policy + date if behavior changes).
   - Communicate with the owner in simple Hindi.
   - Report PASS only with observed command output / file & line evidence; state anything not verified.

## Multi-Agent Roles (from `docs/AGENT_WORKFLOW.md`)
When delegating to subagents (`invoke_subagent`), follow the strict file-ownership boundaries in `Research Website/docs/AGENT_WORKFLOW.md` and role prompts in `Research Website/.claude/agents/`:
- `product-research`, `ui-accessibility`, `panel-engineer`, `data-engineer`, `security-reviewer`, `seo-content`, `qa-tester`, `release-engineer`, `growth-money`, `independent-reviewer`.
- Core shared files (`strict.mjs`, `scan.mjs`, `headers.mjs`, `util.mjs`, `taxonomy.mjs`, `site.config.json`, `official-domains.json`, `content/vacancies.json`, `docs/PROJECT_STATUS.md`, `CHANGELOG.md`) are edited only by the lead session.

## Available Workflow Skills (`.agents/skills/`)
- `kaam-shuru`: Start a new batch or feature.
- `batch-jaanch`: Review, test, and merge a finished batch.
- `site-sudhar`: Improve the pages after looking at other sites, without copying them.
- `community-post`: One post about the jobs of the day on every channel, only when the owner asks.
- `phir-shuru`: Resume paused work from the last proven commit.
- `antim-jaanch`: Full independent pre-launch audit (sections 00–24).
- `live-taiyari`: Prepare a release up to the final step (never sends).
- `live-bhejo`: Send an approved release (only when explicitly instructed by the owner).
