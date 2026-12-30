# UX & Admin Productivity Research (30 December 2026)

Global & Indian government portal benchmarks studied: **GOV.UK Design System**, **USAJOBS**, **India NCS Portal**, and modern static CMS panels (**Sanity**, **TinaCMS**, **Payload**).

## 1. Implemented in FormDarpan (30 Dec 2026)
- **Global Command Palette (`Ctrl+K` / Quick Jump)** in `02-Website/admin/ui/admin.js`: Instant spotlight jump to any of the 8 tabs, quick actions (`New Post`, `Add Vacancy`, `Quick Build`), or any post by title/slug.
- **One-Click Topbar Rebuild (`⚡ Build`)**: Rebuild `dist/` from any admin tab without switching context.
- **Separate Premium Bilingual Typography** (`style.css` & `admin.css`): `Kohinoor Devanagari` / `Noto Sans Devanagari` / `Nirmala UI` for Hindi + `SF Pro` / `Inter` / `Segoe UI` / `Roboto` for English, with Apple iOS/macOS safe-area & 16px input support.
- **100% Bilingual Data & Chronological Ordering**: All `2,451/2,451` vacancy notes (`noteEn`), `64/64` posts, `11` pages, `326` exams; running & newest vacancies prioritized above expired ones.

## 2. Future Roadmap (Post-Launch, Zero-Bloat)
- **Saved Search Filters (`localStorage`)**: Let readers save a favourite state + qualification filter combo locally without any server/login.
- **Print-Friendly Post View (`@media print`)**: Clean 1-page notice summary sheet for candidates who print at cyber cafes.
- **Bulk Draft Checklist View**: Filter drafts by "ready to publish" vs "waiting for notice/permission" inside `Posts`.
