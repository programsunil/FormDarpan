---
name: phir-shuru
description: FormDarpan का रुका हुआ काम वहीं से आगे बढ़ाना। Use at the start of a session that continues earlier work, or when the owner says "फिर शुरू करो", "जहाँ छोड़ा था वहीं से", "काम रुक गया था", "resume".
---

Work inside `d:\Research Website\Research Website`.

1. Read `docs/PROJECT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md` and the top of `CHANGELOG.md`.
2. Compare with reality: `git log --oneline -15`, `git status`, `git worktree list`, `git branch -a`, other running sessions. If documents and git disagree, git is right and the document gets corrected.
3. Uncommitted changes may belong to a session that is still working. Find out first. Do not commit, move, stash or undo changes you did not make.
4. Find the last proven point: the newest commit on which the tests pass. Run the tests that touch the unfinished part to see where it stands.
5. Finish what was begun before starting anything new. Do not build again what exists. An earlier worker is gone after a restart; start a new one only if the piece still needs one, with a complete brief.
6. Tell the owner in Hindi: what was done, what is half done, what you do now.
