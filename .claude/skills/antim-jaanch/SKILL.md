---
name: antim-jaanch
description: The full independent check of FormDarpan before publishing, sections 00 to 24 of the master prompt. Use before the first launch or a large release, or when the owner says "final check", "do the full check", "final audit".
---

1. Fix one commit. Everyone reads that commit; nobody changes files during the audit.
2. Let these work side by side, at most three or four at once. Each gets the commit and its sections, not your opinion:
   - `security-reviewer`: 11, and the privacy part of 12. Panel, publishing path, secrets, promises.
   - `qa-tester`: 07, 08, 09, 13, 19. All tests, restoring a backup on a copy (way: step 4 of `live-taiyari`), broken input.
   - `ui-accessibility`, reading only: 04, 05, 14. Phone, doubled letters, keyboard, contrast, speed.
   - `seo-content`, reading only: 15, 16, and the rest of 12: rights and licences (`docs/ASSET_LICENSES.md`), the legal list in `05-Legal/01-launch-se-pehle.md`, the disclaimer. Titles, sitemap, policies against real behaviour, and ten posts drawn at random against their notices.
   - `release-engineer`, reading only: 03, 10, 20, 21. Release steps, way back, guides against real buttons.
   - `independent-reviewer`, last: 00 to 02, 06, 17, 18, 22 to 24, and a sample of what the others marked PASS.
3. Every requirement ends as PASS, FAIL, BLOCKED, DEFERRED or N/A, with evidence and reason, in `docs/REQUIREMENTS_TRACEABILITY.md`.
4. Repair what blocks a launch, with a test that shows the fault. Then run the whole test suite again on the new commit.
5. Tell the owner in Hindi: how many of each kind, what blocks the launch, what only they can do, what nobody could check (real phone, screen reader, live host). Do not write "ready" while a blocking point is open, and do not promise that the site cannot be hacked.
