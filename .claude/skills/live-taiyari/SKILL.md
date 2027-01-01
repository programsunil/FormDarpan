---
name: live-taiyari
description: Full preparation to put FormDarpan online, up to just before sending. Use when the owner says "prepare to go live", "the site has to go online", "send the site", "prepare the release". It never sends.
---

This skill ends before anything leaves the computer.

1. Is there a final audit for this commit or one shortly before it? If not, run `antim-jaanch` first.
2. Go through the owner's points in `README.md` and `00-Yojana/04-charan-jokhim-hisab.md`: domain really registered (look in the registry, do not take a receipt for it), panel login set up, name, city and e-mail filled in, lawyer asked, two-step login on the accounts, and the point in `docs/SECURITY.md` about the owner's PC that blocks a launch. For the first launch also: private GitHub repository and Cloudflare account exist, `live/` is linked (`git -C 02-Website/live remote -v`). The order of a first launch is the table in section 5 of `docs/DEPLOYMENT.md`; "site live" and "Google" in the README come after sending and do not count as open here. Say in the report that it is a first launch. An open one means: not ready, and what the next step is.
3. All tests pass on a clean commit. In the main folder run `node tools/run-tests.mjs` for this: sending stops unless its note in `data/tests.json` fits the program.
4. Make a throwaway copy with `git archive <commit>`, unpacked in the scratch folder. Never copy `data/`: it holds the login and the keys. In its `02-Website`:
   - Backup and restore: `node -e "import('./admin/store.mjs').then((m) => console.log(m.createStore('.').backup()))"`, then `node tools/restore.mjs <printed file>`. Compare the number of posts and vacancies.
   - Publishing scan: `node tools/publish.mjs`. While `CHANGE-ME` values are open it stops with exit code 1; put test values into the copy to see the rest. Exit code 2 is right here: the scan passed and the program asks its questions for a new computer.
5. Ask the owner to press "Create Backup Now" in the panel for the real backup.
6. Write a release entry into `docs/PROJECT_STATUS.md`: checked commit, number of pages, what changed for readers, how to go back, what is looked at in the first hour, the answer. Commit it; a later commit that only touches `docs/` or `00-Yojana/` does not make the release a different one.
7. Report to the owner in Hindi with one clear answer: ready, or not ready and why. The owner then sends with the buttons in the panel, or types exactly `/live-bhejo`.
