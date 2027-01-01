# UX & Admin Productivity Research (30 December 2026)

Global & Indian Government Portal Benchmarks Studied: **GOV.UK Design System**, **USAJOBS**, **India NCS Portal**, And Modern Static CMS Panels (**Sanity**, **TinaCMS**, **Payload**).

## 1. Implemented In FormDarpan (30 Dec 2026)
- **Global Command Palette (`Ctrl+K` / Quick Jump)** In `02-Website/admin/ui/admin.js`: Instant Spotlight Jump To Any Of The 8 Tabs, Quick Actions (`New Post`, `Add Vacancy`, `Quick Build`), Or Any Post By title/slug.
- **One-Click Topbar Rebuild (`⚡ Build`)**: Rebuild `dist/` From Any Admin Tab Without Switching Context.
- **Separate Premium Bilingual Typography** (`style.css` & `admin.css`): `Kohinoor Devanagari` / `Noto Sans Devanagari` / `Nirmala UI` For Hindi + `SF Pro` / `Inter` / `Segoe UI` / `Roboto` For English, With Apple iOS/macOS Safe-Area & 16px Input Support.
- **100% Bilingual Data & Chronological Ordering**: All `2,451/2,451` Vacancy Notes (`noteEn`), `64/64` Posts, `11` Pages, `326` Exams; Running & Newest Vacancies Prioritized Above Expired Ones.

## 2. Future Roadmap (Post-Launch, Zero-Bloat)
- **Saved Search Filters (`localStorage`)**: Let Readers Save A Favourite State + Qualification Filter Combo Locally Without Any server/login.
- **Print-Friendly Post View (`@media print`)**: Clean 1-page Notice Summary Sheet For Candidates Who Print At Cyber Cafes.
- **Bulk Draft Checklist View**: Filter Drafts By "Ready To Publish" Vs "Waiting For notice/permission" Inside `Posts`.
